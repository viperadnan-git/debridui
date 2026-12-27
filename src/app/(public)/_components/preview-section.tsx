"use client";

import {
    ArrowClockwiseIcon,
    CaretLeftIcon,
    CaretRightIcon,
    CopyIcon,
    ExportIcon,
    LockIcon,
    PlusIcon,
    SidebarSimpleIcon,
} from "@phosphor-icons/react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import styles from "./landing.module.css";

const SCREENS = [
    {
        screen: "dashboard",
        label: "Dashboard",
        alt: "A featured film and the top 10 films this week",
    },
    {
        screen: "explorer",
        label: "Explorer",
        alt: "The files, with one downloading and a folder open",
    },
    {
        screen: "media",
        label: "Media",
        alt: "The page for the film Sprite Fright, with Watch now, the cast and trailers",
    },
    {
        screen: "debrid",
        label: "Debrid",
        alt: "Three debrid accounts, with the plan and the days left",
    },
    {
        screen: "discover",
        label: "Discover",
        alt: "Rows of posters for the top 10 and trending films",
    },
    { screen: "links", label: "Links", alt: "Links from other sites, unlocked and ready to download" },
    { screen: "search", label: "Search", alt: "Search results with posters and ratings" },
    { screen: "addons", label: "Addons", alt: "The list of Stremio addons, each with a switch" },
    { screen: "playback", label: "Playback", alt: "The list of players to open videos in" },
];

/**
 * The row has room for this many screens and starts halfway. Each screen moves to its slot nearest to the
 * middle, so the row goes round.
 * shortcut: ends after 20 full turns either way, raise it if anyone gets there
 */
const SLOTS = SCREENS.length * 40;

const getStep = (list: HTMLUListElement) => (list.scrollWidth - list.clientWidth) / SLOTS;

/** The slot of a screen nearest to the middle one */
const getSlot = (index: number, middle: number) =>
    index + Math.round((middle - index) / SCREENS.length) * SCREENS.length;

function placeScreens(list: HTMLUListElement, middle: number) {
    for (const [index, item] of [...list.children].entries()) {
        (item as HTMLElement).style.setProperty("--slot", `${getSlot(index, middle)}`);
    }
}

/** The top of a browser window, always dark like the screens */
function BrowserBar() {
    return (
        <div
            aria-hidden
            className="grid h-7 grid-cols-[1fr_minmax(0,2fr)_1fr] items-center gap-4 bg-neutral-800 px-3 text-neutral-400 max-md:hidden lg:h-9 lg:px-3.5 [&_svg]:size-3 lg:[&_svg]:size-4">
            <div className="flex items-center gap-3 lg:gap-4">
                <div className="flex gap-1.5">
                    {["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"].map((color) => (
                        <span key={color} className={cn("size-2 rounded-full lg:size-2.5", color)} />
                    ))}
                </div>
                <SidebarSimpleIcon className="max-lg:hidden" />
                <CaretLeftIcon weight="bold" />
                <CaretRightIcon weight="bold" className="text-neutral-600" />
            </div>
            <div className="flex h-5 items-center gap-1.5 rounded-md bg-neutral-900 px-2 text-[0.625rem] text-neutral-200 lg:h-6 lg:text-xs">
                <span className="mx-auto flex min-w-0 items-center gap-1.5">
                    <LockIcon weight="fill" className="shrink-0 text-neutral-400 size-2.5!" />
                    <span className="truncate">debridui.local</span>
                </span>
                <ArrowClockwiseIcon className="shrink-0 text-neutral-400" />
            </div>
            <div className="flex justify-end gap-3 lg:gap-4">
                <ExportIcon />
                <PlusIcon />
                <CopyIcon className="-scale-x-100" />
            </div>
        </div>
    );
}

export function PreviewSection() {
    const strip = useRef<HTMLUListElement>(null);
    const middle = useRef(SLOTS / 2);
    // Lazy loading alone fetches in list order, so only screens that have been in view get a picture
    const [seen, setSeen] = useState(() => SCREENS.map((_, index) => Math.abs(getSlot(index, 0)) <= 1));

    // Also when the width of a screen changes, which moves all slots
    useEffect(() => {
        const list = strip.current;
        if (!list) return;
        const observer = new ResizeObserver(() => {
            // Screens first: touch scrolling settles on the nearest one
            placeScreens(list, middle.current);
            list.scrollTo({ left: middle.current * getStep(list), behavior: "instant" });
        });
        observer.observe(list);
        return () => observer.disconnect();
    }, []);

    return (
        <section aria-labelledby="preview" className="py-14 md:pt-24 md:pb-12">
            <h2
                id="preview"
                className="px-4 text-center text-5xl leading-none font-semibold tracking-tight md:text-7xl">
                Preview
            </h2>
            <ul
                ref={strip}
                onScroll={({ currentTarget }) => {
                    const next = Math.round(currentTarget.scrollLeft / getStep(currentTarget));
                    if (next === middle.current) return;
                    middle.current = next;
                    placeScreens(currentTarget, next);
                    setSeen((old) =>
                        old.every(Boolean)
                            ? old
                            : old.map((was, index) => was || Math.abs(getSlot(index, next) - next) <= 1)
                    );
                }}
                style={{ "--slots": SLOTS } as CSSProperties}
                className={cn(
                    "no-scrollbar overflow-x-auto overscroll-x-contain pointer-coarse:snap-x pointer-coarse:snap-mandatory motion-safe:scroll-smooth overflow-y-hidden pt-10 pb-6 md:pt-20 md:pb-24",
                    styles.strip
                )}>
                {SCREENS.map(({ screen, label, alt }, index) => (
                    <li
                        key={label}
                        style={{ "--slot": getSlot(index, 0) } as CSSProperties}
                        className={cn("snap-center", styles.screen)}>
                        <button
                            type="button"
                            onClick={({ currentTarget }) => {
                                const list = strip.current;
                                const slot = currentTarget.parentElement?.style.getPropertyValue("--slot");
                                list?.scrollTo({ left: Number(slot) * getStep(list) });
                            }}
                            className="block w-full cursor-pointer rounded-[2.375rem] outline-none focus-visible:ring-3 focus-visible:ring-ring md:rounded-xl">
                            {/* An iPhone, or a browser window */}
                            <div className="relative rounded-[2.375rem] bg-linear-to-br from-neutral-600 via-neutral-800 to-neutral-700 p-0.5 md:overflow-hidden md:rounded-xl md:bg-none md:p-0 md:after:absolute md:after:inset-0 md:after:rounded-xl md:after:inset-ring md:after:inset-ring-white/15">
                                {[
                                    "top-[17%] -left-0.5 h-[4%]",
                                    "top-[24%] -left-0.5 h-[7%]",
                                    "top-[33%] -left-0.5 h-[7%]",
                                    "top-[26%] -right-0.5 h-[11%]",
                                ].map((place) => (
                                    <span
                                        key={place}
                                        className={cn("absolute w-0.5 rounded-xs bg-neutral-700 md:hidden", place)}
                                    />
                                ))}
                                <div className="overflow-hidden rounded-[2.25rem] border-8 border-black bg-black md:contents">
                                    <BrowserBar />
                                    <picture className="block aspect-[640/1386] bg-neutral-950 md:aspect-[8/5]">
                                        {seen[index] && (
                                            <>
                                                <source
                                                    media="(width < 48rem)"
                                                    srcSet={`https://res.cloudinary.com/viperadnan/image/upload/debridui-preview-${screen}-phone.webp`}
                                                />
                                                <img
                                                    src={`https://res.cloudinary.com/viperadnan/image/upload/debridui-preview-${screen}.webp`}
                                                    alt={alt}
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="size-full"
                                                />
                                            </>
                                        )}
                                    </picture>
                                </div>
                            </div>
                            <span className="mt-3 block text-center text-sm text-muted-foreground md:mt-4 md:text-base">
                                {label}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
