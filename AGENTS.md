# DebridUI

An open-source debrid client: manage files across debrid accounts, discover movies and shows through Trakt and Stremio-compatible addons, and stream to the user's own media player. See `README.md` for features, setup and environment variables.

- Stack: Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, React Query, Zustand, Drizzle with PostgreSQL, Better Auth
- Use `bun` for installs and scripts
- Call Trakt, TMDB and addons from the browser, not the server; server actions in `src/features/<name>/actions/` handle the app's own data. The exception is Trakt's OAuth in `src/lib/auth.ts`

## Commands

- `bun run verify` — typecheck + Biome check; run before every commit
- `bun run test` — all unit tests; one file: `bun test src/lib/utils/index.test.ts`
- `bun run db:generate`, then `bun run db:migrate` — change the database schema; never use `drizzle-kit push`, which drops what only the migrations in `drizzle/` define
- `bun run lint` — Biome lint only
- `bun run build` — production build; run after moving or renaming files

## Code Quality

- **No over-engineering**: Use the simplest solution that works. Avoid premature abstractions, unnecessary helpers, or complex patterns for simple problems
- **Root fixes only**: Reproduce a bug and find its cause before changing code, then fix the cause where it lives. No patches or workarounds, such as tuned offsets, timeouts, retries or special cases that only hide the symptom. If the cause is in a dependency, say so and ask first
- **Minimal code**: Write the fewest lines necessary. Avoid verbose patterns, redundant variables, and unnecessary intermediate steps
- **Fix lint errors at the root**: Change the code so the rule passes. Don't silence it with `biome-ignore`, a rule turned off in `biome.json`, or a cast. Ignore a rule only when following it would make the code worse or it doesn't apply: use a `biome-ignore` on that line with the reason, and turn a rule off in `biome.json` only when it doesn't suit the whole project or folder
- **Clear comments**: Add comments only when logic isn't self-evident. Explain "why", not "what"

## Project Structure

- Read `docs/project-structure.md` before adding, moving or renaming files
- Code lives in `src/`: domain code in `src/features/<name>/`, route-only code in `src/app/<route>/_components/`, shared code in `src/components|hooks|lib|stores|types`
- Shared code never imports from `features` or `app`; no barrel files

## Design System

- Read `docs/ui.md` before implementing or modifying any UI
- Use the shadcn components in `src/components/ui/` and the design tokens
- Build loading skeletons from `src/components/skeletons.tsx`, and change a component's skeleton along with the component (Loading in `docs/ui.md`)
- The app is a dark theme: design and judge UI in dark first, then check it still works in light

## Keeping Docs Current

Update docs in the same change as the code they describe:

- Folder layout, placement rules, import rules or naming conventions change → update `docs/project-structure.md`
- Path-dependent config changes (`tsconfig.json` paths, `components.json`, `drizzle.config.ts`, `biome.json`) → update the "Config that depends on paths" list in `docs/project-structure.md`
- Design tokens, shared UI patterns or `src/components/ui/` styling conventions change → update `docs/ui.md`
- Scripts in `package.json` change → update the Commands section above
- A rule here or in `docs/` no longer matches the code → fix or delete it rather than leaving it stale

How docs are written:

- State rules and link to the official reference (Next.js, shadcn/ui, library docs) instead of copying file trees, component lists or other content that goes stale; the code is the source of truth for what exists
- Reference files by path (`src/features/links/`), not by line numbers or pasted code
- Keep `docs/ui.md` under 200 lines: rules, not code samples
- When a reference link in this file or `docs/` is dead or redirects, replace it with the current URL, or remove it if the page no longer exists

## Editing This File

- Claude Code reads this file only while no `CLAUDE.md` or `CLAUDE.local.md` exists, so do not add one
- Leave the `nextjs-agent-*` blocks to `next dev`, which rewrites them
- Before changing AGENTS.md, read [Memory](https://code.claude.com/docs/en/memory.md) and [Best practices](https://code.claude.com/docs/en/best-practices.md) and follow their guidance on structure, length and wording

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
