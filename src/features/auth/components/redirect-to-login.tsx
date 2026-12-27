"use client";

import { redirect, usePathname, useSearchParams } from "next/navigation";
import { getLoginUrl } from "@/features/auth/utils/callback-url";

/** A client component because server layouts can't read the address */
export function RedirectToLogin(): never {
    redirect(getLoginUrl(usePathname(), useSearchParams()));
}
