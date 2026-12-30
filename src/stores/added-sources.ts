import { create } from "zustand";

export interface AddedSource {
    status: "adding" | "downloading" | "ready" | "removing";
    /** Missing when the addon added the file, as it does not say which one it is */
    fileId?: string;
}

/** Sources added to a debrid in this visit, so a list that closes and opens again still knows them */
export const useAddedSourcesStore = create<Record<string, AddedSource | undefined>>()(() => ({}));

export const getAddedSourceKey = (accountId: string, uri?: string) => `${accountId}:${uri}`;

/** The file was deleted, so its source can be added again */
export function forgetAddedFile(accountId: string, fileId: string) {
    const forgotten = Object.entries(useAddedSourcesStore.getState())
        .filter(([key, added]) => key.startsWith(`${accountId}:`) && added?.fileId === fileId)
        .map(([key]) => [key, undefined]);
    if (forgotten.length) useAddedSourcesStore.setState(Object.fromEntries(forgotten));
}
