"use client";

import { useCallback, useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ExplorerList } from "@/components/explorer-list";
import { ListPagination } from "@/components/list-pagination";
import { Button } from "@/components/ui/button";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { TouchSelectingContext } from "@/hooks/use-touch-select";
import { LinkContextMenu } from "./link-context-menu";
import { LinkRow, LinkRowSkeleton } from "./link-row";
import { LinkSelectionBar } from "./link-selection-bar";
import { useLinks } from "./links-provider";

export function LinkList() {
    const { currentAccount } = useAuthGuaranteed();
    const { downloads, isLoading, isError, isRefetching, refetch, currentPage, totalPages, setPage } = useLinks();

    // Selection state with account tracking to reset on account change
    const [selection, setSelection] = useState<{ accountId: string; ids: Set<string> }>({
        accountId: currentAccount.id,
        ids: new Set(),
    });

    // Reset selection if account changed (React-recommended pattern for derived state)
    if (selection.accountId !== currentAccount.id) {
        setSelection({ accountId: currentAccount.id, ids: new Set() });
    }

    const selectedIds = useMemo(
        () => (selection.accountId === currentAccount.id ? selection.ids : new Set<string>()),
        [selection, currentAccount.id]
    );

    const toggle = useCallback((id: string) => {
        setSelection((prev) => {
            const next = new Set(prev.ids);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return { ...prev, ids: next };
        });
    }, []);

    const clearAll = useCallback(() => setSelection((prev) => ({ ...prev, ids: new Set() })), []);

    // Selection state for current page
    const pageIds = useMemo(() => downloads.map((d) => d.id), [downloads]);

    const headerCheckboxState = useMemo(() => {
        if (pageIds.length === 0) return false;
        const selectedOnPage = pageIds.filter((id) => selectedIds.has(id));
        if (selectedOnPage.length === pageIds.length) return true;
        if (selectedOnPage.length > 0) return "indeterminate";
        return false;
    }, [pageIds, selectedIds]);

    const handleSelectAll = useCallback(
        (checked: boolean) => {
            setSelection((prev) => {
                const next = new Set(prev.ids);
                if (checked) {
                    for (const id of pageIds) next.add(id);
                } else {
                    for (const id of pageIds) next.delete(id);
                }
                return { ...prev, ids: next };
            });
        },
        [pageIds]
    );

    // Get selected downloads for bulk actions
    const selectedDownloads = useMemo(() => downloads.filter((d) => selectedIds.has(d.id)), [downloads, selectedIds]);

    return (
        <>
            <ExplorerList
                title="Downloads"
                currentPage={currentPage}
                isAllSelected={headerCheckboxState}
                onSelectAll={handleSelectAll}
                selectedCount={selectedDownloads.length}
                onRefresh={refetch}
                isRefreshing={isRefetching}>
                {isLoading ? (
                    <div className="bg-card">
                        {Array.from({ length: 10 }, (_, i) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                            <LinkRowSkeleton key={i} />
                        ))}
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
                    <EmptyState title="Couldn't load your downloads.">
                        <Button variant="secondary" size="sm" onClick={refetch}>
                            Try again
                        </Button>
                    </EmptyState>
                ) : (
                    <EmptyState title="No downloads yet. Paste a link above to unlock one." />
                )}
            </ExplorerList>

            {totalPages > 1 && !isLoading && (
                <ListPagination currentPage={currentPage} totalPages={totalPages} onPageChange={setPage} />
            )}

            <LinkSelectionBar
                selectedDownloads={selectedDownloads}
                onClearSelection={clearAll}
                isAllSelected={headerCheckboxState === true}
                onToggleAll={() => handleSelectAll(headerCheckboxState !== true)}
            />
        </>
    );
}
