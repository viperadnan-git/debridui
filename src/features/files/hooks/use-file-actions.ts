import { toast } from "sonner";
import { askToConfirm } from "@/components/confirm-dialog";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { type FileSelection, useSelectionStore } from "@/features/files/stores/selection";
import { downloadM3UPlaylist, fetchDownloadLinks } from "@/features/files/utils/file";
import { useToastMutation } from "@/hooks/use-toast-mutation";
import type { DebridClient } from "@/lib/debrid/client";
import type { DebridFile } from "@/lib/debrid/types";
import { queryClient } from "@/lib/query-client";
import { copyLinksToClipboard, downloadLinks } from "@/lib/utils";
import { getTorrentFilesCacheKey } from "@/lib/utils/cache-keys";
import { forgetAddedFile } from "@/stores/added-sources";

export function invalidateTorrentQueries(accountId: string) {
    for (const key of ["getTorrentList", "findTorrents", "findTorrentById"]) {
        queryClient.invalidateQueries({ queryKey: [accountId, key] });
    }
}

/** Call `invalidateTorrentQueries` once everything is removed */
export async function removeTorrentWithCleanup(
    client: DebridClient,
    accountId: string,
    fileId: string
): Promise<string> {
    const message = await client.removeTorrent(fileId);
    useSelectionStore.getState().selectFiles([fileId], false);
    forgetAddedFile(accountId, fileId);
    queryClient.removeQueries({ queryKey: getTorrentFilesCacheKey(accountId, fileId) });
    return message;
}

export async function retryTorrentsWithCleanup(client: DebridClient, accountId: string, fileIds: string[]) {
    const results = await client.restartTorrents(fileIds);
    useSelectionStore.getState().selectFiles(
        fileIds.filter((id) => results[id]?.success),
        false
    );
    invalidateTorrentQueries(accountId);
    return results;
}

export function useFileLinkActions(targets: [DebridFile, FileSelection][], options?: { fileName?: string }) {
    const { client, currentAccount } = useAuthGuaranteed();
    const fetchLinks = () => fetchDownloadLinks(targets, client, currentAccount.id);

    const copyMutation = useToastMutation(
        async () => {
            const links = await fetchLinks();
            copyLinksToClipboard(links);
            return links;
        },
        {
            loading: "Loading links...",
            success: (links) => `${links.length} link(s) copied to clipboard`,
            error: "Failed to copy",
        }
    );

    const downloadMutation = useToastMutation(
        async () => {
            const links = await fetchLinks();
            downloadLinks(links);
            return links;
        },
        {
            loading: "Loading links...",
            success: (links) => `Downloading ${links.length} file(s)`,
            error: "Failed to download",
        }
    );

    const playlistMutation = useToastMutation(
        async () => {
            const links = await fetchLinks();
            downloadM3UPlaylist(links, options?.fileName);
            return links;
        },
        {
            loading: "Loading links...",
            success: "Playlist downloaded",
            error: "Failed to create playlist",
        }
    );

    return { copyMutation, downloadMutation, playlistMutation };
}

export function useFileMutationActions() {
    const { client, currentAccount } = useAuthGuaranteed();

    const deleteMutation = useToastMutation(
        async (fileIds: string[]) => {
            const result = { success: 0, error: 0 };
            for (const id of fileIds) {
                try {
                    await removeTorrentWithCleanup(client, currentAccount.id, id);
                    result.success++;
                } catch (error) {
                    toast.error(
                        `Failed to delete file ${id}: ${error instanceof Error ? error.message : "Unknown error"}`
                    );
                    result.error++;
                }
            }
            invalidateTorrentQueries(currentAccount.id);
            return result;
        },
        {
            loading: "Deleting files...",
            success: (result) =>
                result.error > 0
                    ? `Deleted ${result.success} file(s), failed to delete ${result.error}`
                    : `Deleted ${result.success} file(s)`,
            error: "Failed to delete",
        }
    );

    const deleteFiles = async (files: DebridFile[]) => {
        const confirmed = await askToConfirm({
            title: `Delete ${files.length} file${files.length === 1 ? "" : "s"}?`,
            description: files.length === 1 ? `“${files[0].name}” can’t be restored.` : "This can’t be undone.",
            confirmText: "Delete",
            variant: "destructive",
        });
        if (confirmed) deleteMutation.mutate(files.map(({ id }) => id));
    };

    const airlockMutation = useToastMutation(
        async ({ fileIds, airlocked }: { fileIds: string[]; airlocked: boolean }) => {
            const result = { success: 0, error: 0, airlocked };
            for (const id of fileIds) {
                try {
                    await client.setAirlocked?.({ id, target: "torrent", airlocked });
                    result.success++;
                } catch (error) {
                    toast.error(
                        `Failed to update Airlock for ${id}: ${error instanceof Error ? error.message : "Unknown error"}`
                    );
                    result.error++;
                }
            }
            invalidateTorrentQueries(currentAccount.id);
            return result;
        },
        {
            loading: "Updating Airlock...",
            success: (result) =>
                result.success === 0
                    ? ""
                    : `${result.airlocked ? "Added" : "Removed"} ${result.success} file(s) ${result.airlocked ? "to" : "from"} Airlock`,
            error: "Failed to update Airlock",
        }
    );

    const retryMutation = useToastMutation(
        async (fileIds: string[]) => {
            const results = await retryTorrentsWithCleanup(client, currentAccount.id, fileIds);
            let success = 0;
            for (const r of Object.values(results)) {
                if (r.success) success++;
                else toast.error(r.message);
            }
            return { success };
        },
        {
            loading: "Retrying files...",
            success: ({ success }) => (success > 0 ? `Retrying ${success} file(s)` : ""),
            error: "Failed to retry",
        }
    );

    return {
        deleteFiles,
        isDeleting: deleteMutation.isPending,
        retryMutation,
        airlockMutation,
        supportsAirlock: !!client.setAirlocked,
    };
}
