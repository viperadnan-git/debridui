"use client";

import { useParams } from "next/navigation";
import { LoadError } from "@/features/media/components/load-error";
import { useTraktPerson } from "@/features/media/hooks/use-trakt";
import { Filmography } from "./_components/filmography";
import { PersonHeader, PersonHeaderSkeleton } from "./_components/person-header";

export default function PersonPage() {
    const { slug } = useParams<{ slug: string }>();
    const { data: person, error, refetch } = useTraktPerson(slug);

    const title = <title>{`${person?.name ?? "Person"} | DebridUI`}</title>;

    if (error && !person)
        return (
            <>
                {title}
                <LoadError subject="person" error={error} onRetry={refetch} />
            </>
        );

    return (
        <div className="space-y-10 sm:space-y-12">
            {title}
            {person ? <PersonHeader person={person} /> : <PersonHeaderSkeleton />}
            <div className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-12 lg:px-6">
                <Filmography slug={slug} person={person} />
            </div>
        </div>
    );
}
