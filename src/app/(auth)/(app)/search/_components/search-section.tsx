import type { ReactNode } from "react";
import { SectionDivider } from "@/components/layout/section-divider";

export function SearchSection({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section className="space-y-4">
            <div className="flex min-h-8 items-center">
                <SectionDivider label={title} />
            </div>
            {children}
        </section>
    );
}
