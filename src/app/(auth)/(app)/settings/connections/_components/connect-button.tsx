import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSignInMethods } from "@/features/auth/hooks/use-sign-in-methods";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/utils/error-handling";

const PAGE = "/settings/connections";

/** Until the accounts are known it is a placeholder, or a way to ask for them again */
export function ConnectButton({
    provider,
    name,
    isReconnect,
    onBeforeLeave,
}: {
    provider: string;
    name: string;
    isReconnect?: boolean;
    onBeforeLeave?: () => Promise<void>;
}) {
    const { accounts, error, refetch } = useSignInMethods();
    const { mutate, isPending, isSuccess } = useMutation({
        mutationFn: async () => {
            await onBeforeLeave?.();
            const { error } = await authClient.linkSocial({
                provider,
                callbackURL: PAGE,
                errorCallbackURL: `${PAGE}?provider=${provider}`,
            });
            if (error) throw new Error(error.message);
        },
        onError: (error) => toast.error(`Could not open ${name}`, { description: getErrorMessage(error) }),
    });
    // After success it stays disabled while the browser moves to the provider
    const isBusy = isPending || isSuccess;
    const label = isReconnect ? "Reconnect" : "Connect";

    if (!accounts) {
        if (!error) return <Skeleton className="h-8 w-20 rounded-full" />;
        return (
            <Button size="sm" variant="secondary" onClick={() => refetch()}>
                Try again
            </Button>
        );
    }

    return (
        <Button
            size="sm"
            variant={isReconnect ? "default" : "secondary"}
            aria-label={`${label} ${name}`}
            disabled={isBusy}
            onClick={() => mutate()}>
            {isBusy ? "Opening…" : label}
        </Button>
    );
}
