"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ErrorScreen } from "@/components/error-screen";
import { Button, buttonVariants } from "@/components/ui/button";

export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <ErrorScreen
            tone="failed"
            title="This page stopped loading"
            description="Something broke while showing it. Try again, or go back to Home."
            error={error}
            actions={
                <>
                    <Button size="lg" className="max-md:h-11" onClick={retry}>
                        Try again
                    </Button>
                    <Link
                        href="/dashboard"
                        className={buttonVariants({ variant: "secondary", size: "lg", className: "max-md:h-11" })}>
                        Go to Home
                    </Link>
                </>
            }
        />
    );
}
