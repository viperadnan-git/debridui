import Image from "next/image";

/** Phones have no header, so the app's logo sits over the hero, on a shade that keeps it readable */
export function HeroLogo() {
    return (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-linear-to-b from-background/60 to-transparent px-4 pt-[calc(env(safe-area-inset-top)+0.75rem)] md:hidden">
            <Image src="/logo-dark.svg" alt="DebridUI" width={103} height={23} priority />
        </div>
    );
}
