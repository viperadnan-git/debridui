import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

interface AuthShellProps {
    title: string;
    description?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
}

/** Centered logo + heading frame shared by the public auth pages. */
export function AuthShell({ title, description, footer, children }: AuthShellProps) {
    return (
        <div className="bg-background grid grid-rows-[1fr_auto] min-h-svh p-6 md:p-10 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)]">
            <main className="flex items-center justify-center">
                <div className="w-full max-w-sm">
                    <div className="flex flex-col items-center gap-3 mb-8">
                        <Link href="/" className="focus-ring rounded-sm">
                            <div className="flex size-12 items-center justify-center">
                                <Image src="/icon.svg" alt="" width={48} height={48} />
                            </div>
                            <span className="sr-only">DebridUI</span>
                        </Link>
                        <h1 className="text-3xl font-semibold tracking-tight text-center text-balance sm:text-4xl">
                            {title}
                        </h1>
                        {description && <p className="text-sm text-muted-foreground text-center">{description}</p>}
                    </div>
                    {/* Fields as tall as the large buttons beside them */}
                    <div className="**:data-[slot=input]:h-10 **:data-[slot=input-group]:h-10 max-md:**:data-[slot=input]:h-11 max-md:**:data-[slot=input-group]:h-11">
                        {children}
                    </div>
                </div>
            </main>
            {footer && <footer className="flex items-center justify-center pb-6">{footer}</footer>}
        </div>
    );
}
