import Link from "next/link";
import { GoogleLogo } from "@/features/auth/components/google-logo";
import { useSignInMethods } from "@/features/auth/hooks/use-sign-in-methods";
import { ConnectButton } from "./connect-button";
import { DisconnectButton } from "./disconnect-button";
import { ServiceCard } from "./service-card";

export function GoogleCard() {
    const { accounts, hasPassword, error } = useSignInMethods();
    const isConnected = !!accounts?.some(({ providerId }) => providerId === "google");

    const getStatus = () => {
        if (accounts) return isConnected ? "Connected" : "Not connected";
        return error ? "Unavailable" : "Checking…";
    };

    return (
        <ServiceCard
            logo={<GoogleLogo className="size-6" />}
            name="Google"
            status={getStatus()}
            isConnected={isConnected}
            action={
                isConnected ? (
                    <DisconnectButton
                        provider="google"
                        name="Google"
                        description="You will sign in with your email and password instead. This device stays signed in."
                        disabled={!hasPassword}
                    />
                ) : (
                    <ConnectButton provider="google" name="Google" />
                )
            }
            description={
                // Better Auth only protects the last account, and a Trakt one may not be able to sign in
                isConnected && !hasPassword ? (
                    <>
                        To disconnect it, first <Link href="/settings/account">set a password</Link>.
                    </>
                ) : (
                    "Sign in without a password."
                )
            }
        />
    );
}
