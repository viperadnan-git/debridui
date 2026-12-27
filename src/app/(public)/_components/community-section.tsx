import { DiscordLogoIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { SiteLogo } from "@/features/media/components/site-logo";
import { DISCORD_URL, REPO_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const BUTTON = cn(buttonVariants({ variant: "secondary", size: "xl" }), "max-sm:flex-1");

export function CommunitySection() {
    return (
        <section className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-14 md:px-8 md:py-20">
            <div>
                <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Join the conversation</h2>
                <p className="mt-2 text-muted-foreground md:text-lg">
                    Get help, share feedback, and stay updated with development.
                </p>
            </div>
            <div className="flex gap-3 max-sm:w-full">
                {DISCORD_URL && (
                    <Link href={DISCORD_URL} className={cn(BUTTON, "bg-[#5865F2] text-white hover:bg-[#4752C4]")}>
                        <DiscordLogoIcon weight="fill" className="size-5" />
                        Discord
                    </Link>
                )}
                <Link href={REPO_URL} className={BUTTON}>
                    <SiteLogo name="github" className="size-5" />
                    GitHub
                </Link>
            </div>
        </section>
    );
}
