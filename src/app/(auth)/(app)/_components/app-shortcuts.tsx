"use client";

import { useRouter } from "@bprogress/next/app";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { useSearch } from "@/features/search/components/search-provider";
import { useShortcutsDialog } from "@/stores/shortcuts-dialog";
import { nearestOnNextLine } from "./arrow-navigation";
import { ShortcutsDialog } from "./shortcuts-dialog";
import { TABS } from "./tabs";

const CONTROLS = ":is(a[href], button:not(:disabled))";

/** From a card in a `data-arrow-nav` row or grid to the next one; elsewhere the arrows scroll the page */
function moveBetweenCards(event: KeyboardEvent) {
    const from = document.activeElement;
    const group = from?.closest("[data-arrow-nav]");
    if (!from || !group) return;

    let next: HTMLElement | undefined;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const cards = [...group.querySelectorAll<HTMLElement>(CONTROLS)];
        next = cards[cards.indexOf(from as HTMLElement) + (event.key === "ArrowRight" ? 1 : -1)];
    } else {
        const cards = [...document.querySelectorAll<HTMLElement>(`[data-arrow-nav] ${CONTROLS}`)];
        const rects = cards.map((card) => card.getBoundingClientRect());
        next = cards[nearestOnNextLine(from.getBoundingClientRect(), rects, event.key === "ArrowDown" ? 1 : -1)];
    }
    if (!next) return;
    event.preventDefault();
    next.focus();
}

function focusSearch() {
    const field = document.querySelector<HTMLInputElement>("[data-page-search]");
    field?.focus();
    field?.select();
    return !!field;
}

/** Shortcuts that work on every page. List new ones in `ShortcutsDialog` */
export function AppShortcuts() {
    const router = useRouter();
    const { setOpen: setSearchOpen } = useSearch();
    const setHelpOpen = useShortcutsDialog((s) => s.setOpen);

    useHotkeys([
        ...TABS.map(({ href, key }) => ({ hotkey: ["G", key] as const, callback: () => router.push(href) })),
        { hotkey: "/", callback: () => focusSearch() || setSearchOpen(true) },
        { hotkey: "?", callback: () => setHelpOpen(true) },
    ]);

    useHotkeys(
        (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"] as const).map((hotkey) => ({
            hotkey,
            callback: moveBetweenCards,
        })),
        { preventDefault: false, stopPropagation: false }
    );

    return <ShortcutsDialog />;
}
