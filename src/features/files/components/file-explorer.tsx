"use client";

import { useSearchParams } from "next/navigation";
import { memo, useCallback, useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ListPagination } from "@/components/list-pagination";
import { Button } from "@/components/ui/button";
import { useFileExplorer } from "@/features/files/hooks/use-file-explorer";
import { TouchSelectingContext } from "@/features/files/hooks/use-touch-select";
import { useSelectionStore } from "@/features/files/stores/selection";
import { PAGE_SIZE } from "@/lib/constants";
import type { DebridFile } from "@/lib/debrid/types";
import { AddContent } from "./add-content";
import { CacheCheckButton } from "./cache-check-button";
import { FileContextMenu } from "./file-context-menu";
import { FileList, FileListBody, FileListEmpty, FileListLoading } from "./file-list";
import { FileListHeader } from "./file-list-header";
import { FileListRow } from "./file-list-row";
import { FileSearch } from "./file-search";
import { FileSelectionBar } from "./file-selection-bar";
import { QuickSettings } from "./quick-settings";
import { SortControls } from "./sort-controls";

export const FileExplorer = memo(function FileExplorer() {
    const { files, isLoading, isError, isRefetching, refetch, currentPage, totalPages, setPage } = useFileExplorer();
    const searchParams = useSearchParams();
    const queryParam = searchParams.get("q") || "";
    const isIdSearch = queryParam.trim().startsWith("id:");

    const [searchResults, setSearchResults] = useState<DebridFile[] | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [searchPage, setSearchPage] = useState(1);

    const selectedFileIds = useSelectionStore((state) => state.selectedFileIds);
    const selectAll = useSelectionStore((state) => state.selectAll);
    const clearAll = useSelectionStore((state) => state.clearAll);

    const handleSearchResults = useCallback((results: DebridFile[] | null, searching: boolean) => {
        setSearchResults(results);
        setIsSearching(searching);
        setSearchPage(1); // Reset to first page on new search
    }, []);

    const activeData = useMemo((): DebridFile[] => {
        if (!queryParam) return files;
        if (!searchResults) return [];

        const startIndex = (searchPage - 1) * PAGE_SIZE;
        const endIndex = startIndex + PAGE_SIZE;
        return searchResults.slice(startIndex, endIndex);
    }, [queryParam, searchResults, files, searchPage]);

    const searchTotalPages = useMemo(() => {
        if (!searchResults) return 0;
        return Math.ceil(searchResults.length / PAGE_SIZE);
    }, [searchResults]);

    const handleSelectAll = useCallback(
        (checked: boolean | "indeterminate") => {
            if (checked) {
                selectAll(activeData.map((file) => file.id));
            } else {
                clearAll();
            }
        },
        [activeData, selectAll, clearAll]
    );

    const selectedCount = useMemo(
        () => activeData.reduce((n, file) => n + (selectedFileIds.has(file.id) ? 1 : 0), 0),
        [activeData, selectedFileIds]
    );

    const headerCheckboxState = useMemo(() => {
        if (activeData.length === 0 || selectedCount === 0) return false;
        return selectedCount === activeData.length ? true : "indeterminate";
    }, [activeData, selectedCount]);

    const handlePageChange = useCallback(
        (page: number) => {
            if (page === currentPage) return;
            window.scrollTo(0, 0);
            setPage(page);
        },
        [currentPage, setPage]
    );

    const handleSearchPageChange = useCallback(
        (page: number) => {
            if (page === searchPage) return;
            window.scrollTo(0, 0);
            setSearchPage(page);
        },
        [searchPage]
    );

    return (
        <div className="pb-24 max-md:-mx-1 md:mx-auto md:w-full md:max-w-4xl">
            <div className="flex flex-col gap-3 md:gap-4">
                <PageHeader
                    title="File Explorer"
                    primaryAction={
                        <>
                            <CacheCheckButton />
                            <QuickSettings />
                        </>
                    }
                />
                <AddContent />

                <div className="flex items-center gap-2">
                    <FileSearch onSearchResults={handleSearchResults} />
                    <SortControls />
                </div>

                <FileList className="max-md:-mx-3">
                    <FileListHeader
                        isAllSelected={headerCheckboxState}
                        onSelectAll={handleSelectAll}
                        selectedCount={selectedCount}
                        currentPage={queryParam ? searchPage : currentPage}
                        onRefresh={() => refetch()}
                        isRefreshing={isRefetching}
                    />
                    <FileListBody>
                        {activeData.length > 0 && !isSearching && (
                            <FileContextMenu files={activeData}>
                                <div>
                                    <TouchSelectingContext value={selectedCount > 0}>
                                        {activeData.map((file) => (
                                            <FileListRow key={file.id} file={file} autoExpand={isIdSearch} />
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
                                <FileListEmpty message="Couldn't load your files.">
                                    <Button variant="secondary" size="sm" onClick={() => refetch()}>
                                        Try again
                                    </Button>
                                </FileListEmpty>
                            ) : (
                                <FileListEmpty
                                    message={
                                        queryParam
                                            ? `No files match “${queryParam}”`
                                            : "No files yet. Paste a link above to add one."
                                    }
                                />
                            ))
                        )}
                    </FileListBody>
                </FileList>

                {!isSearching && !isLoading && (
                    <>
                        {queryParam && searchTotalPages > 1 && (
                            <ListPagination
                                currentPage={searchPage}
                                totalPages={searchTotalPages}
                                onPageChange={handleSearchPageChange}
                                disabled={isLoading}
                            />
                        )}
                        {!queryParam && totalPages > 1 && (
                            <ListPagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                                disabled={isLoading}
                            />
                        )}
                    </>
                )}

                <FileSelectionBar
                    files={activeData}
                    isAllSelected={headerCheckboxState === true}
                    onToggleAll={() => handleSelectAll(headerCheckboxState !== true)}
                />
            </div>
        </div>
    );
});
