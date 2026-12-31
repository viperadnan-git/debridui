export interface MediaIds {
    /** Not in addon catalogs */
    trakt?: number;
    slug?: string;
    imdb?: string;
}

export interface MediaImages {
    poster?: string[];
    fanart?: string[];
    banner?: string[];
}

export interface Media {
    title: string;
    year?: number;
    ids?: MediaIds;
    images?: MediaImages;
    rating?: number;
    /** Only in addon catalogs; titles from Trakt get theirs from `getRatings` */
    imdbRating?: number;
    genres?: string[];
    overview?: string;
}

export interface MediaItem {
    movie?: Media;
    show?: Media;
}

export interface TraktIds extends MediaIds {
    trakt: number;
    slug: string;
    tvdb?: number;
    tmdb: number;
}

export interface TraktMedia extends Media {
    year: number;
    ids?: TraktIds;
    images?: TraktImages;
    votes?: number;
    runtime?: number;
    language?: string;
    country?: string;
    trailer?: string;
    homepage?: string;
    status?: string;
    aired_episodes?: number;
    certification?: string;
    tagline?: string;
    network?: string; // only for shows
    released?: string; // only for movies
    first_aired?: string; // only for shows
}

export interface TraktVideo {
    title: string;
    url: string;
    site: string;
    type: string; // trailer, teaser, clip, featurette, behind the scenes, ...
    official: boolean;
    published_at: string;
}

interface TraktExternalRating {
    rating: number | null;
    link?: string | null;
}

export interface TraktRatings {
    imdb?: TraktExternalRating;
    metascore?: TraktExternalRating;
    rotten_tomatoes?: TraktExternalRating;
    letterboxd?: TraktExternalRating;
}

export interface TraktSeason {
    number: number;
    ids: TraktIds;
    images?: TraktImages;
    title?: string;
    overview?: string;
    rating?: number;
    votes?: number;
    episode_count?: number;
    aired_episodes?: number;
    first_aired?: string;
}

export interface TraktEpisode {
    season: number;
    number: number;
    title: string;
    ids: TraktIds;
    images?: TraktImages;
    number_abs?: number;
    overview?: string;
    first_aired?: string; // ISO date
    updated_at?: string; // ISO date
    rating?: number;
    votes?: number;
    comment_count?: number;
    available_translations?: string[]; // ISO language codes (en, es, fr, de, etc.)
    runtime?: number;
    episode_type?: string; // standard, series_premiere, mid_season_finale, mid_season_premiere, season_finale, series_finale
    original_title?: string;
}

export interface TraktImages {
    fanart?: string[];
    poster?: string[];
    logo?: string[];
    clearart?: string[];
    banner?: string[];
    thumb?: string[];
    headshot?: string[];
    screenshot?: string[];
}

/** All that a card or a credit shows */
export interface TraktPerson {
    name: string;
    ids: Pick<TraktIds, "trakt" | "slug">;
    images?: Pick<TraktImages, "headshot">;
}

export interface TraktPersonFull extends TraktPerson {
    ids: TraktIds;
    social_ids?: {
        twitter?: string;
        facebook?: string;
        instagram?: string;
        tiktok?: string;
        youtube?: string;
        wikipedia?: string;
        wikipedia_language?: string;
    };
    biography?: string;
    birthday?: string;
    death?: string;
    birthplace?: string;
    homepage?: string;
    gender?: string;
    known_for_department?: string;
}

export interface TraktPersonMovieCredit {
    characters?: string[];
    jobs?: string[];
    movie: TraktMedia;
}

export interface TraktPersonShowCredit {
    characters?: string[];
    jobs?: string[];
    episode_count?: number;
    series_regular?: boolean;
    show: TraktMedia;
}

export interface TraktPersonMovieCredits {
    cast?: TraktPersonMovieCredit[];
    /** By department */
    crew?: Record<string, TraktPersonMovieCredit[]>;
}

export interface TraktPersonShowCredits {
    cast?: TraktPersonShowCredit[];
    /** By department */
    crew?: Record<string, TraktPersonShowCredit[]>;
}

export interface TraktCastMember {
    characters?: string[];
    person: TraktPerson;
}

export interface TraktCrewMember {
    jobs?: string[];
    person: TraktPerson;
}

/** By department */
type TraktCrew = Partial<Record<"directing" | "writing" | "created by", TraktCrewMember[]>>;

export interface TraktCastAndCrew {
    cast: TraktCastMember[];
    crew: TraktCrew;
}

export interface TraktMediaItem extends MediaItem {
    movie?: TraktMedia;
    show?: TraktMedia;
    watchers?: number;
    watcher_count?: number; // only for most watched
    revenue?: number; // only for box office, in USD
    plays?: number;
    collected?: number;
    collectors?: number;
}

export interface TraktSearchResult {
    type: "movie" | "show" | "episode" | "person";
    score: number;
    movie?: TraktMedia;
    show?: TraktMedia;
}

interface TraktPersonSearchResult {
    person: TraktPersonFull;
}

// External id types accepted by Trakt's /search/{id_type}/{id} lookup
export type TraktIdType = "trakt" | "imdb" | "tmdb" | "tvdb";

// A search/lookup result is usable only when its type matches a populated media field.
const isMovieOrShow = (result: TraktSearchResult) =>
    (result.type === "movie" && !!result.movie) || (result.type === "show" && !!result.show);

export type MediaType = "movie" | "show";

/** Trakt's own id: `POST` bodies find a title by it */
type TraktId = number;

export interface TraktUser {
    username: string;
}

export interface TraktShowProgress {
    last_watched_at?: string | null;
    last_episode?: { season: number; number: number } | null;
    seasons: { number: number; episodes: { number: number; completed: boolean }[] }[];
}

/** How much of a title the user has watched. A film counts as one; a series leaves out its specials */
export interface WatchCount {
    aired: number;
    completed: number;
}

export interface TraktUpNextItem {
    show: TraktMedia;
    progress: Pick<TraktShowProgress, "last_watched_at" | "last_episode"> & { next_episode: TraktEpisode | null };
}

export interface SeasonEpisodes {
    season: number;
    episodes: number[];
}

/** What a write changes. Without `seasons`, a series stands for all its episodes */
export type TraktTarget = { type: "movie"; id: TraktId } | { type: "show"; id: TraktId; seasons?: SeasonEpisodes[] };

const toTraktBody = (target: TraktTarget, extra?: { rating: number } | { watched_at?: string }) => {
    const ids = { trakt: target.id };
    if (target.type === "movie") return { movies: [{ ids, ...extra }] };
    if (!target.seasons) return { shows: [{ ids, ...extra }] };
    const seasons = target.seasons.map(({ season, episodes }) => ({
        number: season,
        episodes: episodes.map((number) => ({ number, ...extra })),
    }));
    return { shows: [{ ids, seasons }] };
};

export interface TraktClientConfig {
    clientId: string;
    baseUrl?: string;
    apiVersion?: string;
}

export class TraktError extends Error {
    constructor(
        message: string,
        public status?: number,
        public endpoint?: string
    ) {
        super(message);
        this.name = "TraktError";
    }
}

/** Nothing at the address: 404, or 400 for an id it cannot read, such as `0`. Asking again changes nothing */
export const isTraktRefusal = (error: unknown) =>
    error instanceof TraktError && (error.status === 404 || error.status === 400);

/** Only the user can connect again. Any other error may pass */
export const isTraktSignedOut = (error: unknown) => error instanceof TraktError && error.status === 401;

/** What to tell people, for the answers they can do something about */
const STATUS_MESSAGES: Record<number, string> = {
    401: "Trakt signed you out. Reconnect it in Settings",
    420: "This list is full on Trakt. Remove something from it first",
    423: "Trakt has locked your account. Contact Trakt support",
    429: "Trakt is getting too many requests. Wait a moment, then try again",
};

/** The most Trakt sends at once */
const PAGE_LIMIT = 250;

const MAX_CAST = 18;

const toPerson = ({ name, ids, images }: TraktPerson): TraktPerson => ({
    name,
    ids: { trakt: ids.trakt, slug: ids.slug },
    images: { headshot: images?.headshot },
});

const toCrew = (members?: TraktCrewMember[]) =>
    members?.map(({ jobs, person }) => ({ jobs, person: toPerson(person) }));

export class TraktClient {
    private readonly baseUrl: string;
    private readonly clientId: string;
    private readonly apiVersion: string;

    constructor(config: TraktClientConfig) {
        this.baseUrl = config.baseUrl || "https://api.trakt.tv";
        this.clientId = config.clientId;
        this.apiVersion = config.apiVersion || "2";
    }

    /** With a `token` it acts for that user; with a `body` it is a `POST` */
    private async makeRequest<T>(
        endpoint: string,
        extended?: string,
        options?: { token?: string; body?: object }
    ): Promise<T> {
        return (await this.requestPage<T>(endpoint, extended, options)).data;
    }

    private async requestPage<T>(
        endpoint: string,
        extended = "full,images",
        { token, body }: { token?: string; body?: object } = {}
    ): Promise<{ data: T; pageCount: number }> {
        let url = `${this.baseUrl}${endpoint}`;

        if (extended) {
            const separator = url.includes("?") ? "&" : "?";
            url = `${url}${separator}extended=${extended}`;
        }

        try {
            const response = await fetch(url, {
                cache: "no-store",
                ...(body && { method: "POST", body: JSON.stringify(body) }),
                headers: {
                    "Content-Type": "application/json",
                    "trakt-api-version": this.apiVersion,
                    "trakt-api-key": this.clientId,
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
            });

            if (!response.ok) {
                throw new TraktError(
                    STATUS_MESSAGES[response.status] ?? `API request failed: ${response.statusText}`,
                    response.status,
                    endpoint
                );
            }

            // Handle empty responses (204 No Content)
            if (response.status === 204) {
                return { data: {} as T, pageCount: 1 };
            }

            const pageCount = Number(response.headers.get("X-Pagination-Page-Count") ?? 1);
            return { data: await response.json(), pageCount };
        } catch (error) {
            if (error instanceof TraktError) {
                throw error;
            }
            throw new TraktError(
                `Request failed: ${error instanceof Error ? error.message : "Unknown error"}`,
                undefined,
                endpoint
            );
        }
    }

    public async search(query: string, types: MediaType[] = ["movie", "show"]): Promise<TraktSearchResult[]> {
        if (!query.trim()) {
            return [];
        }

        const typeParam = types.join(",");
        const endpoint = `/search/${typeParam}?query=${encodeURIComponent(query)}`;

        const results = await this.makeRequest<TraktSearchResult[]>(endpoint, "images");

        return results.filter(isMovieOrShow).sort((a, b) => b.score - a.score);
    }

    public async searchPeople(query: string, limit = 20): Promise<TraktPersonFull[]> {
        const results = await this.makeRequest<TraktPersonSearchResult[]>(
            `/search/person?query=${encodeURIComponent(query)}&limit=${limit}`
        );
        return results.map(({ person }) => person);
    }

    public async getMostSearched(limit: number): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/search/recent_by_id/global/movies,shows?limit=${limit}`);
    }

    public async idLookup(idType: TraktIdType, id: string, type?: "movie" | "show"): Promise<TraktSearchResult[]> {
        // Trakt slugs (from a trakt.tv URL) aren't accepted by /search — the type endpoints take them
        if (idType === "trakt" && type && !/^\d+$/.test(id)) {
            const media = type === "movie" ? await this.getMovie(id) : await this.getShow(id);
            return [{ type, [type]: media, score: 0 }];
        }

        // tmdb ids are namespaced per type — movie/550 and tv/550 are different titles
        const query = type ? `?type=${type}` : "";
        const results = await this.makeRequest<TraktSearchResult[]>(`/search/${idType}/${id}${query}`);
        return results.filter(isMovieOrShow);
    }

    public async getTrendingMovies(limit = 20, page = 1): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/movies/trending?limit=${limit}&page=${page}`);
    }

    public async getTrendingShows(limit = 20, page = 1): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/shows/trending?limit=${limit}&page=${page}`);
    }

    public async getTrendingMixed(limit = 20): Promise<{ mixed: TraktMediaItem[] }> {
        const [movies, shows] = await Promise.all([this.getTrendingMovies(limit, 1), this.getTrendingShows(limit, 1)]);

        const mixed = [...movies, ...shows].sort((a, b) => (b.watchers || 0) - (a.watchers || 0)).slice(0, limit);

        return { mixed };
    }

    public async getPopularMovies(limit = 20, page = 1): Promise<TraktMediaItem[]> {
        const movies = await this.makeRequest<TraktMedia[]>(`/movies/popular?limit=${limit}&page=${page}`);
        return movies.map((movie) => ({ movie }));
    }

    public async getPopularShows(limit = 20, page = 1): Promise<TraktMediaItem[]> {
        const shows = await this.makeRequest<TraktMedia[]>(`/shows/popular?limit=${limit}&page=${page}`);
        return shows.map((show) => ({ show }));
    }

    public async getMostWatchedMovies(period = "weekly", limit = 20, page = 1): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/movies/watched/${period}?limit=${limit}&page=${page}`);
    }

    public async getMostWatchedShows(period = "weekly", limit = 20, page = 1): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/shows/watched/${period}?limit=${limit}&page=${page}`);
    }

    public async getAnticipatedMovies(limit = 20, page = 1): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/movies/anticipated?limit=${limit}&page=${page}`);
    }

    public async getAnticipatedShows(limit = 20, page = 1): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/shows/anticipated?limit=${limit}&page=${page}`);
    }

    public async getBoxOfficeMovies(): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/movies/boxoffice`);
    }

    public async getMovie(id: string): Promise<TraktMedia> {
        return this.makeRequest<TraktMedia>(`/movies/${id}`);
    }

    public async getShow(id: string): Promise<TraktMedia> {
        return this.makeRequest<TraktMedia>(`/shows/${id}`);
    }

    public async getShowSeasons(id: string): Promise<TraktSeason[]> {
        return this.makeRequest<TraktSeason[]>(`/shows/${id}/seasons`);
    }

    public async getShowEpisodes(id: string, season: number): Promise<TraktEpisode[]> {
        return this.makeRequest<TraktEpisode[]>(`/shows/${id}/seasons/${season}/episodes`);
    }

    /**
     * Get the leading cast and the makers of a movie or show. Trakt sends the biography of everyone involved, up to
     * 300KB a title, so only what the pages show is kept
     */
    public async getPeople(id: string, type: "movie" | "show"): Promise<TraktCastAndCrew> {
        const { cast, crew } = await this.makeRequest<Partial<TraktCastAndCrew>>(`/${type}s/${id}/people`);
        return {
            cast: (cast ?? [])
                .slice(0, MAX_CAST)
                .map(({ characters, person }) => ({ characters, person: toPerson(person) })),
            crew: {
                directing: toCrew(crew?.directing),
                writing: toCrew(crew?.writing),
                "created by": toCrew(crew?.["created by"]),
            },
        };
    }

    public async getRelated(id: string, type: "movie" | "show", limit = 20): Promise<TraktMedia[]> {
        return this.makeRequest<TraktMedia[]>(`/${type}s/${id}/related?limit=${limit}`);
    }

    public async getVideos(id: string, type: "movie" | "show"): Promise<TraktVideo[]> {
        return this.makeRequest<TraktVideo[]>(`/${type}s/${id}/videos`, "");
    }

    public async getRatings(id: string, type: "movie" | "show"): Promise<TraktRatings> {
        return this.makeRequest<TraktRatings>(`/${type}s/${id}/ratings`, "all");
    }

    /** An empty object when none is scheduled */
    public async getNextEpisode(id: string): Promise<Partial<TraktEpisode>> {
        return this.makeRequest<Partial<TraktEpisode>>(`/shows/${id}/next_episode`, "full");
    }

    public async getPerson(id: string): Promise<TraktPersonFull> {
        return this.makeRequest<TraktPersonFull>(`/people/${id}`);
    }

    public async getPersonMovies(id: string): Promise<TraktPersonMovieCredits> {
        return this.makeRequest<TraktPersonMovieCredits>(`/people/${id}/movies`);
    }

    public async getPersonShows(id: string): Promise<TraktPersonShowCredits> {
        return this.makeRequest<TraktPersonShowCredits>(`/people/${id}/shows`);
    }

    // For a connected user

    private async getAllPages<T>(token: string, endpoint: string, extended?: string): Promise<T[]> {
        const getPage = (page: number) =>
            this.requestPage<T[]>(`${endpoint}?limit=${PAGE_LIMIT}&page=${page}`, extended, { token });
        const { data, pageCount } = await getPage(1);
        const others = await Promise.all(Array.from({ length: pageCount - 1 }, (_, index) => getPage(index + 2)));
        return [data, ...others.map((page) => page.data)].flat();
    }

    public async getUser(token: string): Promise<TraktUser> {
        const { user } = await this.makeRequest<{ user: TraktUser }>("/users/settings", "", { token });
        return { username: user.username };
    }

    /** Newest first */
    public async getWatchlist(token: string): Promise<TraktMediaItem[]> {
        return this.getAllPages<TraktMediaItem>(token, "/sync/watchlist/movie,show/added/desc");
    }

    /** From 1 to 10, by Trakt id */
    public async getUserRatings(token: string, type: MediaType): Promise<Record<TraktId, number>> {
        const items = await this.getAllPages<TraktMediaItem & { rating: number }>(token, `/sync/ratings/${type}s`, "");
        return Object.fromEntries(items.map((item) => [item[type]?.ids?.trakt, item.rating]));
    }

    /** By Trakt id and by IMDb id, the only one addons send */
    public async getWatched(token: string, type: MediaType): Promise<Record<string, WatchCount>> {
        const items = await this.getAllPages<TraktMediaItem & { progress?: WatchCount }>(
            token,
            type === "movie" ? "/sync/watched/movies" : "/sync/progress/watched",
            ""
        );
        return Object.fromEntries(
            items.flatMap(({ movie, show, progress }) => {
                const count = { aired: progress?.aired ?? 1, completed: progress?.completed ?? 1 };
                const { trakt, imdb } = (movie ?? show)?.ids ?? {};
                return [trakt, imdb].filter((id) => !!id).map((id) => [id, count]);
            })
        );
    }

    public async getShowProgress(token: string, id: TraktId): Promise<TraktShowProgress> {
        const { seasons, last_watched_at, last_episode } = await this.makeRequest<TraktShowProgress>(
            `/shows/${id}/progress/watched?specials=true&hidden=true`,
            "",
            { token }
        );
        return { seasons, last_watched_at, last_episode };
    }

    public async getUpNext(token: string, limit = 20): Promise<TraktUpNextItem[]> {
        return this.makeRequest<TraktUpNextItem[]>(`/sync/progress/up_next?limit=${limit}`, undefined, { token });
    }

    public async getRecommendations(token: string, type: MediaType, limit = 20): Promise<TraktMediaItem[]> {
        const items = await this.makeRequest<TraktMedia[]>(
            `/recommendations/${type}s?limit=${limit}&ignore_watchlisted=true`,
            undefined,
            { token }
        );
        return items.map((media) => ({ [type]: media }));
    }

    private async write(token: string, endpoint: string, body: object): Promise<void> {
        await this.makeRequest(endpoint, "", { token, body });
    }

    public async setWatchlisted(token: string, target: TraktTarget, listed: boolean): Promise<void> {
        await this.write(token, `/sync/watchlist${listed ? "" : "/remove"}`, toTraktBody(target));
    }

    /**
     * Marking adds a play each time; unmarking removes every play.
     * Without `watchedAt` it was now. `released` is when an episode aired; Trakt does not promise it for films
     */
    public async setWatched(token: string, target: TraktTarget, watched: boolean, watchedAt?: string): Promise<void> {
        const body = toTraktBody(target, { watched_at: watchedAt });
        await this.write(token, `/sync/history${watched ? "" : "/remove"}`, body);
    }

    /** Null removes the rating */
    public async setRating(token: string, target: TraktTarget, rating: number | null): Promise<void> {
        if (rating === null) await this.write(token, "/sync/ratings/remove", toTraktBody(target));
        else await this.write(token, "/sync/ratings", toTraktBody(target, { rating }));
    }
}

export const traktClient = new TraktClient({
    clientId: process.env.NEXT_PUBLIC_TRAKT_CLIENT_ID,
});
