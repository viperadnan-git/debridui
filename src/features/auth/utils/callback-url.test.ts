import { expect, test } from "bun:test";
import { getCallbackUrl, getLoginUrl } from "./callback-url";

const parse = (query: string) => getCallbackUrl(new URLSearchParams(query));

test("keeps paths on this site", () => {
    expect(parse("callbackUrl=%2Ffiles%3Fq%3Da%20b%23top")).toBe("/files?q=a b#top");
    expect(parse("")).toBeNull();
});

test("rejects anything a browser reads as another site", () => {
    for (const url of [
        "https://evil.com",
        "//evil.com",
        "/%5Cevil.com",
        "/%09/evil.com",
        "/%0A/evil.com",
        "/%0D%5Cevil.com",
    ])
        expect([url, parse(`callbackUrl=${url}`)]).toEqual([url, null]);
});

test("login returns to the same address, query included", () => {
    const { searchParams } = new URL(getLoginUrl("/files", new URLSearchParams({ q: "a&b", page: "2" })), "http://x");
    expect(getCallbackUrl(searchParams)).toBe("/files?q=a%26b&page=2");
});
