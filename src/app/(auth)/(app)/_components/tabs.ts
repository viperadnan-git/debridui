import { FolderIcon, HouseIcon, LinkIcon, MagnifyingGlassIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";

interface Tab {
    label: string;
    href: string;
    /** Null shows the user's avatar */
    icon: PhosphorIcon | null;
    /** Weight when active; line drawings have no solid version worth showing */
    solid?: "fill" | "bold";
    owns?: string[];
}

export const TABS: Tab[] = [
    { label: "Home", href: "/dashboard", icon: HouseIcon, solid: "fill" },
    { label: "Files", href: "/files", icon: FolderIcon, solid: "fill" },
    { label: "Search", href: "/search", icon: MagnifyingGlassIcon, solid: "bold" },
    { label: "Links", href: "/links", icon: LinkIcon, solid: "bold" },
    { label: "Settings", href: "/settings", icon: null, owns: ["/help"] },
];

export const isTabActive = ({ href, owns = [] }: Tab, pathname: string) =>
    [href, ...owns].some((path) => pathname === path || pathname.startsWith(`${path}/`));
