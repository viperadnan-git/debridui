import { describe, expect, test } from "bun:test";
import { nearestOnNextLine } from "./arrow-navigation";

const card = (left: number, top: number) => ({ left, top, bottom: top + 150, width: 100 });

describe("nearestOnNextLine", () => {
    const cards = [card(0, 0), card(110, 0), card(220, 0), card(-60, 200), card(50, 200), card(0, 400)];

    test("takes the closest card on the next line", () => {
        expect(nearestOnNextLine(cards[1], cards, 1)).toBe(4);
        expect(nearestOnNextLine(cards[4], cards, -1)).toBe(0);
    });

    test("does not skip a short line for a closer card further on", () => {
        expect(nearestOnNextLine(cards[2], cards, 1)).toBe(4);
        expect(nearestOnNextLine(cards[3], cards, 1)).toBe(5);
    });

    test("finds nothing past the ends", () => {
        expect(nearestOnNextLine(cards[0], cards, -1)).toBe(-1);
        expect(nearestOnNextLine(cards[5], cards, 1)).toBe(-1);
        expect(nearestOnNextLine(cards[0], [], 1)).toBe(-1);
    });
});
