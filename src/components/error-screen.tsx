import Image from "next/image";
import Link from "next/link";
import type { ComponentProps } from "react";
import { ErrorMessage } from "@/components/error-message";

/** Full page, for errors with no app layout around them */
export function ErrorScreen(props: ComponentProps<typeof ErrorMessage>) {
    return (
        <div className="flex min-h-svh flex-col bg-background pb-[env(safe-area-inset-bottom)]">
            <header className="px-4 pt-[max(env(safe-area-inset-top),1.25rem)] md:px-6">
                <Link href="/" className="focus-ring inline-flex min-h-11 items-center rounded-sm">
                    <Image
                        src="/logo.svg"
                        alt="DebridUI"
                        width={100}
                        height={22}
                        className="h-5 w-auto dark:invert"
                        loading="eager"
                    />
                </Link>
            </header>
            <main className="flex flex-1 px-4">
                <ErrorMessage {...props} />
            </main>
        </div>
    );
}
