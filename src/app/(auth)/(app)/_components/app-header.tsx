"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { SearchButton } from "@/features/search/components/search-button";
import { cn } from "@/lib/utils";

// Pages whose artwork runs up behind the header
const ARTWORK_ROUTE = /^\/(movies|shows|title|people)\/|^\/(dashboard|search)$/;

/** Tablet and desktop only; phones use `MobileChrome` */
export function AppHeader() {
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const overArtwork = ARTWORK_ROUTE.test(pathname) && !scrolled;

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 80);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header className="max-md:hidden sticky top-0 z-50 shrink-0 pt-safe">
            {/* Two layers, as a gradient cannot transition to a colour */}
            <div aria-hidden className="absolute inset-0 bg-linear-to-b from-black/70 to-transparent" />
            <div
                aria-hidden
                className={cn(
                    "absolute inset-0 bg-background transition-opacity duration-300",
                    overArtwork && "opacity-0"
                )}
            />
            <div
                className={cn(
                    "relative flex h-12 items-center justify-between gap-4 px-4 text-foreground transition-colors duration-300",
                    overArtwork && "dark"
                )}>
                <div className="flex items-center gap-2 min-w-0 overflow-hidden">
                    <Breadcrumbs />
                </div>
                {/* The Search page has the field itself */}
                {pathname !== "/search" && <SearchButton />}
            </div>
        </header>
    );
}
