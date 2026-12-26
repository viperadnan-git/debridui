import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Outfit } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Analytics } from "./_components/analytics";
import Providers from "./providers";

const instrumentSans = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-instrument-sans" });
const outfit = Outfit({ subsets: ["latin", "latin-ext"], variable: "--font-outfit" });

const siteConfig = {
    name: "DebridUI",
    description:
        "A modern debrid client for managing your files, discovering trending movies and shows — with addon support and streaming to your preferred media player.",
    url: "https://debridui.viperadnan.com",
    ogImage: "/banner.png",
    keywords: [
        "debrid",
        "debrid ui",
        "debrid client",
        "real debrid",
        "torbox",
        "alldebrid",
        "file manager",
        "media streaming",
        "download manager",
        "trakt",
        "media discovery",
    ],
};

export const metadata: Metadata = {
    metadataBase: new URL(siteConfig.url),
    alternates: {
        canonical: "/",
    },
    title: {
        default: siteConfig.name,
        template: `%s | ${siteConfig.name}`,
    },
    description: siteConfig.description,
    keywords: siteConfig.keywords,
    authors: [{ name: "Adnan Ahmad", url: "https://viperadnan.com" }],
    creator: "Adnan Ahmad",
    openGraph: {
        type: "website",
        locale: "en_US",
        url: siteConfig.url,
        title: siteConfig.name,
        description: siteConfig.description,
        siteName: siteConfig.name,
        images: [
            {
                url: siteConfig.ogImage,
                width: 1200,
                height: 630,
                alt: siteConfig.name,
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: siteConfig.name,
        description: siteConfig.description,
        images: [siteConfig.ogImage],
        creator: "@viperadn",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    icons: {
        icon: "/icon.svg",
        apple: "/icon-192.png",
    },
    appleWebApp: {
        capable: true,
        title: siteConfig.name,
        statusBarStyle: "black-translucent",
    },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: [
        { media: "(prefers-color-scheme: dark)", color: "#000000" },
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    ],
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className={cn(instrumentSans.variable, outfit.variable)} suppressHydrationWarning>
            <body className={cn("font-sans antialiased")}>
                <Providers>{children}</Providers>
                <Analytics />
            </body>
        </html>
    );
}
