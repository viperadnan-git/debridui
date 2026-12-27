import { UserIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { Highlight } from "@/components/highlight";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { resolveImageUrl } from "@/lib/media/images";
import type { TraktPerson } from "@/lib/trakt";

/** Squarish, to tell people from posters. Fills its parent, which sets the width */
export function PersonCard({ person, caption }: { person: TraktPerson; caption?: string }) {
    const headshot = person.images?.headshot?.[0];

    return (
        <Link
            href={`/people/${person.ids.slug || person.ids.trakt}`}
            className="group block space-y-2 rounded-lg transition-transform outline-none active:scale-[0.97] focus-ring">
            <AspectRatio ratio={4 / 5} className="flex items-center justify-center overflow-hidden rounded-lg bg-card">
                {headshot ? (
                    <img
                        src={resolveImageUrl(headshot)}
                        alt=""
                        className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <UserIcon weight="fill" className="size-10 text-muted-foreground/50" aria-hidden />
                )}
            </AspectRatio>
            <div className="min-h-[3lh] text-sm leading-snug">
                <p className="line-clamp-2 font-medium text-balance">
                    <Highlight>{person.name}</Highlight>
                </p>
                <p className="truncate text-muted-foreground first-letter:uppercase">{caption}</p>
            </div>
        </Link>
    );
}
