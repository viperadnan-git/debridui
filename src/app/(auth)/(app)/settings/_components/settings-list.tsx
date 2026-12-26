import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Item draws its own border, so rows carry the divider instead of their card
export const ROW_DIVIDER = "rounded-none border-0 border-t border-border/40 first:border-t-0";

export function SettingsPage({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-8 max-md:animate-in max-md:fade-in-0 max-md:slide-in-from-right-6 max-md:duration-200">
            <PageHeader title={title} description={description} />
            {children}
        </div>
    );
}

export function SettingsSection({
    title,
    description,
    action,
    children,
}: {
    title?: string;
    description?: ReactNode;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="space-y-3">
            {title && (
                <div className="flex min-h-8 items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h2 className="font-semibold">{title}</h2>
                        {description && <p className="text-sm text-pretty text-muted-foreground">{description}</p>}
                    </div>
                    {action}
                </div>
            )}
            <Card className="gap-0 py-0">{children}</Card>
        </section>
    );
}

export function SettingsRow({
    media,
    label,
    htmlFor,
    description,
    children,
    className,
}: {
    media?: ReactNode;
    label: ReactNode;
    /** Id of the control, so the label describes it and tapping it works */
    htmlFor?: string;
    description?: ReactNode;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <Item className={cn("min-h-15 flex-nowrap", ROW_DIVIDER, className)}>
            {media && <ItemMedia>{media}</ItemMedia>}
            <ItemContent className="min-w-0">
                <ItemTitle className="whitespace-normal">
                    {htmlFor ? (
                        <Label htmlFor={htmlFor} className="cursor-pointer leading-snug">
                            {label}
                        </Label>
                    ) : (
                        label
                    )}
                </ItemTitle>
                {description && (
                    <ItemDescription className="line-clamp-none text-pretty wrap-anywhere whitespace-normal">
                        {description}
                    </ItemDescription>
                )}
            </ItemContent>
            {children && <ItemActions className="shrink-0">{children}</ItemActions>}
        </Item>
    );
}

/** A note under a setting, inside its card */
export function SettingsNote({ children }: { children: ReactNode }) {
    return (
        <p className="border-t border-border/40 bg-foreground/3 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            {children}
        </p>
    );
}
