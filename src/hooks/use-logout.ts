"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearAppCache } from "@/lib/utils";

/** Sign-out with cache teardown. Independent of AuthProvider, so error and 404 screens can use it. */
export function useLogout() {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const logout = useCallback(async () => {
        setIsLoggingOut(true);
        const toastId = toast.loading("Logging out…");
        const fail = (error: unknown) => {
            toast.error("Failed to logout", { id: toastId });
            console.error("Error logging out:", error);
        };
        try {
            await clearAppCache();
            const { error } = await authClient.signOut();
            if (error) {
                fail(error);
            } else {
                toast.success("Logged out successfully", { id: toastId });
                router.push("/login");
            }
        } catch (error) {
            fail(error);
        }
        setIsLoggingOut(false);
    }, [router]);

    return { logout, isLoggingOut };
}
