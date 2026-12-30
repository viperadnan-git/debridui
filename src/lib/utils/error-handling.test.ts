import { expect, test } from "bun:test";
import { runEach } from "./error-handling";

test("a failure does not stop the rest of a batch", async () => {
    const result = await runEach([1, 2, 3], async (n) => {
        if (n === 2) throw new Error("no");
    });
    expect(result).toEqual({ done: [1, 3], failures: ["no"] });
});
