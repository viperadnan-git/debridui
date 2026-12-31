<div align="center">

<p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/logo-dark.svg" />
    <img src="public/logo.svg" alt="DebridUI" width="320" />
  </picture>
</p>

**Manage your debrid files, find movies and shows, and stream them in the player you already use.**

[Live app](https://debridui.viperadnan.com) · [Self-host](#self-host) · [Configuration](#configuration) · [Report a bug](https://github.com/viperadnan-git/debridui/issues)

[![CI](https://img.shields.io/github/actions/workflow/status/viperadnan-git/debridui/release.yml?branch=main&label=CI&style=flat-square)](https://github.com/viperadnan-git/debridui/actions/workflows/release.yml?query=branch%3Amain)
[![Release](https://img.shields.io/github/v/release/viperadnan-git/debridui?style=flat-square)](https://github.com/viperadnan-git/debridui/releases)
[![Docker pulls](https://img.shields.io/docker/pulls/viperadnan/debridui?style=flat-square)](https://hub.docker.com/r/viperadnan/debridui)
[![Image size](https://img.shields.io/docker/image-size/viperadnan/debridui/latest?style=flat-square)](https://hub.docker.com/r/viperadnan/debridui/tags)
[![License](https://img.shields.io/github/license/viperadnan-git/debridui?style=flat-square)](LICENSE)

</div>

DebridUI is a free, open-source web app for debrid services. Use the [live app](https://debridui.viperadnan.com), or [host it yourself](#self-host). Either way, you need an account with a supported debrid service.

> [!IMPORTANT]
> DebridUI does not host or supply any content. It only shows and plays what you can already reach through your own debrid accounts and addons. Read the [disclaimer](DISCLAIMER.md).

## Features

- **Multi-account:** manage several debrid accounts from one dashboard.
- **File explorer:** browse, search, preview, download, and delete your files.
- **Discover:** find movies and shows through Trakt, with ratings, cast, and trailers.
- **Trakt account:** connect yours, or let people sign in with it, to keep a watchlist, mark what you watched, rate titles, and get the next episode and recommendations on Home.
- **Stremio addons:** install Stremio-compatible addons for more catalogues and sources.
- **Auto playback:** start streaming from the best source, picked for you.
- **Link unlocker:** paste links from file hosts and download them through your debrid.
- **Cross-source search:** search all your accounts and addon sources at once.
- **Keyboard shortcuts:** get around the whole app without a mouse.

**Debrids:** Real-Debrid, TorBox, AllDebrid, Premiumize, Debrid-Link

**Players:** Browser, VLC, IINA, Infuse, MPV, PotPlayer, Kodi, MX Player

## Self-host

You need [Docker](https://docs.docker.com/get-started/get-docker/), [Bun](https://bun.sh), and a PostgreSQL database.

1. Get the code and create your settings file:

    ```bash
    git clone https://github.com/viperadnan-git/debridui
    cd debridui
    bun install
    cp .env.example .env
    ```

2. Open `.env` and fill in every setting that isn't commented out.

3. Create the database tables, then start the app:

    ```bash
    bun run db:migrate
    docker compose up -d --build
    ```

4. Open [http://localhost:3000](http://localhost:3000), create an account, and add your debrid API key.

> [!NOTE]
> Inside the container, `localhost` is the container itself. `DATABASE_URL` needs a host that both your machine and the container can reach.

**To update,** run `git pull`, `bun install`, and step 3 again.

<details>
<summary><strong>Use the prebuilt Docker image</strong></summary>

<br />

To skip the build, replace `docker compose up` in step 3 with:

```bash
docker run -d \
  --name debridui \
  --env-file .env \
  -p 3000:3000 \
  --restart unless-stopped \
  viperadnan/debridui:latest
```

Don't put quotes around the values in `.env`: `docker run` treats them as part of the value.

The image supports `amd64` and `arm64`, and is also on GitHub as `ghcr.io/viperadnan-git/debridui`.

</details>

<details>
<summary><strong>Deploy to Vercel</strong></summary>

<br />

1. Fork this repository and import it on [Vercel](https://vercel.com/new).
2. Add a PostgreSQL database, such as Neon or Supabase from the Vercel Marketplace.
3. Set the [environment variables](#configuration) and deploy.
4. On your machine, run `bun run db:migrate` with `DATABASE_URL` set to that database. Repeat after each update.

</details>

<details>
<summary><strong>Run without Docker</strong></summary>

<br />

You also need Node.js 20.9 or later. In step 3, replace `docker compose up` with:

```bash
bun run build
bun run start
```

Build again whenever you change a `NEXT_PUBLIC_*` variable.

</details>

## Configuration

All settings are environment variables, listed and explained in [`.env.example`](.env.example). The ones that are commented out are optional.

### CORS proxy

Browsers can't call some debrid APIs directly, so DebridUI sends those requests through its own server. Video and downloads never go through it. This works without any setup.

<details>
<summary><strong>Use a Cloudflare Worker instead</strong></summary>

<br />

Do this if a debrid blocks your server's IP address, or to reduce its load. Requests carry your debrid API key, so only use a proxy you control.

1. Create a Worker in [Cloudflare Workers](https://workers.cloudflare.com).
2. Replace its code with [`proxy.worker.js`](proxy.worker.js).
3. Add your DebridUI URL, without a trailing slash, to `ORIGINS` at the top of the file.
4. Deploy it, then set `NEXT_PUBLIC_CORS_PROXY_URL=https://<your-worker>.workers.dev?url=`.

</details>

## Contributing

Issues and pull requests are welcome. To run the app for development, follow steps 1 and 2 of [Self-host](#self-host), then:

```bash
bun run db:migrate
bun run dev
```

Before you open a pull request:

- Read [`AGENTS.md`](AGENTS.md) for the project rules and commands. AI coding agents should follow it too.
- Read [`docs/project-structure.md`](docs/project-structure.md) for where code goes, and [`docs/ui.md`](docs/ui.md) for the design system.
- Run `bun run verify` and `bun run test`.

## License

[GPL-3.0-or-later](LICENSE). Use of this software is subject to the [disclaimer](DISCLAIMER.md).
