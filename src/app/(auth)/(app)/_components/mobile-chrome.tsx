"use client";

import { CaretLeftIcon } from "@phosphor-icons/react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The bottom tabs' own screens have nothing to go back to
const TAB_ROOT = /^\/(dashboard|files|search|links|settings)$/;
const SETTINGS_CHILD = /^\/(settings|accounts|addons|help)\b/;
const ARTWORK_ROUTE = /^\/(movies|shows|title|people)\//;

/** Phones have no header: a back button floats over the page, and the status bar stays readable */
export function MobileChrome() {
    const pathname = usePathname();
    const router = useRouter();

    const goBack = () => {
        if (window.history.length > 1) router.back();
        else router.push(SETTINGS_CHILD.test(pathname) ? "/settings" : "/dashboard");
    };

    return (
        <>
            <div
                aria-hidden
                className="md:hidden pointer-events-none fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-linear-to-b from-black/80 to-black/40"
            />
            {!TAB_ROOT.test(pathname) && (
                <Button
                    variant="ghost"
                    size="icon-lg"
                    aria-label="Go back"
                    onClick={goBack}
                    className={cn(
                        "md:hidden top-[calc(env(safe-area-inset-top)+0.5rem)] z-40 rounded-full bg-background/60 backdrop-blur-md hover:bg-background/80",
                        ARTWORK_ROUTE.test(pathname) ? "fixed left-3" : "sticky -mt-3 -ml-2"
                    )}>
                    <CaretLeftIcon weight="bold" className="size-6" />
                </Button>
            )}
        </>
    );
}
