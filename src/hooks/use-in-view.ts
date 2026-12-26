import { useCallback, useState } from "react";

/** True once the element has come within a screen of being visible, so its data can wait until then. */
export function useInView<T extends Element>() {
    const [inView, setInView] = useState(false);
    const ref = useCallback((el: T | null) => {
        if (!el) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) return;
                setInView(true);
                observer.disconnect();
            },
            { rootMargin: "100% 0px" }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);
    return { ref, inView };
}
