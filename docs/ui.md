# Design system

A dark, artwork-led streaming interface. Dark first, light supported; mobile first, then tablet and desktop. One codebase for fast and slow devices.

Where files go: [project-structure.md](./project-structure.md).

## Before you build

1. If [shadcn/ui](https://ui.shadcn.com/docs/components) has the component, build on it. Not installed yet? `bunx shadcn add <name>`.
2. Look in `src/components/` and the feature's `components/` for something that already does it.
3. Read the component before using it. Colour, radius, weight and transitions are already in it.

The theme starts from the shadcn preset `b306anSEls` (style `base-luma`) on [Base UI](https://base-ui.com/react/overview/quick-start). When adding components, answer no to overwriting ours, and set the icon weights under [Icons](#icons).

- Base UI has no `asChild`: pass `render={<Link … />}`. A link that looks like a button is a `Link` with `buttonVariants()`. `Select` takes `items`, `ToggleGroup` values are arrays, menu items take `onClick`.

On purpose without a shadcn component:

| Part                            | Why                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------- |
| `ScrollCarousel`, the Home hero | Native scrolling, as everywhere; `Carousel` and `ScrollArea` run code on every scroll |
| `bottom-tab-bar.tsx`            | shadcn has no tab bar                                                                 |
| Rows of the file explorer       | Denser than `Item` or `Table` allow                                                   |

## Colour

Values are in `src/app/globals.css`. Use tokens, not palette colours or hex values.

| Token                            | Use                                                                      |
| -------------------------------- | ------------------------------------------------------------------------ |
| `background`, `card`, `popover`  | Page; raised surfaces; menus, sheets and dialogs                         |
| `primary`                        | The main action, checked controls, the chosen season                     |
| `secondary`, `accent`            | Quiet fills; hover and focus fills                                       |
| `foreground`, `muted-foreground` | Main text; secondary text and metadata                                   |
| `brand`                          | Rating stars, progress bars, small marks                                 |
| `brand-text`                     | Yellow as text or an icon; dark gold in light mode, so it stays readable |
| `destructive`                    | Errors and deleting                                                      |

- Over artwork use `text-white`, not `text-primary`, which turns black in light mode.
- Text needs a contrast of at least 4.5:1 in both themes.
- Status text is `-400` in dark. In light, green, emerald and amber are `-800`, other colours `-700`, so it reads on its own tint.
- Status is never colour alone; pair it with a word or an icon.

## Type

Outfit for headings (`h1` to `h3` and component titles, `font-heading`), Instrument Sans for everything else, through `next/font` in `src/app/layout.tsx`.

- `tabular-nums` for numbers in lists and progress.

## Touch

- Touch targets are at least 44px on phones, except in dense file rows, where the whole row is the target. Never set `overscroll-behavior` on the page: it turns off pull to refresh.

## Controls

| Control         | Sizes                                                     | Use                                                             |
| --------------- | --------------------------------------------------------- | --------------------------------------------------------------- |
| `Button`        | `xs` 24px, `sm` 32px, `default` 36px, `lg` 40px, `icon-*` | `default`, `secondary`, `outline`, `ghost`, `link` for the rest |
| `InputGroup`    | As `Input`, 36px                                          | Any field with an icon or a button in it                        |
| `Field`, `Form` |                                                           | Label, control, hint and error                                  |
| `Item`          | `xs`, `sm`, `default`                                     | Rows with a title, a description and actions                    |
| `Card`          | `sm`, `default`                                           | Raised blocks. It clips, so nothing may hang over its edge      |

- `EmptyState` for empty and failed lists, `LinkBox` for pasting links, `ExpandableText` for long text (`animateHeight` where a row already does the opening), `Spinner` for waiting, `Skeleton` for loading content, `AspectRatio` for artwork, `Separator` for lines.
- Focus styles are built in. Links that wrap artwork or rows use the `focus-ring` utility.
- Every control has an accessible name. Text hidden on phones uses `max-sm:sr-only`, not `hidden`.
- Never nest a button in a row that is itself a button; lay it beside the row, as the recent searches on the Search page do. `CommandList` holds only `CommandItem`s, and those hold no buttons.

### Icons

[Phosphor](https://phosphoricons.com), named with the `Icon` suffix.

- Solid by default, set once in `src/app/providers.tsx`.
- Marks drawn with lines have no useful solid version: give carets, arrows, `X`, `Check`, `Plus`, `Minus`, `Link`, dots, refresh, magnifier, upload and download `weight="bold"`.
- Pass icons as elements (`icon={<CopyIcon />}`), so each keeps its weight. Files without `"use client"` import from `@phosphor-icons/react/ssr` and set the weight themselves.
- Debrid services use `ServiceIcon`, drawn in the same solid style, in brand colours, and cropped to the artwork. The real logos (`ACCOUNT_TYPE_LOGOS`, through wsrv.nl) are for choosing a service and the landing page.
- Media players use `PlayerIcon`, their own logos from a CDN (`PLAYER_ICONS`). Prefer an SVG; without one, use a 96px WebP from wsrv.nl.
- Both entries are in `optimizePackageImports` in `next.config.ts`. Add a library there if it is not tree-shaken; never `import *`.

## Pages and navigation

- `src/app/(auth)/(app)/layout.tsx` gives every page its padding (`p-4`). Add only desktop padding (`lg:px-6`); `px-4` on a page doubles it.
- One `h1` per page, usually through `PageHeader`; `SettingsPage` includes it. It has no subtitle: `info` puts a sentence on what the page is for behind a button beside the title. Anything needed to use the page goes on the page. Content starts 12px under it, 16px from `md`. Section headings are `SectionDivider`.
- Phones: `bottom-tab-bar.tsx`. Holding the Settings tab switches debrid: slide to one and let go, or let go and tap. Tapping Search again focuses the field.
- From `md`: `app-sidebar.tsx` is shadcn's `Sidebar`, with the same destinations (`TABS`).
- Phones have no header; Home shows the logo over its hero. `mobile-chrome.tsx` puts a back button on every page that isn't a tab, so pages must not add their own. It shares the first line of the `PageHeader` title, which makes room with `--title-inset`, and stays on screen while scrolling.
- From `md` the app header is transparent over artwork and solid on scroll. Artwork pulls itself up by `--page-top` and `--header-h`, set in the app layout.
- A menu opened by holding a control is anchored to that control (`anchor`), with `collisionAvoidance={{ side: "flip" }}`. Base UI's default follows the finger and clamps to a viewport that ignores a hidden address bar.
- `ErrorScreen` covers failed and missing pages, `SplashScreen` the first load.

## Artwork, rows and lists

- Rows of titles use `MediaSection`, or `MediaRow` for custom cards. Other rows use `ScrollCarousel` with `ScrollCarouselItem`. It scrolls natively and builds 20 items at a time, so rows of 100 stay smooth. Don't put a carousel library back.
- Home shows every addon catalog first, in the order of the addons and of each manifest, then the Trakt rows. Don't mix, sort or drop them. A heading ends with a faint film or series icon (`type`), without the addon's name.
- Every Home card is `space-y-2 py-1`, with text on one line each (`truncate`). Don't reserve a second title line: when it is empty, the gap to the next row looks bigger.
- A Trakt row's heading links to the whole list at `/discover/<id>`. Lists are defined once in `src/features/media/utils/lists.ts`, and drawn by `MediaGrid`, which asks for more as the end comes near.
- Every score outside About is drawn by `Rating`: the IMDb one with its logo where the data has it, else the Trakt one with a star. Pass it `imdb` wherever there is a title. Movie and show pages may request ratings, as they show everything about a title. Nothing else may: lists use the score they came with, which is IMDb's only in addon catalogs.
- People are round and titles are rectangular: `PersonCard` wherever a person is a link, with centred text. Only the credits in the hero and About are text links.
- Missing artwork uses `ArtPlaceholder`, never an outside placeholder service.
- Anything on top of artwork sits in a `dark` wrapper: title logos are mostly white.

### Home hero

`src/features/media/components/hero-carousel.tsx`

- It scrolls natively with `snap-x`, so the browser tells a swipe from scrolling the page.
- `animate-hero-progress` is the autoplay timer, so pausing the animation pauses the carousel. It pauses on hover, press and keyboard focus, and never runs with reduced motion.

### Movie and show pages

`src/features/media/components/media-header.tsx`

- The play button says what it will play: the file for a film, the episode for a show. Take the film's file from `selectBestSource`, the same choice Play makes.
- About (`media-about.tsx`) is one `Card`: who made it and the scores, then the facts and links. Each score has the logo of its site, from a CDN (`LOGOS`), and links there.
- A show opens at the season in the URL, else the one being watched (`pickSeason`).

### Search page

`src/app/(auth)/(app)/search/`. The Cmd+K dialog is [separate](#search-dialog).

- It has the column of Files and Links (`PAGE_COLUMN`); only the artwork behind it runs edge to edge.
- Spacing, as on Home: 12px between the field and the filters and between cards, 16px above the first section (less on Home, so the hero is as far from it as rows are from each other) and under a heading row (32px), 36px between sections and 48px from `lg`. Sections use `SearchSection`.
- Results are single-column lists only: no featured best match.
- The title opened last is the artwork behind the app header and the field (`SearchStage`); with no recent searches, the most searched title is. The field floats over it and stays on screen.
- Recent searches are posters only. A mouse gets a remove button on hover, touch gets it by holding the poster.
- Trakt gives every search result the same score and ignores filters there, so keep its order. A pasted link puts its title first, under "From IMDb" or whichever site it is from.
- People come first only when the query is exactly a person's name (`isPersonFirst`).
- Titles come first. Files are one tap away in both searches, behind the Files filter with its count, which appears only when some match, and show by themselves only when no title matches.
- A file can be anything, so its row shows only the name, size, age and unfinished status, nothing read from the name.
- Say which part of a search failed; never show a failure as "nothing found".

### Search dialog

`src/features/search/components/`. Opens with Cmd+K, or from the field in the app header, which the Search page leaves out as it has its own.

- Titles are detailed rows: poster, facts, two lines of plot, then certification, network, episodes and status where Trakt has them. Recent ones show what the search history keeps.
- Both searches share the field, rows, messages and hooks in `src/features/search/`. Only the row around them differs: a `CommandItem` here, a link on the page.
- cmdk keeps the highlight and scrolls to it. So leave `Command` uncontrolled, let `CommandList` be what scrolls, and name rows by position (`row-0`): the first stays highlighted when results replace each other.
- One height whatever it holds, so it never jumps while typing. Screens under 32rem high lose the key hints.

## Files and links

- Both pages are built from `ExplorerPage` and `ExplorerList` in `src/components/explorer-list.tsx`, which hold the column, frame and list header. Only the rows differ.
- Never rewrite or split a release name.
- The page of a list lives in the URL (`usePageParam`), so back and refresh keep it.
- Phones (`mobile-touch:`) have no checkboxes: press and hold selects, then taps add more (`useTouchSelect`). While selecting, an arrow at the row's end opens it. From `md` there are checkboxes, and Shift-click selects a range.
- Actions live in `SelectionBar`, which covers the tab bar on phones, and in the right-click menu.
- The whole Files page takes dropped `.torrent` files and pasted links. A panel that must keep its own drops needs `noDragEventsBubbling`.

## Settings

- Each group is a route under `src/app/(auth)/(app)/settings/`, listed in `settings-menu.tsx`. Phones show the menu, then the page; from `md` they sit side by side.
- Build pages from `SettingsPage`, `SettingsSection` and `SettingsRow`, saved as soon as they change.
- Pages are 48rem wide, so controls stay near their labels. Lists with a lot to show pass `wide`.
- Say what a setting does, and show its current value in the menu.
- Anything that cannot be undone asks first with `ConfirmDialog`.
- A connected debrid account is called a debrid everywhere people can read it; "account" means the DebridUI login, and "debrid service" the company, such as TorBox. So `debrid/` is not `account/` (profile and security). Code, the database and backup files keep the name `accounts`. Each debrid is an `AccountCard`, the one in use first and full width. Its paid plan is the large text, in `brand-text`, with the expiry date and time left on one line under it. Where a debrid is switched, in the sidebar and the settings menu, `PremiumMark` puts a crown beside a paid one.
- Each addon is a card, dragged by its handle to reorder (`@dnd-kit/react`); sources and catalogs follow that order. What an addon adds to Home is called a catalog.

## Loading

Content replaces its skeleton without moving anything.

- Build the skeleton from the same wrapper, padding, gaps and number of lines. Size text lines by line height (`h-5` for `text-sm`).
- Don't return `null` while loading. Text that arrives late reserves its lines with `min-h-[2lh]`.
- Check on a cold cache with slow responses that [layout shift](https://web.dev/articles/cls) is zero on phone and desktop.

## Motion

- Prefer `transition-colors`, `transition-opacity` and `transition-transform` to `transition-all`.
- `globals.css` cuts motion short for people who ask for that, except spinners. Don't repeat it per component.

### Haptics

`haptic()` in `src/lib/haptics.ts`, never `navigator.vibrate`: it follows the Haptic feedback setting. It works on Android; iPhones have no vibration API for websites.

| Kind   | When                       | Played by                                                                                      |
| ------ | -------------------------- | ---------------------------------------------------------------------------------------------- |
| `tick` | A switch flips             | `src/components/haptics.tsx`, for every `Switch`                                               |
| `tick` | A choice changes           | Pickers in settings; the debrid menu on the Settings tab, for each account slid onto or tapped |
| `hold` | Press and hold took effect | `useTouchSelect`, the debrid menu on the Settings tab, grabbing an addon                       |

- Only these two, where phones themselves vibrate. Never for tabs, buttons, links, checkboxes, other menus, toasts or scrolling.
- Background: [Apple](https://developer.apple.com/design/human-interface-guidelines/playing-haptics), [Android](https://developer.android.com/develop/ui/views/haptics/haptics-principles).

## Performance

- No new `backdrop-blur` or `filter: blur` on anything that scrolls.
- [`content-visibility: auto`](https://web.dev/articles/content-visibility) on long lists, with a fixed shape or `contain-intrinsic-size` so heights stay right.
- Rows on Home sit in `CatalogRow` and wait for `useInView` before asking for data.
- Images load lazily, except the first ones on screen. Trakt and TMDB images are `unoptimized`.
- Load heavy, rarely opened parts with `next/dynamic`.
