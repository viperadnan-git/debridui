"use client";

import { useSearchParams } from "next/navigation";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FieldSeparator } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { GoogleLogo } from "@/features/auth/components/google-logo";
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
