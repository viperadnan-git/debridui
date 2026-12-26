"use client";

import { UserIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { memo } from "react";
import { SectionDivider } from "@/components/layout/section-divider";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Skeleton } from "@/components/ui/skeleton";
import { useTraktPeople } from "@/features/media/hooks/use-trakt";
import { resolveImageUrl } from "@/lib/media/images";
import type { TraktCastMember } from "@/lib/trakt";

interface PeopleSectionProps {
    mediaId: string;
    type: "movies" | "shows";
}

export const PeopleSection = memo(function PeopleSection({ mediaId, type }: PeopleSectionProps) {
    const { data: people, isLoading } = useTraktPeople(mediaId, type);

    if (!isLoading && !people?.cast?.length) return null;

    return (
        <section className="space-y-4">
            <SectionDivider label="Cast" />
            <ScrollCarousel>
                {isLoading
                    ? Array.from({ length: 10 }, (_, i) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                          <ScrollCarouselItem key={i}>
                              <div className="w-28 space-y-2 sm:w-32">
                                  <Skeleton className="aspect-4/5 rounded-lg" />
                                  <div className="h-[3lh] space-y-1 text-sm leading-snug">
                                      <Skeleton className="h-4 w-4/5" />
                                      <Skeleton className="h-4 w-3/5" />
                                  </div>
                              </div>
                          </ScrollCarouselItem>
                      ))
                    : people?.cast.slice(0, 18).map((member) => (
                          <ScrollCarouselItem key={member.person.ids.trakt}>
                              <CastCard member={member} />
                          </ScrollCarouselItem>
                      ))}
            </ScrollCarousel>
        </section>
    );
});

function CastCard({ member: { person, characters } }: { member: TraktCastMember }) {
    const headshot = person.images?.headshot?.[0];

    return (
        <Link
            href={`/people/${person.ids.slug || person.ids.imdb}`}
            className="group block w-28 space-y-2 rounded-lg transition-transform outline-none active:scale-[0.97] sm:w-32 focus-ring">
            <AspectRatio ratio={4 / 5} className="flex items-center justify-center overflow-hidden rounded-lg bg-card">
                {headshot ? (
                    <img
                        src={resolveImageUrl(headshot)}
                        alt=""
                        className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <UserIcon className="size-10 text-muted-foreground/50" aria-hidden />
                )}
            </AspectRatio>
            <div className="min-h-[3lh] text-sm leading-snug">
                <p className="font-medium">{person.name}</p>
                <p className="text-muted-foreground">{characters?.join(", ")}</p>
            </div>
        </Link>
    );
}
