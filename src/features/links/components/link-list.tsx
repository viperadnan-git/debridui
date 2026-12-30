"use client";

import { useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ExplorerList } from "@/components/explorer-list";
import { ListPagination } from "@/components/list-pagination";
import { SkeletonRepeat } from "@/components/skeletons";
import { DebridLoadError } from "@/features/accounts/components/debrid-load-error";
import { TouchSelectingContext } from "@/hooks/use-touch-select";
import { LinkContextMenu } from "./link-context-menu";
import { LinkRow, LinkRowSkeleton } from "./link-row";
import { LinkSelectionBar } from "./link-selection-bar";
import { useLinks } from "./links-provider";

export function LinkList() {
    const { downloads, isLoading, isError, isRefetching, refetch, currentPage, totalPages, hasMore, setPage } =
        useLinks();

    const [selectedIds, setSelectedIds] = useState(new Set<string>());

    const toggle = (id: string) =>
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (!next.delete(id)) next.add(id);
            return next;
        });

    const select = (ids: string[], checked: boolean) =>
        setSelectedIds((prev) => {
            const next = new Set(prev);
            for (const id of ids) {
                if (checked) next.add(id);
                else next.delete(id);
            }
            return next;
        });

    const selectedDownloads = downloads.filter((d) => selectedIds.has(d.id));
    const isAllSelected = downloads.length > 0 && selectedDownloads.length === downloads.length;
    const handleSelectAll = (checked: boolean) =>
        select(
            downloads.map((d) => d.id),
            checked
        );

    return (
        <>
            <ExplorerList
                title="Downloads"
                currentPage={currentPage}
                isAllSelected={isAllSelected || (selectedDownloads.length > 0 && "indeterminate")}
                onSelectAll={handleSelectAll}
                selectedCount={selectedDownloads.length}
                onRefresh={refetch}
                isRefreshing={isRefetching}>
                {isLoading ? (
                    <div className="bg-card">
                        <SkeletonRepeat count={10}>
                            <LinkRowSkeleton />
                        </SkeletonRepeat>
                    </div>
                ) : downloads.length > 0 ? (
                    <LinkContextMenu downloads={downloads}>
                        <div className="bg-card">
                            <TouchSelectingContext value={selectedDownloads.length > 0}>
                                {downloads.map((download) => (
                                    <LinkRow
                                        key={download.id}
                                        download={download}
                                        isSelected={selectedIds.has(download.id)}
                                        onToggleSelect={toggle}
                                    />
                                ))}
                            </TouchSelectingContext>
                        </div>
                    </LinkContextMenu>
                ) : isError ? (
                    <DebridLoadError title="Couldn’t load your downloads" onRetry={refetch} />
                ) : (
                    <EmptyState title="No downloads yet. Paste a link above to unlock one." />
                )}
            </ExplorerList>

            <ListPagination
                currentPage={currentPage}
                totalPages={totalPages}
                hasMore={hasMore}
                onPageChange={setPage}
            />

            <LinkSelectionBar
                selectedDownloads={selectedDownloads}
                onClearSelection={() => setSelectedIds(new Set())}
                onDeselect={(ids) => select(ids, false)}
                isAllSelected={isAllSelected}
                onToggleAll={() => handleSelectAll(!isAllSelected)}
            />
        </>
    );
}
