"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import {
    Breadcrumb,
    BreadcrumbEllipsis,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Routes with dynamic [slug] that should show singular label and hide the slug
const DETAIL_ROUTES: Record<string, string> = {
    movies: "Movie",
    shows: "TV Show",
    people: "People",
    discover: "Discover",
};

// Static route labels
const ROUTE_LABELS: Record<string, string> = {
    dashboard: "Dashboard",
    files: "Files",
    settings: "Settings",
    debrid: "Debrid",
    addons: "Addons",
    search: "Search",
    help: "Help",
    links: "Links",
    tmdb: "TMDB",
    data: "Data & backup",
};

const formatSegment = (segment: string): string => {
    return segment
        .replace(/-/g, " ")
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};

const ITEMS_TO_DISPLAY = 3;

type Crumb = { label: string; href: string | null };

function getCrumbs(pathname: string): Crumb[] {
    const segments = pathname.split("/").filter(Boolean);

    if (segments.length === 0 || pathname === "/dashboard") {
        return [{ label: "Home", href: null }];
    }

    const breadcrumbs: Crumb[] = [{ label: "Home", href: "/dashboard" }];

    // Detail pages: /movies/[slug] (len 2), /discover/addon/[slug] (len 3)
    const isDetailPage =
        (segments.length === 2 && segments[0] in DETAIL_ROUTES) ||
        (segments[0] === "discover" && segments[1] === "addon" && segments.length === 3);

    for (let i = 0; i < segments.length; i++) {
        const segment = segments[i];

        // Skip dashboard in path
        if (segment === "dashboard") continue;

        // For detail pages, skip the slug segment and use singular label
        if (isDetailPage) {
            if (i === 0) {
                breadcrumbs.push({ label: DETAIL_ROUTES[segment], href: null });
            }
            // Skip the slug (i === 1)
            continue;
        }

        // Regular segment
        const href = `/${segments.slice(0, i + 1).join("/")}`;
        const label = ROUTE_LABELS[segment] || formatSegment(segment);
        const isLast = i === segments.length - 1;

        breadcrumbs.push({ label, href: isLast ? null : href });
    }

    return breadcrumbs;
}

export function Breadcrumbs() {
    const pathname = usePathname();
    const items = getCrumbs(pathname);

    const showEllipsis = items.length > ITEMS_TO_DISPLAY;
    const hiddenItems = showEllipsis ? items.slice(1, -(ITEMS_TO_DISPLAY - 1)) : [];
    const tailItems = showEllipsis ? items.slice(-(ITEMS_TO_DISPLAY - 1)) : items.slice(1);

    return (
        <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap">
                <BreadcrumbItem>
                    {items.length === 1 ? (
                        <BreadcrumbPage>{items[0].label}</BreadcrumbPage>
                    ) : (
                        <BreadcrumbLink render={<Link href={items[0].href ?? "/dashboard"}>{items[0].label}</Link>} />
                    )}
                </BreadcrumbItem>
                {tailItems.length > 0 && <BreadcrumbSeparator />}
                {showEllipsis && (
                    <>
                        <BreadcrumbItem>
                            <DropdownMenu>
                                <DropdownMenuTrigger className="flex items-center gap-1" aria-label="Toggle menu">
                                    <BreadcrumbEllipsis className="size-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start">
                                    {hiddenItems.map((item) => (
                                        <DropdownMenuItem
                                            key={item.href ?? item.label}
                                            render={<Link href={item.href ?? "#"}>{item.label}</Link>}
                                        />
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                    </>
                )}
                {tailItems.map((item, index, arr) => (
                    <Fragment key={item.href ?? item.label}>
                        <BreadcrumbItem>
                            {item.href ? (
                                <BreadcrumbLink render={<Link href={item.href}>{item.label}</Link>} />
                            ) : (
                                <BreadcrumbPage>{item.label}</BreadcrumbPage>
                            )}
                        </BreadcrumbItem>
                        {index < arr.length - 1 && <BreadcrumbSeparator />}
                    </Fragment>
                ))}
            </BreadcrumbList>
        </Breadcrumb>
    );
}
