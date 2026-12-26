"use client";

import { SplashScreen } from "@/components/splash-screen";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { useAuth } from "@/features/auth/components/auth-provider";
import { PreviewDialog } from "@/features/preview/components/preview-dialog";
import { SearchProvider } from "@/features/search/components/search-provider";
import { AppHeader } from "./_components/app-header";
import { AppSidebar } from "./_components/app-sidebar";
import { BottomTabBar } from "./_components/bottom-tab-bar";
import { MobileChrome } from "./_components/mobile-chrome";

// App layout - requires at least one account
// Redirect logic is centralized in AuthProvider
export default function AppLayout({ children }: { children: React.ReactNode }) {
    const { userAccounts, currentAccount, client } = useAuth();

    // Single check for all required data to prevent flicker
    // AuthProvider handles redirect to /onboarding if no accounts
    const isReady = userAccounts.length > 0 && currentAccount && client;
    if (!isReady) {
        return <SplashScreen />;
    }

    return (
        <SearchProvider>
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset className="min-w-0 overflow-x-clip">
                    <AppHeader />
                    {/* Artwork pulls itself up by these, to run behind the header or the status bar */}
                    <div className="flex flex-1 flex-col gap-4 p-4 pt-(--page-top) pb-mobile-tabbar [--header-h:0px] [--page-top:calc(1.5rem+env(safe-area-inset-top))] md:pb-4 md:[--header-h:calc(3rem+env(safe-area-inset-top))] md:[--page-top:1.5rem]">
                        <MobileChrome />
                        {children}
                    </div>
                </SidebarInset>
                <BottomTabBar />
            </SidebarProvider>
            <PreviewDialog />
        </SearchProvider>
    );
}
