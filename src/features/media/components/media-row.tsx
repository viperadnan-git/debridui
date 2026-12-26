import { CaretRightIcon, FilmSlateIcon, TelevisionSimpleIcon, WarningCircleIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import type { ReactNode } from "react";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { Alert, AlertTitle } from "@/components/ui/alert";

interface MediaRowProps {
    title: string;
    /** Quiet context at the end of the heading, in place of the `type` */
    note?: string;
    /** Marked with an icon at the end of the heading, as rows of films and series often share a title */
    type?: "movie" | "show";
    href?: string;
    action?: ReactNode;
    isLoading?: boolean;
    error?: Error | null;
    /** Placeholder card with the same size and text lines as a loaded one */
    skeleton: ReactNode;
    /** `ScrollCarouselItem`s */
    children: ReactNode;
}

export function MediaRow({ title, note, type, href, action, isLoading, error, skeleton, children }: MediaRowProps) {
    const TypeIcon = type === "movie" ? FilmSlateIcon : TelevisionSimpleIcon;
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
                        className="group/heading flex min-w-0 items-center gap-2 rounded-sm outline-none focus-ring">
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
                {note ? (
                    <p className="shrink-0 text-xs text-muted-foreground">{note}</p>
                ) : (
                    // The heading already reads it out
                    type && <TypeIcon weight="fill" aria-hidden className="size-4 shrink-0 text-muted-foreground/60" />
                )}
                {action}
            </div>
            {error ? (
                <Alert>
                    <WarningCircleIcon weight="fill" />
                    <AlertTitle>This row could not be loaded</AlertTitle>
                </Alert>
            ) : (
                <ScrollCarousel aria-label={[title, kind, note].filter(Boolean).join(", ")}>
                    {isLoading
                        ? Array.from({ length: 10 }, (_, i) => (
                              // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                              <ScrollCarouselItem key={i}>{skeleton}</ScrollCarouselItem>
                          ))
                        : children}
                </ScrollCarousel>
            )}
        </section>
    );
}
