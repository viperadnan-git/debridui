import { expect, test } from "bun:test";
import type { DebridFileNode } from "@/lib/debrid/types";
import { usePreviewStore } from "./preview";

test("opens the exact file when another has the same name", () => {
    const cover = (id: string): DebridFileNode => ({ id, name: "cover.jpg", size: 1, type: "file", children: [] });
    const files = [cover("disc-1"), cover("disc-2")];
    usePreviewStore.getState().openPreview(files[1], files, "torrent");
    expect(usePreviewStore.getState().currentIndex).toBe(1);
});
