"use client";

import { CircleCheckIcon, InfoIcon, Loader2Icon, OctagonXIcon, TriangleAlertIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef } from "react";
import { Toaster as Sonner, type ToasterProps, useSonner } from "sonner";
import { haptic } from "@/lib/haptics";

/** Tasks report their result in a toast, so its haptic is played here */
function useToastHaptics() {
    const { toasts } = useSonner();
    const seen = useRef(new Map<string | number, string | undefined>());

    useEffect(() => {
        const changed = toasts.filter((t) => seen.current.get(t.id) !== t.type).map((t) => t.type);
        seen.current = new Map(toasts.map((t) => [t.id, t.type]));
        if (changed.includes("error")) haptic("error");
        else if (changed.includes("success")) haptic("success");
    }, [toasts]);
}

const Toaster = ({ ...props }: ToasterProps) => {
    const { theme = "system" } = useTheme();
    useToastHaptics();

    return (
        <Sonner
            theme={theme as ToasterProps["theme"]}
            className="toaster group"
            icons={{
                success: <CircleCheckIcon className="size-4" />,
                info: <InfoIcon className="size-4" />,
                warning: <TriangleAlertIcon className="size-4" />,
                error: <OctagonXIcon className="size-4" />,
                loading: <Loader2Icon className="size-4 animate-spin" />,
            }}
            style={
                {
                    "--normal-bg": "var(--popover)",
                    "--normal-text": "var(--popover-foreground)",
                    "--normal-border": "var(--border)",
                    "--border-radius": "var(--radius)",
                } as React.CSSProperties
            }
            toastOptions={{
                classNames: {
                    toast: "rounded-lg!",
                },
            }}
            {...props}
        />
    );
};

export { Toaster };
