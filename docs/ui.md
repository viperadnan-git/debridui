# Design system

A dark, artwork-led streaming interface. Dark first, light supported; mobile first, then tablet and desktop. One codebase for fast and slow devices.

- **Artwork first:** a true black page, so posters and backdrops carry the colour.
- **White acts, grey selects, yellow informs:** `primary` fills the main action, a translucent grey marks the active tab or row, `brand` marks ratings, progress and small accents.
- **Surfaces, not outlines:** `bg-card` lifts content. Borders are for nested panels and lists.
- **Quiet text:** sentence case, no icon beside a page or section title.

Where files go: [project-structure.md](./project-structure.md).

## Before you build

1. **shadcn first.** If [shadcn/ui](https://ui.shadcn.com/docs/components) has the component, build on it; never hand-roll one, and never style a raw `button`, `input`, `label`, `kbd` or spinner. Not installed yet? `bunx shadcn add <name>`.
2. Look in `src/components/` and the feature's `components/` for something that already does it.
3. Read the component before using it. Colour, radius, weight and transitions are already in it, so pass only layout classes (`w-full`, `ml-auto`).
4. Extract a shared component when a pattern appears three times, not before.

The theme is the shadcn preset `b306anSEls` (style `base-luma`) on [Base UI](https://base-ui.com/react/overview/quick-start), used as it comes. We changed only the brand colours, the black page, overlays without blur and `Progress` (thin, yellow). When adding components, answer no to overwriting ours, and set the icon weights under [Icons](#icons).

- Base UI has no `asChild`: pass `render={<Link … />}`. A link that looks like a button is a `Link` with `buttonVariants()`. `Select` takes `items`, `ToggleGroup` values are arrays, menu items take `onClick`.

On purpose without a shadcn component:

| Part                            | Why                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------- |
| `ScrollCarousel`, the Home hero | Native scrolling, as everywhere; `Carousel` and `ScrollArea` run code on every scroll |
| `bottom-tab-bar.tsx`            | shadcn has no tab bar                                                                 |
| Rows of the file explorer       | Denser than `Item` or `Table` allow                                                   |

## Colour

Values are in `src/app/globals.css`. Use tokens, not palette colours or hex values.

| Token                            | Use                                                                       |
| -------------------------------- | ------------------------------------------------------------------------- |
| `background`, `card`, `popover`  | Page; raised surfaces; menus, sheets and dialogs                          |
| `primary`                        | The main action, checked controls, the chosen season                      |
| `secondary`, `accent`            | Quiet fills; hover and focus fills                                        |
| `muted`                          | With opacity: `/30` fill, `/50` hover                                     |
| `foreground`, `muted-foreground` | Main text; secondary text and metadata                                    |
| `brand`                          | Rating stars, progress bars, small marks. Never buttons, headings or text |
| `brand-text`                     | Yellow as text or an icon; dark gold in light mode, so it stays readable  |
| `destructive`                    | Errors and deleting                                                       |
| `border`                         | Usually `border-border/50`                                                |

- Over artwork use `text-white`, not `text-primary`, which turns black in light mode.
- Text needs a contrast of at least 4.5:1 in both themes.
- `muted-foreground` is the faintest text there is; never fade it further, except for `·` and decorative icons. Show a disabled item with a quieter surface and artwork, not `opacity` on its text.
- Status text is `-400` in dark. In light, green, emerald and amber are `-800`, other colours `-700`, so it reads on its own tint.
- Status is never colour alone; pair it with a word or an icon.

## Type

Outfit for headings (`h1` to `h3` and component titles, `font-heading`), Instrument Sans for everything else, through `next/font` in `src/app/layout.tsx`. Use Tailwind's sizes, never `text-[…]`.

| Role                      | Classes                                      |
| ------------------------- | -------------------------------------------- |
| Hero title without a logo | `text-3xl sm:text-4xl lg:text-5xl font-bold` |
| Page title                | `text-xl sm:text-2xl lg:text-3xl font-bold`  |
| Section heading           | `text-lg sm:text-xl font-semibold`           |
| Item title                | `text-sm font-medium`                        |
| Body                      | `text-sm` or `text-base`, `leading-relaxed`  |
| Label, caption, metadata  | `text-xs text-muted-foreground`              |

- Avoid `font-light`. Uppercase only for the kind of a search result.
- Metadata is plain text split by `·` in `text-muted-foreground/60`, not badges. Badges are for certificates, status and the count after a heading.
- `tabular-nums` for numbers in lists and progress.

## Shape and space

| Radius         | Use                                            |
| -------------- | ---------------------------------------------- |
| `rounded-md`   | Icon tiles                                     |
| `rounded-lg`   | Posters, stills                                |
| `rounded-2xl`  | Multi-line fields, bordered panels, menu items |
| `rounded-4xl`  | Buttons, inputs, badges, cards, dialogs        |
| `rounded-full` | Avatars, tab bar and sidebar marks             |

- Spacing follows Tailwind's 4px steps: `gap-2` inline, `gap-3` cards and buttons, `gap-4` standard, `space-y-8` between sections.
- Rows whose highlight is a pill stand 4px apart (`space-y-1`), so the active one never touches its neighbour.
- Nest smaller radii inside larger ones.
- Depth is a lighter surface. Shadows are only for things that float, such as menus and the selection bar.
- Touch targets are at least 44px on phones, except in dense file rows, where the whole row is the target. Never set `overscroll-behavior` on the page: it turns off pull to refresh.

## Controls

Never set a height on a button, input or select from outside; pick a size.

| Control         | Sizes                                                     | Use                                                                          |
| --------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `Button`        | `xs` 24px, `sm` 32px, `default` 36px, `lg` 40px, `icon-*` | One `default` per view; `secondary`, `outline`, `ghost`, `link` for the rest |
| `InputGroup`    | As `Input`, 36px                                          | Any field with an icon or a button in it                                     |
| `Field`, `Form` |                                                           | Label, control, hint and error                                               |
| `Item`          | `xs`, `sm`, `default`                                     | Rows with a title, a description and actions                                 |
| `Card`          | `sm`, `default`                                           | Raised blocks. It clips, so nothing may hang over its edge                   |

- `EmptyState` for empty and failed lists, `LinkBox` for pasting links, `ExpandableText` for long text (`animateHeight` where a row already does the opening), `Spinner` for waiting, `Skeleton` for loading content, `AspectRatio` for artwork, `Separator` for lines.
- Focus styles are built in. Links that wrap artwork or rows use the `focus-ring` utility.
- Every control has an accessible name. Text hidden on phones uses `max-sm:sr-only`, not `hidden`.
- Never nest a button in a row that is itself a button; lay it beside the row (`action` of `SearchItemWrapper`). `CommandList` holds only `CommandItem`s, and those hold no buttons.

### Icons

[Phosphor](https://phosphoricons.com), named with the `Icon` suffix. `size-4`, `size-5` for brands and large buttons.

- Solid by default, set once in `src/app/providers.tsx`.
- Marks drawn with lines have no useful solid version: give carets, arrows, `X`, `Check`, `Plus`, `Minus`, `Link`, dots, refresh, magnifier, upload and download `weight="bold"`.
- Play is `PlayCircleIcon` in Files and Links, and `PlayIcon` everywhere else.
- Pass icons as elements (`icon={<CopyIcon />}`), so each keeps its weight. Files without `"use client"` import from `@phosphor-icons/react/ssr` and set the weight themselves.
- Debrid services use `ServiceIcon`, drawn in the same solid style, in brand colours, and cropped to the artwork. The real logos (`ACCOUNT_TYPE_LOGOS`, through wsrv.nl) are only for choosing a service and the landing page.
- Media players use `PlayerIcon`, their own logos from a CDN (`PLAYER_ICONS`). Prefer an SVG; without one, use a 96px WebP from wsrv.nl.
- Both entries are in `optimizePackageImports` in `next.config.ts`. Add a library there if it is not tree-shaken; never `import *`.

## Pages and navigation

- `src/app/(auth)/(app)/layout.tsx` gives every page its padding (`p-4`). Add only desktop padding (`lg:px-6`); `px-4` on a page doubles it.
- One `h1` per page, usually through `PageHeader`. Section headings are `SectionDivider`.
- Phones: `bottom-tab-bar.tsx` shows icons in equal slots, outlined, and solid when active, with one `bg-foreground/15` pill that slides to the active tab. Holding the Settings tab switches debrid account: slide to one and let go, or let go and tap. Tapping Search again focuses the field.
- From `md`: `app-sidebar.tsx` is shadcn's `Sidebar` as a fixed icon rail (`w-18`), always collapsed, with the same destinations and icon states (`TABS`), names as tooltips, and the debrid account menu above the avatar.
- Phones have no header; Home shows the logo over its hero. `mobile-chrome.tsx` floats a back button over every page that isn't a tab, so pages must not add their own.
- From `md` the app header is transparent over artwork and solid on scroll. Artwork pulls itself up by `--page-top` and `--header-h`, set in the app layout.
- A menu opened by holding a control is anchored to that control (`anchor`), with `collisionAvoidance={{ side: "flip" }}`. Base UI's default follows the finger and clamps to a viewport that ignores a hidden address bar.
- `ErrorScreen` covers failed and missing pages, `SplashScreen` the first load.

## Artwork, rows and lists

- Rows of titles use `MediaSection`, or `MediaRow` for custom cards. Other rows use `ScrollCarousel` with `ScrollCarouselItem`. It scrolls natively and builds 20 items at a time, so rows of 100 stay smooth. Don't put a carousel library back.
- Home shows every addon catalog first, in the order of the addons and of each manifest, then the Trakt rows. Don't mix, sort or drop them. A row's source sits at the end of its heading, after a film or series icon (`note`, `noteType`).
- A Trakt row's heading links to the whole list at `/discover/<id>`. Lists are defined once in `src/features/media/utils/lists.ts`, and drawn by `MediaGrid`, which asks for more as the end comes near.
- `MediaCard` shows artwork only; title, year and rating appear on hover and keyboard focus.
- `Rating` shows the IMDb score where the data has one, and the star score otherwise. Don't fetch ratings per title for lists.
- Missing artwork uses `ArtPlaceholder`, never an outside placeholder service.
- Anything on top of artwork sits in a `dark` wrapper: title logos are mostly white.

### Home hero

`src/features/media/components/hero-carousel.tsx`

- Landscape shows the backdrop with the title logo. Portrait shows the poster: edge to edge and faded behind the text on phones, uncropped over a blurred copy from `md`.
- It scrolls natively with `snap-x`, so the browser tells a swipe from scrolling the page.
- `animate-hero-progress` is the autoplay timer, so pausing the animation pauses the carousel. It pauses on hover, press and keyboard focus, and never runs with reduced motion.

### Movie and show pages

`src/features/media/components/media-header.tsx`

- Order: title logo (`MediaTitle`, falls back to text), facts, actions, overview; credits beside them from `lg`.
- The play button says what it will play: the file for a film, the episode for a show. Take the film's file from `selectBestSource`, the same choice Play makes.
- Episodes are always one vertical list: season chips, heading, list, then the order menu. A show opens at the season in the URL, else the one being watched (`pickSeason`).
- Credits use `CreditRoll`: role and names meet at a shared axis, one name per line.

## Files and links

- Rows share one height, open or closed: the full name on one line, truncated, then size, status and date. Never rewrite or split a release name, and never make rows taller.
- Torrent rows are `bg-card`; opening one adds its file tree below on `bg-background`. The row itself keeps its colour and its truncated name.
- The page of a list lives in the URL (`usePageParam`), so back and refresh keep it.
- Where checkboxes show, they alone mark the selection. Phones have none, so there selected rows are `bg-brand/10`, partly selected ones `bg-brand/5`.
- Phones (`mobile-touch:`) have no checkboxes: press and hold selects, then taps add more (`useTouchSelect`). While selecting, an arrow at the row's end opens it. From `md` there are checkboxes, and Shift-click selects a range.
- Actions live in `SelectionBar`, which covers the tab bar on phones, and in the right-click menu, not in the row. The bar is `bg-secondary`, so it stands out from the `bg-card` rows under it.
- The whole Files page takes dropped `.torrent` files and pasted links. A panel that must keep its own drops needs `noDragEventsBubbling`.

## Settings

- Each group is a route under `src/app/(auth)/(app)/settings/`, listed in `settings-menu.tsx`. Phones show the menu, then the page; from `md` they sit side by side.
- Build pages from `SettingsPage`, `SettingsSection` and `SettingsRow`: label left, control right, saved as soon as it changes.
- Say what a setting does, and show its current value in the menu.
- Longer forms open in a dialog. Anything that cannot be undone asks first with `ConfirmDialog`.

## Loading

Content replaces its skeleton without moving anything.

- Build the skeleton from the same wrapper, padding, gaps and number of lines. Size text lines by line height (`h-5` for `text-sm`).
- Don't return `null` while loading. Text that arrives late reserves its lines with `min-h-[2lh]`.
- Check on a cold cache with slow responses that [layout shift](https://web.dev/articles/cls) is zero on phone and desktop.

## Motion

- `duration-200` for small interactions, `duration-300` standard, `duration-500` for crossfades, all `ease-out`.
- Motion answers something the person did, or shows where a thing came from.
- Prefer `transition-colors`, `transition-opacity` and `transition-transform` to `transition-all`.
- `globals.css` cuts motion short for people who ask for that, except spinners. Don't repeat it per component.

### Haptics

`haptic()` in `src/lib/haptics.ts`, never `navigator.vibrate`: it follows the Vibration setting. It works on Android; iPhones have no vibration API for websites.

| Kind     | When                       | Played by                                              |
| -------- | -------------------------- | ------------------------------------------------------ |
| `toggle` | A switch flips             | `src/components/haptics.tsx`, for every `Switch`       |
| `hold`   | Press and hold took effect | `useTouchSelect`, the account menu on the Settings tab |

- Only these two, where phones themselves vibrate. Never for tabs, buttons, links, checkboxes, menus, toasts or scrolling.
- Background: [Apple](https://developer.apple.com/design/human-interface-guidelines/playing-haptics), [Android](https://developer.android.com/develop/ui/views/haptics/haptics-principles).

## Performance

- No new `backdrop-blur` or `filter: blur` on anything that scrolls.
- [`content-visibility: auto`](https://web.dev/articles/content-visibility) on long lists, with a fixed shape or `contain-intrinsic-size` so heights stay right.
- Rows on Home sit in `HomeRow` and wait for `useInView` before asking for data.
- Images load lazily, except the first ones on screen. Trakt and TMDB images are `unoptimized`.
- Load heavy, rarely opened parts with `next/dynamic`.
