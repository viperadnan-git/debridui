import { cn } from "@/lib/utils";

/** Large enough to fill a poster without splitting the longest word */
function fitText(text: string) {
    const longestWord = Math.max(...text.split(/\s+/).map((word) => word.length));
    return Math.max(9, Math.min(26, 135 / longestWord, Math.sqrt(16_800 / text.length)));
}

interface ArtPlaceholderProps {
    /** Leave out where the title is already printed on or beside the artwork */
    text?: string;
    className?: string;
}

/** Stands in for missing artwork: a dark screen, lit by a projector */
export function ArtPlaceholder({ text, className }: ArtPlaceholderProps) {
    return (
        <span
            aria-hidden
            className={cn(
                "@container absolute inset-0 flex items-end overflow-hidden bg-neutral-900 bg-[conic-gradient(from_196deg_at_88%_-14%,transparent,rgb(255_255_255/0.17)_20deg,transparent_44deg)] text-white/85",
                className
            )}>
            {text && (
                <span
                    className="w-full p-[8cqw] text-left leading-[0.98] font-bold tracking-tight wrap-break-word whitespace-normal"
                    style={{ fontSize: `${fitText(text)}cqw` }}>
                    {text}
                </span>
            )}
        </span>
    );
}
