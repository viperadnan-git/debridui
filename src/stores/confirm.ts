import { create } from "zustand";

export interface ConfirmOptions {
    title: string;
    description: string;
    confirmText?: string;
    variant?: "destructive" | "default";
}

export const useConfirmStore = create<{
    open: boolean;
    options: ConfirmOptions;
    answer: (confirmed: boolean) => void;
}>()(() => ({ open: false, options: { title: "", description: "" }, answer: () => {} }));

/** For actions started from several places, or from a menu that closes. Needs `ConfirmHost` in the layout. */
export const askToConfirm = (options: ConfirmOptions) =>
    new Promise<boolean>((answer) => useConfirmStore.setState({ open: true, options, answer }));
