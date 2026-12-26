import type { ReactNode } from "react";
import { SectionDivider } from "@/components/layout/section-divider";

/** On phones the 44px target overlaps the row's edges, so every heading row stays 32px */
export const SECTION_ACTION = "-mr-3 text-muted-foreground max-md:-my-1.5 max-md:h-11";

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
