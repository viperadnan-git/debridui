import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function SettingsPage({
    title,
    info,
    actions,
    wide,
    children,
}: {
    title: string;
    info: string;
    actions?: ReactNode;
    /** For content that fills the width; plain settings stay narrow, so controls sit near their labels */
    wide?: boolean;
    children: ReactNode;
}) {
    return (
        <div
            className={cn(
                "space-y-3 max-md:animate-in max-md:fade-in-0 max-md:slide-in-from-right-6 max-md:duration-200 md:space-y-4",
                !wide && "max-w-3xl"
            )}>
            <PageHeader title={title} info={info} actions={actions} />
            <div className="space-y-8">{children}</div>
        </div>
    );
}

/** For sections whose items are cards of their own; `SettingsSection` includes it */
export function SettingsHeading({
    title,
    count,
    description,
    action,
}: {
    title: string;
    count?: number;
    description?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <div className="flex min-h-8 items-end justify-between gap-4">
            <div className="space-y-1">
                <div className="flex items-center gap-2">
                    <h2 className="font-semibold">{title}</h2>
                    {!!count && (
                        <Badge variant="secondary" className="tabular-nums">
                            {count}
                        </Badge>
                    )}
                </div>
                {description && <p className="text-sm text-pretty text-muted-foreground">{description}</p>}
            </div>
            {action}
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
            {title && <SettingsHeading title={title} description={description} action={action} />}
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
        <Item variant="row" className={cn("min-h-15", className)}>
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
        <p className="border-t border-hairline bg-fill px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            {children}
        </p>
    );
}
