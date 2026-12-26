"use client";

import { type ReactNode, useRef } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export const getYouTubeId = (url?: string) => url?.match(/[?&]v=([\w-]{11})/)?.[1];

export function VideoDialog({ videoId, title, children }: { videoId: string; title: string; children: ReactNode }) {
    const contentRef = useRef<HTMLDivElement>(null);

    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent
                ref={contentRef}
                // Focus inside the frame would swallow Escape
                onOpenAutoFocus={(event) => {
                    event.preventDefault();
                    contentRef.current?.focus();
                }}
                className="gap-4 p-4 sm:max-w-[min(64rem,calc((100svh-8rem)*16/9))]">
                <DialogTitle className="pr-8">{title}</DialogTitle>
                <DialogDescription className="sr-only">Video player</DialogDescription>
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1`}
                    title={title}
                    allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="aspect-video w-full rounded-lg bg-black"
                />
            </DialogContent>
        </Dialog>
    );
}
