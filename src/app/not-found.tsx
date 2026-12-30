import Link from "next/link";
import { ErrorScreen } from "@/components/error-screen";
import { buttonVariants } from "@/components/ui/button-variants";

export default function NotFound() {
    return (
        <ErrorScreen
            tone="missing"
            title="Nothing at this address"
            description="Check the link for typos, or start from Home."
            actions={
                <>
                    <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
                        Go to Home
                    </Link>
                    <Link href="/files" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                        Browse files
                    </Link>
                </>
            }
        />
    );
}
