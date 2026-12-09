<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/logo-dark.svg" />
    <img src="public/logo.svg" alt="DebridUI" width="320" />
  </picture>
</h1>

**An open-source debrid client: manage files, discover movies and shows, and stream to the player you already use.**

[Live app](https://debridui.viperadnan.com) · [Quick start](#quick-start) · [Configuration](#configuration) · [Deployment](#deployment) · [Report a bug](https://github.com/viperadnan-git/debridui/issues)

[![Release](https://img.shields.io/github/v/release/viperadnan-git/debridui?color=E8B931&labelColor=1a1a1a)](https://github.com/viperadnan-git/debridui/releases)
[![Docker pulls](https://img.shields.io/docker/pulls/viperadnan/debridui?color=E8B931&labelColor=1a1a1a)](https://hub.docker.com/r/viperadnan/debridui)
[![Stars](https://img.shields.io/github/stars/viperadnan-git/debridui?color=E8B931&labelColor=1a1a1a)](https://github.com/viperadnan-git/debridui/stargazers)
[![License](https://img.shields.io/github/license/viperadnan-git/debridui?color=E8B931&labelColor=1a1a1a)](LICENSE)

</div>

> [!IMPORTANT]
> DebridUI does not provide, host, or stream any content. It is a client interface that connects to third-party debrid service APIs to show an authorized user's own files. [Read the full disclaimer](DISCLAIMER.md).

## Overview

DebridUI puts everything you do with a debrid account in one place. Connect one or more accounts, browse and manage your files, find something to watch through Trakt and Stremio-compatible addons, and hand the stream to your media player.

You can use the [hosted instance](https://debridui.viperadnan.com) or [run your own](#quick-start).

|               |                                                                              |
| ------------- | ---------------------------------------------------------------------------- |
| **Providers** | Real-Debrid · TorBox · AllDebrid · Premiumize · Debrid-Link                  |
| **Players**   | Browser · VLC · IINA · Infuse · MPV · PotPlayer · Kodi · MX Player (and Pro) |
| **Sign-in**   | Email and password, or Google                                                |

## Features

- **One explorer for every account.** Browse, search, sort, and preview files across all your debrid accounts, with batch download, delete, and copy-links.
- **Add anything.** Magnets, hashes, `.torrent` files, and hoster links, with a cache check before you commit.
- **A catalogue to browse.** Trending movies and shows from Trakt, with cast, ratings, trailers, seasons, and episodes.
- **Stremio addons.** Install Stremio-compatible addons for extra catalogues and stream sources.
- **Search from anywhere.** <kbd>Cmd</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> searches your files, the catalogue, and addon sources at once.
- **Plays in your player.** Streams open in the media player you choose, or in the browser. Auto playback picks the best cached source for your quality profile.
- **Resume on any device.** Watch progress is saved to your account.
- **Portable setup.** Back up preferences, addons, and accounts to a file and restore them on another instance.

Works on phone, tablet, and desktop, in light and dark themes.

## Quick start

You need [Bun](https://bun.sh), Node.js 20.9 or later, a PostgreSQL database, and an account with a supported debrid provider.

```bash
git clone https://github.com/viperadnan-git/debridui
cd debridui
bun install

cp .env.example .env.local   # then fill it in — see Configuration
bun run db:push              # create the database schema
bun run dev
```

Open [http://localhost:3000](http://localhost:3000), create an account, and add your debrid API key.

## Configuration

All settings are environment variables. [`.env.example`](.env.example) is the reference; these are the ones that matter.

### Required

| Variable                      | Description                                                                              |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| `DATABASE_URL`                | PostgreSQL connection string                                                             |
| `BETTER_AUTH_SECRET`          | Session secret. Generate one with `openssl rand -base64 32`                              |
| `NEXT_PUBLIC_APP_URL`         | Public URL of your instance, such as `https://debrid.example.com`                        |
| `NEXT_PUBLIC_TRAKT_CLIENT_ID` | Client ID of a [Trakt API app](https://trakt.tv/oauth/applications), for media discovery |
| `NEXT_PUBLIC_CORS_PROXY_URL`  | URL of your [CORS proxy](#cors-proxy), needed for addons                                 |

### Optional

| Variable                                               | Description                                                           |
| ------------------------------------------------------ | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Turn on Google sign-in                                                |
| `NEXT_PUBLIC_DISABLE_EMAIL_SIGNUP`                     | Set to `true` to close email sign-up. Existing users can still log in |
| `SMTP_URL`, `SMTP_FROM`                                | Turn on email verification and password reset by emailed code         |
| `EMAIL_OTP_EXPIRY_MINUTES`                             | Lifetime of an emailed code. Defaults to `15`                         |
| `NEXT_PUBLIC_DISCORD_URL`                              | Show a link to your Discord community                                 |
| `NEXT_PUBLIC_ANALYTICS_SCRIPT`                         | URL of an analytics script to load                                    |

### CORS proxy

Addons are fetched from the browser, so they need a CORS proxy. One is included as a Cloudflare Worker.

1. In [Cloudflare Workers](https://workers.cloudflare.com), create a new Worker.
2. Replace its code with the contents of [`proxy.worker.js`](proxy.worker.js).
3. Add your instance's origin to the `ORIGINS` array at the top of the file.
4. Deploy, then set `NEXT_PUBLIC_CORS_PROXY_URL=https://<your-worker>.workers.dev?url=`.

## Deployment

Whichever way you deploy, create the database schema once by running `bun run db:push` from a checkout of this repository with `DATABASE_URL` pointing at your production database. Run it again after an update that changes the schema.

<details open>
<summary><strong>Docker</strong></summary>

<br />

Multi-arch images (`amd64`, `arm64`) are published to [Docker Hub](https://hub.docker.com/r/viperadnan/debridui) and GitHub Container Registry on every release.

```bash
docker run -d \
  --name debridui \
  --env-file .env \
  -p 3000:3000 \
  --restart unless-stopped \
  viperadnan/debridui:latest
```

The same image is available as `ghcr.io/viperadnan-git/debridui`. `NEXT_PUBLIC_*` variables are applied when the container starts, so you can change them without rebuilding.

To build from source, use the included [`docker-compose.yml`](docker-compose.yml):

```bash
docker compose up -d --build
```

</details>

<details>
<summary><strong>Vercel</strong></summary>

<br />

1. Fork this repository and import it on [Vercel](https://vercel.com/new).
2. Add a PostgreSQL database, such as Neon or Supabase from the Vercel Marketplace.
3. Set the [environment variables](#configuration).
4. Deploy.

</details>

<details>
<summary><strong>Standalone Node.js server</strong></summary>

<br />

The app builds to Next.js [standalone output](https://nextjs.org/docs/app/api-reference/config/next-config-js/output), so the server runs without `node_modules`.

```bash
bun run build
bun run start
```

Set the environment variables before building: `NEXT_PUBLIC_*` values are compiled into the bundle.

</details>

## Contributing

Issues and pull requests are welcome. Before you open a pull request:

- Read [`docs/project-structure.md`](docs/project-structure.md) for where code goes, and [`docs/ui.md`](docs/ui.md) for the design system.
- Run `bun run verify` to typecheck and lint.

## License

[GPL-3.0-or-later](LICENSE). Use of this software is subject to the [disclaimer](DISCLAIMER.md).
