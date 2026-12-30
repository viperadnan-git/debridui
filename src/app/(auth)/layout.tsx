import type { Metadata } from "next";
import { headers } from "next/headers";
import { AuthProvider } from "@/features/auth/components/auth-provider";
import { RedirectToLogin } from "@/features/auth/components/redirect-to-login";
import { auth } from "@/lib/auth";

// Screens render their own <title>, as names of films and people load in the browser
export const metadata: Metadata = { title: null };

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session) return <RedirectToLogin />;

    return <AuthProvider>{children}</AuthProvider>;
}
