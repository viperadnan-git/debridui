import { afterEach, expect, mock, test } from "bun:test";
import { MutationObserver, QueryClient, QueryObserver } from "@tanstack/react-query";
import { TraktError } from "@/lib/trakt";
import { isRepeated, TRAKT_USER_KEY, traktMutationOptions } from "./trakt-mutation";

type Change = { id: number; rating: number };
const queryKey = [...TRAKT_USER_KEY, "ratings"];
const otherKey = [...TRAKT_USER_KEY, "watched"];
const queryClient = new QueryClient();
afterEach(() => queryClient.clear());

const setup = (request: (change: Change) => Promise<void>) => {
    queryClient.setQueryData(queryKey, {});
    const options = traktMutationOptions(queryClient, {
        queryKey,
        update: (data: Record<number, number>, { id, rating }: Change) => ({ ...data, [id]: rating }),
        request,
        refresh: () => [queryKey, otherKey],
    });
    const observer = new MutationObserver(queryClient, { ...options, retryDelay: 0 });
    return async (change: Change) => {
        if (!isRepeated(queryClient, queryKey, change)) await observer.mutate(change).catch(() => {});
    };
};
const shown = () => queryClient.getQueryData<Record<number, number>>(queryKey);

test("a double click is sent once, the same change to another title is not lost", async () => {
    const request = mock(async (_: Change) => {});
    const send = setup(request);
    await Promise.all([send({ id: 1, rating: 8 }), send({ id: 1, rating: 8 }), send({ id: 2, rating: 8 })]);
    expect(request.mock.calls.map(([{ id }]) => id)).toEqual([1, 2]);
});

test("a change Trakt is too busy for is sent again", async () => {
    const request = mock(async (_: Change) => {});
    request.mockRejectedValueOnce(new TraktError("busy", 429));
    await setup(request)({ id: 1, rating: 8 });
    expect(request).toHaveBeenCalledTimes(2);
    expect(shown()).toEqual({ 1: 8 });
});

test("a refused change is taken back, and those behind it still show", async () => {
    const seen: unknown[] = [];
    const send = setup(async ({ id }) => {
        if (id === 1) throw new TraktError("full", 420);
        seen.push(shown());
    });
    await Promise.all([send({ id: 1, rating: 8 }), send({ id: 2, rating: 3 })]);
    expect(seen).toEqual([{ 2: 3 }]);
});

test("two refused changes are both taken back", async () => {
    const send = setup(async () => {
        throw new TraktError("down", 503);
    });
    await Promise.all([send({ id: 1, rating: 8 }), send({ id: 2, rating: 3 })]);
    expect(shown()).toEqual({});
});

for (const refused of [0, 1, 3]) {
    test(`three changes fetch each list once, after the last (refused: ${refused || "none"})`, async () => {
        const events: string[] = [];
        const send = setup(async ({ id }) => {
            events.push(`change ${id}`);
            if (id === refused) throw new TraktError("full", 420);
        });
        const stop = [queryKey, otherKey].map((key) =>
            new QueryObserver(queryClient, {
                queryKey: key,
                queryFn: () => {
                    events.push(`${key[1]}`);
                    return {};
                },
                initialData: {},
                staleTime: Number.POSITIVE_INFINITY,
            }).subscribe(() => {})
        );
        await Promise.all([1, 2, 3].map((id) => send({ id, rating: 8 })));
        for (const unsubscribe of stop) unsubscribe();
        expect(events).toEqual(["change 1", "change 2", "change 3", "ratings", "watched"]);
    });
}
