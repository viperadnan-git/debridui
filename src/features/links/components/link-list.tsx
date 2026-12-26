"use client";

import { LinkBreakIcon } from "@phosphor-icons/react";
import { useCallback, useMemo, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ListPagination } from "@/components/list-pagination";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { TouchSelectingContext } from "@/hooks/use-touch-select";
import { LinkContextMenu } from "./link-context-menu";
import { LinkRow, LinkRowSkeleton } from "./link-row";
import { LinkSelectionBar } from "./link-selection-bar";
import { useLinks } from "./links-provider";

export function LinkList() {
    const { currentAccount } = useAuthGuaranteed();
    const { downloads, isLoading, currentPage, totalPages, setPage } = useLinks();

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

    if (isLoading) {
        return (
            <Card className="-mx-4 gap-0 rounded-none py-0 md:mx-0 md:rounded-4xl">
                {[1, 2, 3].map((i) => (
                    <LinkRowSkeleton key={i} />
                ))}
            </Card>
        );
    }

    if (downloads.length === 0 && currentPage === 1) {
        return (
            <EmptyState
                icon={<LinkBreakIcon weight="bold" />}
                title="No downloads yet"
                description="Add links above to unlock and download files from supported hosters"
            />
        );
    }

    return (
        <>
            <Card className="-mx-4 gap-0 rounded-none py-0 md:mx-0 md:rounded-4xl">
                {/* Header with select all */}
                <div className="flex items-center gap-3 px-3 py-2.5 border-b border-border/50 bg-muted/20">
                    <Checkbox
                        checked={headerCheckboxState === true}
                        indeterminate={headerCheckboxState === "indeterminate"}
                        onCheckedChange={handleSelectAll}
                        aria-label="Select all downloads on this page"
                        className="mobile-touch:hidden"
                    />
                    <span className="text-xs text-muted-foreground">
                        {selectedIds.size > 0
                            ? `${selectedIds.size} selected`
                            : `${downloads.length} download${downloads.length !== 1 ? "s" : ""}`}
                    </span>
                    {totalPages > 1 && (
                        <span className="text-xs text-muted-foreground ml-auto">
                            Page {currentPage} of {totalPages}
                        </span>
                    )}
                </div>

                <LinkContextMenu downloads={downloads}>
                    <div>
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
            </Card>

            {/* Pagination */}
            {totalPages > 1 && (
                <ListPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    className="mt-4"
                />
            )}

            {/* Bulk actions drawer */}
            <LinkSelectionBar
                selectedDownloads={selectedDownloads}
                onClearSelection={clearAll}
                isAllSelected={headerCheckboxState === true}
                onToggleAll={() => handleSelectAll(headerCheckboxState !== true)}
            />
        </>
    );
}
