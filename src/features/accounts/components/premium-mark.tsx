import { CrownSimpleIcon } from "@phosphor-icons/react";
import { useDebridUserInfo } from "@/features/accounts/hooks/use-user-accounts";
import type { UserAccount } from "@/lib/db/schema";
import { formatTimeRemaining } from "@/lib/utils";

/** A crown beside the service name while the debrid has a paid plan */
export function PremiumMark({ account }: { account: UserAccount }) {
    const { data: user } = useDebridUserInfo(account);
    if (!user?.premiumExpiresAt || !formatTimeRemaining(user.premiumExpiresAt)) return null;

    // Fill, not text colour: a highlighted menu item changes the text colour of everything in it
    return <CrownSimpleIcon role="img" aria-label="Premium" className="size-4 shrink-0 fill-brand-text" />;
}
