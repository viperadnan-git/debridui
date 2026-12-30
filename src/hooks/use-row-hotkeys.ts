import { useHotkeys } from "@tanstack/react-hotkeys";
import { type RefObject, useEffect, useRef } from "react";

const focusedRow = () => document.activeElement?.closest<HTMLElement>("[data-row]");
const openerOf = (row?: HTMLElement | null) => row?.querySelector<HTMLElement>("[data-row-open]");
const focusRow = (row?: HTMLElement) => row?.querySelector<HTMLElement>("[role=checkbox]")?.focus();

/**
 * Moves through a list and acts on the row in focus. Rows have a checkbox and `data-row`, which holds how deep
 * they are nested; the control that opens one is marked `data-row-open`.
 */
export function useRowHotkeys(list: RefObject<HTMLElement | null>, onSelectAll: () => void) {
    const lastRow = useRef<HTMLElement>(null);

    // The keys go on from the row clicked, which takes no focus by itself
    useEffect(() => {
        const el = list.current;
        const onClick = ({ target }: MouseEvent) => {
            const row = (target as Element).closest<HTMLElement>("[data-row]");
            if (row) lastRow.current = row;
        };
        el?.addEventListener("click", onClick);
        return () => el?.removeEventListener("click", onClick);
    }, [list]);

    const getRows = () => [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];

    const move = (step: 1 | -1) => {
        const rows = getRows();
        const current = focusedRow() ?? lastRow.current;
        const from = current ? rows.indexOf(current) : -1;
        const next = rows[from < 0 ? 0 : from + step];
        if (!next) return;
        lastRow.current = next;
        focusRow(next);
    };

    /** As in a file manager: right opens a folder, left closes it or goes to the one around it */
    const expand = (open: boolean) => {
        const row = focusedRow();
        if (!row) return;
        const opener = openerOf(row);
        if (opener?.getAttribute("aria-expanded") === String(!open)) opener.click();
        else if (!open) {
            const rows = getRows();
            const isAround = ({ dataset }: HTMLElement) => Number(dataset.row) < Number(row.dataset.row);
            focusRow(rows.slice(0, rows.indexOf(row)).findLast(isAround));
        }
    };

    useHotkeys([
        { hotkey: "J", callback: () => move(1) },
        { hotkey: "K", callback: () => move(-1) },
        {
            hotkey: "X",
            callback: () => focusedRow()?.querySelector<HTMLElement>("[role=checkbox]")?.click(),
            options: { requireReset: true },
        },
        // In a field it selects the text
        { hotkey: "Mod+A", callback: onSelectAll, options: { ignoreInputs: true } },
    ]);

    // Outside the list the arrows scroll the page
    useHotkeys(
        [
            { hotkey: "ArrowDown", callback: () => move(1) },
            { hotkey: "ArrowUp", callback: () => move(-1) },
            { hotkey: "ArrowRight", callback: () => expand(true) },
            { hotkey: "ArrowLeft", callback: () => expand(false) },
            {
                hotkey: "Enter",
                callback: () => openerOf(focusedRow())?.click(),
                // The checkbox in focus cancels Enter, as it only answers to Space
                options: { requireReset: true, ignoreDefaultPrevented: false },
            },
        ],
        { target: list }
    );
}
