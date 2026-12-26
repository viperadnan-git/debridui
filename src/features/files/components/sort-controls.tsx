"use client";

import { ArrowsDownUpIcon, CaretDownIcon, CaretUpIcon } from "@phosphor-icons/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { SORT_OPTIONS } from "@/features/files/utils/file";

export function SortControls() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const sortBy = searchParams.get("sort_by") || "date";
    const sortOrder = (searchParams.get("sort_order") as "asc" | "desc") || "desc";
    const isDefault = sortBy === "date" && sortOrder === "desc";
    const currentLabel = SORT_OPTIONS.find((o) => o.value === sortBy)?.label ?? "Sort";

    const searchParamsString = searchParams.toString();
    const updateURLParams = useCallback(
        (newSortBy: string, newSortOrder: "asc" | "desc") => {
            const params = new URLSearchParams(searchParamsString);
            params.set("sort_by", newSortBy);
            params.set("sort_order", newSortOrder);
            params.delete("page");
            router.push(`${pathname}?${params.toString()}`);
        },
        [searchParamsString, pathname, router]
    );

    const handleSortChange = (newSortBy: string) => updateURLParams(newSortBy, sortOrder);
    const handleOrderChange = () => updateURLParams(sortBy, sortOrder === "asc" ? "desc" : "asc");

    return (
        <>
            {/* Mobile: compact dropdown trigger */}
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="secondary"
                            size="icon"
                            aria-label={`Sort: ${currentLabel}, ${sortOrder === "asc" ? "ascending" : "descending"}`}
                            className="sm:hidden relative group bg-input/50 hover:bg-input aria-expanded:bg-input">
                            <ArrowsDownUpIcon
                                weight="bold"
                                className="size-4 transition-transform duration-300 group-aria-expanded:rotate-180"
                            />
                            {!isDefault && (
                                <span
                                    aria-hidden
                                    className="absolute top-1 right-1 size-1.5 rounded-full bg-primary animate-in fade-in-0 zoom-in-50 duration-200"
                                />
                            )}
                        </Button>
                    }
                />
                <DropdownMenuContent align="end" sideOffset={6} className="w-44">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Sort this page by</DropdownMenuLabel>
                        <DropdownMenuRadioGroup value={sortBy} onValueChange={handleSortChange}>
                            {SORT_OPTIONS.map((option) => (
                                <DropdownMenuRadioItem closeOnClick key={option.value} value={option.value}>
                                    {option.label}
                                </DropdownMenuRadioItem>
                            ))}
                        </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Order</DropdownMenuLabel>
                        <DropdownMenuRadioGroup
                            value={sortOrder}
                            onValueChange={(v) => updateURLParams(sortBy, v as "asc" | "desc")}>
                            <DropdownMenuRadioItem closeOnClick value="desc">
                                <CaretDownIcon weight="bold" className="text-muted-foreground" />
                                Descending
                            </DropdownMenuRadioItem>
                            <DropdownMenuRadioItem closeOnClick value="asc">
                                <CaretUpIcon weight="bold" className="text-muted-foreground" />
                                Ascending
                            </DropdownMenuRadioItem>
                        </DropdownMenuRadioGroup>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Desktop: inline Select + direction toggle */}
            <div className="hidden sm:flex items-center gap-2 shrink-0">
                <Select items={SORT_OPTIONS} value={sortBy} onValueChange={(value) => value && handleSortChange(value)}>
                    <SelectTrigger className="w-[180px]" aria-label="Sort by">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel>Sort this page</SelectLabel>
                            {SORT_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
                <Button
                    variant="secondary"
                    size="icon"
                    onClick={handleOrderChange}
                    aria-label={`Order: ${sortOrder === "asc" ? "ascending" : "descending"}`}
                    className="overflow-hidden bg-input/50 hover:bg-input">
                    <span key={sortOrder} className="inline-flex animate-in fade-in-0 zoom-in-90 duration-200">
                        {sortOrder === "desc" ? (
                            <CaretDownIcon weight="bold" className="size-4" />
                        ) : (
                            <CaretUpIcon weight="bold" className="size-4" />
                        )}
                    </span>
                </Button>
            </div>
        </>
    );
}
