import {
    BugIcon,
    CodeIcon,
    ExportIcon,
    GitForkIcon,
    GitPullRequestIcon,
    HardDrivesIcon,
    KeyIcon,
    LightbulbIcon,
    ScalesIcon,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";
import type { CSSProperties } from "react";
import { buttonVariants } from "@/components/ui/button";
import { SiteLogo } from "@/features/media/components/site-logo";
import { REPO_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import styles from "./landing.module.css";
import { MovingArt } from "./moving-art";

const CARDS = [
    {
        icon: ScalesIcon,
        color: "bg-brand text-amber-950",
        art: "text-amber-500",
        title: "GPL-3.0 license",
        text: "Free to use, change and share",
    },
    {
        icon: HardDrivesIcon,
        color: "bg-blue-700 text-blue-50",
        art: "text-blue-500",
        title: "Host it yourself",
        text: "Run your own copy with Docker",
    },
    {
        icon: CodeIcon,
        color: "bg-pink-200 text-pink-950",
        art: "text-pink-400",
        title: "Read the code",
        text: "Every line is on GitHub",
    },
    {
        icon: GitForkIcon,
        color: "bg-emerald-800 text-emerald-50",
        art: "text-emerald-500",
        title: "Fork it",
        text: "Make it your own",
    },
    {
        icon: BugIcon,
        color: "bg-red-400 text-red-950",
        art: "text-red-600",
        title: "Report a bug",
        text: "Open an issue and follow the fix",
    },
    {
        icon: GitPullRequestIcon,
        color: "bg-violet-800 text-violet-50",
        art: "text-violet-500",
        title: "Send a pull request",
        text: "Help build the next version",
    },
    {
        icon: KeyIcon,
        color: "bg-teal-200 text-teal-950",
        art: "text-teal-500",
        title: "Bring your own debrid",
        text: "Use the accounts you already have",
    },
    {
        icon: ExportIcon,
        color: "bg-orange-500 text-orange-950",
        art: "text-orange-700",
        title: "Take your data",
        text: "Export a backup whenever you like",
    },
    {
        icon: LightbulbIcon,
        color: "bg-cyan-900 text-cyan-50",
        art: "text-cyan-500",
        title: "Suggest a feature",
        text: "Tell us what is missing",
    },
];

/** Enough to fill the widest screens at both ends of a turn */
const WHEEL = Array.from({ length: 20 }, (_, index) => index - 5);

export function TechSection() {
    return (
        <section className="pt-14 md:pt-24">
            <div className="mx-auto max-w-7xl px-4 text-center md:px-8">
                <h2 className="text-5xl leading-none font-semibold tracking-tight text-balance md:text-7xl">
                    Free and open source.
                </h2>
                <p className="mt-5 text-muted-foreground md:text-lg">No credit card, no tracking, no compromises.</p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <Link href="/dashboard" className={cn(buttonVariants({ size: "xl" }), "max-sm:w-full")}>
                        Open App
                    </Link>
                    <Link
                        href={REPO_URL}
                        className={cn(buttonVariants({ variant: "secondary", size: "xl" }), "max-sm:w-full")}>
                        <SiteLogo name="github" className="size-5" />
                        Star on GitHub
                    </Link>
                </div>
                <p className="mt-8 text-sm text-muted-foreground">
                    Built with Next.js, TypeScript, Tailwind, PostgreSQL
                </p>
            </div>
            <MovingArt className="mt-12 md:mt-16">
                <div className={cn("relative overflow-hidden mask-b-from-75% pt-3", styles.arc)}>
                    <div className={cn("absolute left-1/2 w-0", styles.wheel)}>
                        {WHEEL.map((index) => {
                            const {
                                icon: Icon,
                                color,
                                art,
                                title,
                                text,
                            } = CARDS[(index + CARDS.length) % CARDS.length];
                            return (
                                <div
                                    key={index}
                                    // Read out once; the rest only fill the wheel
                                    aria-hidden={index < 0 || index >= CARDS.length}
                                    style={{ "--index": index } as CSSProperties}
                                    className={cn(
                                        "@container absolute top-0 aspect-2/3 overflow-hidden rounded-2xl bg-linear-to-br from-white/20 to-transparent to-60% inset-ring inset-ring-white/15",
                                        color,
                                        styles.card
                                    )}>
                                    <Icon
                                        weight="fill"
                                        aria-hidden
                                        className={cn(
                                            "absolute top-[60cqw] -right-[14cqw] size-[92cqw] -rotate-12",
                                            art
                                        )}
                                    />
                                    <div className="relative p-[9cqw]">
                                        <p className="font-heading text-[15cqw] leading-[0.95] font-semibold tracking-tight text-balance">
                                            {title}
                                        </p>
                                        <p className="mt-[5cqw] text-[7cqw] leading-snug text-pretty">{text}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </MovingArt>
        </section>
    );
}
