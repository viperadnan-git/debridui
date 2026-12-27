import { expect, spyOn, test } from "bun:test";
import { toast } from "sonner";
import { toastFailures } from "./error-handling";

test("toastFailures shows one toast for a batch", () => {
    const error = spyOn(toast, "error").mockReturnValue(1);
    toastFailures("Couldn’t add", "link", []);
    expect(error).not.toHaveBeenCalled();

    toastFailures("Couldn’t add", "link", ["Bad link"], 7);
    expect(error).toHaveBeenLastCalledWith("Couldn’t add 1 link", { id: 7, description: "Bad link" });

    toastFailures("Couldn’t add", "link", ["Bad link", "Bad link", "Limit reached"]);
    expect(error).toHaveBeenLastCalledWith("Couldn’t add 3 links", {
        id: undefined,
        description: "Bad link (and 1 more)",
    });
    error.mockRestore();
});
