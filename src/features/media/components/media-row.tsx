import { CaretRightIcon, WarningCircleIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import type { ReactNode } from "react";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { Alert, AlertTitle } from "@/components/ui/alert";

interface MediaRowProps {
    title: string;
    /** Quiet context after the title, such as the addon a catalog comes from */
    note?: string;
    href?: string;
    action?: ReactNode;
    isLoading?: boolean;
    error?: Error | null;
    /** Placeholder card with the same size and text lines as a loaded one */
    skeleton: ReactNode;
    /** `ScrollCarouselItem`s */
    children: ReactNode;
}

export function MediaRow({ title, note, href, action, isLoading, error, skeleton, children }: MediaRowProps) {
    const heading = (
        <div className="flex flex-wrap items-baseline gap-x-2.5">
            <h2 className="text-lg leading-tight font-semibold sm:text-xl">{title}</h2>
            {note && <span className="text-sm text-muted-foreground">{note}</span>}
        </div>
    );

    return (
        <section className="space-y-3">
            <div className="flex min-h-8 items-center justify-between gap-4">
                {href ? (
                    <Link
                        href={href}
                        className="group/heading flex items-center gap-2 rounded-sm outline-none focus-ring">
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
                {action}
            </div>
            {error ? (
                <Alert>
                    <WarningCircleIcon weight="fill" />
                    <AlertTitle>This row could not be loaded</AlertTitle>
                </Alert>
            ) : (
                <ScrollCarousel aria-label={note ? `${title}, ${note}` : title}>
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
