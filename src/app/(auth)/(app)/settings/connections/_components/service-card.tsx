import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/** Who it is and what to do with it on one line; longer text gets the full width, also on phones */
export function ServiceCard({
    logo,
    name,
    status,
    isConnected,
    action,
    description,
    notice,
    children,
}: {
    logo: ReactNode;
    name: string;
    /** A word or two: it is cut off where it does not fit */
    status: ReactNode;
    isConnected?: boolean;
    action: ReactNode;
    description: ReactNode;
    /** What the service asks apps to say about it */
    notice?: string;
    children?: ReactNode;
}) {
    return (
        <section className="space-y-2.5">
            <Card className="gap-0 py-0">
                <div className="space-y-3 p-4 sm:p-5">
                    <div className="flex items-center gap-3 sm:gap-4">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-fill">
                            {logo}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h2 className="text-base leading-snug font-semibold">{name}</h2>
                            <p
                                aria-live="polite"
                                className={cn(
                                    "truncate",
                                    isConnected ? "text-emerald-800 dark:text-emerald-400" : "text-muted-foreground"
                                )}>
                                {status}
                            </p>
                        </div>
                        {/* 32px to look at, 44px to tap */}
                        <div className="shrink-0 *:relative *:after:absolute *:after:inset-x-0 *:after:-inset-y-1.5">
                            {action}
                        </div>
                    </div>
                    <p className="text-pretty text-muted-foreground [&>a]:underline [&>a]:underline-offset-4">
                        {description}
                    </p>
                </div>
                {children}
            </Card>
            {notice && (
                <p className="px-4 text-xs leading-relaxed text-pretty text-muted-foreground sm:px-5">{notice}</p>
            )}
        </section>
    );
}
