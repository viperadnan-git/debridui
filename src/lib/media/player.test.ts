import { expect, test } from "bun:test";
import { detectPlatform, getExternalPlayers } from "@/lib/media/player";
import { MediaPlayer } from "@/lib/schemas";
import { Platform } from "@/types";

test("only offers apps that exist on the platform", () => {
    expect(getExternalPlayers(Platform.ANDROID)).toEqual([
        MediaPlayer.VLC,
        MediaPlayer.KODI,
        MediaPlayer.MX_PLAYER,
        MediaPlayer.MX_PLAYER_PRO,
    ]);
    expect(getExternalPlayers(Platform.MACOS)).toContain(MediaPlayer.IINA);
    expect(getExternalPlayers(Platform.UNKNOWN)).toEqual([]);
});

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
