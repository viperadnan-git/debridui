"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ErrorScreen } from "@/components/error-screen";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
    const pathname = usePathname();

    return (
        <ErrorScreen
            tone="missing"
            title="Nothing at this address"
            description={
                <>
                    No page matches{" "}
                    <span translate="no" className="text-foreground">
                        {pathname}
                    </span>
                    . Check the link for typos, or start from Home.
                </>
            }
            actions={
                <>
                    <Link href="/dashboard" className={buttonVariants({ size: "lg", className: "max-md:h-11" })}>
                        Go to Home
                    </Link>
                    <Link
                        href="/files"
                        className={buttonVariants({ variant: "secondary", size: "lg", className: "max-md:h-11" })}>
                        Browse files
                    </Link>
                </>
            }
        />
    );
}
