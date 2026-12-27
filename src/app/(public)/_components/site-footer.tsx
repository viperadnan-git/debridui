import Image from "next/image";
import Link from "next/link";
import { REPO_URL } from "@/lib/constants";

const LINKS = [
    { label: "Docs", href: `${REPO_URL}#readme` },
    { label: "Issues", href: `${REPO_URL}/issues` },
    { label: "GPL-3.0", href: `${REPO_URL}/blob/main/LICENSE` },
    { label: "Full disclaimer", href: `${REPO_URL}/blob/main/DISCLAIMER.md` },
];

export function SiteFooter() {
    return (
        <footer className="mx-auto grid max-w-7xl gap-x-16 gap-y-8 px-4 pt-4 pb-[max(env(safe-area-inset-bottom),3rem)] md:px-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
                <Image src="/logo.svg" alt="DebridUI" width={100} height={22} className="h-5 w-auto dark:invert" />
                <p>
                    DebridUI is a client interface only and does not provide, host, or stream any content. It connects
                    to third-party debrid service APIs to display authorized users&apos; private files. Users are solely
                    responsible for ensuring their use complies with applicable laws and service terms.
                </p>
                <p>
                    Film artwork by{" "}
                    <a
                        href="https://studio.blender.org/films/"
                        className="focus-ring rounded-sm text-foreground underline underline-offset-4">
                        Blender Studio
                    </a>
                    , used under{" "}
                    <a
                        href="https://creativecommons.org/licenses/by/4.0/"
                        className="focus-ring rounded-sm text-foreground underline underline-offset-4">
                        CC BY 4.0
                    </a>
                    .
                </p>
                <p>&copy; {new Date().getFullYear()}</p>
            </div>
            <nav aria-label="Project" className="grid grid-cols-2 content-start gap-x-12 text-sm lg:-mt-3">
                {LINKS.map((link) => (
                    <Link
                        key={link.label}
                        href={link.href}
                        className="focus-ring flex min-h-11 items-center rounded-sm text-muted-foreground transition-colors hover:text-foreground">
                        {link.label}
                    </Link>
                ))}
            </nav>
        </footer>
    );
}
