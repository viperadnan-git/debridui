import { expect, test } from "bun:test";
import { DebridAuthError, DebridError, DebridRateLimitError } from "./debrid/types";
import { debridRetry, retryDelay } from "./query-client";

test("debridRetry stops on auth errors, long waits and the limit", () => {
    const retry = debridRetry(2);
    expect(retry(1, new DebridError("x"))).toBe(true);
    expect(retry(2, new DebridError("x"))).toBe(false);
    expect(retry(0, new DebridAuthError("x"))).toBe(false);
    expect(retry(0, new DebridRateLimitError("x", undefined, 60))).toBe(true);
    expect(retry(0, new DebridRateLimitError("x", undefined, 61))).toBe(false);
});

test("retryDelay follows Retry-After, else backs off", () => {
    expect(retryDelay(0, new DebridRateLimitError("x", undefined, 5))).toBe(5000);
    // An HTTP-date Retry-After parses to NaN
    expect(retryDelay(1, new DebridRateLimitError("x", undefined, Number.NaN))).toBe(2000);
    expect(retryDelay(10, new Error("x"))).toBe(30_000);
});
