"use client";

import { ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SectionDivider } from "@/components/layout/section-divider";
import { Button } from "@/components/ui/button";
import { AddLinksForm } from "@/features/links/components/add-links-form";
import { LinkList } from "@/features/links/components/link-list";
import { LinksProvider, useLinks } from "@/features/links/components/links-provider";

function LinksContent() {
    const { refetch, isRefetching, isLoading } = useLinks();

    return (
        <div className="mx-auto w-full max-w-4xl space-y-4 sm:space-y-6 lg:space-y-8 pb-16">
            <PageHeader
                title="Links"
                description="Unlock and download files from supported hosters"
                primaryAction={
                    <Button
                        onClick={() => refetch()}
                        disabled={isRefetching || isLoading}
                        variant="ghost"
                        size="icon"
                        aria-label="Refresh"
                        className="size-8 sm:size-9 -mr-1.5 text-muted-foreground hover:text-foreground">
                        <ArrowsClockwiseIcon
                            weight="bold"
                            className={`size-5 sm:size-[22px] ${isRefetching ? "animate-spin" : ""}`}
                        />
                    </Button>
                }
            />

            <AddLinksForm />

            <section className="space-y-4">
                <SectionDivider label="Downloads" />
                <LinkList />
            </section>
        </div>
    );
}

export default function LinksPage() {
    return (
        <Suspense fallback={null}>
            <LinksProvider>
                <LinksContent />
            </LinksProvider>
        </Suspense>
    );
}
