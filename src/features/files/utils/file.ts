import { format } from "date-fns";
import { toast } from "sonner";
import type { FileSelection } from "@/features/files/stores/selection";
import { TRASH_SIZE_THRESHOLD } from "@/lib/constants";
import type { DebridClient } from "@/lib/debrid/client";
import type { DebridFile, DebridFileNode, DebridLinkInfo, DebridNode } from "@/lib/debrid/types";
import { queryClient } from "@/lib/query-client";
import { chunkedPromise, downloadBlob, getFileType, plural } from "@/lib/utils";
import { getDownloadLinkCacheKey, getTorrentFilesCacheKey } from "@/lib/utils/cache-keys";
import { useSettingsStore } from "@/stores/settings";
import { FileType } from "@/types";

type SortOption = {
    value: string;
    label: string;
};

type SortOptionWithAccessor = SortOption & {
    accessor: (item: DebridFile) => string | number | Date;
};

export const SORT_OPTIONS: SortOptionWithAccessor[] = [
    { value: "date", label: "Date Added", accessor: (f) => f.createdAt },
    { value: "name", label: "Name", accessor: (f) => f.name },
    { value: "size", label: "Size", accessor: (f) => f.size },
    { value: "status", label: "Status", accessor: (f) => f.status },
    { value: "progress", label: "Progress", accessor: (f) => f.progress || 0 },
    { value: "downloaded", label: "Downloaded", accessor: (f) => f.downloaded || 0 },
    { value: "downloadSpeed", label: "Download Speed", accessor: (f) => f.downloadSpeed || 0 },
] as const;

/** Opens Files at one file */
export const getFileHref = (id: string) => `/files?q=${encodeURIComponent(`id:${id}`)}`;

/** Finished files are the ones with items to list and links to get */
export const isFinished = ({ status }: DebridFile) => status === "completed" || status === "seeding";

// Numeric, so episode 2 comes before episode 10
const { compare: compareNames } = new Intl.Collator(undefined, { numeric: true });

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

        return compareNames(a.name, b.name);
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
        return dir * compareNames(String(valA), String(valB));
    });
};

/** Links expire, so a saved one is used only as long as the setting allows */
export function fetchDownloadLink(fileNode: DebridFileNode, client: DebridClient, accountId: string) {
    const maxAge = useSettingsStore.getState().get("downloadLinkMaxAge");
    return queryClient.query({
        queryKey: getDownloadLinkCacheKey(accountId, fileNode.id),
        queryFn: () => client.getDownloadLink({ fileNode }),
        staleTime: maxAge,
        gcTime: maxAge,
    });
}

export const torrentFilesQuery = (client: DebridClient, accountId: string, fileId: string) => ({
    queryKey: getTorrentFilesCacheKey(accountId, fileId),
    queryFn: () => client.getTorrentFiles(fileId),
});

/** The items a selection stands for. Those picked by hand stay in, even when small files are hidden since. */
async function getSelectedNodes(file: DebridFile, selection: FileSelection, client: DebridClient, accountId: string) {
    const fileNodes =
        file.files ?? (await queryClient.query<DebridNode[]>(torrentFilesQuery(client, accountId, file.id)));

    if (selection === true) return collectFileNodes(processFileNodes({ fileNodes }));
    return collectFileNodes(processFileNodes({ fileNodes, hideTrash: false })).filter(({ id }) => selection.has(id));
}

export const TORRENT_ACCEPT = { "application/x-bittorrent": [".torrent"] };

/** Says what could not be loaded, and throws when nothing could */
export async function fetchDownloadLinks(
    targets: [DebridFile, FileSelection][],
    client: DebridClient,
    accountId: string
): Promise<DebridLinkInfo[]> {
    // Chunks only cap how many run at once; each client's RateLimiter is the throttle
    const nodes = await chunkedPromise(
        targets.map(
            ([file, selection]) =>
                () =>
                    getSelectedNodes(file, selection, client, accountId).catch(() => null)
        ),
        10
    );
    const fileNodes = nodes.flatMap((list) => list ?? []);
    const results = await chunkedPromise(
        fileNodes.map((node) => () => fetchDownloadLink(node, client, accountId).catch(() => null)),
        10
    );
    const links = results.filter((link) => link !== null);

    const failedFiles = nodes.filter((list) => !list).length;
    if (links.length === 0) {
        throw new Error(failedFiles || fileNodes.length ? "Couldn’t get any links" : "No files to download");
    }
    if (failedFiles > 0) toast.error(`Couldn’t open ${plural(failedFiles, "file")}`);
    const failedLinks = fileNodes.length - links.length;
    if (failedLinks > 0) toast.error(`Couldn’t get ${failedLinks} of ${fileNodes.length} links`);
    return links;
}
