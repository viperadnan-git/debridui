import { format } from "date-fns";
import { toast } from "sonner";
import { useSelectionStore } from "@/features/files/stores/selection";
import { TRASH_SIZE_THRESHOLD } from "@/lib/constants";
import type { DebridClient } from "@/lib/debrid/client";
import type { DebridFile, DebridFileNode, DebridLinkInfo, DebridNode } from "@/lib/debrid/types";
import { queryClient } from "@/lib/query-client";
import { chunkedPromise, downloadBlob, getFileType } from "@/lib/utils";
import { getDownloadLinkCacheKey, getTorrentFilesCacheKey } from "@/lib/utils/cache-keys";
import { useSettingsStore } from "@/stores/settings";
import { FileType } from "@/types";

export type SortOption = {
    value: string;
    label: string;
};

type SortOptionWithAccessor = SortOption & {
    accessor: (item: DebridFile) => string | number | Date;
};

export const SORT_OPTIONS: SortOptionWithAccessor[] = [
    { value: "date", label: "Date Added", accessor: (f) => f.createdAt },
    { value: "name", label: "Name", accessor: (f) => f.name.toLowerCase() },
    { value: "size", label: "Size", accessor: (f) => f.size },
    { value: "status", label: "Status", accessor: (f) => f.status },
    { value: "progress", label: "Progress", accessor: (f) => f.progress || 0 },
    { value: "downloaded", label: "Downloaded", accessor: (f) => f.downloaded || 0 },
    { value: "downloadSpeed", label: "Download Speed", accessor: (f) => f.downloadSpeed || 0 },
] as const;

// Media file types preserved even when small
const PRESERVED_FILE_TYPES = new Set([
    FileType.VIDEO,
    FileType.AUDIO,
    FileType.IMAGE,
    FileType.ARCHIVE,
    FileType.DOCUMENT,
]);

/** Sorts file nodes: folders first, videos second, then alphabetically */
const sortFileNodesByPriority = (fileNodes: DebridNode[]): DebridNode[] => {
    return [...fileNodes].sort((a, b) => {
        if (a.type === "folder" && b.type !== "folder") return -1;
        if (a.type !== "folder" && b.type === "folder") return 1;

        if (a.type === "file" && b.type === "file") {
            const aIsVideo = getFileType(a.name) === FileType.VIDEO;
            const bIsVideo = getFileType(b.name) === FileType.VIDEO;
            if (aIsVideo && !bIsVideo) return -1;
            if (!aIsVideo && bIsVideo) return 1;
        }

        return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    });
};

/** Filters out small/trash files. Folders are kept only if something survived inside them. */
const filterTrashFiles = (fileNodes: DebridNode[]): DebridNode[] => {
    return fileNodes.filter((node) => {
        if (node.type === "folder") return node.children.length > 0;
        if (!node.size || node.size >= TRASH_SIZE_THRESHOLD) return true;
        return PRESERVED_FILE_TYPES.has(getFileType(node.name));
    });
};

export const processFileNodes = ({
    fileNodes,
    hideTrash,
    smartOrder,
}: {
    fileNodes: DebridNode[];
    hideTrash?: boolean;
    smartOrder?: boolean;
}): DebridNode[] => {
    const settings = useSettingsStore.getState();
    const shouldHideTrash = hideTrash ?? settings.get("hideTrash");
    const shouldSmartOrder = smartOrder ?? settings.get("smartOrder");

    if (!shouldHideTrash && !shouldSmartOrder) return fileNodes;
    return processNodes(fileNodes, shouldHideTrash, shouldSmartOrder);
};

/** Depth-first so a folder emptied by the trash filter is dropped too */
function processNodes(nodes: DebridNode[], hideTrash: boolean, smartOrder: boolean): DebridNode[] {
    let result = nodes.map((node) =>
        node.type === "folder" && node.children.length
            ? { ...node, children: processNodes(node.children, hideTrash, smartOrder) }
            : node
    );

    if (hideTrash) result = filterTrashFiles(result);
    if (smartOrder) result = sortFileNodesByPriority(result);
    return result;
}

export function collectNodeIds(nodes: DebridNode | DebridNode[]): string[] {
    const result: string[] = [];
    const collect = (list: DebridNode[]) => {
        for (const node of list) {
            if (node.type === "file" && node.id) result.push(node.id);
            if (node.children?.length) collect(node.children);
        }
    };
    collect(Array.isArray(nodes) ? nodes : [nodes]);
    return result;
}

export function collectFileNodes(nodes: DebridNode | DebridNode[]): DebridFileNode[] {
    const result: DebridFileNode[] = [];
    const collect = (list: DebridNode[]) => {
        for (const node of list) {
            if (node.type === "file" && node.id) result.push(node);
            if (node.children?.length) collect(node.children);
        }
    };
    collect(Array.isArray(nodes) ? nodes : [nodes]);
    return result;
}

export const downloadM3UPlaylist = (linkNodes: DebridLinkInfo[], playlistName?: string): void => {
    const videoLinks = linkNodes.filter((n) => getFileType(n.name) === FileType.VIDEO);
    if (videoLinks.length === 0) {
        throw new Error("No video files found. M3U8 playlists can only be generated for video files.");
    }

    const filename = playlistName || `Playlist-${format(new Date(), "yyyy-MM-dd-HH-mm-ss")}`;
    const content = ["#EXTM3U", "", ...videoLinks.map((n) => `#EXTINF:-1,${n.name}\n${n.link}`)].join("\n");

    downloadBlob(new Blob([content], { type: "application/vnd.apple.mpegurl" }), `${filename}.m3u8`);
};

export const sortTorrentFiles = (files: DebridFile[], criteria: string, direction: "asc" | "desc"): DebridFile[] => {
    const option = SORT_OPTIONS.find((o) => o.value === criteria);
    if (!option) {
        console.warn(`Invalid sort criteria: ${criteria}`);
        return files;
    }

    const dir = direction === "desc" ? -1 : 1;
    return [...files].sort((a, b) => {
        const valA = option.accessor(a);
        const valB = option.accessor(b);

        if (valA instanceof Date || valB instanceof Date) {
            return dir * (new Date(valA).getTime() - new Date(valB).getTime());
        }
        if (typeof valA === "number" && typeof valB === "number") {
            return dir * (valA - valB);
        }
        return dir * String(valA).localeCompare(String(valB));
    });
};

export const getTorrentFilesWithCache = async (
    fileId: string,
    client: DebridClient,
    accountId: string,
    files?: DebridNode[]
): Promise<DebridNode[]> => {
    const cacheKey = getTorrentFilesCacheKey(accountId, fileId);

    if (files) {
        queryClient.setQueryData(cacheKey, files);
        return files;
    }

    let cached = queryClient.getQueryData<DebridNode[]>(cacheKey);
    if (!cached) {
        cached = await client.getTorrentFiles(fileId);
        queryClient.setQueryData(cacheKey, cached);
    }
    return cached;
};

/** Load and register nodes for selected files that have none yet, so their links are selected too */
export async function loadSelectedFileNodes(files: DebridFile[], client: DebridClient, accountId: string) {
    const needsNodes = ({ id }: DebridFile) => {
        const { selectedFileIds, registeredNodesByFile } = useSelectionStore.getState();
        return selectedFileIds.has(id) && !registeredNodesByFile.get(id)?.length;
    };
    let failed = 0;

    await chunkedPromise({
        promises: files.map((file) => async () => {
            if (!needsNodes(file)) return;
            try {
                const nodes = await getTorrentFilesWithCache(file.id, client, accountId, file.files);
                // Deselected, or registered by expanding the row, while loading
                if (!needsNodes(file)) return;
                const processed = processFileNodes({ fileNodes: nodes });
                useSelectionStore.getState().registerFileNodes(file.id, collectNodeIds(processed), processed);
            } catch {
                failed++;
            }
        }),
        chunkSize: 10,
        delay: 0,
    });

    if (failed > 0) toast.error(`Couldn't load links for ${failed} file${failed === 1 ? "" : "s"}`);
}

const getDownloadLinkWithCache = async (
    fileNode: DebridFileNode,
    client: DebridClient,
    accountId: string
): Promise<DebridLinkInfo> => {
    const cacheKey = getDownloadLinkCacheKey(accountId, fileNode.id);
    let cached = queryClient.getQueryData<DebridLinkInfo>(cacheKey);

    if (!cached) {
        cached = await client.getDownloadLink({ fileNode });
        queryClient.setQueryData(cacheKey, cached);
    }
    return cached;
};

/** Flattened first so chunking is only a concurrency cap; each client's RateLimiter is the throttle */
async function collectDownloadLinks(
    fileNodes: DebridNode[],
    client: DebridClient,
    accountId: string
): Promise<DebridLinkInfo[]> {
    const results = await chunkedPromise({
        promises: collectFileNodes(fileNodes).map(
            (node) => () => getDownloadLinkWithCache(node, client, accountId).catch(() => null)
        ),
        chunkSize: 10,
        delay: 0,
    });

    return results.filter((link) => link !== null);
}

export async function fetchTorrentDownloadLinks(
    torrentFileId: string,
    client: DebridClient,
    accountId: string
): Promise<DebridLinkInfo[]> {
    const nodes = await getTorrentFilesWithCache(torrentFileId, client, accountId);
    const processed = processFileNodes({ fileNodes: nodes });
    const links = await collectDownloadLinks(processed, client, accountId);

    if (links.length === 0) {
        throw new Error("No downloadable files found in torrent");
    }
    return links;
}

export async function fetchSelectedDownloadLinks(
    selectedFileIds: string[],
    client: DebridClient,
    accountId: string
): Promise<DebridLinkInfo[]> {
    const getNodeMetadata = useSelectionStore.getState().getNodeMetadata;

    const results = await chunkedPromise({
        promises: selectedFileIds.map((fileId) => async () => {
            const metadata = getNodeMetadata(fileId);
            if (!metadata) return null;

            return getDownloadLinkWithCache({ ...metadata, type: "file", children: [] }, client, accountId).catch(
                () => null
            );
        }),
        chunkSize: 10,
        delay: 0,
    });

    const links = results.filter((link) => link !== null);
    if (links.length === 0) {
        throw new Error("Could not resolve any download links");
    }
    return links;
}
