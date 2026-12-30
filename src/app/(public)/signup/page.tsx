import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import SignupForm from "./_components/signup-form";

export const metadata: Metadata = {
    title: "Sign up",
    description: "Create a free DebridUI account and connect Real-Debrid, TorBox, AllDebrid or another debrid service.",
    alternates: { canonical: "/signup" },
};

export default async function SignupPage() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session) redirect("/dashboard");

    return <SignupForm />;
}
