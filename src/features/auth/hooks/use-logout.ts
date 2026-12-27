"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearAppCache } from "@/lib/utils";

/** Sign-out with cache teardown. Call it through `useAuth`, whose redirect depends on `isLoggingOut` */
export function useLogout() {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const isSignedOut = useRef(false);

    // Once the app is gone: cleared any earlier, mounted queries fetch the accounts and their keys again
    useEffect(
        () => () => {
            if (isSignedOut.current) clearAppCache();
        },
        []
    );

    const logout = useCallback(async () => {
        setIsLoggingOut(true);
        const toastId = toast.loading("Logging out…");
        const fail = (error: unknown) => {
            toast.error("Failed to logout", { id: toastId });
            console.error("Error logging out:", error);
            setIsLoggingOut(false);
        };
        try {
            const { error } = await authClient.signOut();
            if (error) {
                fail(error);
            } else {
                isSignedOut.current = true;
                toast.success("Logged out successfully", { id: toastId });
                // Still logging out until this page is gone, or AuthProvider would redirect too
                router.push("/login");
            }
        } catch (error) {
            fail(error);
        }
    }, [router]);

    return { logout, isLoggingOut };
}
