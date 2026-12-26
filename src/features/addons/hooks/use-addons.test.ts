import { expect, mock, test } from "bun:test";
import { QueryClient } from "@tanstack/react-query";
import type { Addon, AddonManifest } from "@/lib/addons/types";

// The real module opens the database
mock.module("@/features/addons/actions/addons", () => ({
    addAddon: mock(),
    getUserAddons: mock(),
    removeAddon: mock(),
    toggleAddon: mock(),
    updateAddonOrders: mock(),
}));
const { getStreamCapableAddons, manifestQueryOptions, upToFirstLoading } = await import("./use-addons");

const addon = (id: string) => ({ id, name: id, url: "http://127.0.0.1:1", enabled: true, order: 0 }) as Addon;
const clientWith = (manifests: Record<string, string[]>) => {
    const client = new QueryClient();
    for (const [id, resources] of Object.entries(manifests))
        client.setQueryData(manifestQueryOptions(addon(id)).queryKey, { resources } as unknown as AddonManifest);
    return client;
};

test("an addon that cannot be reached does not stop the others", async () => {
    const found = await getStreamCapableAddons([addon("Dead"), addon("Good")], clientWith({ Good: ["stream"] }));
    expect(found.map((a) => a.id)).toEqual(["Good"]);
});

test("the unreachable addon is named when no other can stream", () => {
    const found = getStreamCapableAddons([addon("Dead"), addon("Catalog")], clientWith({ Catalog: ["catalog"] }));
    expect(found).rejects.toThrow("Could not reach Dead");
});

test("a later addon waits for the ones before it, but not for one that failed", () => {
    const done = (...data: string[]) => ({ data, isLoading: false });
    const searching = { data: undefined, isLoading: true };
    const failed = { data: undefined, isLoading: false };

    expect(upToFirstLoading([done("a"), searching, done("c")])).toEqual(["a"]);
    expect(upToFirstLoading([done("a"), failed, done("c")])).toEqual(["a", "c"]);
});
