import Link from "next/link";
import { ErrorMessage } from "@/components/error-message";
import { buttonVariants } from "@/components/ui/button";

export default function PageNotFound() {
    return (
        <ErrorMessage
            tone="missing"
            title="Nothing at this address"
            description="Check the link for typos, or start from Home."
            actions={
                <Link href="/dashboard" className={buttonVariants({ size: "lg", className: "max-md:h-11" })}>
                    Go to Home
                </Link>
            }
        />
    );
}
