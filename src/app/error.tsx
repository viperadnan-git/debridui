"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ErrorScreen } from "@/components/error-screen";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";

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
                    <Button size="lg" onClick={retry}>
                        Try again
                    </Button>
                    <Link href="/dashboard" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                        Go to Home
                    </Link>
                </>
            }
        />
    );
}
