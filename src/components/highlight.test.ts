import { expect, test } from "bun:test";
import { splitMatches } from "./highlight";

const matches = (text: string, query: string) => splitMatches(text, query).filter((_, i) => i % 2);

test("marks each searched word, whatever joins them", () => {
    expect(matches("The.Robots.S01E02.1080p", "the robots s01")).toEqual(["The", "Robots", "S01"]);
    expect(matches("Moonlantern 2014", "lantern")).toEqual(["lantern"]);
    expect(matches("Zoélie", "zoélie")).toEqual(["Zoélie"]);
});

test("marks short words only on their own, unless they are the whole search", () => {
    expect(matches("Call of the Offer", "call of")).toEqual(["Call", "of"]);
    expect(matches("UHD", "hd")).toEqual(["HD"]);
});

test("leaves text whole without a usable search", () => {
    expect(splitMatches("C++ (2020)", "")).toEqual(["C++ (2020)"]);
    expect(splitMatches("C++ (2020)", " ++( ")).toEqual(["C++ (2020)"]);
});
