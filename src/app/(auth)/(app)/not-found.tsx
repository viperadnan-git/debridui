import Link from "next/link";
import { ErrorMessage } from "@/components/error-message";
import { buttonVariants } from "@/components/ui/button-variants";

export default function PageNotFound() {
    return (
        <>
            <title>Not found | DebridUI</title>
            <ErrorMessage
                tone="missing"
                title="Nothing at this address"
                description="Check the link for typos, or start from Home."
                actions={
                    <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
                        Go to Home
                    </Link>
                }
            />
        </>
    );
}
