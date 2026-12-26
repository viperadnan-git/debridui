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
            code="404"
            title="Nothing at this address"
            description={
                <>
                    <code className="font-mono text-foreground break-all">{pathname}</code>
                    {" doesn't match any page. The link may be mistyped, or the page may have moved."}
                </>
            }
            actions={
                <>
                    <Link href="/dashboard" className={buttonVariants()}>
                        Go to dashboard
                    </Link>
                    <Link href="/files" className={buttonVariants({ variant: "outline" })}>
                        Browse files
                    </Link>
                </>
            }
        />
    );
}
