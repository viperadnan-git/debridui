/** The variables the app cannot run without; `.env.example` lists them all */
declare namespace NodeJS {
    interface ProcessEnv {
        DATABASE_URL: string;
        NEXT_PUBLIC_TRAKT_CLIENT_ID: string;
    }
}
