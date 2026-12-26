"use client";

import { ProgressProvider } from "@bprogress/next/app";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { ThemeProvider } from "next-themes";
import { Haptics } from "@/components/haptics";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { persistOptions, queryClient } from "@/lib/query-client";
import "@/features/preview/utils/register-renderers"; // Register preview renderers

const Providers = ({ children }: { children: React.ReactNode }) => {
    return (
        <ThemeProvider attribute="class" defaultTheme="dark">
            <ProgressProvider height="4px" color="var(--brand)" options={{ showSpinner: false }} shallowRouting>
                <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
                    <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
                </PersistQueryClientProvider>
                <Haptics />
                <Toaster position="top-right" closeButton richColors />
            </ProgressProvider>
        </ThemeProvider>
    );
};

export default Providers;
