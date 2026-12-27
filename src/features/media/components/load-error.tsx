import Link from "next/link";
import { ErrorMessage } from "@/components/error-message";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { isTraktRefusal } from "@/lib/trakt";

interface LoadErrorProps {
    subject: "title" | "person";
    error: Error;
    onRetry: () => void;
}

/** In place of a whole title or person page */
export function LoadError({ subject, error, onRetry }: LoadErrorProps) {
    if (isTraktRefusal(error)) {
        return (
            <ErrorMessage
                tone="missing"
                title={subject === "title" ? "Title not found" : "Person not found"}
                description="Trakt has nothing at this address. Check the link for typos, or search by name."
                actions={
                    <>
                        <Link href="/search" className={buttonVariants({ size: "lg" })}>
                            Search by name
                        </Link>
                        <Link href="/dashboard" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                            Go to Home
                        </Link>
                    </>
                }
            />
        );
    }

    return (
        <ErrorMessage
            tone="failed"
            title={`This ${subject} could not be loaded`}
            description="Trakt did not answer. Check your connection, then try again."
            error={error}
            actions={
                <Button size="lg" onClick={onRetry}>
                    Try again
                </Button>
            }
        />
    );
}
