"use client";

import {
    CornersInIcon,
    MagnifyingGlassMinusIcon,
    MagnifyingGlassPlusIcon,
    WarningCircleIcon,
} from "@phosphor-icons/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { TransformComponent, TransformWrapper, useControls, useTransformComponent } from "react-zoom-pan-pinch";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useMediaQuery } from "@/hooks/use-mobile";
import type { DebridFileNode } from "@/lib/debrid/types";
import { cn } from "@/lib/utils";

interface ImagePreviewProps {
    file: DebridFileNode;
    downloadUrl: string;
    onLoad?: () => void;
    onError?: (error: Error) => void;
}

const MAX_SCALE = 5;
const DOUBLE_TAP_SCALE = 2.5;
const DOUBLE_TAP_MS = 300;
const TAP_MOVE_PX = 10;
const DOUBLE_TAP_GAP_PX = 40;
const PAN_KEYS: Record<string, [x: number, y: number]> = {
    ArrowLeft: [80, 0],
    ArrowRight: [-80, 0],
    ArrowUp: [0, 80],
    ArrowDown: [0, -80],
};

/** The image with its mouse and touch gestures. Dragging and pinching are the library's own. */
function ZoomArea({ animationTime, children }: { animationTime: number; children: ReactNode }) {
    const { zoomToPoint, resetTransform, centerView, instance } = useControls();
    const areaRef = useRef<HTMLDivElement>(null);
    const touchStart = useRef<{ x: number; y: number } | null>(null);
    const lastTap = useRef({ x: 0, y: 0, time: 0 });

    const toggleZoom = (x: number, y: number) => {
        if (instance.state.scale > 1) resetTransform(animationTime);
        else zoomToPoint(DOUBLE_TAP_SCALE, x, y, animationTime);
    };

    // The library's wheel step fits either a mouse or a trackpad, so this follows how far each one turned.
    // React's own wheel handler is passive, and could not stop the browser from zooming the page.
    useEffect(() => {
        const area = areaRef.current;
        const handleWheel = (e: WheelEvent) => {
            e.preventDefault();
            // Firefox counts lines. A trackpad pinch arrives as Ctrl and a wheel, in much smaller steps.
            const turned = e.deltaY * (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 25 : 1) * (e.ctrlKey ? 10 : 1);
            const factor = 2 ** Math.max(-0.5, Math.min(0.5, -turned / 500));
            const scale = Math.max(1, Math.min(MAX_SCALE, instance.state.scale * factor));
            if (scale !== instance.state.scale) zoomToPoint(scale, e.clientX, e.clientY, 0);
        };

        area?.addEventListener("wheel", handleWheel, { passive: false });
        return () => area?.removeEventListener("wheel", handleWheel);
    }, [instance, zoomToPoint]);

    // The library keeps the old position when the window changes size or the phone is turned
    useEffect(() => {
        const observer = new ResizeObserver(() => centerView(undefined, 0));
        if (areaRef.current) observer.observe(areaRef.current);
        return () => observer.disconnect();
    }, [centerView]);

    const handleTouchEnd = (e: React.TouchEvent) => {
        // Otherwise the browser follows up with mouse events, which stop the zoom as it starts
        if (e.cancelable) e.preventDefault();

        const { clientX: x, clientY: y } = e.changedTouches[0];
        const start = touchStart.current;
        const isTap = start && Math.hypot(x - start.x, y - start.y) < TAP_MOVE_PX;
        const last = lastTap.current;
        const isSecond =
            e.timeStamp - last.time < DOUBLE_TAP_MS && Math.hypot(x - last.x, y - last.y) < DOUBLE_TAP_GAP_PX;

        if (isTap && isSecond) toggleZoom(x, y);
        lastTap.current = { x, y, time: isTap && !isSecond ? e.timeStamp : 0 };
    };

    return (
        // biome-ignore lint/a11y/noStaticElementInteractions: ZoomControls has the buttons and keys for each gesture
        <div
            ref={areaRef}
            className="size-full"
            onDoubleClick={(e) => toggleZoom(e.clientX, e.clientY)}
            onTouchStart={(e) => {
                const { clientX: x, clientY: y } = e.touches[0];
                touchStart.current = e.touches.length === 1 ? { x, y } : null;
            }}
            onTouchEnd={handleTouchEnd}>
            <TransformComponent wrapperClass="size-full! cursor-grab active:cursor-grabbing">
                {children}
            </TransformComponent>
        </div>
    );
}

function ZoomControls({ animationTime }: { animationTime: number }) {
    const { zoomIn, zoomOut, resetTransform, panBy, instance } = useControls();
    const scale = useTransformComponent(({ state }) => state.scale);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const pan = instance.state.scale > 1 && PAN_KEYS[e.key];

            if (pan) panBy(...pan, 0);
            else if (e.key === "+" || e.key === "=") zoomIn(undefined, animationTime);
            else if (e.key === "-") zoomOut(undefined, animationTime);
            else if (e.key === "0") resetTransform(animationTime);
            else return;

            // Zoomed in, the arrows move the image; the dialog would open the next file
            e.preventDefault();
            e.stopImmediatePropagation();
        };

        window.addEventListener("keydown", handleKeyDown, true);
        return () => window.removeEventListener("keydown", handleKeyDown, true);
    }, [instance, zoomIn, zoomOut, resetTransform, panBy, animationTime]);

    return (
        <>
            <div className="dark absolute right-4 bottom-4 z-20 flex flex-col gap-2">
                <Button
                    variant="secondary"
                    size="icon"
                    className="pointer-coarse:size-11"
                    onClick={() => zoomIn(undefined, animationTime)}
                    disabled={scale >= MAX_SCALE}
                    title="Zoom in (+)"
                    aria-label="Zoom in">
                    <MagnifyingGlassPlusIcon weight="bold" />
                </Button>
                <Button
                    variant="secondary"
                    size="icon"
                    className="pointer-coarse:size-11"
                    onClick={() => zoomOut(undefined, animationTime)}
                    disabled={scale <= 1}
                    title="Zoom out (-)"
                    aria-label="Zoom out">
                    <MagnifyingGlassMinusIcon weight="bold" />
                </Button>
                <Button
                    variant="secondary"
                    size="icon"
                    className="pointer-coarse:size-11"
                    onClick={() => resetTransform(animationTime)}
                    disabled={scale === 1}
                    title="Reset zoom (0)"
                    aria-label="Reset zoom">
                    <CornersInIcon weight="bold" />
                </Button>
            </div>

            {scale !== 1 && (
                <div className="pointer-events-none absolute bottom-4 left-4 z-20 rounded bg-black/50 px-3 py-1.5 text-sm text-white tabular-nums">
                    {Math.round(scale * 100)}%
                </div>
            )}
        </>
    );
}

export function ImagePreview({ file, downloadUrl, onLoad, onError }: ImagePreviewProps) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    // The library animates in JavaScript, out of reach of the rule in globals.css
    const animationTime = useMediaQuery("(prefers-reduced-motion: reduce)") ? 0 : 200;

    const handleLoad = () => {
        setLoading(false);
        onLoad?.();
    };

    const handleError = () => {
        setLoading(false);
        setError(true);
        onError?.(new Error("Failed to load image"));
    };

    return (
        <div
            // The dialog is a swipeable drawer underneath, which would take every drag
            data-base-ui-swipe-ignore
            className="@container-size relative h-full w-full overflow-hidden bg-black">
            {loading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center">
                    <Spinner className="h-8 w-8 text-white" />
                </div>
            )}

            {error ? (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-16 text-center text-white">
                    <WarningCircleIcon className="mb-2 h-12 w-12" />
                    <p className="text-sm">Couldn’t load this image</p>
                    <p className="mt-1 text-xs wrap-anywhere text-white/70">Download it to open it on your device.</p>
                </div>
            ) : (
                <TransformWrapper
                    maxScale={MAX_SCALE}
                    centerOnInit
                    wheel={{ disabled: true }}
                    doubleClick={{ disabled: true }}
                    zoomAnimation={{ animationTime }}
                    autoAlignment={{ animationTime, velocityAlignmentTime: animationTime * 2 }}
                    velocityAnimation={{ disabled: animationTime === 0 }}>
                    <ZoomArea animationTime={animationTime}>
                        <img
                            src={downloadUrl}
                            alt={file.name}
                            // The box is the image itself, so panning stops at its edges
                            className={cn(
                                "max-h-[100cqh] max-w-[100cqw] transition-opacity duration-200",
                                loading && "opacity-0"
                            )}
                            onLoad={handleLoad}
                            onError={handleError}
                            draggable={false}
                        />
                    </ZoomArea>
                    {!loading && <ZoomControls animationTime={animationTime} />}
                </TransformWrapper>
            )}
        </div>
    );
}
