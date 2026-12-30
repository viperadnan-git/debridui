"use client";

import {
    CheckCircleIcon,
    CircleNotchIcon,
    InfoIcon,
    WarningIcon,
    WarningOctagonIcon,
    XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { buttonVariants } from "@/components/ui/button-variants";

// Sonner's own stylesheet is outside Tailwind's layers, so anything it also sets needs `!`
const Toaster = (props: ToasterProps) => (
    <Sonner
        // Phones: clear of the notch and the tab bar
        className="font-sans! max-md:data-[y-position=bottom]:bottom-[calc(var(--spacing-tabbar)+12px+env(safe-area-inset-bottom))]! max-md:data-[y-position=top]:top-[calc(12px+env(safe-area-inset-top))]!"
        icons={{
            success: <CheckCircleIcon className="size-5 text-green-800 dark:text-green-400" />,
            info: <InfoIcon className="size-5 text-blue-700 dark:text-blue-400" />,
            warning: <WarningIcon className="size-5 text-amber-800 dark:text-amber-400" />,
            error: <WarningOctagonIcon className="size-5 text-destructive" />,
            loading: <CircleNotchIcon weight="bold" className="size-5 animate-spin text-brand-text" />,
            close: <XIcon weight="bold" />,
        }}
        style={{ "--width": "24rem" } as React.CSSProperties}
        toastOptions={{
            unstyled: true,
            classNames: {
                toast: "max-md:min-h-12 max-md:gap-2.5 max-md:px-3.5 max-md:py-2 max-md:text-[13px]/4.5 flex min-h-14 w-(--width) items-center gap-3 rounded-3xl bg-popover px-4 py-3 text-sm text-popover-foreground shadow-lg ring-1 ring-foreground/5 ease-[cubic-bezier(0.2,0.8,0.2,1)]! focus-visible:ring-2! focus-visible:ring-ring! dark:ring-foreground/10 [&[data-expanded=false][data-front=false]>*]:opacity-0",
                icon: "relative size-5 shrink-0",
                content: "min-w-0 flex-1",
                title: "font-medium",
                description: "text-muted-foreground",
                actionButton: cn(
                    buttonVariants({ size: "sm" }),
                    "relative after:absolute after:inset-x-0 after:-inset-y-1.5"
                ),
                cancelButton: cn(
                    buttonVariants({ variant: "secondary", size: "sm" }),
                    "relative after:absolute after:inset-x-0 after:-inset-y-1.5"
                ),
                // Phones: a swipe closes
                closeButton: cn(
                    buttonVariants({ variant: "ghost", size: "icon-sm" }),
                    "max-md:hidden relative order-last -mr-1.5 -ml-1 text-muted-foreground after:absolute after:-inset-y-1.5 after:-right-1.5 after:left-0"
                ),
            },
        }}
        {...props}
    />
);

export { Toaster };
