import { AccountType } from "@/lib/schemas";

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
