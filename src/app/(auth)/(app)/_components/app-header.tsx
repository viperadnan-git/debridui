"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { SearchButton } from "@/features/search/components/search-button";
import { cn } from "@/lib/utils";

// Pages whose artwork runs up behind the header
const ARTWORK_ROUTE = /^\/(movies|shows|title)\//;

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
        <header
            className={cn(
                "max-md:hidden sticky top-0 z-50 shrink-0 pt-safe text-foreground transition-colors duration-300",
                overArtwork ? "dark bg-linear-to-b from-black/70 to-transparent" : "bg-background"
            )}>
            <div className="flex h-12 items-center justify-between gap-4 px-4">
                <div className="flex items-center gap-2 min-w-0 overflow-hidden">
                    <SidebarTrigger className="-ml-1 shrink-0 hidden lg:inline-flex" />
                    <Breadcrumbs />
                </div>
                <SearchButton />
            </div>
        </header>
    );
}
