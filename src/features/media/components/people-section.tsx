"use client";

import { SectionDivider } from "@/components/layout/section-divider";
import { ScrollCarousel, ScrollCarouselItem } from "@/components/scroll-carousel";
import { SkeletonRepeat, SkeletonText, SkeletonTile } from "@/components/skeletons";
import { useTraktPeople } from "@/features/media/hooks/use-trakt";
import { PersonCard } from "./person-card";

interface PeopleSectionProps {
    mediaId: string;
    type: "movie" | "show";
}

export function PeopleSection({ mediaId, type }: PeopleSectionProps) {
    const { data: people, isLoading } = useTraktPeople(mediaId, type);

    if (!isLoading && !people?.cast?.length) return null;

    return (
        <section className="space-y-4">
            <SectionDivider label="Cast" />
            {/* Takes back the room it keeps for focus rings */}
            <ScrollCarousel aria-label="Cast" className="-my-1">
                {isLoading ? (
                    <SkeletonRepeat count={10}>
                        <ScrollCarouselItem>
                            <SkeletonTile aspect="aspect-4/5" className="w-28 sm:w-32">
                                <SkeletonText lines={2} className="h-[3lh] text-sm leading-snug" />
                            </SkeletonTile>
                        </ScrollCarouselItem>
                    </SkeletonRepeat>
                ) : (
                    people?.cast.map((member) => (
                        <ScrollCarouselItem key={member.person.ids.trakt}>
                            <div className="w-28 sm:w-32">
                                <PersonCard person={member.person} caption={member.characters?.join(", ")} />
                            </div>
                        </ScrollCarouselItem>
                    ))
                )}
            </ScrollCarousel>
        </section>
    );
}
