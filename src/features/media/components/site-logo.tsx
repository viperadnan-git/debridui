import { cn } from "@/lib/utils";

const simpleIcon = (name: string) => `https://cdn.simpleicons.org/${name}`;

// Some are near black there, so they get a colour that shows on dark and light
const LOGOS = {
    imdb: "https://wsrv.nl/?url=https://upload.wikimedia.org/wikipedia/commons/6/69/IMDB_Logo_2016.svg&w=96&output=webp",
    tmdb: simpleIcon("themoviedatabase"),
    trakt: simpleIcon("trakt"),
    rottenTomatoes: simpleIcon("rottentomatoes"),
    metacritic: simpleIcon("metacritic/ffbd3f"),
    letterboxd: simpleIcon("letterboxd/00e054"),
    wikipedia: simpleIcon("wikipedia/a0a0a0"),
    instagram: simpleIcon("instagram"),
    x: simpleIcon("x/a0a0a0"),
    facebook: simpleIcon("facebook"),
    tiktok: simpleIcon("tiktok/a0a0a0"),
    youtube: simpleIcon("youtube"),
    github: simpleIcon("github/black"),
    tvdb: "https://wsrv.nl/?url=https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/tvdb.png&w=96&output=webp",
};

/** The mark of a site that is linked to */
export function SiteLogo({ name, className }: { name: keyof typeof LOGOS; className: string }) {
    return (
        <img
            src={LOGOS[name]}
            alt=""
            loading="lazy"
            className={cn("shrink-0 object-contain", name === "github" && "dark:invert", className)}
        />
    );
}
