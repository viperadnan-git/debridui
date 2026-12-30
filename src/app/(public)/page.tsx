import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { REPO_URL, SITE_URL } from "@/lib/constants";
import { CommunitySection } from "./_components/community-section";
import { FeaturesSection } from "./_components/features-section";
import { HeroSection } from "./_components/hero-section";
import { PreviewSection } from "./_components/preview-section";
import { SiteFooter } from "./_components/site-footer";
import { StatsSection } from "./_components/stats-section";
import { TechSection } from "./_components/tech-section";
import { WorksWithSection } from "./_components/works-with-section";

export const metadata: Metadata = {
    title: { absolute: "DebridUI: open source Real-Debrid & TorBox client" },
    alternates: { canonical: "/" },
};

const STRUCTURED_DATA = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
        // Gives search results the site's name
        { "@type": "WebSite", name: "DebridUI", alternateName: "Debrid UI", url: SITE_URL },
        {
            "@type": "SoftwareApplication",
            name: "DebridUI",
            description:
                "Open source debrid client to manage files, discover movies and shows, and stream to any player.",
            url: SITE_URL,
            image: `${SITE_URL}/banner.png`,
            screenshot: "https://res.cloudinary.com/viperadnan/image/upload/debridui-preview-dashboard.webp",
            applicationCategory: "MultimediaApplication",
            operatingSystem: "Web",
            license: `${REPO_URL}/blob/main/LICENSE`,
            sameAs: REPO_URL,
            offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
        },
    ],
});

export default async function Home() {
    const session = await auth.api.getSession({ headers: await headers() });
    if (session) redirect("/dashboard");

    return (
        <>
            {/* biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD built from constants, as Next.js recommends */}
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA }} />
            <main>
                <HeroSection />
                <WorksWithSection />
                <StatsSection />
                <PreviewSection />
                <FeaturesSection />
                <TechSection />
                <CommunitySection />
            </main>
            <SiteFooter />
        </>
    );
}
