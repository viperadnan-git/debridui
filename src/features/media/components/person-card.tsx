import { UserIcon } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { resolveImageUrl } from "@/lib/media/images";
import type { TraktPerson } from "@/lib/trakt";

/** Round, to tell people from posters. Fills its parent, which sets the width */
export function PersonCard({ person, caption }: { person: TraktPerson; caption?: string }) {
    const headshot = person.images?.headshot?.[0];

    return (
        <Link
            href={`/people/${person.ids.slug || person.ids.trakt}`}
            className="group block space-y-2 rounded-lg transition-transform outline-none active:scale-[0.97] focus-ring">
            <AspectRatio
                ratio={1}
                className="flex items-center justify-center overflow-hidden rounded-full bg-card after:absolute after:inset-0 after:rounded-full after:border after:border-foreground/10">
                {headshot ? (
                    <img
                        src={resolveImageUrl(headshot)}
                        alt=""
                        className="size-full object-cover object-[50%_20%] transition-transform duration-500 ease-out group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <UserIcon weight="fill" className="size-10 text-muted-foreground/50" aria-hidden />
                )}
            </AspectRatio>
            <div className="min-h-[3lh] text-center text-sm leading-snug">
                <p className="line-clamp-2 font-medium text-balance">{person.name}</p>
                <p className="truncate text-muted-foreground first-letter:uppercase">{caption}</p>
            </div>
        </Link>
    );
}
