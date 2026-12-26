"use client";

import { CaretLeftIcon } from "@phosphor-icons/react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The bottom tabs' own screens have nothing to go back to
const TAB_ROOT = /^\/(dashboard|files|search|links|settings)$/;
const SETTINGS_CHILD = /^\/(settings|help)\b/;
const ARTWORK_ROUTE = /^\/(movies|shows|title|people)\//;

/** Phones have no header: a back button floats over the page, and the status bar stays readable */
export function MobileChrome() {
    const pathname = usePathname();
    const router = useRouter();
    const overArtwork = ARTWORK_ROUTE.test(pathname);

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
                // Off artwork it takes no height (its 40px and the 16px gap), so it shares the title's row
                <Button
                    variant="ghost"
                    size="icon-lg"
                    data-mobile-back
                    aria-label="Go back"
                    onClick={goBack}
                    className={cn(
                        "md:hidden top-[calc(env(safe-area-inset-top)+0.5rem)] z-40 rounded-full bg-background/60 backdrop-blur-md hover:bg-background/80",
                        overArtwork
                            ? "fixed left-3"
                            : "sticky -mb-14 -ml-3 text-muted-foreground after:absolute after:-inset-0.5"
                    )}>
                    <CaretLeftIcon weight="bold" className="size-6" />
                </Button>
            )}
        </>
    );
}
