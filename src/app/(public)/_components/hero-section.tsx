import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button-variants";
import { SiteLogo } from "@/features/media/components/site-logo";
import { DISCORD_URL, REPO_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";
import styles from "./landing.module.css";
import { MovingArt } from "./moving-art";

/** App screens full of artwork; no two alike side by side */
const WALL = [
    ["screen-coffee", "screen-rows", "screen-sintel", "title-tile", "screen-agent", "screen-discover"],
    ["screen-discover", "screen-sintel", "screen-bunny", "home-tile", "screen-rows", "screen-wingit"],
    ["home-tile", "screen-wingit", "screen-discover", "screen-agent", "screen-coffee", "title-tile"],
    ["screen-rows", "title-tile", "screen-coffee", "screen-sintel", "screen-discover", "screen-bunny"],
    ["screen-agent", "screen-bunny", "home-tile", "screen-rows", "screen-wingit", "screen-sintel"],
];

/** Each row runs twice, so its loop has no seam */
const WALL_COPIES = ["first", "second"];

export function HeroSection() {
    return (
        // Always dark: everything here sits on artwork
        <section className="dark bg-background text-foreground">
            <MovingArt className="isolate flex min-h-svh flex-col overflow-hidden">
                <div className="absolute inset-0 -z-10">
                    <div className="absolute -inset-x-[20%] top-1/2 flex -translate-y-[56%] -rotate-[11deg] flex-col gap-3 md:gap-5">
                        {WALL.map((row, rowIndex) => (
                            <div key={row.join()} className={cn("flex w-max", styles.row)}>
                                {WALL_COPIES.flatMap((copy) =>
                                    row.map((picture) => (
                                        <picture key={`${copy}-${picture}`} className="contents">
                                            <source
                                                media="(width < 48rem)"
                                                srcSet={`https://res.cloudinary.com/viperadnan/image/upload/w_480/debridui-${picture}.webp`}
                                            />
                                            <img
                                                src={`https://res.cloudinary.com/viperadnan/image/upload/debridui-${picture}.webp`}
                                                alt=""
                                                width={800}
                                                height={500}
                                                decoding="async"
                                                // The rows clear of the text hold the largest pictures people see first
                                                fetchPriority={rowIndex === 1 || rowIndex === 2 ? "high" : "auto"}
                                                className="mr-3 h-[max(9rem,17vw)] w-auto rounded-xl border border-hairline md:mr-5 md:rounded-2xl"
                                            />
                                        </picture>
                                    ))
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="absolute inset-0 bg-linear-to-t from-background via-background/80 via-45% to-transparent to-85% lg:via-background/25 lg:via-45%" />
                    <div className="absolute inset-0 bg-linear-to-r from-background/80 to-transparent to-60% max-lg:hidden" />
                    <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-background/80 to-transparent" />
                </div>

                <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-[max(env(safe-area-inset-top),1rem)] md:px-8">
                    <Image
                        src="/logo.svg"
                        alt="DebridUI"
                        width={100}
                        height={22}
                        className="h-5 w-auto invert"
                        loading="eager"
                    />
                    <nav aria-label="Main" className="flex items-center gap-1">
                        <Link href={REPO_URL} className={buttonVariants({ variant: "ghost", size: "lg" })}>
                            GitHub
                        </Link>
                        {DISCORD_URL && (
                            <Link href={DISCORD_URL} className={buttonVariants({ variant: "ghost", size: "lg" })}>
                                Discord
                            </Link>
                        )}
                    </nav>
                </header>

                <div className="mx-auto mt-auto w-full max-w-7xl px-4 pt-[34svh] pb-20 md:px-8 md:pb-16 lg:pt-24">
                    <h1 className="text-[clamp(2.25rem,12.3vw,3rem)] leading-none font-semibold tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl">
                        <span className="mb-3 block font-sans text-base leading-normal font-medium tracking-normal text-brand-text">
                            Open Source Debrid Client
                        </span>{" "}
                        <span className="block">Your media,</span> one interface
                    </h1>
                    <p className="mt-5 max-w-lg text-base leading-relaxed text-pretty text-foreground/80 md:text-lg">
                        Manage your Real-Debrid, TorBox and AllDebrid files, discover movies and shows, and stream to
                        any player, with Stremio addons.
                    </p>
                    <div className="mt-7 flex gap-3">
                        <Link href="/login" className={cn(buttonVariants({ size: "xl" }), "max-sm:flex-1")}>
                            Get Started
                        </Link>
                        <Link
                            href={REPO_URL}
                            className={cn(buttonVariants({ variant: "secondary", size: "xl" }), "max-sm:flex-1")}>
                            <SiteLogo name="github" className="size-5" />
                            Source
                        </Link>
                    </div>
                </div>
            </MovingArt>
        </section>
    );
}
