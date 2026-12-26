import type { ReactNode } from "react";
import { SectionDivider } from "@/components/layout/section-divider";

export function SearchSection({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
    return (
        <section className="space-y-4">
            <div className="flex min-h-8 items-center justify-between gap-4">
                <SectionDivider label={title} />
                {action}
            </div>
            {children}
        </section>
    );
}
