import { create } from "zustand";
import { filterPreviewableFiles } from "@/features/preview/utils/previewable";
import type { DebridFileNode } from "@/lib/debrid/types";
import type { FileType } from "@/types";

type PreviewMode = "gallery" | "single";

interface SinglePreviewOptions {
    url: string;
    title: string;
    fileType?: FileType;
}

interface PreviewState {
    // State
    isOpen: boolean;
    mode: PreviewMode;
    currentFile: DebridFileNode | null;
    currentIndex: number;
    previewableFiles: DebridFileNode[];
    // Single mode state (direct URL, no API fetch)
    directUrl: string | null;
    directTitle: string | null;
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
    mode: "gallery" as PreviewMode,
    currentFile: null,
    currentIndex: 0,
    previewableFiles: [],
    directUrl: null,
    directTitle: null,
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
            mode: "single",
            directUrl: url,
            directTitle: title,
            fileType: fileType ?? null,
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
