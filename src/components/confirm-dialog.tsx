"use client";

import { useRef } from "react";
import { create } from "zustand";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmText?: string;
    cancelText?: string;
    /** Runs once the dialog has closed, as it may remove what holds the dialog */
    onConfirm: () => void;
    onCancel?: () => void;
    variant?: "destructive" | "default";
}

export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmText = "Confirm",
    cancelText = "Cancel",
    onConfirm,
    onCancel,
    variant = "default",
}: ConfirmDialogProps) {
    const confirmed = useRef(false);

    const close = (confirm: boolean) => {
        confirmed.current = confirm;
        onOpenChange(false);
        if (!confirm) onCancel?.();
    };

    return (
        <AlertDialog
            open={open}
            onOpenChange={(next) => (next ? onOpenChange(true) : close(false))}
            onOpenChangeComplete={(isOpen) => {
                if (isOpen || !confirmed.current) return;
                confirmed.current = false;
                onConfirm();
            }}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription className="wrap-anywhere">{description}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{cancelText}</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={() => close(true)}
                        variant={variant === "destructive" ? "destructive" : "default"}>
                        {confirmText}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

type ConfirmOptions = Pick<ConfirmDialogProps, "title" | "description" | "confirmText" | "variant">;

const useConfirmStore = create<{ open: boolean; options: ConfirmOptions; answer: (confirmed: boolean) => void }>()(
    () => ({ open: false, options: { title: "", description: "" }, answer: () => {} })
);

/** For actions started from several places, or from a menu that closes. Needs `ConfirmHost` in the layout. */
export const askToConfirm = (options: ConfirmOptions) =>
    new Promise<boolean>((answer) => useConfirmStore.setState({ open: true, options, answer }));

export function ConfirmHost() {
    const { open, options, answer } = useConfirmStore();
    return (
        <ConfirmDialog
            {...options}
            open={open}
            onOpenChange={(open) => useConfirmStore.setState({ open })}
            onConfirm={() => answer(true)}
            onCancel={() => answer(false)}
        />
    );
}
