"use client";

import { CaretDownIcon, CopyIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { ArtPlaceholder } from "@/components/art-placeholder";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

const SHELF_POSTER = "relative aspect-2/3 w-24 shrink-0 overflow-hidden rounded-lg sm:w-32";
const SHELF_DIGIT =
    "shrink-0 bg-linear-to-b from-foreground/90 to-foreground/15 bg-clip-text font-heading text-[9rem] leading-none font-bold text-transparent sm:text-[12rem]";

interface ErrorMessageProps {
    /** "failed": something broke. "missing": nothing exists at the address. */
    tone: "failed" | "missing";
    title: string;
    description: ReactNode;
    /** What was thrown; its message and digest go behind "Error details" */
    error?: unknown;
    actions: ReactNode;
}

export function ErrorMessage({ tone, title, description, error, actions }: ErrorMessageProps) {
    const { message, digest } = Object(error);
    const details = [message, digest && `Reference: ${digest}`].filter(Boolean).join("\n");

    const copyDetails = () =>
        navigator.clipboard.writeText(details).then(
            () => toast.success("Error details copied"),
            () => toast.error("Couldn’t copy. Select the text instead.")
        );

    return (
        <div className="flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-6 py-6 text-center">
            <Shelf tone={tone} />

            <div role={tone === "failed" ? "alert" : undefined} className="max-w-lg space-y-3">
                <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
                <p className="text-pretty text-muted-foreground wrap-anywhere">{description}</p>
            </div>

            <div className="flex flex-wrap justify-center gap-2">{actions}</div>

            {details && (
                <Collapsible className="w-full max-w-lg">
                    <CollapsibleTrigger
                        render={
                            <Button variant="ghost" className="group text-muted-foreground max-md:h-11">
                                Error details
                                <CaretDownIcon
                                    weight="bold"
                                    aria-hidden
                                    className="transition-transform group-aria-expanded:rotate-180"
                                />
                            </Button>
                        }
                    />
                    <CollapsibleContent className="mt-2 flex items-start gap-2 rounded-2xl bg-muted p-2 pl-4 text-left">
                        <pre
                            translate="no"
                            className="min-w-0 flex-1 py-2 max-md:py-3 font-mono text-xs leading-relaxed whitespace-pre-wrap wrap-anywhere">
                            {details}
                        </pre>
                        <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Copy error details"
                            className="max-md:size-11"
                            onClick={copyDetails}>
                            <CopyIcon aria-hidden />
                        </Button>
                    </CollapsibleContent>
                </Collapsible>
            )}
        </div>
    );
}

/** A row of posters with one out of place; for a 404 its empty slot is the zero */
function Shelf({ tone }: { tone: ErrorMessageProps["tone"] }) {
    const missing = tone === "missing";
    const side = [0, 1, 2, 3, 4].map((i) => (
        <div key={i} className={SHELF_POSTER}>
            <ArtPlaceholder className="bg-neutral-200 dark:bg-neutral-900" />
        </div>
    ));

    return (
        <div
            aria-hidden
            className="flex w-full items-center justify-center gap-3 overflow-hidden py-6 mask-x-from-70% select-none sm:gap-4">
            {side}
            {missing && <span className={SHELF_DIGIT}>4</span>}
            {missing ? (
                <div className={cn(SHELF_POSTER, "border-2 border-dashed border-muted-foreground/50")}>
                    <ArtPlaceholder className="animate-poster-leave bg-brand" />
                </div>
            ) : (
                <div className={cn(SHELF_POSTER, "z-10 translate-y-2 rotate-8 animate-poster-tip")}>
                    <ArtPlaceholder className="bg-brand" />
                </div>
            )}
            {missing && <span className={SHELF_DIGIT}>4</span>}
            {side}
        </div>
    );
}
