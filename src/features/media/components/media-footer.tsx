export function MediaFooter() {
    return (
        <footer className="flex justify-center pb-3">
            <a
                href="https://trakt.tv"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-11 items-center gap-1.5 rounded-sm px-2 text-xs text-muted-foreground transition-colors hover:text-foreground focus-ring">
                Powered by
                <img
                    src="https://cdn.simpleicons.org/trakt"
                    alt=""
                    loading="lazy"
                    className="size-3.5 opacity-60 grayscale transition-[filter,opacity] group-hover:opacity-100 group-hover:grayscale-0"
                />
                Trakt
            </a>
        </footer>
    );
}
