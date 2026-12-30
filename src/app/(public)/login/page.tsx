import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, isEmailEnabled } from "@/lib/auth";
import LoginForm from "./_components/login-form";

export const metadata: Metadata = {
    title: "Sign in",
    description:
        "Sign in to DebridUI to manage your debrid files, discover movies and shows, and stream to your player.",
    alternates: { canonical: "/login" },
};

export default async function LoginPage() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session) redirect("/dashboard");

    return <LoginForm canResetPassword={isEmailEnabled} />;
}
