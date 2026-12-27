import { expect, test } from "bun:test";
import { MediaPlayer } from "@/lib/schemas";
import { Platform } from "@/types";
import { getAutoPreset } from "./quality";

test("auto gives 4K only to desktop apps and Kodi", () => {
    expect(getAutoPreset(MediaPlayer.IINA, Platform.MACOS)).toBe("4k");
    expect(getAutoPreset(MediaPlayer.KODI, Platform.ANDROID)).toBe("4k");
    expect(getAutoPreset(MediaPlayer.BROWSER, Platform.MACOS)).toBe("1080p");
    expect(getAutoPreset(MediaPlayer.VLC, Platform.ANDROID)).toBe("1080p");
    expect(getAutoPreset(MediaPlayer.INFUSE, Platform.IOS)).toBe("1080p");
});
