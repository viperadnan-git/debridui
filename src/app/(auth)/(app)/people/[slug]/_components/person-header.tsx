import { ExpandableText } from "@/components/expandable-text";
import { SkeletonRepeat, SkeletonText } from "@/components/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { HERO_FRAME } from "@/features/media/components/hero-frame";
import { resolveImageUrl } from "@/lib/media/images";
import type { TraktPersonFull } from "@/lib/trakt";
import { calculateAge, cn, formatLocalizedDate } from "@/lib/utils";
import { DEPARTMENTS } from "./credits";
import { PersonLinks } from "./person-links";

// Upright phones have the photo across the screen, above the name. Everything wider has it whole on the
// right: faces fill these photos and backgrounds go from white to black, so a fade there hides the person
const HEADER_CONTENT =
    "relative mx-auto flex max-w-328 flex-row-reverse justify-between gap-8 px-4 pb-8 lg:gap-16 lg:px-10";
const WITH_PHOTO = "pt-24 max-md:portrait:pt-[108vw]";
// On phones a height in whole pixels, or the faded edge shows as a thin line
const PORTRAIT =
    "aspect-2/3 w-44 shrink-0 self-start rounded-2xl md:w-60 lg:w-80 max-md:portrait:absolute max-md:portrait:inset-x-0 max-md:portrait:top-0 max-md:portrait:aspect-auto max-md:portrait:h-[round(down,140vw,1px)] max-md:portrait:w-full max-md:portrait:rounded-none max-md:portrait:mask-b-from-60% max-md:portrait:mask-b-to-90%";
const TEXT_COLUMN = "relative flex min-w-0 flex-1 flex-col justify-end gap-5";
const PERSON_FACTS = "grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:flex sm:flex-wrap sm:gap-x-10";

export function PersonHeader({ person }: { person: TraktPersonFull }) {
    // Trakt also has `fanart`, but it is mostly the poster of one film, title and all
    // The API links the 400px size, which is soft at this width
    const headshot = person.images?.headshot?.[0]?.replace("/medium/", "/full/");
    const age = calculateAge(person.birthday, person.death);
    const born = formatLocalizedDate(person.birthday);
    const died = formatLocalizedDate(person.death);

    const facts = [
        ["Known for", DEPARTMENTS[person.known_for_department ?? ""]],
        ["Born", born && (age !== null && !died ? `${born} (age ${age})` : born)],
        ["Died", died && (age !== null ? `${died} (age ${age})` : died)],
        ["From", person.birthplace],
    ].filter(([, value]) => value);

    return (
        <header className={HERO_FRAME}>
            <div
                className={cn(
                    HEADER_CONTENT,
                    headshot
                        ? WITH_PHOTO
                        : "pt-[calc(var(--page-top)+var(--header-h)+3rem)] md:pt-[calc(var(--page-top)+var(--header-h)+1rem)]"
                )}>
                {headshot && (
                    <img
                        src={resolveImageUrl(headshot)}
                        alt=""
                        fetchPriority="high"
                        decoding="async"
                        className={cn(PORTRAIT, "animate-in object-cover object-top fade-in-0 duration-700")}
                    />
                )}
                <div className={TEXT_COLUMN}>
                    <h1 className="font-heading text-5xl leading-none font-semibold tracking-tight text-balance wrap-break-word sm:text-6xl lg:text-7xl">
                        {person.name}
                    </h1>
                    {facts.length > 0 && (
                        <dl className={PERSON_FACTS}>
                            {facts.map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-muted-foreground">{label}</dt>
                                    <dd className="font-medium text-pretty">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                    {person.biography && (
                        <ExpandableText text={person.biography} clamp="line-clamp-4" className="whitespace-pre-line" />
                    )}
                    {/* Further down after a biography, whose More button sits in the gap */}
                    <div className={cn(person.biography && "pt-4")}>
                        <PersonLinks person={person} />
                    </div>
                </div>
            </div>
        </header>
    );
}

export function PersonHeaderSkeleton() {
    return (
        <div className={HERO_FRAME}>
            <div className={cn(HEADER_CONTENT, WITH_PHOTO)}>
                <Skeleton className={PORTRAIT} />
                <div className={TEXT_COLUMN}>
                    <Skeleton className="h-12 w-72 max-w-full sm:h-15 sm:w-96 lg:h-18" />
                    <div className={PERSON_FACTS}>
                        {["w-16", "w-36", "w-44"].map((width) => (
                            <div key={width}>
                                <SkeletonText className="w-12" />
                                <SkeletonText className={width} />
                            </div>
                        ))}
                    </div>
                    <SkeletonText lines={4} className="max-w-2xl text-sm leading-relaxed sm:text-base" />
                    <div className="flex gap-2 pt-4">
                        <SkeletonRepeat count={4}>
                            <Skeleton className="size-11 rounded-full md:size-10" />
                        </SkeletonRepeat>
                    </div>
                </div>
            </div>
        </div>
    );
}
