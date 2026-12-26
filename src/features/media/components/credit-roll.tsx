import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface Credit {
    role: string;
    /** One line each */
    names: { name: string; href?: string }[];
    /** Lines to hold while the names load */
    pendingLines?: number;
}

/** Credits set like the end of a film: roles and names meet at a shared axis */
export function CreditRoll({ credits, className }: { credits: Credit[]; className?: string }) {
    return (
        <dl className={cn("space-y-2 text-sm leading-snug", className)}>
            {credits.map(({ role, names, pendingLines = 0 }) => (
                <div key={role} className="grid grid-cols-[var(--credit-axis,40%)_minmax(0,1fr)] gap-x-4">
                    <dt className="text-right text-muted-foreground">{role}</dt>
                    <dd className="font-medium">
                        {names.map(({ name, href }) => (
                            <span key={name} className="block first-letter:uppercase">
                                {href ? (
                                    <Link
                                        href={href}
                                        className="rounded-sm underline-offset-4 hover:underline focus-ring">
                                        {name}
                                    </Link>
                                ) : (
                                    name
                                )}
                            </span>
                        ))}
                        {Array.from({ length: pendingLines }, (_, i) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                            <span key={i} className="flex h-[1lh] items-center">
                                <Skeleton className="h-3.5 w-28" />
                            </span>
                        ))}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
