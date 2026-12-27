import type { DebridFileNode } from "@/lib/debrid/types";
import { getFileType } from "@/lib/utils";
import { FileType } from "@/types";

export const canPreviewFile = (type: FileType) =>
    type === FileType.IMAGE || type === FileType.VIDEO || type === FileType.TEXT;

export const filterPreviewableFiles = (files: DebridFileNode[]) =>
    files.filter((file) => file.type === "file" && canPreviewFile(getFileType(file.name)));
