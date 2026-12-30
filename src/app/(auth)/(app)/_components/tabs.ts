import { FolderIcon, HouseIcon, LinkIcon, MagnifyingGlassIcon, type Icon as PhosphorIcon } from "@phosphor-icons/react";

interface Tab {
    label: string;
    href: string;
    /** Opens it after G */
    key: "H" | "F" | "S" | "L" | ",";
    /** Null shows the user's avatar */
    icon: PhosphorIcon | null;
    /** Weight when active; line drawings have no solid version worth showing */
    solid?: "fill" | "bold";
    owns?: string[];
}

export const SETTINGS_TAB: Tab = { label: "Settings", href: "/settings", key: ",", icon: null, owns: ["/help"] };

export const TABS: Tab[] = [
    { label: "Home", href: "/dashboard", key: "H", icon: HouseIcon, solid: "fill" },
    { label: "Files", href: "/files", key: "F", icon: FolderIcon, solid: "fill" },
    { label: "Search", href: "/search", key: "S", icon: MagnifyingGlassIcon, solid: "bold" },
    { label: "Links", href: "/links", key: "L", icon: LinkIcon, solid: "bold" },
    SETTINGS_TAB,
];

export const isTabActive = ({ href, owns = [] }: Tab, pathname: string) =>
    [href, ...owns].some((path) => pathname === path || pathname.startsWith(`${path}/`));

/** Pages whose artwork runs up to the top of the screen */
export const isArtworkPage = (pathname: string) => /^\/(movies|shows|title|people)\//.test(pathname);
