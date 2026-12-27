import { afterEach, expect, mock, spyOn, test } from "bun:test";
import type { Addon } from "@/lib/addons/types";
import { queryClient } from "@/lib/query-client";

// The real modules open the database
mock.module("@/features/addons/actions/addons", () => ({
    addAddon: mock(),
    getUserAddons: mock(),
    removeAddon: mock(),
    toggleAddon: mock(),
    updateAddonOrders: mock(),
}));
mock.module("@/features/media/actions/playback-history", () => ({ recordPlayback: mock(async () => {}) }));
const { manifestQueryOptions, sourcesQueryOptions, USER_ADDONS_KEY } = await import(
    "@/features/addons/hooks/use-addons"
);
const { useStreamingStore } = await import("./streaming");

const addon = { id: "a", name: "A", url: "https://addon.test", enabled: true, order: 0 } as Addon;
const HOUR = 60 * 60 * 1000;

const playWithCached = async (age: number) => {
    queryClient.setQueryData(USER_ADDONS_KEY, [addon]);
    queryClient.setQueryData(manifestQueryOptions(addon).queryKey, { id: "a", name: "A", resources: ["stream"] });
    queryClient.setQueryData(
        sourcesQueryOptions(addon, "tt1", "movie").queryKey,
        [{ title: "old", url: "https://old.test", addonId: "a", addonName: "A" }],
        { updatedAt: Date.now() - age }
    );
    await useStreamingStore.getState().play({ imdbId: "tt1", type: "movie", media: { title: "T", ids: {} } as never });
    return useStreamingStore.getState().selectedSource?.url;
};

const fetchMock = spyOn(globalThis, "fetch");
afterEach(() => {
    queryClient.clear();
    fetchMock.mockReset();
});

test("asks again when the sources are old", async () => {
    fetchMock.mockResolvedValue(Response.json({ streams: [{ name: "new", url: "https://new.test" }] }));
    expect(await playWithCached(HOUR)).toBe("https://new.test");
});

test("uses recent sources as they are", async () => {
    expect(await playWithCached(0)).toBe("https://old.test");
    expect(fetchMock).not.toHaveBeenCalled();
});

test("falls back to old sources while the addon is down", async () => {
    fetchMock.mockRejectedValue(new Error("down"));
    expect(await playWithCached(HOUR)).toBe("https://old.test");
});
