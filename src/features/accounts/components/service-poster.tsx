import type { ReactNode } from "react";
import { AccountType } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { ServiceIcon } from "./service-icon";

/** Each service's card. `--primary` puts the main button on it in the card's own two colours */
export const SERVICE_COLORS: Record<AccountType, string> = {
    [AccountType.REALDEBRID]:
        "bg-lime-200 text-lime-950 [--primary-foreground:var(--color-lime-200)] [--primary:var(--color-lime-950)]",
    [AccountType.TORBOX]:
        "bg-teal-900 text-teal-50 [--primary-foreground:var(--color-teal-900)] [--primary:var(--color-teal-50)]",
    [AccountType.ALLDEBRID]:
        "bg-brand text-amber-950 [--primary-foreground:var(--brand)] [--primary:var(--color-amber-950)]",
    [AccountType.PREMIUMIZE]:
        "bg-red-900 text-red-50 [--primary-foreground:var(--color-red-900)] [--primary:var(--color-red-50)]",
    [AccountType.DEBRIDLINK]:
        "bg-sky-200 text-sky-950 [--primary-foreground:var(--color-sky-200)] [--primary:var(--color-sky-950)]",
};

/** The card picked in `ServicePicker`, opened up to hold the first step */
export function ServicePoster({ type, title, children }: { type: AccountType; title: ReactNode; children: ReactNode }) {
    return (
        <div
            className={cn(
                "@container relative overflow-hidden rounded-3xl bg-linear-to-br from-white/20 to-transparent to-60% inset-ring inset-ring-white/15 animate-in fade-in-0 zoom-in-95 duration-300",
                SERVICE_COLORS[type]
            )}>
            <ServiceIcon
                type={type}
                className={cn(
                    "absolute -right-[10cqw] -bottom-[12cqw] size-[52cqw] -rotate-12",
                    // Its own yellow would vanish on the card
                    type === AccountType.ALLDEBRID && "[&_path]:fill-amber-500"
                )}
            />
            <div className="relative flex min-h-64 flex-col items-start p-6 sm:min-h-72 sm:p-8">
                <h2 className="text-4xl leading-[0.95] font-semibold tracking-tight text-balance sm:text-5xl">
                    {title}
                </h2>
                {children}
            </div>
        </div>
    );
}
