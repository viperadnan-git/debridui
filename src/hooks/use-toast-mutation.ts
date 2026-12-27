import { type UseMutationOptions, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

interface ToastMessages<TData> {
    loading?: string;
    success?: string | ((result: TData) => string);
    error?: string;
}

export function useToastMutation<TData = unknown, TVariables = void, TContext = unknown>(
    mutationFn: (variables: TVariables) => Promise<TData>,
    messages?: ToastMessages<TData>,
    options?: Omit<UseMutationOptions<TData, Error, TVariables, TContext>, "mutationFn">
) {
    return useMutation<TData, Error, TVariables, TContext>({
        mutationFn: async (variables) => {
            const toastId = messages?.loading ? toast.loading(messages.loading) : undefined;
            try {
                const result = await mutationFn(variables);

                const successMsg = messages?.success
                    ? typeof messages.success === "function"
                        ? messages.success(result)
                        : messages.success
                    : undefined;

                if (successMsg) {
                    toast.success(successMsg, { id: toastId });
                } else if (toastId) {
                    toast.dismiss(toastId);
                }

                return result;
            } catch (error) {
                if (messages?.error) {
                    const errorMsg = error instanceof Error ? error.message : "Unknown error";
                    toast.error(`${messages.error}: ${errorMsg}`, { id: toastId });
                } else if (toastId) {
                    toast.dismiss(toastId);
                }

                throw error;
            }
        },
        ...options,
    });
}
