"use client";

import { useParams } from "next/navigation";
import { LoadError } from "@/features/media/components/load-error";
import { useTraktPerson } from "@/features/media/hooks/use-trakt";
import { Filmography } from "./_components/filmography";
import { PersonHeader, PersonHeaderSkeleton } from "./_components/person-header";

export default function PersonPage() {
    const { slug } = useParams<{ slug: string }>();
    const { data: person, error, refetch } = useTraktPerson(slug);

    if (error && !person) return <LoadError subject="person" error={error} onRetry={refetch} />;

    return (
        <div className="space-y-10 sm:space-y-12">
            {person ? <PersonHeader person={person} /> : <PersonHeaderSkeleton />}
            <div className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-12 lg:px-4">
                <Filmography slug={slug} person={person} />
            </div>
        </div>
    );
}
