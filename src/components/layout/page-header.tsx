import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface BackLink {
    label?: string;
    onClick: () => void;
}

interface PageHeaderProps {
    /** Editorial kicker label above the title (small tracked caps). Overrides default accent line. */
    eyebrow?: ReactNode;
    /** Optional back affordance above the title. Phones have their own (`mobile-chrome.tsx`). */
    back?: BackLink;
    /** Title — string or a custom node (e.g. <Skeleton />). */
    title: ReactNode;
    /** Supporting description under the title. */
    description?: ReactNode;
    /** Dot-separated metadata row below the description. */
    meta?: ReactNode[];
    /** Compact action(s) pinned to the title row at all breakpoints (icon buttons / status indicators). */
    primaryAction?: ReactNode;
    /** Show hairline divider below the header. */
    divider?: boolean;
    /** Show a short editorial accent line above the title. */
    accent?: boolean;
    /** Override outer wrapper classes (e.g. extra bottom padding). */
    className?: string;
}

export function PageHeader({
    eyebrow,
    back,
    title,
    description,
    meta,
    primaryAction,
    divider = false,
    accent = false,
    className,
}: PageHeaderProps) {
    const hasKicker = !!back || !!eyebrow || accent;

    return (
        <div className={cn(divider ? "space-y-8 sm:space-y-10" : undefined, className)}>
            <div className="min-w-0 space-y-1 sm:space-y-1.5">
                {hasKicker && (
                    <div className={cn("flex items-center gap-2.5", back ? "max-md:hidden pb-1.5 sm:pb-2" : "-mb-0.5")}>
                        {back && (
                            <Button
                                variant="ghost"
                                size="xs"
                                onClick={back.onClick}
                                className="-ml-2.5 text-muted-foreground">
                                <ArrowLeftIcon weight="bold" />
                                {back.label ?? "Back"}
                            </Button>
                        )}
                        {!back && accent && <Separator className="bg-primary data-horizontal:w-6" />}
                        {eyebrow && <span className="text-xs text-muted-foreground">{eyebrow}</span>}
                    </div>
                )}

                <div className="flex items-center gap-2.5 sm:gap-3">
                    {typeof title === "string" ? (
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold leading-tight truncate">{title}</h1>
                    ) : (
                        title
                    )}
                    {primaryAction && (
                        <div className="ml-auto shrink-0 flex items-center gap-0.5 sm:gap-1">{primaryAction}</div>
                    )}
                </div>

                {description && (
                    <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">{description}</p>
                )}

                {meta && meta.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-muted-foreground">
                        {meta.map((item, i) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: positional meta list
                            <span key={i} className="inline-flex items-center gap-2">
                                {i > 0 && <span className="text-muted-foreground/60">·</span>}
                                {item}
                            </span>
                        ))}
                    </div>
                )}
            </div>
            {divider && <Separator />}
        </div>
    );
}
