"use client";
import { useParams } from "next/navigation";
import { memo } from "react";
import { EmptyState } from "@/components/empty-state";
import { MediaFooter } from "@/features/media/components/media-footer";
import { useTraktPerson } from "@/features/media/hooks/use-trakt";
import { FilmographyTabs } from "./_components/filmography";
import { PersonHeader } from "./_components/person-header";

const PersonPage = memo(function PersonPage() {
    const params = useParams();
    const slug = params.slug as string;

    const { data: person, isLoading, error } = useTraktPerson(slug);

    if (error) {
        return (
            <div className="w-full lg:px-6 max-w-6xl mx-auto">
                <EmptyState
                    title={<h1>Person not found</h1>}
                    description="The person you're looking for doesn't exist or has been removed."
                />
            </div>
        );
    }

    return (
        <div className="w-full lg:px-6 max-w-6xl mx-auto">
            <PersonHeader person={person} isLoading={isLoading} />

            <div className="mt-8">
                <FilmographyTabs slug={slug} />
            </div>

            <MediaFooter className="py-12 mt-8 border-t border-border/50" />
        </div>
    );
});

export default PersonPage;
