import { CaretRightIcon, WarningCircleIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { Children, type ReactNode } from "react";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { SkeletonRepeat } from "@/components/skeletons";
import { Alert, AlertTitle } from "@/components/ui/alert";

interface MediaRowProps {
    title: string;
    /** Quiet context at the end of the heading, in place of the `type` */
    note?: string;
    /** Named at the end of the heading, as rows of films and series often share a title */
    type?: "movie" | "show";
    href?: string;
    action?: ReactNode;
    isLoading?: boolean;
    /** Shown only while there is nothing else to show */
    error?: Error | null;
    /** Placeholder card with the same size and text lines as a loaded one */
    skeleton: ReactNode;
    /** `ScrollCarouselItem`s; without any, the row is left out */
    children: ReactNode;
}

export function MediaRow({ title, note, type, href, action, isLoading, error, skeleton, children }: MediaRowProps) {
    const isEmpty = !Children.toArray(children).length;
    if (!isLoading && !error && isEmpty) return null;

    const kind = type && (type === "movie" ? "Films" : "Series");
    const heading = (
        <h2 className="text-lg leading-tight font-semibold sm:text-xl">
            {title}
            {kind && <span className="sr-only"> {kind}</span>}
        </h2>
    );

    return (
        <section className="space-y-3">
            <div className="flex min-h-8 items-center justify-between gap-4">
                {href ? (
                    <Link
                        href={href}
                        className="group/heading relative flex min-w-0 items-center gap-2 rounded-sm outline-none focus-ring after:absolute after:-inset-x-2 after:-inset-y-3">
                        {heading}
                        <CaretRightIcon
                            weight="bold"
                            className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover/heading:translate-x-1 group-hover/heading:text-foreground"
                            aria-hidden
                        />
                    </Link>
                ) : (
                    heading
                )}
                {(note || kind) && (
                    // The heading already reads out the kind
                    <p aria-hidden={!note} className="shrink-0 text-xs text-muted-foreground">
                        {note || kind}
                    </p>
                )}
                {action}
            </div>
            {error && isEmpty ? (
                <Alert>
                    <WarningCircleIcon weight="fill" />
                    <AlertTitle>This row could not be loaded</AlertTitle>
                </Alert>
            ) : (
                <ScrollCarousel aria-label={[title, kind, note].filter(Boolean).join(", ")}>
                    {isLoading ? (
                        <SkeletonRepeat count={10}>
                            <ScrollCarouselItem>{skeleton}</ScrollCarouselItem>
                        </SkeletonRepeat>
                    ) : (
                        children
                    )}
                </ScrollCarousel>
            )}
        </section>
    );
}
