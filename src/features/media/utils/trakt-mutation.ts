import { hashKey, type MutationOptions, type QueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";
import { TraktError } from "@/lib/trakt";
import { getErrorMessage } from "@/lib/utils/error-handling";

const SCOPE = "trakt-user";

/** Everything here belongs to one Trakt user, so it goes when they disconnect */
export const TRAKT_USER_KEY = [SCOPE];

interface TraktMutation<TData, TVariables> {
    /** The list that shows the change. `TVariables` must name the title when the list holds several */
    queryKey: QueryKey;
    update: (data: TData, variables: TVariables) => TData;
    request: (variables: TVariables) => Promise<void>;
    /** What only Trakt knows after it. A list it refuses to change is always fetched again */
    refresh?: (queryClient: QueryClient) => QueryKey[];
}

const findPending = (queryClient: QueryClient, mutationKey: QueryKey) =>
    queryClient.getMutationCache().findAll({ mutationKey, status: "pending" });

/** Shows the change at once and takes it back if Trakt refuses it */
export const traktMutationOptions = <TData, TVariables>(
    queryClient: QueryClient,
    { queryKey, update, request, refresh = () => [] }: TraktMutation<TData, TVariables>
): MutationOptions<void, Error, TVariables, { previous?: TData }> => ({
    mutationKey: queryKey,
    mutationFn: request,
    // Trakt takes one change a second: they wait for each other, and a refused one tries again
    scope: { id: SCOPE },
    retry: (failureCount, error) => failureCount < 3 && error instanceof TraktError && error.status === 429,
    onMutate: async (variables) => {
        await queryClient.cancelQueries({ queryKey });
        const previous = queryClient.getQueryData<TData>(queryKey);
        if (previous !== undefined) queryClient.setQueryData<TData>(queryKey, update(previous, variables));
        return { previous };
    },
    onError: (error, _variables, context) => {
        if (context?.previous !== undefined) {
            let shown: TData = context.previous;
            // The first is this one; those behind it still show, but must not bring it back if they fail too
            for (const { state } of findPending(queryClient, queryKey).slice(1)) {
                if (state.context) (state.context as { previous?: TData }).previous = shown;
                shown = update(shown, state.variables as TVariables);
            }
            queryClient.setQueryData<TData>(queryKey, shown);
        }
        toast.error("Trakt was not updated", { description: getErrorMessage(error) });
    },
    onSettled: (_data, error) => {
        // While others wait their turn, Trakt's answer would undo them on screen; the last one refreshes
        for (const key of error ? [queryKey] : refresh(queryClient)) {
            const own = hashKey(key) === hashKey(queryKey) ? 1 : 0;
            if (findPending(queryClient, key).length === own)
                queryClient.invalidateQueries({ queryKey: key, refetchType: "none" });
        }
        // Lists that several of them change are long, so they are fetched once, after the last
        const isLast = queryClient.isMutating({ predicate: ({ options }) => options.scope?.id === SCOPE }) === 1;
        if (isLast)
            queryClient.refetchQueries({
                queryKey: TRAKT_USER_KEY,
                type: "active",
                predicate: ({ state }) => state.isInvalidated,
            });
    },
});

/** A double click comes before the first shows, and Trakt would count a second play */
export const isRepeated = (queryClient: QueryClient, queryKey: QueryKey, variables: unknown) => {
    const last = findPending(queryClient, queryKey).at(-1);
    return !!last && hashKey([last.state.variables]) === hashKey([variables]);
};
