import { cdnUrl } from "@/lib/media/images";
import { AccountType } from "@/lib/schemas";
import { FileType } from "@/types";

export const ACCOUNT_TYPE_LABELS = {
    [AccountType.REALDEBRID]: "Real-Debrid",
    [AccountType.TORBOX]: "TorBox",
    [AccountType.ALLDEBRID]: "AllDebrid",
    [AccountType.PREMIUMIZE]: "Premiumize",
    [AccountType.DEBRIDLINK]: "Debrid-Link",
};

const logo = (url: string) => cdnUrl(url, { w: 256, h: 256, fit: "contain", maxage: "1y" });

/** Real logos, for where people first meet a service. Elsewhere use `ServiceIcon`. wsrv.nl can't read `.ico`. */
export const ACCOUNT_TYPE_LOGOS: Record<AccountType, string> = {
    [AccountType.REALDEBRID]: logo("https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/png/real-debrid.png"),
    [AccountType.TORBOX]: logo("https://i.ibb.co/YgB6zFK/icon.png"),
    [AccountType.ALLDEBRID]: logo("https://i.ibb.co/tTDfYx0v/icon.jpg"),
    [AccountType.PREMIUMIZE]: logo("https://www.premiumize.me/apple-touch-icon.png"),
    [AccountType.DEBRIDLINK]: logo("https://debrid-link.com/img/pwa/apple-icon-180.png"),
};

/** Where each service exposes a personal API key, and what the user does once there. */
export const ACCOUNT_KEY_SOURCES: Record<AccountType, { url: string; hint: string }> = {
    [AccountType.REALDEBRID]: {
        url: "https://real-debrid.com/apitoken",
        hint: "Sign in and copy the token shown on the page.",
    },
    [AccountType.TORBOX]: {
        url: "https://torbox.app/settings",
        hint: "Scroll to the API key section and copy it.",
    },
    [AccountType.ALLDEBRID]: {
        url: "https://alldebrid.com/apikeys/",
        hint: "Create a key and copy it.",
    },
    [AccountType.PREMIUMIZE]: {
        url: "https://www.premiumize.me/account",
        hint: "Scroll to API and copy the API key.",
    },
    [AccountType.DEBRIDLINK]: {
        url: "https://debrid-link.com/webapp/apikey",
        hint: "Create a key and copy it.",
    },
};

export const EXTENSION_TO_FILE_TYPE: Record<string, FileType> = {
    // Video
    mp4: FileType.VIDEO,
    mkv: FileType.VIDEO,
    avi: FileType.VIDEO,
    mov: FileType.VIDEO,
    wmv: FileType.VIDEO,
    flv: FileType.VIDEO,
    webm: FileType.VIDEO,
    m4v: FileType.VIDEO,
    mpg: FileType.VIDEO,
    mpeg: FileType.VIDEO,
    ts: FileType.VIDEO,
    vob: FileType.VIDEO,
    "3gp": FileType.VIDEO,
    ogv: FileType.VIDEO,
    divx: FileType.VIDEO,
    asf: FileType.VIDEO,
    rmvb: FileType.VIDEO,
    m3u8: FileType.VIDEO,
    m3u: FileType.VIDEO,

    // Audio
    mp3: FileType.AUDIO,
    flac: FileType.AUDIO,
    wav: FileType.AUDIO,
    aac: FileType.AUDIO,
    ogg: FileType.AUDIO,
    wma: FileType.AUDIO,
    m4a: FileType.AUDIO,
    opus: FileType.AUDIO,

    // Image
    jpg: FileType.IMAGE,
    jpeg: FileType.IMAGE,
    png: FileType.IMAGE,
    gif: FileType.IMAGE,
    bmp: FileType.IMAGE,
    webp: FileType.IMAGE,
    svg: FileType.IMAGE,
    tiff: FileType.IMAGE,
    ico: FileType.IMAGE,

    // Document
    pdf: FileType.DOCUMENT,
    doc: FileType.DOCUMENT,
    docx: FileType.DOCUMENT,
    rtf: FileType.DOCUMENT,
    epub: FileType.DOCUMENT,
    mobi: FileType.DOCUMENT,

    // Archive
    zip: FileType.ARCHIVE,
    rar: FileType.ARCHIVE,
    "7z": FileType.ARCHIVE,
    tar: FileType.ARCHIVE,
    gz: FileType.ARCHIVE,
    bz2: FileType.ARCHIVE,
    xz: FileType.ARCHIVE,

    // Text
    txt: FileType.TEXT,
    nfo: FileType.TEXT,
    md: FileType.TEXT,
    markdown: FileType.TEXT,

    // Subtitles
    srt: FileType.TEXT,
    vtt: FileType.TEXT,
    ass: FileType.TEXT,
    ssa: FileType.TEXT,
    sub: FileType.TEXT,
    sbv: FileType.TEXT,
    scc: FileType.TEXT,
};

export const TRASH_SIZE_THRESHOLD = 1024 * 1024;

export const QUERY_CACHE_STALE_TIME = 1000 * 60 * 60;
export const QUERY_CACHE_GC_TIME = 1000 * 60 * 60 * 24 * 7;
export const QUERY_CACHE_IDB_MAX_AGE = 1000 * 60 * 60 * 24 * 7;

export const PAGE_SIZE = 50;
export const ACTIVE_REFETCH_INTERVAL = 3000;
// A TorBox page is ~595KB, so poll slowly when nothing is transferring
export const IDLE_REFETCH_INTERVAL = 30000;
export const WEB_DOWNLOADS_PAGE_SIZE = 50;
export const USER_AGENT = "DebridUI";
/** Its id among the sign-in providers, also in the address Trakt sends people back to */
export const TRAKT_PROVIDER = "trakt";
/** A token is renewed this long before it expires. The browser and the server must agree */
export const TRAKT_EXPIRY_MARGIN_MS = 60_000;
/** The public site, also for copies hosted elsewhere, so search engines count them as one */
export const SITE_URL = "https://debridui.viperadnan.com";
export const REPO_URL = "https://github.com/viperadnan-git/debridui";
export const DISCORD_URL = process.env.NEXT_PUBLIC_DISCORD_URL;
// Not `||`: the Docker build fills in a placeholder, so the compiler would drop the default as unreachable
export const CORS_PROXY_URL = [process.env.NEXT_PUBLIC_CORS_PROXY_URL].find(Boolean) ?? "/api/proxy?url=";

export const STREAMING_STORAGE_KEY = "debridui-streaming";

// Auth config - raw values for Docker runtime env injection
// These values are stored as-is (not compared) so that sed can replace placeholders at container startup
// Comparisons must happen at runtime in components, NOT here (otherwise they'd be evaluated at build time)
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
export const TRAKT_SIGN_IN = process.env.NEXT_PUBLIC_TRAKT_SIGN_IN ?? "";
export const DISABLE_EMAIL_SIGNUP = process.env.NEXT_PUBLIC_DISABLE_EMAIL_SIGNUP ?? "";
