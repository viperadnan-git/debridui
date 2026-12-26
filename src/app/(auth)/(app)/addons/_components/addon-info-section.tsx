"use client";

import { InfoIcon } from "@phosphor-icons/react";
import { SectionDivider } from "@/components/layout/section-divider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CachedBadge } from "@/features/addons/components/cached-badge";

export function AddonInfoSection() {
    return (
        <section className="space-y-4">
            <SectionDivider label="Information" />
            <Alert>
                <InfoIcon />
                <AlertDescription className="space-y-2">
                    <p>
                        Stremio addons follow a standard protocol. Sources from all enabled addons will be merged and
                        displayed together in the order listed above. Use the arrow buttons to reorder addons.
                    </p>
                    <p>
                        <strong className="text-foreground">Cached sources</strong> (marked with <CachedBadge />) are
                        detected by checking if the source name contains &quot;instant&quot; or &quot;+&quot;, or if the
                        name/description includes ✅ or ⚡️ emojis. Cached sources are instantly available for download
                        from your debrid service.
                    </p>
                </AlertDescription>
            </Alert>
        </section>
    );
}
