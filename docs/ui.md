# Design system

A dark, artwork-led streaming interface. Dark first, light supported; mobile first, then tablet and desktop. One codebase for fast and slow devices.

- **Artwork first:** a true black page, so posters and backdrops carry the colour.
- **Grey acts, white selects, yellow informs:** `button` fills the main action, `primary` marks the active or selected thing, `brand` marks ratings, progress and small accents.
- **Surfaces, not outlines:** `bg-card` lifts content. Borders are for nested panels and lists.
- **Quiet text:** sentence case, no icon beside a page or section title.

Where files go: [project-structure.md](./project-structure.md).

## Before you build

1. Look in `src/components/ui/`, `src/components/` and the feature's `components/` for something that already does it.
2. Read the component before using it. Colour, radius, weight and transitions are already in it, so pass only layout classes (`w-full`, `ml-auto`).
3. Use the sizes below. Never set a height on a button, input or select from outside.
4. Extract a shared component when a pattern appears three times, not before.

The base is [shadcn/ui](https://ui.shadcn.com/docs) on Radix, style `radix-vega`. `bunx shadcn add <name> --overwrite` replaces our styling: diff the result, restore the defaults under [Controls](#controls), and import `cn` from `@/lib/utils`.

## Colour

Values are in `src/app/globals.css`. Use tokens, not palette colours or hex values.

| Token                            | Use                                                                       |
| -------------------------------- | ------------------------------------------------------------------------- |
| `background`, `card`, `popover`  | Page; raised surfaces; menus, sheets and dialogs                          |
| `button`                         | The main action. A white button would outshine the artwork                |
| `primary`                        | Active navigation and selection                                           |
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

Instrument Sans, through `next/font` in `src/app/layout.tsx`. Use Tailwind's sizes, never `text-[…]`.

| Role                      | Classes                                      |
| ------------------------- | -------------------------------------------- |
| Hero title without a logo | `text-3xl sm:text-4xl lg:text-5xl font-bold` |
| Page title                | `text-xl sm:text-2xl lg:text-3xl font-bold`  |
| Section heading           | `text-lg sm:text-xl font-semibold`           |
| Item title                | `text-sm font-medium`                        |
| Body                      | `text-sm` or `text-base`, `leading-relaxed`  |
| Label, caption, metadata  | `text-xs text-muted-foreground`              |

- Avoid `font-light`. Uppercase only for `line` tabs.
- Metadata is plain text split by `·` in `text-muted-foreground/60`, not badges. Badges are for certificates and status.
- `tabular-nums` for numbers in lists and progress.

## Shape and space

| Radius         | Use                                     |
| -------------- | --------------------------------------- |
| `rounded-sm`   | Buttons, badges, menu items             |
| `rounded-md`   | Inputs, selects, toggles, icon tiles    |
| `rounded-lg`   | Posters, stills, bordered panels, menus |
| `rounded-xl`   | Cards, dialogs                          |
| `rounded-2xl`  | Bottom sheets                           |
| `rounded-full` | Avatars, chips, segmented tabs, tab bar |

- Spacing follows Tailwind's 4px steps: `gap-2` inline, `gap-3` cards and buttons, `gap-4` standard, `space-y-8` between sections.
- Nest smaller radii inside larger ones.
- Depth is a lighter surface. Shadows are only for things that float, such as menus and the selection bar.
- Touch targets are at least 44px on phones, except in dense file rows, where the whole row is the target.

## Controls

| Control       | Sizes                                             | Already built in                                                                                          |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Button        | `sm` 32px, `default` 36px, `lg` 44px, `icon` 36px | `default` grey, `secondary` translucent over artwork, `outline`, `ghost`. Dims on hover, shrinks on press |
| Input, Select | `sm` 32px, `default` 36px                         | Borderless `bg-input` fill, yellow border on focus. Don't add borders                                     |
| Tabs          |                                                   | `default` is a pill with a `primary` thumb; `line` is uppercase and underlined                            |
| Item          |                                                   | Title and description truncate; pass `whitespace-normal` to wrap                                          |
| Icon          | `size-4`, `size-5` for brands and large buttons   |                                                                                                           |

- `Item` for rows, `Empty` for empty states, `Spinner` for loading, `ButtonGroup` for joined buttons, `AspectRatio` for thumbnails.
- `InputOTPSlot` is larger on purpose, so one-time codes are easy to read and tap.
- Focus is the `focus-ring` utility; text fields turn their border yellow instead (`focus-visible:border-ring`). Never both, and no decorative `ring-*`.
- Selected cards: `ring-2 ring-primary ring-offset-1 ring-offset-background`.
- Every control has an accessible name. Text hidden on phones uses `max-sm:sr-only`, not `hidden`.

## Pages and navigation

- `src/app/(auth)/(app)/layout.tsx` gives every page its padding (`p-4`). Add only desktop padding (`lg:px-6`); `px-4` on a page doubles it.
- One `h1` per page, usually through `PageHeader`. Section headings are `SectionDivider`.
- Phones: `bottom-tab-bar.tsx` shows icons in equal slots, with one `bg-primary` pill that slides to the active tab. Holding the Settings tab switches debrid account. Tapping Search again focuses the field.
- From `md`: `app-sidebar.tsx` is a fixed icon rail (`w-18`) with the same destinations (`TABS`), names as tooltips, and the debrid account menu above the avatar.
- Phones have no header; Home shows the logo over its hero. `mobile-chrome.tsx` floats a back button over every page that isn't a tab, so pages must not add their own.
- From `md` the app header is transparent over artwork and solid on scroll. Artwork pulls itself up by `--page-top` and `--header-h`, set in the app layout.
- `ErrorScreen` covers failed and missing pages, `SplashScreen` the first load.

## Artwork, rows and lists

- Rows of titles use `MediaSection`, or `MediaRow` for custom cards. Other rows use `ScrollCarousel` with `ScrollCarouselItem`. It scrolls natively and builds 20 items at a time, so rows of 100 stay smooth. Don't put a carousel library back.
- Home shows every addon catalog first, in the order of the addons and of each manifest, then the Trakt rows. Don't mix, sort or drop them.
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
- Episodes are always one vertical list. A show opens at the season in the URL, else the one being watched (`pickSeason`).
- Credits use `CreditRoll`: role and names meet at a shared axis, one name per line.

## Files and links

- Closed rows share one height: the full name on one line, truncated, then size, status and date. Never rewrite or split a release name, and never make rows taller.
- An opened torrent has a `bg-secondary` header over a `bg-card` file tree.
- The page of a list lives in the URL (`usePageParam`), so back and refresh keep it.
- Selected rows are `bg-brand/10`, partly selected ones `bg-brand/5`.
- Phones (`mobile-touch:`) have no checkboxes: press and hold selects, then taps add more (`useTouchSelect`). From `md` there are checkboxes, and Shift-click selects a range.
- Actions live in `SelectionBar`, which covers the tab bar on phones, and in the right-click menu, not in the row.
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

| Kind               | When                                                  | Played by                                                                           |
| ------------------ | ----------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `selection`        | A choice changed: tab, switch, checkbox, selected row | `src/components/haptics.tsx`, by `data-slot`. The tab bar and row selection call it |
| `hold`             | Press and hold took effect                            | `useTouchSelect`, the account menu                                                  |
| `success`, `error` | A task finished                                       | Every success or error toast                                                        |

- Always beside a visible change. Never for a plain button or link, scrolling, or something the person did not start.
- Background: [Apple](https://developer.apple.com/design/human-interface-guidelines/playing-haptics), [Android](https://developer.android.com/develop/ui/views/haptics/haptics-principles).

## Performance

- No new `backdrop-blur` or `filter: blur` on anything that scrolls.
- [`content-visibility: auto`](https://web.dev/articles/content-visibility) on long lists, with a fixed shape or `contain-intrinsic-size` so heights stay right.
- Rows on Home sit in `HomeRow` and wait for `useInView` before asking for data.
- Images load lazily, except the first ones on screen. Trakt and TMDB images are `unoptimized`.
- Load heavy, rarely opened parts with `next/dynamic`.
