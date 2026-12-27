"use client";

import { HotkeysProvider } from "@tanstack/react-hotkeys";
import { ConfirmHost } from "@/components/confirm-dialog";
import { SplashScreen } from "@/components/splash-screen";
import { buttonVariants } from "@/components/ui/button-variants";
import { useAuth } from "@/features/auth/components/auth-provider";
import { PreviewDialog } from "@/features/preview/components/preview-dialog";
import { SearchProvider } from "@/features/search/components/search-provider";
import { cn } from "@/lib/utils";
import { useSettingsStore } from "@/stores/settings";
import { AppHeader } from "./_components/app-header";
import { AppShortcuts } from "./_components/app-shortcuts";
import { AppSidebar } from "./_components/app-sidebar";
import { BottomTabBar } from "./_components/bottom-tab-bar";
import { MobileChrome } from "./_components/mobile-chrome";

// An Escape that closed a menu must not also clear the selection behind it
const HOTKEYS = { hotkey: { ignoreDefaultPrevented: true } } as const;

// App layout - requires at least one account
// Redirect logic is centralized in AuthProvider
export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { userAccounts, currentAccount, client } = useAuth();
    const shortcuts = useSettingsStore((s) => s.settings.shortcuts);

    // Single check for all required data to prevent flicker
    // AuthProvider handles redirect to /onboarding if no accounts
    const isReady = userAccounts.length > 0 && currentAccount && client;
    if (!isReady) {
        return <SplashScreen />;
    }

    return (
        <HotkeysProvider defaultOptions={HOTKEYS} suspendCharacterKeys={!shortcuts}>
            <SearchProvider>
                <a href="#main" className={cn(buttonVariants(), "fixed top-2 left-2 z-50 not-focus:sr-only")}>
                    Skip to content
                </a>
                <AppSidebar />
                <main id="main" className="relative flex min-h-svh flex-col overflow-x-clip md:ml-sidebar">
                    <AppHeader />
                    {/* Page titles start after the phone back button by --title-inset */}
                    {/* Artwork pulls itself up by these, to run behind the header or the status bar */}
                    <div className="flex flex-1 flex-col gap-4 p-4 pt-(--page-top) pb-mobile-tabbar [--header-h:0px] [--page-top:calc(1.5rem+env(safe-area-inset-top))] max-md:has-data-mobile-back:[--title-inset:1.75rem] md:pb-4 md:[--header-h:calc(3rem+env(safe-area-inset-top))] md:[--page-top:1.5rem]">
                        <MobileChrome />
                        {children}
                    </div>
                </main>
                <BottomTabBar />
                <PreviewDialog />
                <ConfirmHost />
                <AppShortcuts />
            </SearchProvider>
        </HotkeysProvider>
    );
}
