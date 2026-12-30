import { afterEach, expect, spyOn, test } from "bun:test";
import { toast } from "sonner";
import {
    calculateAge,
    copyToClipboard,
    formatLocalizedDate,
    formatRelativeTime,
    formatSessionIp,
    formatShortRelativeTime,
    formatYear,
} from "./index";

const zone = process.env.TZ;
afterEach(() => {
    process.env.TZ = zone;
});

test("a date without a time is the same day in every time zone", () => {
    for (const tz of ["America/Los_Angeles", "UTC", "Pacific/Auckland"]) {
        process.env.TZ = tz;
        expect([tz, formatLocalizedDate("2024-03-01")]).toEqual([tz, "Mar 1, 2024"]);
        expect([tz, formatYear("2024-01-01")]).toEqual([tz, 2024]);
        expect([tz, calculateAge("1990-03-01", "2024-02-29")]).toEqual([tz, 33]);
    }
});

test("a date with a time is shown in the viewer's time zone", () => {
    process.env.TZ = "America/Los_Angeles";
    expect(formatLocalizedDate("2024-03-01T02:00:00.000Z")).toBe("Feb 29, 2024");
});

test("a session's IP says when it is only a network", () => {
    expect(formatSessionIp("203.0.113.7")).toBe("203.0.113.7");
    expect(formatSessionIp("2001:0db8:85a3:0012:0000:0000:0000:0000")).toBe("2001:db8:85a3:12::/64");
    expect(formatSessionIp("0000:0000:0000:0000:0000:0000:0000:0000")).toBeNull();
    expect(formatSessionIp("")).toBeNull();
});

test("a short relative time tells minutes from months", () => {
    const ago = (minutes: number) => formatShortRelativeTime(new Date(Date.now() - minutes * 60_000));
    expect([5, 60, 24 * 60, 90 * 24 * 60, 800 * 24 * 60].map(ago)).toEqual([
        "5m ago",
        "1h ago",
        "1d ago",
        "3mo ago",
        "2y ago",
    ]);
});

test("copying without clipboard access shows our message, not the browser's", async () => {
    const error = spyOn(toast, "error");
    await copyToClipboard("text", { success: "Copied" });
    expect(error.mock.calls).toEqual([["Couldn’t copy to clipboard"]]);
    error.mockRestore();
});

test("a missing or broken date is named, not thrown", () => {
    for (const date of [new Date("nope"), new Date(undefined as never)])
        expect([formatRelativeTime(date), formatShortRelativeTime(date)]).toEqual(["Unknown date", "Unknown date"]);
});
