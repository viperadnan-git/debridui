import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import SignupForm from "./_components/signup-form";

export const metadata: Metadata = { title: "Sign up", alternates: { canonical: "/signup" } };

export default async function SignupPage() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session) redirect("/dashboard");

    return (
        <Suspense fallback={null}>
            <SignupForm />
        </Suspense>
    );
}
