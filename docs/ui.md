# Design system

A dark, artwork-led streaming interface. Dark first, light supported; mobile first, then tablet and desktop. One codebase for fast and slow devices.

This page holds only rules the code cannot show. What a component does is in its code. Where files go: [project-structure.md](./project-structure.md).

## Before you build

1. Look in `src/components/` and the feature's `components/` for something that already does it, and read it: colour, radius, weight and transitions are already in it.
2. If [shadcn/ui](https://ui.shadcn.com/docs/components) has the component, build on it: `bunx shadcn add <name>`, and answer no to overwriting ours.
3. A changed look for a shared component is a variant of it, not a class string passed to it.
4. Add a shared part when a second screen needs it, not before.

## Theme

The shadcn preset `b306anSEls` on [Base UI](https://base-ui.com/react/overview/quick-start), with our brand yellow and a black page. Tokens are in `src/app/globals.css`.

### Colour

Every colour, line and fill comes from a token, never a hex value. Palette colours are only for status and the landing page. Tokens whose use is not clear from the name:

| Token                 | Use                                                                      |
| --------------------- | ------------------------------------------------------------------------ |
| `fill`, `fill-strong` | See-through fills: hover, chips and icon tiles; pressed, selected, drops |
| `hairline`            | Lines between rows and sections, and quiet outlines                      |
| `brand`               | Rating stars where people choose a title, progress bars, small marks     |
| `brand-text`          | Yellow as text or an icon; dark gold in light mode, so it stays readable |

- Dark decides the look. Light must stay readable and complete, but never holds dark back. Add a `dark:` pair only where tokens cannot cover it.
- Use `hairline` and the fills, not `border-border/N` or `bg-foreground/N`. A control that already starts filled, a mark that shows data, and anything over artwork may set its own strength.
- Depth is a lighter surface. A shadow is invisible on black.
- Anything on artwork sits in a `dark` wrapper, as title logos are mostly white. Its text is `text-white`, not `text-primary`, which turns black in light mode.
- Status text is `-400` in dark. In light, green, emerald and amber are `-800`, other colours `-700`, so it reads on its own tint.
- Status is never colour alone; pair it with a word or an icon.
- To quieten a card, fade its artwork, not its text: muted text at 60% opacity is unreadable.

### Type and icons

- Outfit for headings (`font-heading`), Instrument Sans for everything else. `tabular-nums` for numbers in lists and progress.
- Nothing under 11px. Text fields are 16px on phones, or iOS zooms in.
- [Phosphor](https://phosphoricons.com) icons, named with the `Icon` suffix, are solid by default. Marks drawn with lines, such as carets, arrows, `X`, `Check` and `Plus`, need `weight="bold"`.
- Files without `"use client"` import icons from `@phosphor-icons/react/ssr` and set the weight themselves.

## Controls

- One main button per view. Never give a destructive action the main style. Buttons in settings rows are `secondary`.
- Every control has an accessible name. Text hidden on phones uses `max-sm:sr-only`, not `hidden`.
- Never nest a button in a row that is itself a button; lay it beside the row.
- Everything in a context menu is also reachable elsewhere.
- Write one `Dialog`; on phones it opens as a drawer by itself, so never branch on `useIsMobile` for it. Only media the person watches or looks at sets `drawerOnMobile={false}`, as swiping to close would clash with seeking and panning.
- What people open a page for is on the page, never behind a dialog. Settings whose effect shows on the page go in a `Popover`.
- Ask with `ConfirmDialog` or `askToConfirm` before anything that cannot be undone, with the number of items in the title.
- Page chrome stays under `z-50`, the layer of dialogs and menus.
- Chips that filter or pick one of several are a `ToggleGroup` with `variant="pill"`. Leave 4px above and below for their touch area.
- Settings that sync save through `useSaveUserSettings`; the page header then shows "Saving…" and "Saved". A setting never shows its own.
- A bare `Switch` needs a settings row to name it.
- After an action, deselect only the items it finished with; failed ones stay selected, to try again.

## Touch, keyboard and haptics

- Everything works with Tab, Enter and Space; shortcuts only make it faster. They go through [TanStack Hotkeys](https://tanstack.com/hotkeys/latest), never a page-wide `keydown` listener, and are listed in `ShortcutsDialog`. Leave alone the keys of the browser and of screen readers.
- Mark rows and grids of cards with `data-arrow-nav`, and list rows with `data-row` and `data-row-open`, so the arrow keys reach them.
- What Tab reaches has a ring, also on phones; links around artwork or rows get it from `focus-ring`. `FocusMode` hides rings after a tap or click, so never do that per component.
- Touch targets are at least 44px on phones, except in dense file rows, where the whole row is the target. Buttons smaller than `size="lg"` need `max-md:h-11` or a larger tap area.
- Never set `overscroll-behavior` on the page: it turns off pull to refresh.
- Vibrate through `haptic()`, only when a choice changes or press and hold takes effect. Never for tabs, buttons, links, toasts or scrolling.

## Layout and navigation

- The sidebar and the tab bar take their size from `--spacing-sidebar` and `--spacing-tabbar`. Whatever makes room for them uses those tokens, never a copy of the number.
- One `h1` per page, with no subtitle. `PageHeader` puts what the page is for behind its `info` button; anything needed to use the page goes on the page.
- Every signed-in screen has one `<title>`. `Breadcrumbs` sets it from the address; pages for one title, person or list render their own with its name. Do not export `metadata.title` there, as the browser keeps the first of two.
- The app layout sets page padding and the phone back button; pages must not add their own.
- Content starts 16px from the edge on phones, except Files and Links, which use 12px to leave names more room. From `lg`, artwork pages add `px-6`; settings pages all share one width, set in their layout.
- A layout never hides its `children`. If phones and wider screens show different things at a route, its `page.tsx` chooses. Next.js scrolls to the page after navigation, and does nothing when the page is hidden.
- Rows that scroll sideways reach the edge of the screen, so it is clear there is more.
- The page, order and search of a list live in the URL through [nuqs](https://nuqs.dev), so back and refresh keep them.
- Never guess how many pages there are when the service does not say.

## Content

- Titles are posters (2:3) and people are squarish cards (4:5). For a person use the headshot, not Trakt's `fanart`, which is mostly one film's poster.
- Missing artwork uses `ArtPlaceholder`, never an outside placeholder service.
- Only movie and show pages may request ratings. Lists use the score they came with.
- What the user has watched on Trakt is marked with `WatchedMark` wherever a title has artwork (an episode has the check on its button instead): a check when finished, dimmed unless the user turned that off, a bar when part-way. Unwatched has no mark. Lists to browse leave finished titles out when the user chose to hide them (`useShownItems`); charts such as trending, and lists they open to find something, pass `keepWatched`. Yellow in a title's header means the user did it: rated, watched, listed.
- Everything that marks a title or episode watched opens `WatchedMenu`, which asks when. Its entries say how many episodes they mark. Marking more than one asks to confirm, and so does unmarking. A title's header shows progress only in its Watched button.
- Trakt gives every search result the same score, so keep its order.
- Nobody controls what an addon sends. Build buttons, tabs and filters from what arrived, never from a fixed list.
- Show addon entries as the addon wrote them, in its order. Home shows what the user is watching and their Trakt watchlist, every addon catalog in the order of the addons and of each manifest, Trakt's recommendations for them, then the other Trakt rows.
- Never rewrite or split a release name, and never show less per file row to look cleaner. File and settings rows are flat (`Item variant="row"`): no cards, no gaps.
- The landing page shows only Blender Studio's open films, which CC BY allows, credited in the footer. Never other films or someone's real files, also not in its screenshots.

### Words

- Name things by what people know: "Signed-in devices", not "Sessions". Sentence case.
- A connected debrid account is a "debrid"; "account" means the DebridUI login, and "debrid service" the company. Code, the database and backup files keep the name `accounts`.
- An outside service people link, such as Google, Trakt or TMDB, is a "connection", and all of them are on one settings page.
- What an addon adds to Home is a "catalog".
- A button and its message use the same word: "Delete", then "Deleted".
- Say what a setting does, including what it hides or removes.
- An empty screen says what to do first.
- Errors say what happened, which part failed and what to do next. Never show a failure as "nothing found". Raw error text stays behind "Error details".

## Loading

Content replaces its skeleton without moving anything.

- Look for a skeleton that already exists before drawing one, and build new ones from `src/components/skeletons.tsx`, never `animate-pulse` on a plain `div`. `MediaHeaderSkeleton` is the example to follow.
- Give `SkeletonText` the type classes of the real text, which set its height, and never a height by hand.
- Keep a component's skeleton in its file, with the same wrapper, padding, gaps and number of lines, including the extra line where text wraps on phones. Change both together.
- Draw blocks, not details: one bar for a group of icons, and no badges or logos inside a shape.
- A `Spinner` is for an action in progress, or content of unknown size.
- Don't return `null` while loading. Text that arrives late reserves its lines with `min-h-[2lh]`.
- Compare the skeleton with the loaded page on a cold cache with slow responses: [layout shift](https://web.dev/articles/cls) is zero on phone and desktop.

## Motion

- Motion answers an action. Things seen constantly, or opened from the keyboard, get none.
- Animate only movement, scale and fade, and name them: never `transition-all`. Ease-out, never ease-in; leaving is faster than arriving.
- `globals.css` cuts motion short for people who ask for that. Don't repeat it per component.
- Dialogs and drawers animate only while mounted. Keep them mounted and toggle `open`, and clear their content in `onOpenChangeComplete`, not on close.
- Anything that advances by itself can be paused, and never runs with reduced motion.

## Performance

- Scroll natively. No carousel library or `ScrollArea`: both run code on every scroll and drop frames on slow devices.
- No `backdrop-blur` or `filter: blur` on anything that scrolls.
- At most 20 posters per row at first, more as people scroll. Rows ask for data when they come near the screen.
- [`content-visibility: auto`](https://web.dev/articles/content-visibility) on long lists, with `contain-intrinsic-size: auto <height>`. Without `auto`, going back lands people in the wrong place.
- Images load lazily, except the first ones on screen. Load heavy, rarely opened parts with `next/dynamic`.
