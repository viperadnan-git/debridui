import { flushSync } from "react-dom";

/** Applies a state change and animates the element from its old height to its new one. Safari and Firefox can't in CSS. */
export function animateHeight(element: HTMLElement | null, change: () => void) {
    const from = element?.getBoundingClientRect().height;
    flushSync(change);
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (const animation of element.getAnimations()) animation.cancel();
    element.animate(
        { height: [`${from}px`, `${element.getBoundingClientRect().height}px`] },
        { duration: 250, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
}
