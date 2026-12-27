"use client";

import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@/components/ui/pagination";
import { pageSlots } from "@/lib/utils/pagination";

interface ListPaginationProps {
    currentPage: number;
    /** Leave out when the service does not say; `hasMore` then decides if there is a next page */
    totalPages?: number;
    hasMore: boolean;
    onPageChange: (page: number) => void;
}

export function ListPagination({ currentPage, totalPages, hasMore, onPageChange }: ListPaginationProps) {
    const lastPage = totalPages === undefined && hasMore ? undefined : Math.max(totalPages ?? 1, currentPage);

    useHotkeys(
        [
            {
                hotkey: "Shift+N",
                callback: () => onPageChange(currentPage + 1),
                options: { enabled: currentPage !== lastPage },
            },
            { hotkey: "Shift+P", callback: () => onPageChange(currentPage - 1), options: { enabled: currentPage > 1 } },
        ],
        { requireReset: true }
    );

    if (lastPage === 1) return null;

    return (
        <Pagination className="mt-3">
            <PaginationContent className="w-full justify-between gap-0.5 sm:w-auto sm:gap-1">
                <PaginationItem>
                    <Button
                        variant="ghost"
                        className="max-md:h-11 max-sm:w-11"
                        disabled={currentPage === 1}
                        onClick={() => onPageChange(currentPage - 1)}>
                        <CaretLeftIcon weight="bold" data-icon="inline-start" />
                        <span className="max-sm:sr-only">Previous</span>
                    </Button>
                </PaginationItem>

                {/* As wide as five slots, so Next stays under the pointer from page to page */}
                <PaginationItem className="sm:min-w-49 max-md:sm:min-w-59">
                    <PaginationContent className="justify-center gap-0.5 sm:gap-1">
                        {pageSlots(currentPage, lastPage).map((page, index, slots) => (
                            <PaginationItem key={page ?? `after-${slots[index - 1]}`}>
                                {page === null ? (
                                    <PaginationEllipsis className="text-muted-foreground" />
                                ) : (
                                    <Button
                                        variant={page === currentPage ? "secondary" : "ghost"}
                                        aria-label={`Page ${page}`}
                                        aria-current={page === currentPage ? "page" : undefined}
                                        className="min-w-9 px-2 tabular-nums max-md:h-11 max-md:min-w-11 max-[22rem]:min-w-9"
                                        onClick={() => onPageChange(page)}>
                                        {page}
                                    </Button>
                                )}
                            </PaginationItem>
                        ))}
                    </PaginationContent>
                </PaginationItem>

                <PaginationItem>
                    <Button
                        variant="ghost"
                        className="max-md:h-11 max-sm:w-11"
                        disabled={currentPage === lastPage}
                        onClick={() => onPageChange(currentPage + 1)}>
                        <span className="max-sm:sr-only">Next</span>
                        <CaretRightIcon weight="bold" data-icon="inline-end" />
                    </Button>
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    );
}
