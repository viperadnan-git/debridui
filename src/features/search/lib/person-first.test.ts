import { expect, test } from "bun:test";
import { isPersonFirst } from "./person-first";

test("a person comes first only when the query is their name and not a title", () => {
    expect(isPersonFirst("sam demo", { name: "Sam Demo" }, { title: "Sam Demo: The Traveller" })).toBe(true);
    expect(isPersonFirst("zoelie sample ", { name: "Zoélie Sample" })).toBe(true);
    expect(isPersonFirst("ella lanter", { name: "Ella Lander" }, { title: "Ella Lanter" })).toBe(false);
    expect(isPersonFirst("alex example", { name: "Alex Example" }, { title: "Alex Example" })).toBe(false);
    expect(isPersonFirst("harbor")).toBe(false);
});
