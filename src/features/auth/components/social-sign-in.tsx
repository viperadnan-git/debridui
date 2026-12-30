"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldSeparator } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { getCallbackUrl, withCallbackUrl } from "@/features/auth/utils/callback-url";
import { SiteLogo } from "@/features/media/components/site-logo";
import { authClient } from "@/lib/auth-client";
import { DISABLE_EMAIL_SIGNUP, GOOGLE_CLIENT_ID, TRAKT_PROVIDER, TRAKT_SIGN_IN } from "@/lib/constants";

interface SignInButtonProps {
    callbackURL: string;
    disabled?: boolean;
}

function SocialSignInButton({
    provider,
    name,
    icon,
    callbackURL,
    disabled,
}: SignInButtonProps & { provider: string; name: string; icon: ReactNode }) {
    const searchParams = useSearchParams();
    const [isLoading, setIsLoading] = useState(false);

    async function handleSignIn() {
        setIsLoading(true);
        const fail = (error: unknown) => {
            setIsLoading(false);
            toast.error(`Failed to sign in with ${name}`);
            console.error(`${name} sign-in error:`, error);
        };
        try {
            const { error } = await authClient.signIn.social({
                provider,
                callbackURL,
                errorCallbackURL: withCallbackUrl("/login", getCallbackUrl(searchParams)),
            });
            // Without an error, stay disabled while the browser moves to the provider
            if (error) fail(error);
        } catch (error) {
            fail(error);
        }
    }

    return (
        <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleSignIn}
            disabled={disabled || isLoading}
            className="w-full">
            {isLoading ? <Spinner /> : icon}
            {isLoading ? "Connecting…" : `Continue with ${name}`}
        </Button>
    );
}

/** The providers that are set up, and the line between them and the email form */
export function SocialSignIn({ isSignUp, ...props }: SignInButtonProps & { isSignUp?: boolean }) {
    // Placeholder strings are replaced at container startup, so comparisons must happen here
    const isEmailOpen = !isSignUp || DISABLE_EMAIL_SIGNUP !== "true";
    const hasGoogle = !!GOOGLE_CLIENT_ID;
    // Closing sign-up by email closes it here too
    const hasTrakt = TRAKT_SIGN_IN === "true" && isEmailOpen;
    if (!hasGoogle && !hasTrakt) return null;

    return (
        <>
            <div className="flex flex-col gap-3">
                {hasGoogle && <SocialSignInButton {...props} provider="google" name="Google" icon={<GoogleLogo />} />}
                {hasTrakt && (
                    <SocialSignInButton
                        {...props}
                        provider={TRAKT_PROVIDER}
                        name="Trakt"
                        icon={<SiteLogo name="trakt" className="size-4" />}
                    />
                )}
            </div>
            {isEmailOpen && <FieldSeparator>Or continue with email</FieldSeparator>}
        </>
    );
}

function GoogleLogo() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
            />
            <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
            />
            <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
            />
            <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
            />
        </svg>
    );
}
