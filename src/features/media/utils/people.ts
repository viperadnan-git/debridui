import type { TraktCastAndCrew, TraktPerson } from "@/lib/trakt";

export const getPersonHref = ({ ids }: TraktPerson) => `/people/${ids.slug || ids.trakt}`;

/** Who directed a film or created a series */
export const getMakers = (people: TraktCastAndCrew | undefined, type: "movie" | "show") =>
    type === "movie"
        ? people?.crew?.directing?.filter((member) => member.jobs?.includes("Director"))
        : people?.crew?.["created by"];
