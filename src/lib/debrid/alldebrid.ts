import { USER_AGENT } from "@/lib/constants";
import {
    type CacheCheckResult,
    DebridAuthError,
    DebridError,
    type DebridFile,
    type DebridFileAddStatus,
    type DebridFileList,
    type DebridFileNode,
    type DebridFileStatus,
    type DebridLinkInfo,
    type DebridNode,
    DebridRateLimitError,
    type OperationResult,
    type WebDownloadAddResult,
    type WebDownloadList,
} from "@/lib/debrid/types";
import { AccountType } from "@/lib/schemas";
import { bareMagnet } from "@/lib/utils/infohash";
import type { Account, FullAccount } from "@/types";
import BaseClient from "./base";
import { searchFiles } from "./search";

interface FileNode {
    n: string;
    s: number;
    l: string;
}

interface FolderNode {
    n: string;
    e: FileNode[];
}

interface TorrentFile {
    id: string;
    files: FileNode[] | FolderNode[];
}

interface TorrentStatus {
    id: number;
    filename?: string;
    size?: number;
    status?: string;
    statusCode: number;
    downloaded?: number;
    uploaded?: number;
    seeders?: number;
    downloadSpeed?: number;
    uploadSpeed?: number;
    uploadDate: number;
    completionDate?: number;
    processingPerc?: number;
    deleted?: boolean;
}

interface LiveModeResponse {
    counter: number;
    fullsync: boolean;
    magnets: TorrentStatus[];
}

interface BaseInfo {
    id: number;
    name: string;
    size: number;
    hash: string;
    ready: boolean;
}

interface ErrorResponse {
    error: {
        code: number;
        message: string;
    };
}

interface AddFileResponse {
    files: ({ file: string } & BaseInfo & ErrorResponse)[];
}

interface AddTorrentResponse {
    magnets: ({ magnet: string } & BaseInfo & ErrorResponse)[];
}

interface RetryResponse {
    magnets: ({ magnet: string; message?: string } & ErrorResponse)[];
}

interface UserResponse {
    user: { username: string; email: string; lang: string; premiumUntil: number };
}

interface PinResponse {
    pin: string;
    check: string;
    user_url: string;
}

interface PinCheckResponse {
    activated: boolean;
    apikey?: string;
}

export default class AllDebridClient extends BaseClient {
    private readonly sessionId: number;
    private counter: number = 0;
    private readonly torrentsCache = new Map<number, TorrentStatus>();
    private torrentOrder: number[] = []; // Maintains order with newest first

    // AllDebrid unlocks instantly, no refresh needed
    // Unlocked links are ephemeral (not saved to API unless explicitly saved)
    readonly refreshInterval = false as const;
    readonly supportsEphemeralLinks = true;
    readonly proxiesFileReads = true;

    constructor(account: Account) {
        super({ account });
        this.sessionId = Math.floor(Math.random() * 1000000);
    }

    private async makeRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
        await this.rateLimiter.acquire();
        const { apiKey } = this.account;
        const url = `https://api.alldebrid.com/v4.1${path}?agent=${USER_AGENT}`;

        const response = await fetch(url, {
            ...options,
            headers: {
                Authorization: `Bearer ${apiKey}`,
                ...options.headers,
            },
        });

        if (!response.ok) {
            if (response.status === 401) {
                throw new DebridAuthError("Invalid or expired API key", AccountType.ALLDEBRID);
            }
            if (response.status === 429) {
                throw DebridRateLimitError.fromResponse(response, AccountType.ALLDEBRID);
            }
            throw new DebridError(`API request failed for ${path}: ${response.statusText}`, AccountType.ALLDEBRID);
        }

        return AllDebridClient.readData<T>(response);
    }

    static async getUser(apiKey: string): Promise<FullAccount> {
        const url = `https://api.alldebrid.com/v4.1/user?agent=${USER_AGENT}`;

        const response = await fetch(url, {
            headers: { Authorization: `Bearer ${apiKey}` },
        });

        const { user } = await AllDebridClient.readData<UserResponse>(response);

        return {
            id: `${AccountType.ALLDEBRID}:${user.username}`,
            apiKey,
            type: AccountType.ALLDEBRID,
            name: user.username,
            email: user.email,
            language: user.lang,
            premiumExpiresAt: user.premiumUntil ? new Date(user.premiumUntil * 1000) : null,
        };
    }

    static async getAuthPin(): Promise<{
        pin: string;
        check: string;
        redirect_url: string;
    }> {
        const url = `https://api.alldebrid.com/v4.1/pin/get?agent=${USER_AGENT}`;
        const response = await fetch(url);
        const { pin, check, user_url } = await AllDebridClient.readData<PinResponse>(response);

        return { pin, check, redirect_url: user_url };
    }

    static async validateAuthPin(
        pin: string,
        check: string,
        { signal }: { signal?: AbortSignal } = {}
    ): Promise<{ success: boolean; apiKey?: string }> {
        const formData = new FormData();
        formData.append("pin", pin);
        formData.append("check", check);

        const timeoutMs = 600000; // 10 minutes
        const startTime = Date.now();
        const url = `https://api.alldebrid.com/v4.1/pin/check?agent=${USER_AGENT}`;

        while (Date.now() - startTime < timeoutMs) {
            signal?.throwIfAborted();
            const response = await fetch(url, {
                method: "POST",
                body: formData,
                signal,
            });

            const { activated, apikey } = await AllDebridClient.readData<PinCheckResponse>(response);

            if (activated) {
                return {
                    success: true,
                    apiKey: apikey,
                };
            }

            await AllDebridClient.delay(1000);
        }

        throw new Error("Authentication timeout: PIN was not activated within the time limit");
    }

    async getTorrentList({
        offset = 0,
        limit = 20,
    }: {
        offset?: number;
        limit?: number;
    } = {}): Promise<DebridFileList> {
        await this.syncTorrentStatus();

        const files: DebridFile[] = [];
        const endIndex = Math.min(offset + limit, this.torrentOrder.length);

        for (let i = offset; i < endIndex; i++) {
            const torrentId = this.torrentOrder[i];
            const torrent = this.torrentsCache.get(torrentId);

            if (torrent?.filename) {
                files.push(this.mapToDebridFile(torrent));
            }
        }

        return {
            files,
            hasMore: endIndex < this.torrentOrder.length,
            totalPages: Math.ceil(this.torrentOrder.length / limit),
        };
    }

    async findTorrents(searchQuery: string): Promise<DebridFile[]> {
        await this.syncTorrentStatus();

        const files = Array.from(this.torrentsCache.values(), (torrent) => this.mapToDebridFile(torrent));
        return searchFiles(files, searchQuery);
    }

    async findTorrentById(torrentId: string): Promise<DebridFile | null> {
        await this.syncTorrentStatus();
        const torrent = this.torrentsCache.get(parseInt(torrentId, 10));
        return torrent ? this.mapToDebridFile(torrent) : null;
    }

    async getDownloadLink({ fileNode }: { fileNode: DebridFileNode; resolve?: boolean }): Promise<DebridLinkInfo> {
        const formData = new FormData();
        formData.append("link", fileNode.id);

        const response = await this.makeRequest<{
            link: string;
            filename: string;
            filesize: number;
        }>(`/link/unlock`, {
            method: "POST",
            body: formData,
        });

        // Use file node's properties as fallback if API doesn't provide them
        return {
            link: response.link,
            name: response.filename || fileNode.name,
            size: response.filesize || fileNode.size || 0,
        };
    }

    async getTorrentFiles(torrentId: string): Promise<DebridNode[]> {
        const formData = new FormData();
        formData.append("id[]", torrentId);

        const response = await this.makeRequest<{ magnets: TorrentFile[] }>(`/magnet/files`, {
            method: "POST",
            body: formData,
        });

        const torrentFile = response.magnets[0];
        return this.convertFileNodes(torrentFile.files);
    }

    async removeTorrent(torrentId: string): Promise<string> {
        const formData = new FormData();
        formData.append("id", torrentId);

        const response = await this.makeRequest<{ message: string }>(`/magnet/delete`, {
            method: "POST",
            body: formData,
        });

        this.removeTorrentFromCache(parseInt(torrentId, 10));
        return response.message;
    }

    async restartTorrents(torrentIds: string[]): Promise<Record<string, OperationResult>> {
        const formData = new FormData();
        for (const id of torrentIds) formData.append("ids[]", id);

        const response: RetryResponse = await this.makeRequest(`/magnet/restart`, {
            method: "POST",
            body: formData,
        });

        return response.magnets.reduce(
            (results, torrent) => {
                const hasError = !!torrent.error?.message;
                results[torrent.magnet] = {
                    success: !hasError,
                    message: torrent.message || torrent.error?.message || "Unknown error occurred",
                };
                return results;
            },
            {} as Record<string, OperationResult>
        );
    }

    /**
     * `magnet/upload` reports `ready`, name and size for every magnet in one request, so the base
     * probe's per-hash status poll is unnecessary here — one upload answers the whole batch.
     * The magnets are still removed afterwards: checking must not leave anything on the account.
     */
    async checkCache(hashes: string[]): Promise<CacheCheckResult[]> {
        const found = new Map<string, CacheCheckResult>();
        const added: number[] = [];

        for (let i = 0; i < hashes.length; i += 50) {
            const formData = new FormData();
            for (const hash of hashes.slice(i, i + 50)) formData.append("magnets[]", bareMagnet(hash));

            const response: AddTorrentResponse = await this.makeRequest(`/magnet/upload`, {
                method: "POST",
                body: formData,
            });

            for (const magnet of response.magnets) {
                if (!magnet.hash) continue;
                // An upload error says nothing about cache state, so it stays unanswered
                if (magnet.error?.message) {
                    found.set(magnet.hash.toLowerCase(), {
                        hash: magnet.hash.toLowerCase(),
                        cached: false,
                        filename: "",
                        filesize: "0",
                        unknown: true,
                    });
                    continue;
                }

                added.push(magnet.id);
                found.set(magnet.hash.toLowerCase(), {
                    hash: magnet.hash.toLowerCase(),
                    cached: magnet.ready,
                    filename: magnet.name ?? "",
                    filesize: String(magnet.size ?? 0),
                });
            }
        }

        await Promise.allSettled(added.map((id) => this.removeTorrent(String(id))));

        return hashes.map(
            (hash) => found.get(hash) ?? { hash, cached: false, filename: "", filesize: "0", unknown: true }
        );
    }

    async addMagnetLinks(magnetUris: string[]): Promise<Record<string, DebridFileAddStatus>> {
        const formData = new FormData();
        for (const magnet of magnetUris) formData.append("magnets[]", magnet);

        const response: AddTorrentResponse = await this.makeRequest(`/magnet/upload`, {
            method: "POST",
            body: formData,
        });

        return response.magnets.reduce(
            (results, torrent) => {
                const hasError = !!torrent.error?.message;
                results[torrent.magnet] = {
                    success: !hasError,
                    id: torrent.id,
                    message: torrent.error?.message || `Successfully added: ${torrent.name}`,
                    is_cached: torrent.ready,
                };
                return results;
            },
            {} as Record<string, DebridFileAddStatus>
        );
    }

    async uploadTorrentFiles(files: File[]): Promise<Record<string, DebridFileAddStatus>> {
        const formData = new FormData();
        for (const file of files) formData.append("files[]", file);

        const response: AddFileResponse = await this.makeRequest(`/magnet/upload/file`, {
            method: "POST",
            body: formData,
        });

        return response.files.reduce(
            (results, file) => {
                const key = file.name || file.hash;
                const hasError = !!file.error?.message;
                results[key] = {
                    success: !hasError,
                    id: file.id,
                    message: file.error?.message || `Successfully uploaded: ${file.name}`,
                    is_cached: file.ready,
                };
                return results;
            },
            {} as Record<string, DebridFileAddStatus>
        );
    }

    async addWebDownloads(links: string[]): Promise<WebDownloadAddResult[]> {
        const results = await Promise.allSettled(
            links.map(async (link) => {
                const formData = new FormData();
                formData.append("link", link);

                const response = await this.makeRequest<{
                    link: string;
                    filename: string;
                    filesize: number;
                    host: string;
                    id: string;
                }>("/link/unlock", {
                    method: "POST",
                    body: formData,
                });

                return {
                    link,
                    success: true,
                    downloadLink: response.link,
                    name: response.filename,
                    size: response.filesize,
                    id: response.id || link,
                };
            })
        );

        return results.map((result, index) => {
            if (result.status === "fulfilled") {
                return result.value;
            }
            return {
                link: links[index],
                success: false,
                error: result.reason?.message || "Failed to unlock link",
            };
        });
    }

    async getWebDownloadList({ offset, limit }: { offset: number; limit: number }): Promise<WebDownloadList> {
        // AllDebrid API doesn't support pagination - fetch all and paginate client-side
        const data = await this.makeRequest<{
            links: Array<{
                link: string;
                filename: string;
                size: number;
                date: number;
                host: string;
            }>;
        }>("/user/links");

        const allLinks = data?.links ?? [];
        const total = allLinks.length;
        const paginatedLinks = allLinks.slice(offset, offset + limit);

        return {
            downloads: paginatedLinks.map((link) => ({
                id: link.link,
                name: link.filename,
                originalLink: link.link,
                size: link.size,
                status: "completed" as const,
                createdAt: new Date(link.date * 1000),
                host: link.host,
            })),
            hasMore: offset + limit < total,
            totalPages: Math.ceil(total / limit),
        };
    }

    async deleteWebDownload(id: string): Promise<void> {
        const formData = new FormData();
        formData.append("links[]", id);

        await this.makeRequest("/user/links/delete", {
            method: "POST",
            body: formData,
        });
    }

    async saveWebDownloadLinks(links: string[]): Promise<void> {
        const formData = new FormData();
        for (const link of links) formData.append("links[]", link);

        await this.makeRequest("/user/links/save", {
            method: "POST",
            body: formData,
        });
    }

    private mapToDebridFile(torrent: TorrentStatus): DebridFile {
        const status = this.mapStatusCode(torrent.statusCode);
        let progress: number | undefined;

        const p = status === "downloading" ? torrent.downloaded : status === "uploading" ? torrent.uploaded : null;
        if (p != null && torrent.size) progress = (p / torrent.size) * 100;

        return {
            id: torrent.id.toString(),
            name: torrent.filename ?? "",
            size: torrent.size || 0,
            status,
            progress,
            downloadSpeed: torrent.downloadSpeed,
            uploadSpeed: torrent.uploadSpeed,
            uploaded: torrent.uploaded,
            downloaded: torrent.downloaded,
            peers: torrent.seeders,
            createdAt: new Date(torrent.uploadDate * 1000),
            completedAt: torrent.completionDate ? new Date(torrent.completionDate * 1000) : undefined,
            error: status === "failed" ? torrent.status : undefined,
            files: undefined, // AllDebrid requires a separate request to get files
        };
    }

    private async syncTorrentStatus(): Promise<void> {
        const formData = new FormData();
        formData.append("session", this.sessionId.toString());
        formData.append("counter", this.counter.toString());

        const response: LiveModeResponse = await this.makeRequest(`/magnet/status`, {
            method: "POST",
            body: formData,
        });

        this.counter = response.counter;

        if (response.fullsync) {
            this.performFullSync(response.magnets);
        } else {
            this.performIncrementalSync(response.magnets);
        }
    }

    private performFullSync(torrents: TorrentStatus[]): void {
        this.torrentsCache.clear();
        this.torrentOrder = [];

        for (const torrent of torrents) {
            this.torrentsCache.set(torrent.id, torrent);
            this.torrentOrder.push(torrent.id);
        }
    }

    private performIncrementalSync(torrents: TorrentStatus[]): void {
        const newTorrentIds: number[] = [];

        for (const torrent of torrents) {
            const existingTorrent = this.torrentsCache.get(torrent.id);

            if (existingTorrent) {
                if (torrent.deleted) {
                    this.removeTorrentFromCache(torrent.id);
                } else {
                    this.torrentsCache.set(torrent.id, {
                        ...existingTorrent,
                        ...torrent,
                    });
                }
            } else if (!torrent.deleted) {
                this.torrentsCache.set(torrent.id, torrent);
                newTorrentIds.push(torrent.id);
            }
        }

        if (newTorrentIds.length > 0) {
            this.torrentOrder = [...newTorrentIds, ...this.torrentOrder];
        }
    }

    private removeTorrentFromCache(torrentId: number): void {
        if (this.torrentsCache.delete(torrentId)) {
            this.torrentOrder = this.torrentOrder.filter((id) => id !== torrentId);
        }
    }

    private convertFileNodes(nodes: FileNode[] | FolderNode[]): DebridNode[] {
        return nodes.map(this.convertSingleNode);
    }

    private convertSingleNode = (node: FileNode | FolderNode): DebridNode => {
        if ("e" in node) {
            return {
                name: node.n,
                size: undefined,
                type: "folder",
                children: node.e.map(this.convertSingleNode),
            };
        }

        return {
            id: node.l,
            name: node.n,
            size: node.s,
            type: "file",
            children: [],
        };
    };

    private mapStatusCode(statusCode: number): DebridFileStatus {
        const statusMap: Record<number, DebridFileStatus> = {
            0: "waiting", // In Queue
            1: "downloading", // Downloading
            2: "processing", // Compressing / Moving
            3: "uploading", // Uploading
            4: "completed", // Ready
            5: "failed", // Upload fail
            6: "failed", // Internal error on unpacking
            7: "failed", // Not downloaded in 20 min
            8: "failed", // File too big
            9: "failed", // Internal error
            10: "failed", // Download took more than 72h
            11: "inactive", // Expired - files removed
            12: "failed", // Processing failed
            13: "failed", // Processing failed
            14: "failed", // Error while contacting tracker
            15: "failed", // File not available - no peer
        };

        return statusMap[statusCode] || "unknown";
    }

    private static async readData<T>(response: Response): Promise<T> {
        // Its own errors are JSON; an outage page is not
        const data = await response.json().catch((error) => {
            if (!(error instanceof SyntaxError)) throw error;
            throw new DebridError(`AllDebrid did not answer (${response.status})`, AccountType.ALLDEBRID);
        });
        if (data.status !== "success") {
            const message = data.error?.message || "API request failed";
            const code = data.error?.code || "Unknown";
            if (["AUTH_MISSING_APIKEY", "AUTH_BAD_APIKEY", "AUTH_BLOCKED", "AUTH_USER_BANNED"].includes(code)) {
                throw new DebridAuthError(message, AccountType.ALLDEBRID);
            }
            throw new DebridError(message, AccountType.ALLDEBRID);
        }
        return data.data;
    }

    private static delay(ms: number): Promise<void> {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }
}
