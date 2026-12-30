import { afterAll, expect, spyOn, test } from "bun:test";
import type { Account } from "@/types";
import TorBoxClient from "./torbox";

const fetchSpy = spyOn(globalThis, "fetch");
afterAll(() => fetchSpy.mockRestore());

test.each([
    ["cached", true, true, "completed"],
    ["expired", true, true, "completed"],
    ["expired", true, false, "expired"],
    ["reported missing", true, false, "failed"],
    ["failed (Download): ERROR: gone", false, false, "failed"],
    ["uploading", true, false, "processing"],
    ["completed", false, false, "processing"],
    ["queued", false, false, "pending"],
] as const)("web download %s, finished %p, present %p is %s", async (state, finished, present, status) => {
    const item = {
        id: 1,
        name: "a.mp4",
        original_url: "https://example.com/a.mp4",
        download_state: state,
        download_finished: finished,
        download_present: present,
        progress: 1,
        created_at: "2026-01-01T00:00:00Z",
    };
    fetchSpy.mockResolvedValue(Response.json({ success: true, data: [item] }));

    const client = new TorBoxClient({ apiKey: "key" } as Account);
    const [download] = (await client.getWebDownloadList({ offset: 0, limit: 1 })).downloads;

    expect(download.status).toBe(status);
    // A ready item always has a link to copy or download
    expect(!!download.downloadLink).toBe(status === "completed");
});

test("a web download of one file has the name of that file", async () => {
    const item = { id: 1, name: "Episode 9", download_state: "cached", created_at: "2026-01-01T00:00:00Z" };
    const file = { id: 0, name: "Episode 9/Episode 9.webm", short_name: "Episode 9.webm", size: 1 };
    const data = [{ ...item, files: [file] }, { ...item, files: [file, file] }, item];
    fetchSpy.mockResolvedValue(Response.json({ success: true, data }));

    const client = new TorBoxClient({ apiKey: "key" } as Account);
    const { downloads } = await client.getWebDownloadList({ offset: 0, limit: 3 });

    expect(downloads.map(({ name }) => name)).toEqual(["Episode 9.webm", "Episode 9", "Episode 9"]);
});
