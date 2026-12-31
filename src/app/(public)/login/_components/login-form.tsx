"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { EmailOTPForm } from "@/features/auth/components/email-otp-form";
import { SocialSignIn } from "@/features/auth/components/social-sign-in";
import { usePendingVerification } from "@/features/auth/hooks/use-pending-verification";
import { getCallbackUrl, withCallbackUrl } from "@/features/auth/utils/callback-url";
import { SERVER_UNREACHABLE } from "@/features/auth/utils/messages";
import { authClient } from "@/lib/auth-client";

const loginSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

/** By the code Better Auth or the provider puts in the address */
const SIGN_IN_ERRORS: Record<string, string> = {
    access_denied: "You did not allow access. Try again, or sign in another way.",
    email_not_found: "No verified email was shared. Verify your email there, or sign in another way.",
    account_not_linked:
        "An account with that email already exists. Sign in the way you usually do, then connect Google or Trakt in Settings.",
    signup_disabled: "New sign-ups are closed. Sign in to an account you already have.",
};

export default function LoginForm({ canResetPassword }: { canResetPassword: boolean }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = getCallbackUrl(searchParams) ?? "/dashboard";
    const errorCode = searchParams.get("error");
    const [isRedirecting, setIsRedirecting] = useState(false);
    const { pendingEmail, setPendingEmail, codeJustSent } = usePendingVerification();

    const form = useForm<z.infer<typeof loginSchema>>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    async function onSubmit(values: z.infer<typeof loginSchema>) {
        try {
            const { data, error } = await authClient.signIn.email({
                email: values.email,
                password: values.password,
            });

            if (error) {
                // Server already sent a fresh code
                if (error.code === "EMAIL_NOT_VERIFIED") setPendingEmail(values.email);
                else toast.error(error.message || "Failed to sign in");
                return;
            }

            if (data) onLoggedIn();
        } catch {
            toast.error(SERVER_UNREACHABLE);
        }
    }

    function onLoggedIn() {
        setIsRedirecting(true);
        toast.success("Logged in successfully");
        router.push(callbackUrl);
    }

    const isDisabled = form.formState.isSubmitting || isRedirecting;
    const typedEmail = useWatch({ control: form.control, name: "email" });
    const resetParams = new URLSearchParams({
        ...(typedEmail && { email: typedEmail }),
        ...(callbackUrl !== "/dashboard" && { callbackUrl }),
    });
    const resetHref = `/forgot-password${resetParams.size ? `?${resetParams}` : ""}`;

    return (
        <AuthShell title={pendingEmail ? "Check your email" : "Welcome back"}>
            {pendingEmail ? (
                <EmailOTPForm
                    email={pendingEmail}
                    codeJustSent={codeJustSent}
                    onVerified={onLoggedIn}
                    onBack={() => setPendingEmail(null)}
                />
            ) : (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
                        {errorCode && (
                            <Alert variant="destructive">
                                <AlertTitle>You were not signed in</AlertTitle>
                                <AlertDescription>
                                    {SIGN_IN_ERRORS[errorCode] ?? "Something went wrong on the way back. Try again."}
                                </AlertDescription>
                            </Alert>
                        )}
                        <SocialSignIn callbackURL={callbackUrl} disabled={isDisabled} />

                        <div className="flex flex-col gap-6">
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input type="email" placeholder="name@example.com" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem>
                                        <div className="flex items-center justify-between">
                                            <FormLabel>Password</FormLabel>
                                            {canResetPassword && (
                                                <Link
                                                    href={resetHref}
                                                    className="focus-ring rounded-sm text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                                                    Forgot password?
                                                </Link>
                                            )}
                                        </div>
                                        <FormControl>
                                            <PasswordInput placeholder="Enter your password" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Button type="submit" size="lg" className="w-full" disabled={isDisabled}>
                                {isDisabled ? "Signing in…" : "Sign in"}
                            </Button>
                        </div>

                        <div className="text-center text-sm text-muted-foreground">
                            Don&apos;t have an account?{" "}
                            <Link
                                href={withCallbackUrl("/signup", callbackUrl === "/dashboard" ? null : callbackUrl)}
                                className="focus-ring rounded-sm text-foreground underline underline-offset-4">
                                Sign up
                            </Link>
                        </div>
                    </form>
                </Form>
            )}
        </AuthShell>
    );
}
