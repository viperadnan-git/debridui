"use client";

import { ProgressProvider } from "@bprogress/next/app";
import { IconContext } from "@phosphor-icons/react";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { ThemeProvider } from "next-themes";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { FocusMode } from "@/components/focus-mode";
import { Haptics } from "@/components/haptics";
import { ThemeColor } from "@/components/theme-color";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { persistOptions, queryClient } from "@/lib/query-client";
// Loaded on every page: the browser offers to install once, soon after the first one opens
import "@/stores/install";

// Solid icons everywhere; marks such as arrows and ticks ask for `bold` themselves
const ICONS = { weight: "fill" } as const;

const Providers = ({ children }: { children: React.ReactNode }) => {
    return (
        <ThemeProvider attribute="class" defaultTheme="dark">
            <ProgressProvider height="4px" color="var(--brand)" options={{ showSpinner: false }} shallowRouting>
                <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
                    <IconContext.Provider value={ICONS}>
                        <TooltipProvider delay={300}>
                            <NuqsAdapter>{children}</NuqsAdapter>
                        </TooltipProvider>
                        <Toaster position="top-right" closeButton />
                    </IconContext.Provider>
                </PersistQueryClientProvider>
                <FocusMode />
                <Haptics />
                <ThemeColor />
            </ProgressProvider>
        </ThemeProvider>
    );
};

export default Providers;
