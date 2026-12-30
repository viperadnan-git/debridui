import { expect, test } from "bun:test";
import { pageSlots } from "./pagination";

test("shows the first, current and last page when the total is known", () => {
    expect(pageSlots(1, 1)).toEqual([1]);
    expect(pageSlots(4, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageSlots(3, 6)).toEqual([1, 2, 3, null, 6]);
    expect(pageSlots(4, 6)).toEqual([1, null, 4, 5, 6]);
    expect(pageSlots(5, 10)).toEqual([1, null, 5, null, 10]);
    expect(pageSlots(10, 10)).toEqual([1, null, 8, 9, 10]);
});

test("offers only the next page when the total is unknown", () => {
    expect(pageSlots(1)).toEqual([1, 2, null]);
    expect(pageSlots(3)).toEqual([1, 2, 3, 4, null]);
    expect(pageSlots(8)).toEqual([1, null, 8, 9, null]);
});
