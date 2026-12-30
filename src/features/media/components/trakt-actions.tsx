"use client";

import { BookmarkSimpleIcon, CheckCircleIcon, type Icon, StarIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { useMarkEpisodes } from "@/features/media/hooks/use-season-watched";
import {
    confirmUnwatched,
    useSetMovieWatched,
    useSetRating,
    useSetWatchlisted,
    useTraktAccount,
    useTraktShowProgress,
    useTraktUserRatings,
    useTraktWatchlist,
    useWatchCount,
} from "@/features/media/hooks/use-trakt-user";
import { getRegularSeasons } from "@/features/media/utils/seasons";
import {
    countEpisodes,
    getReleaseTime,
    getUnwatched,
    getWatchedLabel,
    isInWatchlist,
} from "@/features/media/utils/trakt-user";
import type { MediaType, TraktMedia } from "@/lib/trakt";
import { cn, formatLocalizedDate, plural } from "@/lib/utils";
import { RatingPicker } from "./rating-picker";
import { type WatchedChoice, WatchedMenu } from "./watched-menu";

/** Tight enough that all three fit on one line of the narrowest phone */
const ACTION = "tabular-nums max-sm:px-2.5";

/** Solid when on */
const ActionIcon = ({ icon: Icon, isOn }: { icon: Icon; isOn: boolean }) => (
    <Icon weight={isOn ? "fill" : "regular"} className={cn("size-5", isOn && "text-brand")} aria-hidden />
);

function WatchlistButton({ media, type }: { media: TraktMedia; type: MediaType }) {
    const { data } = useTraktWatchlist();
    const setWatchlisted = useSetWatchlisted();
    const listed = !!data && isInWatchlist(data, { [type]: media });

    return (
        <Button
            variant="ghost"
            size="lg"
            className={ACTION}
            aria-pressed={listed}
            disabled={!data}
            onClick={() => setWatchlisted({ type, media, listed: !listed })}>
            <ActionIcon icon={BookmarkSimpleIcon} isOn={listed} />
            Watchlist
        </Button>
    );
}

function MovieWatchedButton({ media }: { media: TraktMedia }) {
    const count = useWatchCount("movie", media.ids);
    const setWatched = useSetMovieWatched(media);
    const isWatched = !!count?.completed;
    const releasedAt = getReleaseTime(media.released);

    const choice: WatchedChoice = {
        releaseLabel: releasedAt && "On release date",
        releaseDate: formatLocalizedDate(media.released),
        onMark: (onRelease) => setWatched({ watched: true, watchedAt: onRelease ? releasedAt : undefined }),
    };

    return (
        <WatchedMenu
            size="lg"
            className={ACTION}
            menuClassName="dark"
            disabled={!count}
            isWatched={isWatched}
            choices={isWatched ? [] : [choice]}
            onUnmark={async () => {
                if (await confirmUnwatched(media.title)) setWatched({ watched: false });
            }}>
            <ActionIcon icon={CheckCircleIcon} isOn={isWatched} />
            Watched
        </WatchedMenu>
    );
}

function ShowWatchedButton({ id, media }: { id: number; media: TraktMedia }) {
    const { data: progress } = useTraktShowProgress(id);
    const { mark, unmark } = useMarkEpisodes(media);
    const seasons = getRegularSeasons(progress?.seasons ?? []);
    const aired = seasons.map(({ number, episodes }) => ({ season: number, episodes: episodes.map((e) => e.number) }));
    const unwatched = getUnwatched(progress);
    const left = countEpisodes(unwatched);
    const total = countEpisodes(aired);
    const isWatched = total > 0 && left === 0;
    const isStarted = left > 0 && left < total;

    const choice: WatchedChoice = {
        label: `${isStarted ? "The rest" : "Whole series"}, ${plural(left, "episode")}`,
        releaseLabel: "On release dates",
        onMark: (onRelease) => mark(unwatched, onRelease),
    };

    return (
        <WatchedMenu
            size="lg"
            className={ACTION}
            menuClassName="dark"
            disabled={!total}
            aria-label={isStarted ? getWatchedLabel({ aired: total, completed: total - left }) : undefined}
            isWatched={isWatched}
            choices={isWatched ? [] : [choice]}
            onUnmark={() => unmark(aired)}>
            <ActionIcon icon={CheckCircleIcon} isOn={isWatched} />
            {isStarted ? `${total - left}/${total}` : "Watched"}
        </WatchedMenu>
    );
}

function RateButton({ id, type }: { id: number; type: MediaType }) {
    const [open, setOpen] = useState(false);
    const { data } = useTraktUserRatings(type);
    const setRating = useSetRating(type);
    const rating = data?.[id];

    const rate = (value: number | null) => {
        setOpen(false);
        if (value !== rating) setRating({ id, rating: value });
    };

    return (
        <Popover modal open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                render={
                    <Button
                        variant="ghost"
                        size="lg"
                        disabled={!data}
                        aria-label={rating ? `Your rating: ${rating} out of 10` : "Rate"}
                        className={ACTION}>
                        <ActionIcon icon={StarIcon} isOn={!!rating} />
                        {rating ? `${rating}/10` : "Rate"}
                    </Button>
                }
            />
            <RatingPicker rating={rating} onRate={rate} />
        </Popover>
    );
}

/** What the user keeps on Trakt about a title; nothing without an account there */
export function TraktActions({ media, type }: { media: TraktMedia; type: MediaType }) {
    const { isConnected } = useTraktAccount();
    const id = media.ids?.trakt;
    if (!isConnected || !id) return null;

    return (
        // Lines the first icon up with the text above
        <div className="-ml-2.5 flex sm:-ml-4">
            <WatchlistButton media={media} type={type} />
            {type === "movie" ? <MovieWatchedButton media={media} /> : <ShowWatchedButton id={id} media={media} />}
            <RateButton id={id} type={type} />
        </div>
    );
}
