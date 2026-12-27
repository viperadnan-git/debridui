// Base types for media display (shared by Trakt, Stremio addons, etc.)
export interface MediaIds {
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

// Trakt-specific extensions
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
    fanart: string[];
    poster: string[];
    logo: string[];
    clearart: string[];
    banner: string[];
    thumb: string[];
    headshot: string[];
    screenshot: string[];
}

/** All that a card or a credit shows */
export interface TraktPerson {
    name: string;
    ids: Pick<TraktIds, "trakt" | "slug">;
    images?: Partial<Pick<TraktImages, "headshot">>;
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

export interface TraktListIds {
    trakt: number;
    slug: string;
}

export interface TraktListUser {
    username: string;
    private: boolean;
    name: string;
    vip: boolean;
    vip_ep: boolean;
    ids: {
        slug: string;
    };
}

export interface TraktList {
    name: string;
    description: string;
    privacy: string;
    share_link: string;
    type: string;
    display_numbers: boolean;
    allow_comments: boolean;
    sort_by: string;
    sort_how: string;
    created_at: string;
    updated_at: string;
    item_count: number;
    comment_count: number;
    likes: number;
    ids: TraktListIds;
    user: TraktListUser;
}

export type MediaType = "movie" | "show";

// Configuration interface
export interface TraktClientConfig {
    clientId: string;
    baseUrl?: string;
    apiVersion?: string;
}

// Error classes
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

    /**
     * Make HTTP request to Trakt API
     */
    private async makeRequest<T>(endpoint: string, options: RequestInit = {}, extended?: string): Promise<T> {
        let url = `${this.baseUrl}${endpoint}`;

        // Add extended parameter if provided
        if (extended) {
            const separator = url.includes("?") ? "&" : "?";
            url = `${url}${separator}extended=${extended}`;
        }

        try {
            const response = await fetch(url, {
                ...options,
                cache: "no-store",
                headers: {
                    "Content-Type": "application/json",
                    "trakt-api-version": this.apiVersion,
                    "trakt-api-key": this.clientId,
                    ...options.headers,
                },
            });

            if (!response.ok) {
                throw new TraktError(`API request failed: ${response.statusText}`, response.status, endpoint);
            }

            // Handle empty responses (204 No Content)
            if (response.status === 204) {
                return {} as T;
            }

            const data = await response.json();
            return data as T;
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

    // Search Methods
    /**
     * Search for movies and shows
     */
    public async search(
        query: string,
        types: MediaType[] = ["movie", "show"],
        extended = "images"
    ): Promise<TraktSearchResult[]> {
        if (!query.trim()) {
            return [];
        }

        const typeParam = types.join(",");
        const endpoint = `/search/${typeParam}?query=${encodeURIComponent(query)}`;

        const results = await this.makeRequest<TraktSearchResult[]>(endpoint, {}, extended);

        return results.filter(isMovieOrShow).sort((a, b) => b.score - a.score);
    }

    /**
     * Search for people by name
     */
    public async searchPeople(query: string, limit = 20): Promise<TraktPersonFull[]> {
        const results = await this.makeRequest<TraktPersonSearchResult[]>(
            `/search/person?query=${encodeURIComponent(query)}&limit=${limit}`,
            {},
            "full,images"
        );
        return results.map(({ person }) => person);
    }

    /**
     * Get the movies and shows people search for most on Trakt right now
     */
    public async getMostSearched(limit: number): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(
            `/search/recent_by_id/global/movies,shows?limit=${limit}`,
            {},
            "full,images"
        );
    }

    /**
     * Resolve a movie/show by external id (imdb, tmdb, tvdb, trakt).
     * Returns type + full media in a single call.
     */
    public async idLookup(
        idType: TraktIdType,
        id: string,
        type?: "movie" | "show",
        extended = "full,images"
    ): Promise<TraktSearchResult[]> {
        // Trakt slugs (from a trakt.tv URL) aren't accepted by /search — the type endpoints take them
        if (idType === "trakt" && type && !/^\d+$/.test(id)) {
            const media = type === "movie" ? await this.getMovie(id, extended) : await this.getShow(id, extended);
            return [{ type, [type]: media, score: 0 }];
        }

        // tmdb ids are namespaced per type — movie/550 and tv/550 are different titles
        const query = type ? `?type=${type}` : "";
        const results = await this.makeRequest<TraktSearchResult[]>(`/search/${idType}/${id}${query}`, {}, extended);
        return results.filter(isMovieOrShow);
    }

    // Convenience Methods
    /**
     * Get trending movies
     */
    public async getTrendingMovies(limit = 20, page = 1, extended = "full,images"): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/movies/trending?limit=${limit}&page=${page}`, {}, extended);
    }

    /**
     * Get trending shows
     */
    public async getTrendingShows(limit = 20, page = 1, extended = "full,images"): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/shows/trending?limit=${limit}&page=${page}`, {}, extended);
    }

    /**
     * Get trending mixed (movies and shows) sorted by watchers
     */
    public async getTrendingMixed(limit = 20, extended = "full,images"): Promise<{ mixed: TraktMediaItem[] }> {
        const [movies, shows] = await Promise.all([
            this.getTrendingMovies(limit, 1, extended),
            this.getTrendingShows(limit, 1, extended),
        ]);

        // Combine and sort by watchers (descending)
        const mixed = [...movies, ...shows].sort((a, b) => (b.watchers || 0) - (a.watchers || 0)).slice(0, limit);

        return { mixed };
    }

    /**
     * Get popular movies
     */
    public async getPopularMovies(limit = 20, page = 1, extended = "full,images"): Promise<TraktMediaItem[]> {
        const movies = await this.makeRequest<TraktMedia[]>(
            `/movies/popular?limit=${limit}&page=${page}`,
            {},
            extended
        );
        return movies.map((movie) => ({ movie }));
    }

    /**
     * Get popular shows
     */
    public async getPopularShows(limit = 20, page = 1, extended = "full,images"): Promise<TraktMediaItem[]> {
        const shows = await this.makeRequest<TraktMedia[]>(`/shows/popular?limit=${limit}&page=${page}`, {}, extended);
        return shows.map((show) => ({ show }));
    }

    /**
     * Get most watched movies
     */
    public async getMostWatchedMovies(
        period = "weekly",
        limit = 20,
        page = 1,
        extended = "full,images"
    ): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(
            `/movies/watched/${period}?limit=${limit}&page=${page}`,
            {},
            extended
        );
    }

    /**
     * Get most watched shows
     */
    public async getMostWatchedShows(
        period = "weekly",
        limit = 20,
        page = 1,
        extended = "full,images"
    ): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/shows/watched/${period}?limit=${limit}&page=${page}`, {}, extended);
    }

    /**
     * Get anticipated movies
     */
    public async getAnticipatedMovies(limit = 20, page = 1, extended = "full,images"): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/movies/anticipated?limit=${limit}&page=${page}`, {}, extended);
    }

    /**
     * Get anticipated shows
     */
    public async getAnticipatedShows(limit = 20, page = 1, extended = "full,images"): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/shows/anticipated?limit=${limit}&page=${page}`, {}, extended);
    }

    /**
     * Get box office movies
     */
    public async getBoxOfficeMovies(extended = "full,images"): Promise<TraktMediaItem[]> {
        return this.makeRequest<TraktMediaItem[]>(`/movies/boxoffice`, {}, extended);
    }

    /**
     * Get movie by ID
     */
    public async getMovie(id: string, extended = "full,images"): Promise<TraktMedia> {
        return this.makeRequest<TraktMedia>(`/movies/${id}`, {}, extended);
    }

    /**
     * Get show by ID
     */
    public async getShow(id: string, extended = "full,images"): Promise<TraktMedia> {
        return this.makeRequest<TraktMedia>(`/shows/${id}`, {}, extended);
    }

    /**
     * Get show seasons
     */
    public async getShowSeasons(id: string, extended = "full,images"): Promise<TraktSeason[]> {
        return this.makeRequest<TraktSeason[]>(`/shows/${id}/seasons`, {}, extended);
    }

    /**
     * Get show episodes
     */
    public async getShowEpisodes(id: string, season: number, extended = "full,images"): Promise<TraktEpisode[]> {
        return this.makeRequest<TraktEpisode[]>(`/shows/${id}/seasons/${season}/episodes`, {}, extended);
    }

    /**
     * Get the leading cast and the makers of a movie or show. Trakt sends the biography of everyone involved, up to
     * 300KB a title, so only what the pages show is kept
     */
    public async getPeople(id: string, type: "movies" | "shows", extended = "full,images"): Promise<TraktCastAndCrew> {
        const { cast, crew } = await this.makeRequest<Partial<TraktCastAndCrew>>(`/${type}/${id}/people`, {}, extended);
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

    /**
     * Get movies or shows related to a title
     */
    public async getRelated(
        id: string,
        type: "movies" | "shows",
        limit = 20,
        extended = "full,images"
    ): Promise<TraktMedia[]> {
        return this.makeRequest<TraktMedia[]>(`/${type}/${id}/related?limit=${limit}`, {}, extended);
    }

    /**
     * Get trailers, clips and featurettes
     */
    public async getVideos(id: string, type: "movies" | "shows"): Promise<TraktVideo[]> {
        return this.makeRequest<TraktVideo[]>(`/${type}/${id}/videos`);
    }

    /**
     * Get ratings from IMDb, Rotten Tomatoes, Metacritic and Letterboxd
     */
    public async getRatings(id: string, type: "movies" | "shows"): Promise<TraktRatings> {
        return this.makeRequest<TraktRatings>(`/${type}/${id}/ratings`, {}, "all");
    }

    /**
     * Get the next scheduled episode; an empty object when none is scheduled
     */
    public async getNextEpisode(id: string): Promise<Partial<TraktEpisode>> {
        return this.makeRequest<Partial<TraktEpisode>>(`/shows/${id}/next_episode`, {}, "full");
    }

    /**
     * Get person details by ID/slug
     */
    public async getPerson(id: string, extended = "full,images"): Promise<TraktPersonFull> {
        return this.makeRequest<TraktPersonFull>(`/people/${id}`, {}, extended);
    }

    /**
     * Get person's movie credits
     */
    public async getPersonMovies(id: string, extended = "full,images"): Promise<TraktPersonMovieCredits> {
        return this.makeRequest<TraktPersonMovieCredits>(`/people/${id}/movies`, {}, extended);
    }

    /**
     * Get person's show credits
     */
    public async getPersonShows(id: string, extended = "full,images"): Promise<TraktPersonShowCredits> {
        return this.makeRequest<TraktPersonShowCredits>(`/people/${id}/shows`, {}, extended);
    }
}

export const traktClient = new TraktClient({
    clientId: process.env.NEXT_PUBLIC_TRAKT_CLIENT_ID,
});
