"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerBody, DrawerPopup } from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";

// The drawer's root is a dialog root that can also be swiped, so it serves both looks
function Dialog(props: React.ComponentProps<typeof Drawer>) {
    return <Drawer showSwipeHandle {...props} />;
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
    return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
    return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
    return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
    return (
        <DialogPrimitive.Backdrop
            data-slot="dialog-overlay"
            className={cn(
                "fixed inset-0 isolate z-50 bg-black/60 duration-100 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
                className
            )}
            {...props}
        />
    );
}

function DialogPopup({
    className,
    children,
    drawerOnMobile = true,
    showCloseButton = true,
    ...props
}: React.ComponentProps<"div"> &
    Pick<DialogPrimitive.Popup.Props, "initialFocus" | "finalFocus"> & {
        drawerOnMobile?: boolean;
        showCloseButton?: boolean;
    }) {
    // Kept while open: switching when a phone is rotated would clear a form
    const [isMobile] = React.useState(useIsMobile());

    if (drawerOnMobile && isMobile) {
        return (
            <DrawerPopup {...props}>
                <DrawerBody data-slot="dialog-content" className={className}>
                    {children}
                </DrawerBody>
                {showCloseButton && (
                    <DialogPrimitive.Close
                        data-slot="dialog-close"
                        render={
                            <Button
                                variant="secondary"
                                className="absolute top-4 right-4 not-focus-visible:sr-only"
                                size="icon-sm"
                            />
                        }>
                        <XIcon weight="bold" />
                        <span className="sr-only">Close</span>
                    </DialogPrimitive.Close>
                )}
            </DrawerPopup>
        );
    }

    return (
        <>
            <DialogOverlay />
            <DialogPrimitive.Popup
                data-slot="dialog-content"
                className={cn(
                    "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-6 rounded-4xl bg-popover p-6 text-sm text-popover-foreground shadow-xl ring-1 ring-foreground/5 duration-100 outline-none sm:max-w-md dark:ring-foreground/10 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
                    className
                )}
                {...props}>
                {children}
                {showCloseButton && (
                    <DialogPrimitive.Close
                        data-slot="dialog-close"
                        render={
                            <Button variant="ghost" className="absolute top-4 right-4 bg-secondary" size="icon-sm" />
                        }>
                        <XIcon weight="bold" />
                        <span className="sr-only">Close</span>
                    </DialogPrimitive.Close>
                )}
            </DialogPrimitive.Popup>
        </>
    );
}

function DialogContent(props: React.ComponentProps<typeof DialogPopup>) {
    return (
        <DialogPortal>
            <DialogPopup {...props} />
        </DialogPortal>
    );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
    return <div data-slot="dialog-header" className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

function DialogFooter({
    className,
    showCloseButton = false,
    children,
    ...props
}: React.ComponentProps<"div"> & {
    showCloseButton?: boolean;
}) {
    return (
        <div
            data-slot="dialog-footer"
            className={cn(
                "flex flex-col-reverse gap-2 in-data-[slot=drawer-popup]:*:h-11 sm:flex-row sm:justify-end",
                className
            )}
            {...props}>
            {children}
            {showCloseButton && (
                <DialogPrimitive.Close render={<Button variant="outline" />}>Close</DialogPrimitive.Close>
            )}
        </div>
    );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
    return (
        <DialogPrimitive.Title
            data-slot="dialog-title"
            className={cn("text-base leading-none font-medium", className)}
            {...props}
        />
    );
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
    return (
        <DialogPrimitive.Description
            data-slot="dialog-description"
            className={cn(
                "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
                className
            )}
            {...props}
        />
    );
}

export {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
    DialogTrigger,
};
