import { SettingsMenu } from "./_components/settings-menu";

// Phones show the menu or a page; wider screens show both, with Playback open at /settings
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
    // Menu, gap and a 48rem page, so controls sit near their labels
    return (
        <div className="mx-auto w-full max-w-266 pb-16 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
            <aside className="max-md:hidden md:sticky md:top-18 md:self-start">
                <SettingsMenu />
            </aside>
            <div className="min-w-0">{children}</div>
        </div>
    );
}
