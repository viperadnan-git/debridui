"use client";

import { useEffect } from "react";
import { ErrorMessage } from "@/components/error-message";
import { Button } from "@/components/ui/button";

/** Replaces only the page, so the app's navigation stays usable */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <ErrorMessage
            tone="failed"
            title="This page stopped loading"
            description="Something broke while showing it. Try again, or open another page."
            error={error}
            actions={
                <Button size="lg" className="max-md:h-11" onClick={retry}>
                    Try again
                </Button>
            }
        />
    );
}
