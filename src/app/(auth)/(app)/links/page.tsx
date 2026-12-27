"use client";

import { Suspense } from "react";
import { ExplorerPage } from "@/components/explorer-list";
import { PageHeader } from "@/components/layout/page-header";
import { useAuthGuaranteed } from "@/features/auth/components/auth-provider";
import { AddLinksForm } from "@/features/links/components/add-links-form";
import { LinkList } from "@/features/links/components/link-list";
import { LinksProvider } from "@/features/links/components/links-provider";

export default function LinksPage() {
    const { currentAccount } = useAuthGuaranteed();
    return (
        <Suspense fallback={null}>
            <LinksProvider key={currentAccount.id}>
                <ExplorerPage>
                    <PageHeader title="Links" info="Unlock and download files from supported hosters." />
                    <AddLinksForm />
                    <LinkList />
                </ExplorerPage>
            </LinksProvider>
        </Suspense>
    );
}
