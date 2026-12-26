"use client";

import { useRef } from "react";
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
    variant = "default",
}: ConfirmDialogProps) {
    const confirmed = useRef(false);

    const close = (confirm: boolean) => {
        confirmed.current = confirm;
        onOpenChange(false);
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
                    <AlertDialogDescription>{description}</AlertDialogDescription>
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
