import { create } from "zustand";

/** `true` is the whole torrent. A set is some of its items: never empty, never all of them. */
export type FileSelection = true | ReadonlySet<string>;

interface SelectionState {
    selected: ReadonlyMap<string, FileSelection>;
    /** Selects or clears whole torrents, leaving the rest of the selection alone */
    selectFiles: (fileIds: string[], selected: boolean) => void;
    /** Selects or clears items of one torrent. `allNodeIds` is every item it lists. */
    selectNodes: (fileId: string, nodeIds: string[], selected: boolean, allNodeIds: string[]) => void;
    clearAll: () => void;
}

export const useSelectionStore = create<SelectionState>()((set) => ({
    selected: new Map(),

    selectFiles: (fileIds, isSelected) =>
        set((state) => {
            const selected = new Map(state.selected);
            for (const id of fileIds) {
                if (isSelected) selected.set(id, true);
                else selected.delete(id);
            }
            return { selected };
        }),

    selectNodes: (fileId, nodeIds, isSelected, allNodeIds) =>
        set((state) => {
            const current = state.selected.get(fileId);
            const nodes = new Set(current === true ? allNodeIds : current);
            for (const id of nodeIds) {
                if (isSelected) nodes.add(id);
                else nodes.delete(id);
            }

            const selected = new Map(state.selected);
            if (nodes.size === 0) selected.delete(fileId);
            else selected.set(fileId, allNodeIds.every((id) => nodes.has(id)) ? true : nodes);
            return { selected };
        }),

    clearAll: () => set({ selected: new Map() }),
}));

export const useFileSelectionState = (fileId: string) =>
    useSelectionStore(({ selected }) => {
        const selection = selected.get(fileId);
        return selection instanceof Set ? "indeterminate" : !!selection;
    });

/** For an item, or a folder by the ids of everything inside it. Re-renders only when its own state changes. */
export const useNodeSelectionState = (fileId: string, nodeIds: string[]) =>
    useSelectionStore(({ selected }) => {
        const selection = selected.get(fileId);
        if (!selection || nodeIds.length === 0) return false;
        if (selection === true || nodeIds.every((id) => selection.has(id))) return true;
        return nodeIds.some((id) => selection.has(id)) ? "indeterminate" : false;
    });
