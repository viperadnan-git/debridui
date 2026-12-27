"use client";

import { useRef } from "react";
import { EmptyState } from "@/components/empty-state";
import { ExplorerList } from "@/components/explorer-list";
import { HighlightProvider } from "@/components/highlight";
import { PageHeader } from "@/components/layout/page-header";
import { ListPagination } from "@/components/list-pagination";
import { DebridLoadError } from "@/features/accounts/components/debrid-load-error";
import { useFileExplorer } from "@/features/files/hooks/use-file-explorer";
import { useSelectionStore } from "@/features/files/stores/selection";
import { TouchSelectingContext } from "@/hooks/use-touch-select";
import { AddContent } from "./add-content";
import { CacheCheckButton } from "./cache-check-button";
import { FileContextMenu } from "./file-context-menu";
import { FileListLoading } from "./file-list-item";
import { FileListRow } from "./file-list-row";
import { FileSearch } from "./file-search";
import { FileSelectionBar } from "./file-selection-bar";
import { QuickSettings } from "./quick-settings";
import { SortControls } from "./sort-controls";

export function FileExplorer() {
    const {
        files,
        query,
        isIdSearch,
        isLoading,
        isError,
        isRefetching,
        refetch,
        currentPage,
        totalPages,
        hasMore,
        setPage,
    } = useFileExplorer();

    const selectFiles = useSelectionStore((state) => state.selectFiles);
    const selectedCount = useSelectionStore(({ selected }) => files.filter(({ id }) => selected.has(id)).length);
    const isAllSelected = useSelectionStore(
        ({ selected }) => files.length > 0 && files.every(({ id }) => selected.get(id) === true)
    );

    const ids = files.map(({ id }) => id);
    const selectPage = (selected: boolean) => selectFiles(ids, selected);

    const lastToggled = useRef<string | null>(null);
    const handleToggleSelect = (id: string, selected: boolean, range: boolean) => {
        const from = range && lastToggled.current ? ids.indexOf(lastToggled.current) : -1;
        const to = ids.indexOf(id);
        lastToggled.current = id;
        selectFiles(from < 0 ? [id] : ids.slice(Math.min(from, to), Math.max(from, to) + 1), selected);
    };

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
                <FileSearch />
                <SortControls />
            </div>

            <ExplorerList
                title="Files"
                isAllSelected={isAllSelected || (selectedCount > 0 && "indeterminate")}
                onSelectAll={selectPage}
                selectedCount={selectedCount}
                currentPage={currentPage}
                onRefresh={() => refetch()}
                isRefreshing={isRefetching}>
                {files.length > 0 && !isLoading && (
                    <FileContextMenu files={files}>
                        <div>
                            <HighlightProvider value={isIdSearch ? "" : query}>
                                <TouchSelectingContext value={selectedCount > 0}>
                                    {files.map((file) => (
                                        <FileListRow
                                            key={file.id}
                                            file={file}
                                            autoExpand={isIdSearch}
                                            onToggleSelect={handleToggleSelect}
                                        />
                                    ))}
                                </TouchSelectingContext>
                            </HighlightProvider>
                        </div>
                    </FileContextMenu>
                )}
                {isLoading ? (
                    <FileListLoading />
                ) : (
                    files.length === 0 &&
                    (isError ? (
                        <DebridLoadError
                            title={query ? "Couldn’t search your files" : "Couldn’t load your files"}
                            onRetry={() => refetch()}
                        />
                    ) : (
                        <EmptyState
                            className="wrap-anywhere"
                            title={query ? `No files match “${query}”` : "No files yet. Paste a link above to add one."}
                        />
                    ))
                )}
            </ExplorerList>

            <ListPagination
                currentPage={currentPage}
                totalPages={totalPages}
                hasMore={hasMore}
                onPageChange={setPage}
            />

            <FileSelectionBar
                files={files}
                isAllSelected={isAllSelected}
                onToggleAll={() => selectPage(!isAllSelected)}
            />
        </AddContent>
    );
}
