"use client";

import {
    CheckCircleIcon,
    CloudCheckIcon,
    CopyIcon,
    FileArrowUpIcon,
    MinusCircleIcon,
    QuestionIcon,
    XIcon,
} from "@phosphor-icons/react";
import { memo, useCallback, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { EXPLORER_CHECKBOX } from "@/components/explorer-list";
import { LinkBox } from "@/components/link-box";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerDescription,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/components/ui/drawer";
import { InputGroupButton } from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useCacheCheck } from "@/features/files/hooks/use-cache-check";
import { invalidateTorrentQueries } from "@/features/files/hooks/use-file-actions";
import { useIsMobile } from "@/hooks/use-mobile";
import type { CacheCheckResult, OperationResult } from "@/lib/debrid/types";
import { cn, formatAccountType, formatSize, getTextFromClipboard } from "@/lib/utils";
import { toInfoHash, torrentFileInfoHash } from "@/lib/utils/infohash";
import { buildAddPayload } from "@/lib/utils/torrent-payload";

const TORRENT_ACCEPT = { "application/x-bittorrent": [".torrent"] };

/** `source` is the original input, forwarded only for items not known to be cached. */
type Row = { label: string; hash: string; source: File | string };

/** Magnets carry their name in `dn`, which reads better than the raw URI. */
const magnetLabel = (uri: string) => {
    try {
        // Malformed or non-UTF-8 escapes throw; a label is not worth losing the paste over
        return new URL(uri).searchParams.get("dn") || uri;
    } catch {
        return uri;
    }
};

/**
 * Opt-in cache lookup: paste magnets or pick .torrent files, see what the service holds, add only
 * the wanted ones. Checking sends infohashes alone; .torrent files are read locally.
 */
export function CacheCheckPanel({
    open,
    onOpenChange,
    onClosed,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** The closing animation has ended */
    onClosed: () => void;
}) {
    const isMobile = useIsMobile();
    const { client, currentAccount } = useAuthGuaranteed();

    const [rows, setRows] = useState<Row[]>([]);
    const [draft, setDraft] = useState("");
    const [manual, setManual] = useState<Map<string, boolean>>(() => new Map());
    const [isAdding, setIsAdding] = useState(false);
    const [confirming, setConfirming] = useState(false);

    const { results, isNative, isChecking, pendingCount, failed, retry, run } = useCacheCheck(
        useMemo(() => rows.map((row) => row.hash), [rows])
    );
    const isCached = (row: Row) => !!results.get(row.hash)?.cached;
    const cachedCount = rows.filter(isCached).length;

    /** Cached rows start selected; an explicit tick or untick outranks that from then on. */
    const isSelected = (row: Row) => manual.get(row.hash) ?? isCached(row);

    const picked = rows.filter(isSelected);
    const uncachedPicked = picked.filter((row) => !isCached(row));

    const toggle = useCallback((hash: string, next: boolean) => {
        setManual((prev) => new Map(prev).set(hash, next));
    }, []);

    const remove = useCallback((hash: string) => {
        setRows((prev) => prev.filter((row) => row.hash !== hash));
        setManual((prev) => {
            if (!prev.has(hash)) return prev;
            const next = new Map(prev);
            next.delete(hash);
            return next;
        });
    }, []);

    const addRows = (incoming: Row[]) =>
        setRows((prev) => {
            const seen = new Set(prev.map((row) => row.hash));
            const fresh = incoming.filter((row) => !seen.has(row.hash) && seen.add(row.hash));
            return fresh.length ? [...prev, ...fresh] : prev;
        });

    /** Accepts one or many magnets or hashes, one per line. */
    const submitDraft = (text: string) => {
        // Split on lines, not whitespace: a magnet's `dn` may contain literal spaces
        const candidates = text
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
        const accepted = candidates.flatMap((uri) => {
            const hash = toInfoHash(uri);
            return hash ? [{ label: magnetLabel(uri), hash, source: uri }] : [];
        });

        const rejected = candidates.length - accepted.length;
        if (rejected) toast.error(`${rejected} entr${rejected === 1 ? "y isn't" : "ies aren't"} a magnet link or hash`);

        addRows(accepted);
        if (accepted.length) setDraft("");
    };

    const {
        getRootProps,
        getInputProps,
        isDragActive,
        open: openFilePicker,
    } = useDropzone({
        accept: TORRENT_ACCEPT,
        maxFiles: 100,
        noClick: true,
        noKeyboard: true,
        // The page behind adds what is dropped on it; here it is only checked
        noDragEventsBubbling: true,
        onDrop: async (files) => {
            let hashed: { file: File; hash: string | null }[];
            try {
                hashed = await Promise.all(
                    files.map(async (file) => ({ file, hash: await torrentFileInfoHash(file) }))
                );
            } catch (error) {
                // Distinct from an unreadable file
                toast.error(error instanceof Error ? error.message : "Couldn't read those files");
                return;
            }

            addRows(hashed.flatMap(({ file, hash }) => (hash ? [{ label: file.name, hash, source: file }] : [])));

            const unreadable = hashed.filter(({ hash }) => !hash).length;
            if (unreadable) toast.error(`${unreadable} file${unreadable === 1 ? "" : "s"} isn't a readable torrent`);
        },
    });

    const commit = async (picked: Row[]) => {
        if (!picked.length) return;

        setIsAdding(true);
        const toastId = toast.loading(`Adding ${picked.length} item${picked.length === 1 ? "" : "s"}`);
        try {
            const { uris, files } = buildAddPayload(
                picked.map((row) => ({ hash: row.hash, cached: isCached(row), source: row.source }))
            );

            const outcomes: Record<string, OperationResult> = {};
            if (uris.length) Object.assign(outcomes, await client.addTorrent(uris));
            if (files.length) Object.assign(outcomes, await client.uploadTorrentFiles(files));

            const failed = Object.entries(outcomes).filter(([, status]) => !status.success);
            for (const [name, status] of failed) toast.error(`${name}: ${status.message}`);

            const added = Object.keys(outcomes).length - failed.length;
            if (!added) {
                toast.error("Nothing was added", { id: toastId });
                return;
            }

            toast.success(`Added ${added} item${added === 1 ? "" : "s"}`, { id: toastId });
            invalidateTorrentQueries(currentAccount.id);
            onOpenChange(false);
        } catch (error) {
            toast.error("Failed to add", { id: toastId });
            console.error(error);
        } finally {
            setIsAdding(false);
        }
    };

    const service = formatAccountType(currentAccount.type);

    const summary = isChecking
        ? "Checking…"
        : failed
          ? "The check didn't finish"
          : results.size
            ? `${cachedCount} of ${rows.length} cached`
            : `${rows.length} to check`;

    const canCheck = !isNative && !failed && pendingCount > 0;

    return (
        // React passes drops on the panel up to here, though it is drawn elsewhere on the page
        <div {...getRootProps()} className="contents">
            <ConfirmDialog
                open={confirming}
                onOpenChange={setConfirming}
                title={`Add ${uncachedPicked.length} uncached torrent${uncachedPicked.length === 1 ? "" : "s"}?`}
                description="Anything not confirmed cached is sent as you supplied it, trackers included, so the service can find peers — that announce is what a private tracker counts as a snatch. Only confirmed-cached items are stripped to a bare hash."
                confirmText={`Add ${picked.length} anyway`}
                onConfirm={() => commit(picked)}
            />

            <Drawer
                open={open}
                onOpenChange={onOpenChange}
                onOpenChangeComplete={(isOpen) => !isOpen && onClosed()}
                swipeDirection={isMobile ? "down" : "right"}
                showSwipeHandle={isMobile}>
                <DrawerContent className="data-[swipe-axis=x]:sm:[--drawer-content-width:28rem]">
                    <DrawerHeader className="gap-1.5 px-5 pt-5 pr-14 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
                        <DrawerTitle>Check cache</DrawerTitle>
                        <DrawerDescription className="text-pretty">
                            See what {service} already has before you add it. Only the hash is sent, and your trackers
                            are never contacted.
                        </DrawerDescription>
                    </DrawerHeader>
                    <DrawerClose
                        render={
                            <Button
                                variant="secondary"
                                size="icon-sm"
                                className="absolute top-4 right-4 max-md:not-focus-visible:sr-only"
                            />
                        }>
                        <XIcon weight="bold" />
                        <span className="sr-only">Close</span>
                    </DrawerClose>

                    <div className="shrink-0 p-4">
                        <input {...getInputProps()} />
                        <LinkBox
                            aria-label="Magnet links or hashes to check"
                            placeholder="Paste magnet links or hashes, one per line"
                            value={draft}
                            onChange={setDraft}
                            onPasteClick={async () => {
                                const text = await getTextFromClipboard();
                                if (text) submitDraft(text);
                            }}
                            onSubmit={() => submitDraft(draft)}
                            submitLabel={isNative ? "Check" : "Add to list"}
                            canSubmit={!!draft.trim()}
                            isSubmitting={false}>
                            <InputGroupButton
                                size="sm"
                                variant="outline"
                                onClick={openFilePicker}
                                aria-label="Choose torrent files">
                                <FileArrowUpIcon />
                                Torrent
                            </InputGroupButton>
                        </LinkBox>
                    </div>

                    {rows.length ? (
                        <>
                            <div className="flex h-10 shrink-0 items-center gap-2 border-y border-border/50 bg-muted/20 px-5 text-sm text-muted-foreground tabular-nums">
                                {isChecking && <Spinner />}
                                <span role="status" className={cn(failed && !isChecking && "text-destructive")}>
                                    {summary}
                                </span>
                                {failed && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        disabled={isChecking || !pendingCount}
                                        onClick={retry}
                                        className="-mr-2 ml-auto">
                                        Retry
                                    </Button>
                                )}
                            </div>
                            <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                                {rows.map((row) => (
                                    <CacheRow
                                        key={row.hash}
                                        row={row}
                                        result={results.get(row.hash)}
                                        selected={isSelected(row)}
                                        onToggle={toggle}
                                        onRemove={remove}
                                    />
                                ))}
                            </ul>
                            <DrawerFooter className="flex-row border-t border-border/50 p-4 *:flex-1 max-md:*:h-11">
                                {canCheck && (
                                    <Button
                                        variant={picked.length ? "secondary" : "default"}
                                        size="lg"
                                        disabled={isChecking}
                                        onClick={run}>
                                        Check {pendingCount}
                                    </Button>
                                )}
                                {(isNative || results.size > 0) && (
                                    <Button
                                        size="lg"
                                        disabled={isAdding || !picked.length}
                                        onClick={() => (uncachedPicked.length ? setConfirming(true) : commit(picked))}>
                                        {isAdding && <Spinner />}
                                        {picked.length
                                            ? `Add ${picked.length} to ${service}`
                                            : "Select torrents to add"}
                                    </Button>
                                )}
                            </DrawerFooter>
                        </>
                    ) : (
                        <EmptyState
                            className="px-8 pt-4 pb-10"
                            icon={<CloudCheckIcon />}
                            title="Nothing to check yet"
                            description={
                                isNative
                                    ? "Paste links or choose .torrent files above. Cached torrents are ready as soon as you add them."
                                    : `${service} has no cache lookup. Checking adds each torrent without its trackers, sees whether it is complete, then removes it.`
                            }
                        />
                    )}

                    {isDragActive && (
                        <div className="pointer-events-none absolute inset-2 z-10 flex items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-brand bg-popover/95 text-sm font-medium">
                            <FileArrowUpIcon className="size-5 text-brand-text" />
                            Drop .torrent files to check
                        </div>
                    )}
                </DrawerContent>
            </Drawer>
        </div>
    );
}

function CacheStatus({ result }: { result: CacheCheckResult }) {
    if (result.cached)
        return (
            <span className="flex items-center gap-1 font-medium text-green-800 dark:text-green-400">
                <CheckCircleIcon className="size-3.5" />
                Cached
            </span>
        );
    if (result.unknown)
        return (
            <span className="flex items-center gap-1 text-amber-800 dark:text-amber-400">
                <QuestionIcon className="size-3.5" />
                No answer
            </span>
        );
    return (
        <span className="flex items-center gap-1">
            <MinusCircleIcon className="size-3.5" />
            Not cached
        </span>
    );
}

const CacheRow = memo(function CacheRow({
    row,
    result,
    selected,
    onToggle,
    onRemove,
}: {
    row: Row;
    result?: CacheCheckResult;
    selected: boolean;
    onToggle: (hash: string, next: boolean) => void;
    onRemove: (hash: string) => void;
}) {
    const size = Number(result?.filesize ?? 0);
    const name = result?.filename || row.label;

    return (
        <li className="relative flex items-start gap-3 border-b border-border/50 py-3 pr-3 pl-5 transition-colors last:border-b-0 hover:bg-foreground/5">
            <Checkbox
                id={row.hash}
                checked={selected}
                onCheckedChange={(next) => onToggle(row.hash, next)}
                className={cn("mt-0.5", EXPLORER_CHECKBOX)}
            />
            <div className="min-w-0 flex-1 space-y-1">
                {/* Stretched over the row, so all of it but the buttons toggles */}
                <label
                    htmlFor={row.hash}
                    title={name}
                    className="line-clamp-2 cursor-pointer text-sm leading-5 wrap-anywhere after:absolute after:inset-0">
                    {name}
                </label>
                <div className="flex h-5 items-center gap-3 text-xs text-muted-foreground tabular-nums">
                    {result && <CacheStatus result={result} />}
                    {size > 0 && <span>{formatSize(size)}</span>}
                    <Button
                        variant="ghost"
                        size="xs"
                        title={row.hash}
                        aria-label={`Copy the hash of ${name}`}
                        onClick={() => {
                            navigator.clipboard.writeText(row.hash);
                            toast.success("Hash copied");
                        }}
                        className="z-1 -ml-2 font-normal text-muted-foreground">
                        <CopyIcon />
                        {row.hash.slice(0, 8)}
                    </Button>
                </div>
            </div>
            <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onRemove(row.hash)}
                aria-label={`Remove ${name}`}
                className="z-1 text-muted-foreground max-md:size-11">
                <XIcon weight="bold" />
            </Button>
        </li>
    );
});
