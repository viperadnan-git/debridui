import { CaretDownIcon, CheckIcon, FolderIcon, HardDrivesIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { invalidateTorrentQueries, removeTorrentWithCleanup } from "@/features/files/hooks/use-file-actions";
import { getFileHref } from "@/features/files/utils/file";
import type { AddonSource } from "@/lib/addons/types";
import type { DebridClient } from "@/lib/debrid/client";
import { cn } from "@/lib/utils";
import { type AddedSource, getAddedSourceKey, useAddedSourcesStore } from "@/stores/added-sources";

async function addToAccount(client: DebridClient, { magnet, url }: AddonSource): Promise<AddedSource> {
    if (magnet) {
        const result = (await client.addTorrent([magnet]))[magnet];
        if (!result.success) throw new Error(result.message);
        return { status: result.is_cached ? "ready" : "downloading", fileId: result.id?.toString() };
    }
    // No hash to add directly — hitting the play url makes the addon resolve it into the account
    const controller = new AbortController();
    await fetch(url as string, { mode: "no-cors", signal: controller.signal });
    controller.abort(); // headers are in, drop the body
    return { status: "ready" };
}

function useAddSource(source: AddonSource) {
    const { client, currentAccount } = useAuthGuaranteed();
    const key = getAddedSourceKey(currentAccount.id, source.magnet ?? source.url);
    const added = useAddedSourcesStore((state) => state[key]);
    const setAdded = (added?: AddedSource) => useAddedSourcesStore.setState({ [key]: added });

    const add = async () => {
        setAdded({ status: "adding" });
        try {
            setAdded(await addToAccount(client, source));
            invalidateTorrentQueries(currentAccount.id);
        } catch (error) {
            toast.error("Could not add the source", {
                description: error instanceof Error ? error.message : undefined,
            });
            setAdded(undefined);
        }
    };

    const remove = async () => {
        if (!added?.fileId) return;
        setAdded({ ...added, status: "removing" });
        try {
            await removeTorrentWithCleanup(client, currentAccount.id, added.fileId);
            invalidateTorrentQueries(currentAccount.id);
        } catch (error) {
            toast.error("Could not remove the source", {
                description: error instanceof Error ? error.message : undefined,
            });
            setAdded(added);
        }
    };

    return { added, add, remove };
}

// Small enough for a list row, with a touch area of 44px
const ADD_BUTTON = "relative h-8 shrink-0 before:absolute before:-inset-1.75";

/** Adds a source to the files of the debrid; after that it leads to the file */
export function AddSourceButton({ source, label }: { source: AddonSource; label: string }) {
    const { added, add, remove } = useAddSource(source);

    if (added?.fileId && added.status !== "removing") {
        const isReady = added.status === "ready";
        return (
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={<Button variant="secondary" size="sm" className={cn(ADD_BUTTON, "gap-1 px-2")} />}
                    aria-label={`${isReady ? "In your files" : "Downloading to your files"}: ${label}`}>
                    {isReady ? (
                        <CheckIcon weight="bold" className="text-green-800 dark:text-green-500" />
                    ) : (
                        <HardDrivesIcon />
                    )}
                    <CaretDownIcon weight="bold" className="size-3 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem render={<Link href={getFileHref(added.fileId)} />}>
                        <FolderIcon />
                        {isReady ? "Open in files" : "Follow the download"}
                    </DropdownMenuItem>
                    <DropdownMenuItem variant="destructive" onClick={remove}>
                        <TrashIcon />
                        Remove from files
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    }

    if (added?.status === "ready") {
        return (
            <span className="flex size-8 shrink-0 items-center justify-center text-green-800 dark:text-green-500">
                <CheckIcon weight="bold" className="size-4" role="img" aria-label="Added to your files" />
            </span>
        );
    }

    return (
        <Button
            variant="secondary"
            size="icon-sm"
            className={ADD_BUTTON}
            title="Add to your files"
            aria-label={`Add to your files: ${label}`}
            disabled={!!added}
            onClick={add}>
            {added ? <Spinner /> : <PlusIcon weight="bold" />}
        </Button>
    );
}
