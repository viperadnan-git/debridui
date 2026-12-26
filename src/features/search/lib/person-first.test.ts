import { expect, test } from "bun:test";
import { isPersonFirst } from "./person-first";

test("a person comes first only when the query is their name and not a title", () => {
    expect(isPersonFirst("tom hanks", { name: "Tom Hanks" }, { title: "Tom Hanks: The Nomad" })).toBe(true);
    expect(isPersonFirst("penelope cruz ", { name: "Penélope Cruz" })).toBe(true);
    expect(isPersonFirst("harry potter", { name: "Harry Porter" }, { title: "Harry Potter" })).toBe(false);
    expect(isPersonFirst("jack ryan", { name: "Jack Ryan" }, { title: "Jack Ryan" })).toBe(false);
    expect(isPersonFirst("dune")).toBe(false);
});
