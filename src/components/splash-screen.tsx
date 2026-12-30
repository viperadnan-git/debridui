/** The logo in two rings. Each layer breathes a little after the one inside it, so the light moves outward */
export function SplashScreen() {
    return (
        <div role="status" className="fixed inset-0 z-50 flex items-center justify-center bg-background">
            <title>DebridUI</title>
            <span className="sr-only">Loading</span>
            {/* Neutral colors and a delay, so a quick refresh never flashes the logo */}
            <div className="relative flex size-36 animate-in items-center justify-center delay-300 duration-200 ease-out fill-mode-backwards fade-in-0 zoom-in-95">
                <div className="absolute inset-0 animate-breathe rounded-full border border-muted-foreground/25 [animation-delay:-0.7s]" />
                <div className="absolute inset-4 animate-breathe rounded-full border border-muted-foreground/40 [animation-delay:-1.05s]" />
                <div className="absolute inset-4 animate-breathe rounded-full bg-radial from-muted-foreground/10 to-transparent to-70% [animation-delay:-1.4s]" />
                {/* Same shape as public/icon.svg, inlined to show at the first paint */}
                <svg aria-hidden viewBox="0 0 2048 2048" className="relative size-14 fill-muted-foreground/50">
                    <path d="M210 303H1160A721 721 0 0 1 1160 1745H210ZM916 779A225 225 0 0 0 467 779V1269A225 225 0 0 0 916 1269Z" />
                </svg>
            </div>
        </div>
    );
}
