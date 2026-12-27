import { GlobeIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button-variants";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SiteLogo } from "@/features/media/components/site-logo";
import type { TraktPersonFull } from "@/lib/trakt";
import { cn } from "@/lib/utils";

export function PersonLinks({ person }: { person: TraktPersonFull }) {
    const { ids, social_ids: social, homepage } = person;

    const links: { label: string; icon: ReactNode; href?: string | 0 | null }[] = [
        { label: "Website", icon: <GlobeIcon className="size-5" />, href: homepage },
        {
            label: "Wikipedia",
            icon: <SiteLogo name="wikipedia" className="size-5" />,
            href:
                social?.wikipedia &&
                `https://${social.wikipedia_language || "en"}.wikipedia.org/wiki/${encodeURIComponent(social.wikipedia)}`,
        },
        {
            label: "IMDb",
            icon: <SiteLogo name="imdb" className="size-5" />,
            href: ids.imdb && `https://www.imdb.com/name/${ids.imdb}`,
        },
        {
            label: "TMDB",
            icon: <SiteLogo name="tmdb" className="size-5" />,
            href: ids.tmdb && `https://www.themoviedb.org/person/${ids.tmdb}`,
        },
        {
            label: "Trakt",
            icon: <SiteLogo name="trakt" className="size-5" />,
            href: `https://trakt.tv/people/${ids.slug || ids.trakt}`,
        },
        {
            label: "Instagram",
            icon: <SiteLogo name="instagram" className="size-5" />,
            href: social?.instagram && `https://www.instagram.com/${social.instagram}`,
        },
        {
            label: "X",
            icon: <SiteLogo name="x" className="size-5" />,
            href: social?.twitter && `https://x.com/${social.twitter}`,
        },
        {
            label: "Facebook",
            icon: <SiteLogo name="facebook" className="size-5" />,
            href: social?.facebook && `https://www.facebook.com/${social.facebook}`,
        },
        {
            label: "TikTok",
            icon: <SiteLogo name="tiktok" className="size-5" />,
            href: social?.tiktok && `https://www.tiktok.com/@${social.tiktok}`,
        },
        {
            label: "YouTube",
            icon: <SiteLogo name="youtube" className="size-5" />,
            href:
                social?.youtube &&
                `https://www.youtube.com/${social.youtube.startsWith("UC") ? "channel/" : "@"}${social.youtube}`,
        },
    ];

    return (
        <ul className="flex flex-wrap gap-2">
            {links.map(
                ({ label, icon, href }) =>
                    href && (
                        <li key={label}>
                            <Tooltip>
                                <TooltipTrigger
                                    render={
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={label}
                                            className={cn(
                                                buttonVariants({ variant: "secondary", size: "icon-lg" }),
                                                "rounded-full max-md:size-11"
                                            )}
                                        />
                                    }>
                                    {icon}
                                </TooltipTrigger>
                                <TooltipContent>{label}</TooltipContent>
                            </Tooltip>
                        </li>
                    )
            )}
        </ul>
    );
}
