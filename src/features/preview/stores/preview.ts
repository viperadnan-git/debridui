import { create } from "zustand";
import { filterPreviewableFiles } from "@/features/preview/utils/previewable";
import type { DebridFileNode } from "@/lib/debrid/types";
import type { FileType } from "@/types";

interface SinglePreviewOptions {
    url: string;
    title: string;
    fileType: FileType;
}

interface PreviewState {
    // State
    isOpen: boolean;
    currentFile: DebridFileNode | null;
    currentIndex: number;
    previewableFiles: DebridFileNode[];
    /** Set for a single link, which has no file on the debrid to ask for */
    directUrl: string | null;
    fileType: FileType | null;

    // Actions
    openPreview: (file: DebridFileNode, allFiles: DebridFileNode[]) => void;
    openSinglePreview: (options: SinglePreviewOptions) => void;
    closePreview: () => void;
    navigateNext: () => void;
    navigatePrevious: () => void;
}

const initialState = {
    isOpen: false,
    currentFile: null,
    currentIndex: 0,
    previewableFiles: [],
    directUrl: null,
    fileType: null,
};

export const usePreviewStore = create<PreviewState>()((set, get) => ({
    ...initialState,

    openPreview: (file, allFiles) => {
        // Filter files by supported types using registry
        const previewableFiles = filterPreviewableFiles(allFiles);
        const currentIndex = previewableFiles.indexOf(file);

        set({
            ...initialState,
            isOpen: true,
            currentFile: file,
            currentIndex: Math.max(currentIndex, 0),
            previewableFiles,
        });
    },

    openSinglePreview: ({ url, title, fileType }) => {
        set({
            ...initialState,
            isOpen: true,
            currentFile: { id: url, name: title, size: undefined, type: "file", children: [] },
            directUrl: url,
            fileType,
        });
    },

    // The file stays, as it is still on screen while the dialog closes
    closePreview: () => set({ isOpen: false }),

    navigateNext: () => {
        const { currentIndex, previewableFiles } = get();
        if (previewableFiles.length === 0) return;

        const nextIndex = (currentIndex + 1) % previewableFiles.length;
        set({
            currentIndex: nextIndex,
            currentFile: previewableFiles[nextIndex],
        });
    },

    navigatePrevious: () => {
        const { currentIndex, previewableFiles } = get();
        if (previewableFiles.length === 0) return;

        const prevIndex = currentIndex === 0 ? previewableFiles.length - 1 : currentIndex - 1;
        set({
            currentIndex: prevIndex,
            currentFile: previewableFiles[prevIndex],
        });
    },
}));
