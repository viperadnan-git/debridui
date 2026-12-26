import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

/** The list page in `?page=`, so back and refresh keep it. Page 1 has no param. */
export function usePageParam() {
    const router = useRouter();
    const pathname = usePathname();
    const search = useSearchParams().toString();
    const currentPage = Math.max(1, Number(new URLSearchParams(search).get("page")) || 1);

    const setPage = useCallback(
        (page: number, navigate: "push" | "replace" = "push") => {
            if (page < 1 || page === currentPage) return;
            const params = new URLSearchParams(search);
            if (page === 1) params.delete("page");
            else params.set("page", String(page));
            router[navigate](params.size ? `${pathname}?${params}` : pathname);
        },
        [currentPage, pathname, router, search]
    );

    return { currentPage, setPage };
}
