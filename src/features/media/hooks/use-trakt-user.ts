import {
    type QueryClient,
    type QueryKey,
    queryOptions,
    useMutation,
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";
import { authAccountsQuery, useSignInMethods } from "@/features/auth/hooks/use-sign-in-methods";
import { isRepeated, TRAKT_USER_KEY, traktMutationOptions } from "@/features/media/utils/trakt-mutation";
import {
    getWatchCount,
    isFinished,
    isInWatchlist,
    setEpisodesWatched,
    setInWatchlist,
    setMovieWatched,
    setUserRating,
} from "@/features/media/utils/trakt-user";
import { useUserSettings } from "@/features/settings/hooks/use-user-settings";
import { authClient } from "@/lib/auth-client";
import { QUERY_CACHE_STALE_TIME, TRAKT_PROVIDER } from "@/lib/constants";
import {
    isTraktSignedOut,
    type MediaIds,
    type MediaItem,
    type MediaType,
    TraktError,
    type TraktMedia,
    type TraktMediaItem,
    traktClient,
} from "@/lib/trakt";
import { askToConfirm } from "@/stores/confirm";

const WATCHLIST_KEY = [...TRAKT_USER_KEY, "watchlist"];

export const forgetTraktUser = (queryClient: QueryClient) => queryClient.removeQueries({ queryKey: TRAKT_USER_KEY });

const STALE_TIME = 5 * 60 * 1000;

/** Better Auth renews a token this close to its end */
const RENEWAL_MARGIN_MS = 5000;

/** `refused` is a token that Trakt turned down before it was due to expire */
const tokenQuery = (refused?: string) =>
    queryOptions({
        queryKey: [...TRAKT_USER_KEY, "token"],
        // The token stays in memory
        meta: { persist: false },
        queryFn: async ({ client }) => {
            const accounts = client.getQueryData(authAccountsQuery.queryKey) ?? [];
            // Connecting again updates the row, so this is the one they connected last
            const [account] = accounts
                .filter(({ providerId }) => providerId === TRAKT_PROVIDER)
                .sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt));
            if (!account) throw new TraktError("Connect Trakt in Settings", 401);

            const request = { accountId: account.id };
            const latest = await authClient.getAccessToken(request);
            const { data, error } =
                latest.data && latest.data.accessToken === refused ? await authClient.refreshToken(request) : latest;
            // Better Auth answers 400 when Trakt will not renew it
            if (!data?.accessToken)
                throw new TraktError("Reconnect Trakt in Settings", error?.status === 400 ? 401 : error?.status);
            return { accessToken: data.accessToken, accessTokenExpiresAt: data.accessTokenExpiresAt };
        },
        // A renewal works once and takes seconds: when another tab or device was first, its token is there by the second retry
        retry: 2,
        staleTime: ({ state: { data, dataUpdatedAt } }) =>
            data?.accessTokenExpiresAt
                ? Math.max(0, +new Date(data.accessTokenExpiresAt) - RENEWAL_MARGIN_MS - dataUpdatedAt)
                : 0,
    });

/** Runs a request with the user's token, and once more with a new one if Trakt refuses it */
export async function asUser<T>(queryClient: QueryClient, request: (token: string) => Promise<T>): Promise<T> {
    const { accessToken } = await queryClient.query(tokenQuery());
    try {
        return await request(accessToken);
    } catch (error) {
        if (!isTraktSignedOut(error)) throw error;
        const latest = await queryClient.query({ ...tokenQuery(accessToken), staleTime: 0 });
        return request(latest.accessToken);
    }
}

/** Off until known, so that nothing waits for it */
export function useTraktAccount() {
    const { accounts, error, refetch } = useSignInMethods();
    return {
        isConnected: !!accounts?.some(({ providerId }) => providerId === TRAKT_PROVIDER),
        isKnown: !!accounts,
        error,
        refetch,
    };
}

/** What Trakt refuses stays refused; only a lost connection or its own faults are worth another try */
const retry = (failureCount: number, error: Error) =>
    failureCount < 3 && !(error instanceof TraktError && error.status && error.status < 500);

interface TraktUserQueryOptions {
    enabled?: boolean;
    staleTime?: number;
    refetchOnWindowFocus?: boolean;
}

const traktUserQuery = <T>(
    key: (string | number)[],
    request: (token: string) => Promise<T>,
    options?: TraktUserQueryOptions
) =>
    queryOptions({
        queryKey: [...TRAKT_USER_KEY, ...key],
        queryFn: ({ client }) => asUser(client, request),
        staleTime: STALE_TIME,
        refetchOnWindowFocus: true,
        retry,
        ...options,
    });

function useTraktUserQuery<T>(
    key: (string | number)[],
    request: (token: string) => Promise<T>,
    { enabled = true, ...options }: TraktUserQueryOptions = {}
) {
    const { isConnected } = useTraktAccount();
    return useQuery({ ...traktUserQuery(key, request, options), enabled: isConnected && enabled });
}

export const useTraktProfile = () => useTraktUserQuery(["profile"], (token) => traktClient.getUser(token));

export const useTraktWatchlist = (enabled = true) =>
    useTraktUserQuery(["watchlist"], (token) => traktClient.getWatchlist(token), { enabled });

export const useTraktUpNext = () => useTraktUserQuery(["up-next"], (token) => traktClient.getUpNext(token));

export const useTraktRecommendations = (type: MediaType, enabled: boolean) =>
    useTraktUserQuery(["recommendations", type], (token) => traktClient.getRecommendations(token, type), {
        enabled,
        // They would change places under the user
        staleTime: QUERY_CACHE_STALE_TIME,
        refetchOnWindowFocus: false,
    });

export const useTraktUserRatings = (type: MediaType) =>
    useTraktUserQuery(["ratings", type], (token) => traktClient.getUserRatings(token, type));

const watchedQuery = (type: MediaType) =>
    traktUserQuery(["watched", type], (token) => traktClient.getWatched(token, type));

export function useLoadTraktWatched(type: MediaType) {
    const { isConnected } = useTraktAccount();
    useQuery({ ...watchedQuery(type), enabled: isConnected });
}

/** Undefined while not known. Only reads what `TraktWatchedLoader` fetched, as every poster on a page asks */
export const useWatchCount = (type: MediaType, ids?: MediaIds) =>
    useQuery({ ...watchedQuery(type), enabled: false, select: (watched) => getWatchCount(watched, ids) }).data;

/** A list without the titles the user finished, if they chose to hide those */
export function useShownItems<T extends MediaItem>(items?: T[], keepWatched?: boolean) {
    const { isConnected } = useTraktAccount();
    const isHiding = useUserSettings(isConnected).data?.watched_titles === "hide";
    const { data: movies } = useQuery({ ...watchedQuery("movie"), enabled: false });
    const { data: shows } = useQuery({ ...watchedQuery("show"), enabled: false });
    if (!isHiding || keepWatched) return items;

    return items?.filter(({ movie, show }) => {
        const watched = movie ? movies : shows;
        return !watched || !isFinished(getWatchCount(watched, (movie ?? show)?.ids));
    });
}

export const useTraktShowProgress = (show?: TraktMedia) => {
    const id = show?.ids?.trakt ?? 0;
    return useTraktUserQuery(["show-progress", id], (token) => traktClient.getShowProgress(token, id), {
        enabled: !!id,
    });
};

function useTraktUserMutation<TData, TVariables>({
    queryKey: key,
    update,
    request,
    refresh,
}: {
    queryKey: (string | number)[];
    update: (data: TData, variables: TVariables) => TData;
    request: (token: string, variables: TVariables) => Promise<void>;
    refresh?: (queryClient: QueryClient) => QueryKey[];
}) {
    const queryClient = useQueryClient();
    const queryKey = [...TRAKT_USER_KEY, ...key];
    const { mutate } = useMutation(
        traktMutationOptions(queryClient, {
            queryKey,
            update,
            request: (variables) => asUser(queryClient, (token) => request(token, variables)),
            refresh,
        })
    );

    return (variables: TVariables) => {
        if (!isRepeated(queryClient, queryKey, variables)) mutate(variables);
    };
}

export const useSetWatchlisted = () =>
    useTraktUserMutation({
        queryKey: ["watchlist"],
        update: setInWatchlist,
        request: (token, { type, media, listed }) =>
            traktClient.setWatchlisted(token, { type, id: media.ids?.trakt ?? 0 }, listed),
    });

export const useSetRating = (type: MediaType) =>
    useTraktUserMutation({
        queryKey: ["ratings", type],
        update: setUserRating,
        request: (token, { id, rating }) => traktClient.setRating(token, { type, id }, rating),
    });

/** Trakt takes a title off the watchlist once it is watched. The list is long, so only then is it fetched again */
const getChangedWatchlist = (queryClient: QueryClient, item: TraktMediaItem) =>
    isInWatchlist(queryClient.getQueryData(WATCHLIST_KEY) ?? [], item) ? [WATCHLIST_KEY] : [];

export const useSetMovieWatched = (movie: TraktMedia) => {
    const id = movie.ids?.trakt ?? 0;
    const setWatched = useTraktUserMutation({
        queryKey: ["watched", "movie"],
        update: setMovieWatched,
        request: (token, { watched, watchedAt }) =>
            traktClient.setWatched(token, { type: "movie", id }, watched, watchedAt),
        refresh: (queryClient) => getChangedWatchlist(queryClient, { movie }),
    });
    return (change: { watched: boolean; watchedAt?: string }) => setWatched({ ids: movie.ids, ...change });
};

export const useSetEpisodesWatched = (show: TraktMedia) => {
    const id = show.ids?.trakt ?? 0;
    return useTraktUserMutation({
        queryKey: ["show-progress", id],
        update: setEpisodesWatched,
        request: (token, { seasons, watched, onRelease }) =>
            traktClient.setWatched(token, { type: "show", id, seasons }, watched, onRelease ? "released" : undefined),
        refresh: (queryClient) => [
            // It may lack a season that is new to it
            [...TRAKT_USER_KEY, "show-progress", id],
            [...TRAKT_USER_KEY, "watched", "show"],
            [...TRAKT_USER_KEY, "up-next"],
            ...getChangedWatchlist(queryClient, { show }),
        ],
    });
};

export const confirmUnwatched = (what: string) =>
    askToConfirm({
        title: `Mark ${what} unwatched?`,
        description: "This removes every play from your Trakt history. It can’t be undone.",
        confirmText: "Mark unwatched",
        variant: "destructive",
    });
