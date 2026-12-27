import {
    ArrowSquareOutIcon,
    BugIcon,
    CodeIcon,
    DiscordLogoIcon,
    ListMagnifyingGlassIcon,
} from "@phosphor-icons/react/ssr";
import { PAGE_COLUMN } from "@/components/layout/page-column";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { SiteLogo } from "@/features/media/components/site-logo";
import { DISCORD_URL, REPO_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const GITHUB_LINKS = [
    {
        href: `${REPO_URL}/issues/new`,
        icon: BugIcon,
        label: "Report a bug or suggest a feature",
        description: "Opens a new issue. You need a GitHub account.",
    },
    {
        href: `${REPO_URL}/issues`,
        icon: ListMagnifyingGlassIcon,
        label: "Browse open issues",
        description: "See if someone has already reported it",
    },
    {
        href: REPO_URL,
        icon: CodeIcon,
        label: "View the source code",
        description: "DebridUI is open source, and contributions are welcome",
    },
];

export default function HelpPage() {
    return (
        <div className={cn("space-y-3 pb-16 md:space-y-4", PAGE_COLUMN)}>
            <PageHeader title="Help" info="Ask a question, report a bug or suggest a feature." />

            <div className="space-y-8">
                {DISCORD_URL && (
                    <Card className="relative block bg-[#5865F2] p-6 text-white sm:p-8">
                        <DiscordLogoIcon
                            weight="fill"
                            aria-hidden
                            className="absolute -right-8 -bottom-16 size-44 -rotate-12 text-white/15 sm:-right-6 sm:-bottom-20 sm:size-80"
                        />
                        <div className="relative max-w-sm">
                            <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                                Ask the community
                            </h2>
                            <p className="mt-2 text-sm text-pretty">
                                Discord is the fastest way to get help. Ask a question, or search for an answer someone
                                already has.
                            </p>
                            <a
                                href={DISCORD_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                    buttonVariants({ size: "lg" }),
                                    "mt-6 bg-white text-black hover:bg-white/90 focus-visible:ring-white/60"
                                )}>
                                Join Discord
                                <ArrowSquareOutIcon weight="bold" />
                            </a>
                        </div>
                    </Card>
                )}

                <section className="space-y-3">
                    <h2 className="font-semibold">On GitHub</h2>
                    <Card className="gap-5 p-6 sm:flex-row sm:items-center">
                        {/* Card treats an image that comes first as a cover */}
                        <div className="shrink-0">
                            <SiteLogo name="github" className="size-12" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <h3 className="text-xl font-semibold tracking-tight wrap-anywhere">
                                <span className="font-normal text-muted-foreground">viperadnan-git/</span>debridui
                            </h3>
                            <p className="mt-1 text-sm text-pretty text-muted-foreground">
                                A modern debrid client with built-in media discovery and streaming.
                            </p>
                        </div>
                        <a
                            href={REPO_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={buttonVariants({ variant: "secondary", size: "lg" })}>
                            View repository
                            <ArrowSquareOutIcon weight="bold" />
                        </a>
                    </Card>
                    <Card className="gap-0 py-0">
                        {GITHUB_LINKS.map(({ href, icon: Icon, label, description }) => (
                            <Item
                                key={href}
                                variant="row"
                                render={
                                    <a href={href} target="_blank" rel="noopener noreferrer">
                                        <ItemMedia>
                                            <Icon weight="fill" className="size-5 text-muted-foreground" />
                                        </ItemMedia>
                                        <ItemContent className="min-w-0">
                                            <ItemTitle>{label}</ItemTitle>
                                            <ItemDescription>{description}</ItemDescription>
                                        </ItemContent>
                                        <ArrowSquareOutIcon
                                            weight="bold"
                                            className="size-4 shrink-0 text-muted-foreground"
                                        />
                                    </a>
                                }
                            />
                        ))}
                    </Card>
                </section>
            </div>
        </div>
    );
}
