import { expect, test } from "bun:test";
import { getProxyTarget } from "./target";

test("allows the debrids that need the proxy", () => {
    for (const url of [
        "https://api.real-debrid.com/rest/1.0/user",
        "https://api.torbox.app/v1/api/user/me?a=1&b=2",
        "https://abc123.debrid.it/dl/1/file.srt",
        "https://cdn1.debrid.link/dl/1/file.srt",
    ])
        expect(getProxyTarget(url)?.href).toBe(url);
});

test("rejects every other address", () => {
    for (const url of [
        null,
        "",
        "api.torbox.app",
        "http://api.torbox.app/",
        "https://api.torbox.app.evil.com/",
        "https://api.torbox.app@evil.com/",
        "https://evildebrid.it/",
        "https://evildebrid.link/",
        "https://localhost/",
        "https://169.254.169.254/latest/meta-data",
    ])
        expect([url, getProxyTarget(url)]).toEqual([url, null]);
});
