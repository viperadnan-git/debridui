/** An empty cinema with one seat lit. The light is centred on the third seat from the right */
export function NothingToPlay({ title = "Nothing to play yet", description }: { title?: string; description: string }) {
    return (
        <div className="relative isolate overflow-hidden rounded-2xl bg-secondary">
            <div
                aria-hidden
                className="absolute inset-y-0 right-8.5 -z-10 w-24 animate-in bg-linear-to-b from-brand/50 to-brand/10 dark:from-foreground/25 dark:to-foreground/5 duration-700 fade-in-0 [clip-path:polygon(44%_0,56%_0,100%_100%,0_100%)]"
            />
            <div className="space-y-1 p-4 pr-34 max-[22rem]:pr-28 sm:p-5 sm:pr-34">
                <p className="font-heading text-lg leading-snug font-semibold sm:text-xl">{title}</p>
                <p className="text-sm text-pretty text-muted-foreground">{description}</p>
            </div>
            {/* From the right, so the lit seat stays put at every width */}
            <div aria-hidden className="flex h-6 flex-row-reverse gap-1.5">
                {Array.from({ length: 40 }, (_, index) => (
                    <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: seats never move
                        key={index}
                        className="w-7 shrink-0 rounded-t-lg bg-foreground/8 nth-3:bg-brand"
                    />
                ))}
            </div>
        </div>
    );
}
