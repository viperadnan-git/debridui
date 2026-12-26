import { Suspense } from "react";
import { ExplorerPage } from "@/components/explorer-list";
import { PageHeader } from "@/components/layout/page-header";
import { AddLinksForm } from "@/features/links/components/add-links-form";
import { LinkList } from "@/features/links/components/link-list";
import { LinksProvider } from "@/features/links/components/links-provider";

export default function LinksPage() {
    return (
        <Suspense fallback={null}>
            <LinksProvider>
                <ExplorerPage>
                    <PageHeader title="Links" description="Unlock and download files from supported hosters" />
                    <AddLinksForm />
                    <LinkList />
                </ExplorerPage>
            </LinksProvider>
        </Suspense>
    );
}
