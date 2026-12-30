import { expect, test } from "bun:test";
import { detectPlatform } from "@/lib/media/player";
import { Platform } from "@/types";

test("an iPad that calls itself a Mac is iOS", () => {
    const original = Object.getOwnPropertyDescriptor(globalThis, "navigator");
    Object.defineProperty(globalThis, "navigator", {
        configurable: true,
        value: { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15", maxTouchPoints: 5 },
    });
    try {
        expect(detectPlatform()).toBe(Platform.IOS);
    } finally {
        if (original) Object.defineProperty(globalThis, "navigator", original);
    }
});
