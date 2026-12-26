"use client";

import { memo } from "react";
import { SectionDivider } from "@/components/layout/section-divider";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { Skeleton } from "@/components/ui/skeleton";
import { useTraktPeople } from "@/features/media/hooks/use-trakt";
import { PersonCard } from "./person-card";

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
            {/* Takes back the room its cards keep for the focus ring */}
            <ScrollCarousel aria-label="Cast" className="-my-1">
                {isLoading
                    ? Array.from({ length: 10 }, (_, i) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: position-based key in static placeholder list
                          <ScrollCarouselItem key={i}>
                              <div className="w-28 space-y-2 py-1 sm:w-32">
                                  <Skeleton className="aspect-square rounded-full" />
                                  <div className="h-[3lh] space-y-1 text-sm leading-snug">
                                      <Skeleton className="mx-auto h-4 w-4/5" />
                                      <Skeleton className="mx-auto h-4 w-3/5" />
                                  </div>
                              </div>
                          </ScrollCarouselItem>
                      ))
                    : people?.cast.slice(0, 18).map((member) => (
                          <ScrollCarouselItem key={member.person.ids.trakt}>
                              <div className="w-28 py-1 sm:w-32">
                                  <PersonCard person={member.person} caption={member.characters?.join(", ")} />
                              </div>
                          </ScrollCarouselItem>
                      ))}
            </ScrollCarousel>
        </section>
    );
});
