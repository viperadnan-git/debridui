"use client";

import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MovingArtProps {
    className?: string;
    children: ReactNode;
}

/** Holds artwork that moves by itself: adds a pause button, and rests while off screen */
export function MovingArt({ className, children }: MovingArtProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [isPaused, setIsPaused] = useState(false);
    const [isOnScreen, setIsOnScreen] = useState(true);

    useEffect(() => {
        if (!ref.current) return;
        const observer = new IntersectionObserver(([entry]) => setIsOnScreen(entry.isIntersecting));
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={ref} data-paused={isPaused || !isOnScreen || undefined} className={cn("relative", className)}>
            {children}
            <Button
                variant="secondary"
                size="icon"
                aria-label={isPaused ? "Play background motion" : "Pause background motion"}
                onClick={() => setIsPaused(!isPaused)}
                className="absolute right-4 bottom-4 size-11 motion-reduce:hidden md:right-8 md:bottom-8">
                {isPaused ? <PlayIcon /> : <PauseIcon />}
            </Button>
        </div>
    );
}
