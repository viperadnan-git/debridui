"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { type UseFormReturn, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Spinner } from "@/components/ui/spinner";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { EmailOTPForm } from "@/features/auth/components/email-otp-form";
import { usePendingVerification } from "@/features/auth/hooks/use-pending-verification";
import { getCallbackUrl } from "@/features/auth/utils/callback-url";
import { authClient } from "@/lib/auth-client";

const emailSchema = z.object({ email: z.email("Invalid email address") });
const passwordSchema = z
    .object({
        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .max(128, "Password must be at most 128 characters"),
        confirmPassword: z.string(),
    })
    .refine((v) => v.password === v.confirmPassword, {
        message: "Passwords don't match",
        path: ["confirmPassword"],
    });

const SERVER_UNREACHABLE = "Couldn’t reach the server. Check your connection and try again.";

type EmailValues = z.infer<typeof emailSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

/** The forms live in the parent, so going back a step keeps what was typed */
interface StepProps<T extends EmailValues | PasswordValues> {
    form: UseFormReturn<T>;
    onSubmit: (values: T) => Promise<void>;
    isSubmitting: boolean;
}

export default function ForgotPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = getCallbackUrl(searchParams) ?? "/dashboard";
    const loginUrl = callbackUrl !== "/dashboard" ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login";
    const { pendingEmail, setPendingEmail, codeJustSent } = usePendingVerification();
    // Checked code, kept in memory only; a refresh returns to the code step
    const [otp, setOtp] = useState<string | null>(null);
    const [isRedirecting, setIsRedirecting] = useState(false);

    const emailForm = useForm<EmailValues>({
        resolver: zodResolver(emailSchema),
        defaultValues: { email: searchParams.get("email") ?? "" },
    });
    const passwordForm = useForm<PasswordValues>({
        resolver: zodResolver(passwordSchema),
        defaultValues: { password: "", confirmPassword: "" },
    });

    async function requestCode({ email }: EmailValues) {
        try {
            const { error } = await authClient.emailOtp.requestPasswordReset({ email });
            if (error) {
                toast.error(error.message || "Couldn't send a reset code");
                return;
            }
            setPendingEmail(email);
        } catch {
            toast.error(SERVER_UNREACHABLE);
        }
    }

    async function resetPassword({ password }: PasswordValues) {
        if (!pendingEmail || !otp) return;
        const { error } = await authClient.emailOtp
            .resetPassword({ email: pendingEmail, otp, password })
            .catch(() => ({ error: { code: undefined, message: SERVER_UNREACHABLE } }));
        if (error) {
            // Code expired or was used up between steps
            if (["OTP_EXPIRED", "INVALID_OTP", "TOO_MANY_ATTEMPTS"].includes(error.code ?? "")) {
                setOtp(null);
                // Back to the code step with resend unlocked: no new code was sent
                setPendingEmail(pendingEmail, { codeSent: false });
                toast.error("That code is no longer valid. Resend a new one.");
            } else toast.error(error.message || "Couldn't reset your password");
            return;
        }
        setIsRedirecting(true);
        const signIn = await authClient.signIn.email({ email: pendingEmail, password }).catch(() => null);
        if (!signIn || signIn.error) {
            toast.success("Password reset. Log in with your new password.");
            router.push(loginUrl);
            return;
        }
        toast.success("Password reset");
        router.push(callbackUrl);
    }

    const step = otp && pendingEmail ? "password" : pendingEmail ? "code" : "email";

    return (
        <AuthShell
            title={{ email: "Reset your password", code: "Check your email", password: "Choose a new password" }[step]}
            description={
                step === "email" ? (
                    "Enter your account email and we'll send you a reset code."
                ) : step === "password" ? (
                    <>
                        For <span className="font-medium text-foreground [overflow-wrap:anywhere]">{pendingEmail}</span>
                        . You&apos;ll be signed out on other devices.
                    </>
                ) : undefined
            }>
            {step === "password" ? (
                <PasswordStep
                    form={passwordForm}
                    onSubmit={resetPassword}
                    isSubmitting={passwordForm.formState.isSubmitting || isRedirecting}
                />
            ) : step === "code" && pendingEmail ? (
                <EmailOTPForm
                    email={pendingEmail}
                    codeJustSent={codeJustSent}
                    type="forget-password"
                    onVerified={setOtp}
                    onBack={() => setPendingEmail(null)}
                />
            ) : (
                <EmailStep
                    form={emailForm}
                    onSubmit={requestCode}
                    isSubmitting={emailForm.formState.isSubmitting}
                    loginUrl={loginUrl}
                />
            )}
        </AuthShell>
    );
}

function EmailStep({ form, onSubmit, isSubmitting, loginUrl }: StepProps<EmailValues> & { loginUrl: string }) {
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <Input type="email" placeholder="name@example.com" autoFocus {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? "Sending code…" : "Send reset code"}
                </Button>
                <div className="text-center text-sm text-muted-foreground">
                    Remembered it?{" "}
                    <Link
                        href={loginUrl}
                        className="focus-ring rounded-sm text-foreground underline underline-offset-4">
                        Back to sign in
                    </Link>
                </div>
            </form>
        </Form>
    );
}

function PasswordStep({ form, onSubmit, isSubmitting }: StepProps<PasswordValues>) {
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6">
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>New password</FormLabel>
                            <FormControl>
                                <PasswordInput
                                    placeholder="At least 8 characters"
                                    autoComplete="new-password"
                                    autoFocus
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Confirm new password</FormLabel>
                            <FormControl>
                                <PasswordInput
                                    placeholder="Re-enter your new password"
                                    autoComplete="new-password"
                                    {...field}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
                    {isSubmitting && <Spinner />}
                    Reset password
                </Button>
            </form>
        </Form>
    );
}
