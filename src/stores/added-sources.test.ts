import { expect, test } from "bun:test";
import { forgetAddedFile, getAddedSourceKey, useAddedSourcesStore } from "./added-sources";

test("deleting a file forgets its source on that account only", () => {
    const [mine, other, kept] = [
        getAddedSourceKey("a", "magnet:1"),
        getAddedSourceKey("b", "magnet:1"),
        getAddedSourceKey("a", "magnet:2"),
    ];
    useAddedSourcesStore.setState({
        [mine]: { status: "ready", fileId: "1" },
        [other]: { status: "ready", fileId: "1" },
        [kept]: { status: "ready", fileId: "2" },
    });
    forgetAddedFile("a", "1");
    const added = useAddedSourcesStore.getState();
    expect([added[mine], added[other]?.fileId, added[kept]?.fileId]).toEqual([undefined, "1", "2"]);
});
