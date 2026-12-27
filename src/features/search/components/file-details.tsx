import { FileIcon } from "@phosphor-icons/react";
import { Highlight } from "@/components/highlight";
import type { DebridFile } from "@/lib/debrid/types";
import { cn, formatRelativeTime, formatSize } from "@/lib/utils";
import { Facts } from "./title-meta";

/** What a file's row shows, in both searches. The row itself is the caller's, a flex container */
export function FileDetails({ file }: { file: DebridFile }) {
    const { name, status, progress } = file;

    return (
        <>
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-foreground/6 text-muted-foreground">
                <FileIcon aria-hidden className="size-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
                {/* Two lines, as names often differ only at the end */}
                <h3
                    translate="no"
                    className="line-clamp-2 font-sans text-sm leading-snug font-medium wrap-anywhere sm:text-base sm:leading-snug">
                    <Highlight>{name}</Highlight>
                </h3>
                <Facts>
                    {status && status !== "completed" && (
                        <span
                            className={cn("capitalize", status === "failed" ? "text-destructive" : "text-brand-text")}>
                            {status}
                            {!!progress && progress < 100 && ` ${Math.floor(progress)}%`}
                        </span>
                    )}
                    <span>{formatSize(file.size)}</span>
                    <span className="font-normal text-foreground/70">
                        {formatRelativeTime(file.completedAt || file.createdAt)}
                    </span>
                </Facts>
            </div>
        </>
    );
}
