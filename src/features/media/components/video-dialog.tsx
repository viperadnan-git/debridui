"use client";

import { type ReactElement, useRef } from "react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export const getYouTubeId = (url?: string) => url?.match(/[?&]v=([\w-]{11})/)?.[1];

export function VideoDialog({ videoId, title, children }: { videoId: string; title: string; children: ReactElement }) {
    const contentRef = useRef<HTMLDivElement>(null);

    return (
        <Dialog>
            <DialogTrigger render={children} />
            <DialogContent
                ref={contentRef}
                drawerOnMobile={false}
                // Focus inside the frame would swallow Escape
                initialFocus={contentRef}
                className="gap-4 p-4 sm:max-w-[min(64rem,calc((100svh-8rem)*16/9))]">
                <DialogTitle className="pr-8">{title}</DialogTitle>
                <DialogDescription className="sr-only">Video player</DialogDescription>
                <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-2xl bg-black">
                    <iframe
                        src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1`}
                        title={title}
                        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
                        referrerPolicy="strict-origin-when-cross-origin"
                        className="size-full"
                    />
                </AspectRatio>
            </DialogContent>
        </Dialog>
    );
}
