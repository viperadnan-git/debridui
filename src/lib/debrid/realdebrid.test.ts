import { afterAll, expect, spyOn, test } from "bun:test";
import type { Account } from "@/types";
import RealDebridClient from "./realdebrid";

const fetchSpy = spyOn(globalThis, "fetch");
afterAll(() => fetchSpy.mockRestore());

test("a search covers a library of more than one request", async () => {
    const library = Array.from({ length: 5001 }, (_, i) => ({
        id: `${i}`,
        filename: i === 5000 ? "Moonlantern" : `Robots ${i}`,
        status: "downloaded",
        added: "2026-01-01T00:00:00Z",
    }));
    const requests: string[] = [];
    fetchSpy.mockImplementation((async (url: string) => {
        const { searchParams } = new URL(decodeURIComponent(url.slice(url.indexOf("https%3A"))));
        requests.push(searchParams.toString());
        const offset = Number(searchParams.get("offset"));
        return Response.json(library.slice(offset, offset + Number(searchParams.get("limit"))), {
            headers: { "X-Total-Count": `${library.length}` },
        });
    }) as unknown as typeof fetch);

    const found = await new RealDebridClient({ apiKey: "key" } as Account).findTorrents("moonlantern");

    expect(found.map(({ id }) => id)).toEqual(["5000"]);
    expect(requests).toEqual(["limit=5000", "limit=5000&offset=5000"]);
});
