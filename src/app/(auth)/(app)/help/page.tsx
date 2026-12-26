import {
    ArrowSquareOutIcon,
    ArrowUpRightIcon,
    BookOpenIcon,
    BugIcon,
    ChatCircleIcon,
    LightbulbIcon,
} from "@phosphor-icons/react/ssr";
import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { DISCORD_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function HelpPage() {
    return (
        <div className="mx-auto w-full max-w-4xl space-y-8 pb-16">
            <PageHeader title="Help & Support" description="Get help and connect with the community" divider />

            <div className="space-y-8">
                {/* Discord Section */}
                {DISCORD_URL && (
                    <section className="space-y-6">
                        <div className="flex items-center gap-4">
                            <Separator className="bg-[#5865F2] data-horizontal:w-8" />
                            <span className="text-xs text-muted-foreground">Community</span>
                        </div>

                        <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-start">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <img src="https://cdn.simpleicons.org/discord/5865F2" alt="" className="size-5" />
                                    <h2 className="text-xl font-medium">Join our Discord</h2>
                                </div>
                                <p className="text-sm text-muted-foreground max-w-lg">
                                    The fastest way to get help. Connect with the community, report bugs, request
                                    features, and find answers to common questions.
                                </p>

                                <div className="grid sm:grid-cols-2 gap-3 pt-2">
                                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                        <ChatCircleIcon weight="fill" className="size-4 text-[#5865F2] shrink-0" />
                                        <span>Quick answers from the community</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                        <BugIcon weight="fill" className="size-4 text-[#5865F2] shrink-0" />
                                        <span>Real-time bug reporting & support</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                        <LightbulbIcon weight="fill" className="size-4 text-[#5865F2] shrink-0" />
                                        <span>Feature requests & ideas</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                        <BookOpenIcon weight="fill" className="size-4 text-[#5865F2] shrink-0" />
                                        <span>FAQs already answered</span>
                                    </div>
                                </div>
                            </div>

                            <a
                                href={DISCORD_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(buttonVariants(), "gap-2 bg-[#5865F2] hover:bg-[#4752C4] text-white")}>
                                Join Discord
                                <ArrowUpRightIcon weight="bold" className="size-4" />
                            </a>
                        </div>
                    </section>
                )}

                {/* Divider */}
                <Separator />

                {/* GitHub Section */}
                <section className="space-y-6">
                    <div className="flex items-center gap-4">
                        <Separator className="bg-primary data-horizontal:w-8" />
                        <span className="text-xs text-muted-foreground">Open Source</span>
                    </div>

                    <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-start">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <img src="https://cdn.simpleicons.org/github" alt="" className="size-5 dark:invert" />
                                <h2 className="text-xl font-medium">GitHub Repository</h2>
                            </div>
                            <p className="text-sm text-muted-foreground max-w-lg">
                                DebridUI is open source. View the code, track development progress, report issues, and
                                contribute to the project.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
                            <a
                                href="https://github.com/viperadnan-git/debridui"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
                                <img src="https://cdn.simpleicons.org/github" alt="" className="size-4 dark:invert" />
                                View Repository
                                <ArrowSquareOutIcon weight="bold" className="size-4 opacity-50" />
                            </a>
                            <a
                                href="https://github.com/viperadnan-git/debridui/issues"
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(buttonVariants({ variant: "outline" }), "gap-2")}>
                                <BugIcon weight="fill" className="size-4" />
                                Open Issues
                                <ArrowSquareOutIcon weight="bold" className="size-4 opacity-50" />
                            </a>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
