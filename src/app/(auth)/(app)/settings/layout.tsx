"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { SettingsMenu } from "./_components/settings-menu";

// Phones show the menu or a page; wider screens show both, with Playback open at /settings
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    const isMenu = usePathname() === "/settings";

    return (
        <div className="mx-auto w-full max-w-5xl pb-16 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
            <aside className={cn("md:sticky md:top-18 md:self-start", !isMenu && "max-md:hidden")}>
                <SettingsMenu />
            </aside>
            <div className={cn("min-w-0", isMenu && "max-md:hidden")}>{children}</div>
        </div>
    );
}
