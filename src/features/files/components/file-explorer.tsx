"use client";

import { parseAsString, useQueryState } from "nuqs";
import { memo, useCallback, useMemo, useRef, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ExplorerList } from "@/components/explorer-list";
import { PageHeader } from "@/components/layout/page-header";
import { ListPagination } from "@/components/list-pagination";
import { Button } from "@/components/ui/button";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { useFileExplorer } from "@/features/files/hooks/use-file-explorer";
import { useSelectionStore } from "@/features/files/stores/selection";
import { loadSelectedFileNodes } from "@/features/files/utils/file";
import { usePageParam } from "@/hooks/use-page-param";
import { TouchSelectingContext } from "@/hooks/use-touch-select";
import { PAGE_SIZE } from "@/lib/constants";
import type { DebridFile } from "@/lib/debrid/types";
import { AddContent } from "./add-content";
import { CacheCheckButton } from "./cache-check-button";
import { FileContextMenu } from "./file-context-menu";
import { FileListLoading } from "./file-list-item";
import { FileListRow } from "./file-list-row";
import { FileSearch } from "./file-search";
import { FileSelectionBar } from "./file-selection-bar";
import { QuickSettings } from "./quick-settings";
import { SortControls } from "./sort-controls";

export const FileExplorer = memo(function FileExplorer() {
    const { files, isLoading, isError, isRefetching, refetch, currentPage, totalPages } = useFileExplorer();
    const { currentPage: page, setPage } = usePageParam();
    const [queryParam] = useQueryState("q", parseAsString.withDefault(""));
    const isIdSearch = queryParam.trim().startsWith("id:");

    const [searchResults, setSearchResults] = useState<DebridFile[] | null>(null);
    const [isSearching, setIsSearching] = useState(false);

    const selectedFileIds = useSelectionStore((state) => state.selectedFileIds);
    const selectAll = useSelectionStore((state) => state.selectAll);
    const clearAll = useSelectionStore((state) => state.clearAll);
    const selectFiles = useSelectionStore((state) => state.selectFiles);
    const { client, currentAccount } = useAuthGuaranteed();
    const lastToggled = useRef<string | null>(null);

    const handleSearchResults = useCallback((results: DebridFile[] | null, searching: boolean) => {
        setSearchResults(results);
        setIsSearching(searching);
    }, []);

    const searchTotalPages = Math.ceil((searchResults?.length ?? 0) / PAGE_SIZE);
    const shownPage = queryParam ? Math.max(1, Math.min(page, searchTotalPages)) : currentPage;
    const shownTotalPages = queryParam ? searchTotalPages : totalPages;

    const activeData = useMemo((): DebridFile[] => {
        if (!queryParam) return files;
        return searchResults?.slice((shownPage - 1) * PAGE_SIZE, shownPage * PAGE_SIZE) ?? [];
    }, [queryParam, searchResults, files, shownPage]);

    const handleSelectAll = useCallback(
        (checked: boolean) => {
            if (checked) {
                selectAll(activeData.map((file) => file.id));
            } else {
                clearAll();
            }
        },
        [activeData, selectAll, clearAll]
    );

    const handleToggleSelect = useCallback(
        (file: DebridFile, selected: boolean, range: boolean) => {
            const from = range ? activeData.findIndex(({ id }) => id === lastToggled.current) : -1;
            const to = activeData.findIndex(({ id }) => id === file.id);
            lastToggled.current = file.id;
            const rows = from < 0 ? [file] : activeData.slice(Math.min(from, to), Math.max(from, to) + 1);
            selectFiles(
                rows.map(({ id }) => id),
                selected
            );
            if (selected) loadSelectedFileNodes(rows, client, currentAccount.id);
        },
        [activeData, selectFiles, client, currentAccount.id]
    );

    const selectedCount = useMemo(
        () => activeData.reduce((n, file) => n + (selectedFileIds.has(file.id) ? 1 : 0), 0),
        [activeData, selectedFileIds]
    );

    const headerCheckboxState = useMemo(() => {
        if (activeData.length === 0 || selectedCount === 0) return false;
        return selectedCount === activeData.length ? true : "indeterminate";
    }, [activeData, selectedCount]);

    return (
        <AddContent
            header={
                <PageHeader
                    title="Files"
                    actions={
                        <>
                            <CacheCheckButton />
                            <QuickSettings />
                        </>
                    }
                />
            }>
            <div className="flex items-center gap-2">
                <FileSearch onSearchResults={handleSearchResults} />
                <SortControls />
            </div>

            <ExplorerList
                title="Files"
                isAllSelected={headerCheckboxState}
                onSelectAll={handleSelectAll}
                selectedCount={selectedCount}
                currentPage={shownPage}
                onRefresh={() => refetch()}
                isRefreshing={isRefetching}>
                {activeData.length > 0 && !isSearching && (
                    <FileContextMenu files={activeData}>
                        <div>
                            <TouchSelectingContext value={selectedCount > 0}>
                                {activeData.map((file) => (
                                    <FileListRow
                                        key={file.id}
                                        file={file}
                                        autoExpand={isIdSearch}
                                        onToggleSelect={handleToggleSelect}
                                    />
                                ))}
                            </TouchSelectingContext>
                        </div>
                    </FileContextMenu>
                )}
                {isLoading || isSearching ? (
                    <FileListLoading />
                ) : (
                    activeData.length === 0 &&
                    (isError && !queryParam ? (
                        <EmptyState title="Couldn't load your files.">
                            <Button variant="secondary" size="sm" onClick={() => refetch()}>
                                Try again
                            </Button>
                        </EmptyState>
                    ) : (
                        <EmptyState
                            className="wrap-anywhere"
                            title={
                                queryParam
                                    ? `No files match “${queryParam}”`
                                    : "No files yet. Paste a link above to add one."
                            }
                        />
                    ))
                )}
            </ExplorerList>

            {!isSearching && !isLoading && shownTotalPages > 1 && (
                <ListPagination currentPage={shownPage} totalPages={shownTotalPages} onPageChange={setPage} />
            )}

            <FileSelectionBar
                files={activeData}
                isAllSelected={headerCheckboxState === true}
                onToggleAll={() => handleSelectAll(headerCheckboxState !== true)}
            />
        </AddContent>
    );
});
