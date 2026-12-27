import { ExpandableText } from "@/components/expandable-text";
import { SkeletonRepeat, SkeletonText } from "@/components/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { HERO_FRAME } from "@/features/media/components/hero-frame";
import { resolveImageUrl } from "@/lib/media/images";
import type { TraktPersonFull } from "@/lib/trakt";
import { calculateAge, cn, formatLocalizedDate } from "@/lib/utils";
import { DEPARTMENTS } from "./credits";
import { PersonLinks } from "./person-links";

// Phones and upright tablets have the face above the name; wide screens have it on the right
const HEADER_CONTENT =
    "relative mx-auto flex max-w-328 flex-col justify-end gap-5 px-4 pb-8 portrait:pt-[88vw] md:portrait:pt-[74vw] landscape:min-h-[max(66svh,30rem)] landscape:pt-24 lg:px-8";
const PORTRAIT_FRAME = "absolute inset-0 mx-auto max-w-328 overflow-hidden";
// A height in whole pixels, or the faded edge shows as a thin line
const PORTRAIT =
    "portrait:h-[round(down,125vw,1px)] portrait:w-full portrait:mask-b-from-40% portrait:mask-b-to-85% md:portrait:aspect-square md:portrait:h-auto md:mask-t-from-88% landscape:ml-auto landscape:h-full landscape:w-[clamp(18rem,38vw,32rem)] landscape:mask-r-from-80% landscape:mask-b-from-55% landscape:mask-l-from-35%";
const TEXT_COLUMN = "landscape:max-w-[60%]";
const PERSON_FACTS = "grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:flex sm:flex-wrap sm:gap-x-10";

export function PersonHeader({ person }: { person: TraktPersonFull }) {
    // Trakt also has `fanart`, but it is often the poster of one film, title and all
    const headshot = person.images?.headshot?.[0];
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
            {headshot && (
                <div className={cn(PORTRAIT_FRAME, "animate-in fade-in-0 duration-700")}>
                    <img
                        src={resolveImageUrl(headshot)}
                        alt=""
                        fetchPriority="high"
                        decoding="async"
                        className={cn(PORTRAIT, "object-cover object-top")}
                    />
                </div>
            )}
            <div
                className={cn(
                    HEADER_CONTENT,
                    // Nothing to leave room for
                    !headshot &&
                        "pt-[calc(var(--page-top)+var(--header-h)+3rem)]! md:pt-[calc(var(--page-top)+var(--header-h)+1rem)]! landscape:min-h-0"
                )}>
                <h1
                    className={cn(
                        "font-heading text-5xl leading-none font-semibold tracking-tight text-balance wrap-break-word sm:text-6xl lg:text-7xl",
                        TEXT_COLUMN
                    )}>
                    {person.name}
                </h1>
                {facts.length > 0 && (
                    <dl className={cn(PERSON_FACTS, TEXT_COLUMN)}>
                        {facts.map(([label, value]) => (
                            <div key={label}>
                                <dt className="text-muted-foreground">{label}</dt>
                                <dd className="font-medium text-pretty">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
                {person.biography && (
                    <div className={TEXT_COLUMN}>
                        <ExpandableText text={person.biography} clamp="line-clamp-4" className="whitespace-pre-line" />
                    </div>
                )}
                {/* Further down after a biography, whose More button sits in the gap */}
                <div className={cn(TEXT_COLUMN, person.biography && "pt-4")}>
                    <PersonLinks person={person} />
                </div>
            </div>
        </header>
    );
}

export function PersonHeaderSkeleton() {
    return (
        <div className={HERO_FRAME}>
            <div className={PORTRAIT_FRAME}>
                <Skeleton className={cn(PORTRAIT, "rounded-none")} />
            </div>
            <div className={HEADER_CONTENT}>
                <Skeleton className="h-12 w-72 max-w-full sm:h-15 sm:w-96 lg:h-18" />
                <div className={PERSON_FACTS}>
                    {["w-16", "w-36", "w-44"].map((width) => (
                        <div key={width}>
                            <SkeletonText className="w-12" />
                            <SkeletonText className={width} />
                        </div>
                    ))}
                </div>
                <div className={TEXT_COLUMN}>
                    <SkeletonText lines={4} className="max-w-2xl text-sm leading-relaxed sm:text-base" />
                </div>
                <div className="flex gap-2 pt-4">
                    <SkeletonRepeat count={4}>
                        <Skeleton className="size-11 rounded-full md:size-10" />
                    </SkeletonRepeat>
                </div>
            </div>
        </div>
    );
}
