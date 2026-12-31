import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    output: "standalone",
    reactCompiler: true,
    experimental: { optimizePackageImports: ["@phosphor-icons/react", "@phosphor-icons/react/ssr"] },
    devIndicators: false,
    allowedDevOrigins: ["*.local"],
    env: {
        NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
    },
    async redirects() {
        // /accounts (now debrid) and /addons moved into settings, whose Trakt and TMDB pages became one; the rest are friendly aliases for the canonical /movies and /shows slug routes (307, temporary).
        return [
            { source: "/accounts/:path*", destination: "/settings/debrid/:path*", permanent: false },
            { source: "/addons", destination: "/settings/addons", permanent: false },
            { source: "/settings/:page(trakt|tmdb)", destination: "/settings/connections", permanent: false },
            { source: "/movie/:slug", destination: "/movies/:slug", permanent: false },
            { source: "/film/:slug", destination: "/movies/:slug", permanent: false },
            { source: "/show/:slug", destination: "/shows/:slug", permanent: false },
            { source: "/tv/:slug", destination: "/shows/:slug", permanent: false },
            { source: "/series/:slug", destination: "/shows/:slug", permanent: false },
        ];
    },
};

export default nextConfig;
