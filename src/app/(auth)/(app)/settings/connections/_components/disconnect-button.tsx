import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authAccountsQuery, useSignInMethods } from "@/features/auth/hooks/use-sign-in-methods";
import { authClient } from "@/lib/auth-client";
import { getErrorMessage } from "@/lib/utils/error-handling";
import { askToConfirm } from "@/stores/confirm";

export function DisconnectButton({
    provider,
    name,
    description,
    disabled,
    className,
}: {
    provider: string;
    name: string;
    /** What changes, for the dialog that asks first */
    description: string;
    disabled?: boolean;
    className?: string;
}) {
    const queryClient = useQueryClient();
    const { accounts = [] } = useSignInMethods();
    const others = accounts.filter(({ providerId }) => providerId !== provider);

    const { mutate, isPending } = useMutation({
        mutationFn: async () => {
            for (const { id, providerId } of accounts) {
                if (providerId !== provider) continue;
                const { error } = await authClient.unlinkAccount({ accountId: id });
                if (error) throw new Error(error.message);
            }
        },
        onSuccess: () => {
            queryClient.setQueryData(authAccountsQuery.queryKey, others);
            toast.success(`${name} disconnected`);
        },
        onError: (error) => toast.error(`Could not disconnect ${name}`, { description: getErrorMessage(error) }),
        onSettled: () => queryClient.invalidateQueries({ queryKey: authAccountsQuery.queryKey }),
    });

    const handleClick = async () => {
        if (!others.length) {
            toast.error(`${name} is your only way to sign in`, {
                description: "Set a password under Profile & security first, then disconnect it.",
            });
            return;
        }
        const confirmed = await askToConfirm({
            title: `Disconnect ${name}?`,
            description,
            confirmText: "Disconnect",
            variant: "destructive",
        });
        if (confirmed) mutate();
    };

    return (
        <Button
            size="sm"
            variant="secondary"
            className={className}
            aria-label={`Disconnect ${name}`}
            disabled={disabled || isPending}
            onClick={handleClick}>
            {isPending ? "Disconnecting…" : "Disconnect"}
        </Button>
    );
}
