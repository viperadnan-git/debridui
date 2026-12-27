import {
    AddonError,
    type AddonManifest,
    type AddonStreamResponse,
    type CatalogResponse,
    type TvSearchParams,
} from "./types";

export interface AddonClientConfig {
    url: string;
}

const TIMEOUT_MS = 3 * 60 * 1000;

export class AddonClient {
    private readonly baseUrl: string;

    constructor(config: AddonClientConfig) {
        let url = config.url?.trim();

        if (!url) {
            throw new AddonError("Addon URL is required and cannot be empty");
        }

        // Normalize URL - strip /manifest.json if present
        if (url.endsWith("/manifest.json")) {
            url = url.slice(0, -"/manifest.json".length);
        }

        // Remove trailing slash
        if (url.endsWith("/")) {
            url = url.slice(0, -1);
        }

        this.baseUrl = url;
    }

    /**
     * Create headers for API requests
     */
    private getHeaders(): HeadersInit {
        return {
            accept: "application/json",
            "accept-language": "en-US,en;q=0.5",
        };
    }

    /**
     * Make HTTP request with proper error handling
     */
    private async makeRequest<T>(url: string): Promise<T> {
        try {
            const response = await fetch(url, {
                headers: this.getHeaders(),
                signal: AbortSignal.timeout(TIMEOUT_MS),
            });

            if (!response.ok) {
                throw new AddonError(`HTTP ${response.status}: ${response.statusText}`, response.status);
            }

            const contentType = response.headers.get("content-type");
            if (!contentType?.includes("application/json")) {
                throw new AddonError("Invalid response format: expected JSON");
            }

            const data = (await response.json()) as T;
            return data;
        } catch (error) {
            if (error instanceof AddonError) {
                throw error;
            }

            if (error instanceof Error) {
                if (error.name === "TimeoutError") {
                    throw new AddonError(`Request timeout after ${TIMEOUT_MS}ms`);
                }
                throw new AddonError(`Network error: ${error.message}`);
            }

            throw new AddonError("Unknown error occurred");
        }
    }

    /**
     * Fetch addon manifest
     */
    async fetchManifest(): Promise<AddonManifest> {
        const url = `${this.baseUrl}/manifest.json`;
        const manifest = await this.makeRequest<AddonManifest>(url);

        if (!manifest.id || !manifest.name) {
            throw new AddonError("Invalid manifest: missing required fields (id, name)");
        }

        return manifest;
    }

    /**
     * Fetch catalog content
     */
    async fetchCatalog(type: string, catalogId: string): Promise<CatalogResponse> {
        const response = await this.makeRequest<CatalogResponse>(`${this.baseUrl}/catalog/${type}/${catalogId}.json`);

        if (!response.metas || !Array.isArray(response.metas)) {
            return { metas: [] };
        }

        return response;
    }

    /**
     * Fetch streams for a movie or an episode
     */
    async fetchStreams(
        imdbId: string,
        mediaType: "movie" | "show",
        tvParams?: TvSearchParams
    ): Promise<AddonStreamResponse> {
        if (!imdbId?.trim()) {
            throw new AddonError("IMDB ID is required");
        }

        let path = `movie/${imdbId}`;
        if (mediaType === "show") {
            if (!tvParams) {
                throw new AddonError("TV show requires season and episode parameters");
            }
            if (tvParams.season < 1 || tvParams.episode < 1) {
                throw new AddonError("Season and episode must be positive numbers");
            }
            path = `series/${imdbId}:${tvParams.season}:${tvParams.episode}`;
        }

        const response = await this.makeRequest<AddonStreamResponse>(`${this.baseUrl}/stream/${path}.json`);

        if (!Array.isArray(response.streams)) {
            throw new AddonError("Invalid response structure: missing streams array");
        }

        return response;
    }
}
