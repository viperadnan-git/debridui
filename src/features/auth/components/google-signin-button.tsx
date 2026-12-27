"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { GOOGLE_CLIENT_ID } from "@/lib/constants";

interface GoogleSignInButtonProps {
    callbackURL?: string;
    disabled?: boolean;
}

export function GoogleSignInButton({ callbackURL = "/dashboard", disabled }: GoogleSignInButtonProps) {
    const [isLoading, setIsLoading] = useState(false);

    // Runtime comparison for Docker env injection support
    // Placeholder strings are replaced at container startup, so comparison must happen here
    if (!GOOGLE_CLIENT_ID) {
        return null;
    }

    async function handleGoogleSignIn() {
        setIsLoading(true);
        const fail = (error: unknown) => {
            setIsLoading(false);
            toast.error("Failed to sign in with Google");
            console.error("Google sign-in error:", error);
        };
        try {
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL,
            });
            // Without an error, stay disabled while the browser moves to Google
            if (error) fail(error);
        } catch (error) {
            fail(error);
        }
    }

    const isDisabled = disabled || isLoading;

    return (
        <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleGoogleSignIn}
            disabled={isDisabled}
            className="w-full">
            {isLoading ? (
                <Spinner />
            ) : (
                // biome-ignore lint/a11y/noSvgWithoutTitle: decorative brand glyph; parent button supplies the accessible name
                <svg viewBox="0 0 24 24">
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
            )}
            {isLoading ? "Connecting…" : "Continue with Google"}
        </Button>
    );
}
