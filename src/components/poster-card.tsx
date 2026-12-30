import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PosterCardProps extends Omit<ComponentProps<"span">, "title"> {
    title: string;
    text?: string;
    /** An icon or logo that fills its box, cut off by the corner */
    art: ReactNode;
    square?: boolean;
}

/** A poster in one colour, set with `className`. Everything scales with its width. Spans, so it can sit in a button */
export function PosterCard({ title, text, art, square, className, ...props }: PosterCardProps) {
    return (
        <span
            className={cn(
                "@container relative block overflow-hidden rounded-2xl bg-linear-to-br from-white/20 to-transparent to-60% text-left inset-ring inset-ring-white/15",
                square ? "aspect-square" : "aspect-2/3",
                className
            )}
            {...props}>
            <span
                aria-hidden
                className={cn(
                    "absolute -right-[14cqw] size-[92cqw] -rotate-12",
                    square ? "top-[36cqw]" : "top-[60cqw]"
                )}>
                {art}
            </span>
            <span className="relative block p-[9cqw]">
                <span className="block font-heading text-[15cqw] leading-[0.95] font-semibold tracking-tight text-balance">
                    {title}
                </span>
                {text && <span className="mt-[5cqw] block text-[7cqw] leading-snug text-pretty">{text}</span>}
            </span>
        </span>
    );
}
