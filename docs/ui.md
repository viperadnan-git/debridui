# Design system

A dark, artwork-led streaming interface. Dark first, light supported; mobile first, then tablet and desktop. One codebase for fast and slow devices.

This page holds what the code cannot say: the theme, the rules, and the research behind them. What a component or page does is in its code. Where files go: [project-structure.md](./project-structure.md).

## Before you build

1. Look in `src/components/` and the feature's `components/` for something that already does it.
2. If [shadcn/ui](https://ui.shadcn.com/docs/components) has the component, build on it: `bunx shadcn add <name>`, and answer no to overwriting ours.
3. Read the component before using it. Colour, radius, weight and transitions are already in it.
4. Add a shared part when a second screen needs it, not before.

## Theme

The shadcn preset `b306anSEls` (style `base-luma`) on [Base UI](https://base-ui.com/react/overview/quick-start), with our brand yellow and a black page. Values are in `src/app/globals.css`. Everyone starts in dark, whatever their device uses; light and system are choices in Appearance.

### Colour

Use tokens, not palette colours or hex values. Name colours by role, never by look.

| Token                            | Use                                                                      |
| -------------------------------- | ------------------------------------------------------------------------ |
| `background`, `card`, `popover`  | Page; raised surfaces; menus, sheets and dialogs                         |
| `primary`                        | The main action, checked controls, the chosen season                     |
| `secondary`, `accent`            | Solid quiet fills; the focused item in a menu                            |
| `fill`, `fill-strong`            | See-through fills: hover, chips and icon tiles; pressed, selected, drops |
| `hairline`                       | Lines between rows and sections, and quiet outlines                      |
| `foreground`, `muted-foreground` | Main text; secondary text and metadata                                   |
| `brand`                          | Rating stars where people choose a title, progress bars, small marks     |
| `brand-text`                     | Yellow as text or an icon; dark gold in light mode, so it stays readable |
| `destructive`                    | Errors and deleting                                                      |

- Design in dark: it decides the look. Light must stay readable and complete, but never shapes or holds back the dark design. Tokens cover most of it; add a `dark:` pair only where they cannot.
- Don't write `border-border/N` or `bg-foreground/N` for these; use `hairline` and the fills. A control that already starts filled, a mark that shows data, and anything over artwork may set its own strength.
- Depth is a lighter surface. A shadow is invisible on black.
- Over artwork use `text-white`, not `text-primary`, which turns black in light mode. Anything on artwork sits in a `dark` wrapper, as title logos are mostly white.
- Status text is `-400` in dark. In light, green, emerald and amber are `-800`, other colours `-700`, so it reads on its own tint.
- Downloading is blue and uploading is green, in the badge, the progress and the speed. Transfers that are not moving are grey.
- The landing feature icons each have their own colour, in the same shades as status text. The cards in its wheel are posters (`PosterCard`): one colour each, the same in both themes, with a large icon in another shade of it as the art. Debrid services to choose from are square ones, with the real logo as the art. The chosen one opens up into `ServicePoster`, with its `ServiceIcon`.
- Status is never colour alone; pair it with a word or an icon. In search results a blue icon is a film and a violet one a series, with the word only for screen readers.

### Type

Outfit for headings (`font-heading`), Instrument Sans for everything else.

- `tabular-nums` for numbers in lists and progress.
- Nothing under 11px. Text fields are 16px on phones, or iOS zooms in.

### Icons

[Phosphor](https://phosphoricons.com), named with the `Icon` suffix. Solid by default.

- Marks drawn with lines have no useful solid version: give carets, arrows, `X`, `Check`, `Plus`, `Minus`, `Link`, dots, refresh, magnifier, upload and download `weight="bold"`.
- Files without `"use client"` import from `@phosphor-icons/react/ssr` and set the weight themselves.
- Logos of linked sites, GitHub included, come from a CDN through `SiteLogo`, not Phosphor.
- Debrid services use `ServiceIcon`; their real logos are only for choosing a service and the landing page.

## Guidelines

### Shared styles

- A colour, line or fill comes from a token.
- A changed look for a shared component is a variant of that component, not a class string passed to it.
- Layout that content and its skeleton share can be a constant in their file, with a name that says what it is: `EPISODE_ROW`, not `ROW`.
- Export a class string only for layout that several files must keep the same, such as `HERO_SLIDE` for the lazy hero and its skeleton. Keep it in a light file: importing it loads everything that file imports.

### Controls

- One main button per view. A button in an `Alert` goes in `AlertAction`, never in the title. Never give a destructive action the main style.
- Write one `Dialog`; below 768px it opens as a bottom drawer by itself. Never branch on `useIsMobile` for it.
    - Drawer on phones (the default): anything the person acts on, such as forms, choices, lists and confirmations. It keeps controls near the thumb and closes with a swipe.
    - Dialog on phones (`drawerOnMobile={false}`): media the person watches or looks at, such as trailers and file previews. Swiping to close would clash with seeking, panning and scrolling.
- A video sets the size of its dialog, and nothing of ours covers the picture. On a phone held sideways (the `short` variant) it takes the full height, with the controls beside it.
- Offer only the players that work on this device, from `getExternalPlayers`.
- Settings whose effect shows on the page behind them go in a `Popover`, so the change is seen at once.
- Ask with `ConfirmDialog` before anything that cannot be undone, with the number of items in the title. When several places start the action, the action itself asks, with `askToConfirm`.
- Page chrome, such as the tab bar and the selection bar, stays under `z-50`, the layer of dialogs and menus.
- Everything in a context menu is also reachable elsewhere.
- Never nest a button in a row that is itself a button; lay it beside the row.
- What people open a page for is on the page, never behind a dialog. When experts need more of it, a switch swaps the view in place and the app remembers it. `Sources` has quick play, on by default, with one `SmartChip` per resolution, and a normal mode with every entry.
- When one choice suits most people and others want to pick, use one control with two parts, as `SmartChip` does: the large part acts, and the small part names the choice and changes it.
- Chips that filter or pick one of several are a `ToggleGroup` with `variant="pill"`, at its own size on every screen. It is 36px tall and takes touches over 44px, so leave 4px above and below. Links that look like chips use `toggleVariants`.
- A bare `Switch` needs a settings row to name it. Anywhere else, draw the two views it goes between in its track, as `QuickPlaySwitch` does.
- Toasts are a neutral `popover` surface: only the icon carries the status colour. They close with a swipe towards the edge they came from, which Sonner takes from the position, or the X, which phones do not have. A batch shows one toast for all its failures (`toastFailures`).
- The selection bar is dark in both themes, with no shadow or border. On a dark page a light line along its top edge lifts it. Only the delete icon is coloured.
- What was selected stays selected after an action, except items the action finished with: deleted, removed or retried. Failed ones stay, to try again.
- What a click works on has the pointer cursor. `globals.css` sets it for buttons and Base UI controls; labels and clickable rows add `cursor-pointer`.
- Every control has an accessible name. Text hidden on phones uses `max-sm:sr-only`, not `hidden`.
- File names in search results go in `Highlight`, which marks the searched words with a `brand` tint. The list sets the words with `HighlightProvider`. Titles and people from Trakt stay plain.

### Touch, keyboard and haptics

- Everything works with Tab, Enter and Space; shortcuts only make it faster. They go through [TanStack Hotkeys](https://tanstack.com/hotkeys/latest), never a page-wide `keydown` listener, and are listed in `ShortcutsDialog`. Leave alone the keys of the browser and of screen readers.
- Cards in a `data-arrow-nav` row or grid are reached with the arrows. List rows use `data-row` and `data-row-open`, read by `useRowHotkeys`.
- What Tab reaches has a ring, also on phones, which can have a keyboard; links around artwork or rows get it from `focus-ring`. `FocusMode` hides rings after a tap or click, so never do that per component.
- A scroller with buttons or links inside is not a Tab stop and has no ring, as in the hero.
- Touch targets are at least 44px on phones, except in dense file rows, where the whole row is the target. Menu items and `size="lg"` buttons are that tall by themselves; other sizes need `max-md:h-11` or a larger tap area. Page header buttons stay 40px, level with the title.
- Never set `overscroll-behavior` on the page: it turns off pull to refresh.
- Vibrate through `haptic()`, never `navigator.vibrate`, as it follows the person's setting. `tick` when a choice changes, `hold` when press and hold takes effect. Never for tabs, buttons, links, toasts or scrolling.

### Layout and navigation

- One `h1` per page. No subtitle under it; anything needed to use the page goes on the page.
- The app layout sets page padding, so `px-4` on a page doubles it.
- Phones get a back button from the app layout; pages must not add their own.
- A layout never hides its `children`. If phones and wider screens show different things at a route, its `page.tsx` chooses. Next.js scrolls to the page after navigation, and does nothing when the page is hidden.
- Rows that scroll sideways reach the edge of the screen, so it is clear there is more. Their posters use the `poster-width` utility; the top 10 has its own width, matched to its numbers.
- The page, order and search of a list live in the URL through [nuqs](https://nuqs.dev), so back and refresh keep them.
- Pages use `ListPagination`. Never guess how many there are: when the service does not say, the numbers end in a gap after the next page.

### Artwork and titles

- People are squarish cards (4:5) and titles are posters (2:3).
- Trakt's `fanart` of a person is mostly one film's poster, title and all. Use the headshot.
- Show a headshot whole, without fades: the face fills it, and its background can be white or black. Only upright phones have it across the screen, fading out below the face.
- A closed row in a list shows only what helps to choose. The rest shows once it opens, as `EpisodeCard` does with the date and rating.
- The landing page is led by artwork from Blender Studio's open films, which CC BY lets us show. The footer credits them. Never show other films there, or someone's real files, also not in its screenshots. Its endless and scroll-linked motion is CSS, in `landing.module.css`: `MovingArt` adds the pause button, and browsers without scroll timelines get a still picture.
- Missing artwork uses `ArtPlaceholder`, never an outside placeholder service.
- Nobody controls what an addon sends. Build buttons, tabs and filters from what arrived, never from a fixed list, and leave out what is not there.
- Normal mode in `Sources` shows entries as the addon wrote them, in its order, with its name once above them. All we add is a row of quiet badges.
- Home shows every addon catalog, in the order of the addons and of each manifest, then the Trakt rows. Don't mix, sort or drop them.
- Only movie and show pages may request ratings. Lists use the score they came with.
- Trakt gives every search result the same score, so keep its order.

### Files and links

- Never rewrite or split a release name, and never show less per row to look cleaner.
- Flat rows with thin lines (`Item variant="row"`, also for settings): no cards, no gaps. Progress fills the row's background, so it costs no height.
- Phones select by press and hold, without checkboxes. Larger screens have checkboxes and Shift-click.
- A panel that must keep its own drops needs `noDragEventsBubbling`, as the whole page takes dropped files.

### Words

- Name things by what people know: "Signed-in devices", not "Sessions". Sentence case.
- A connected debrid account is a "debrid"; "account" means the DebridUI login, and "debrid service" the company. Code, the database and backup files keep the name `accounts`.
- What an addon adds to Home is a "catalog".
- A button and its message use the same word: "Delete", then "Deleted".
- Say what a setting does, including what it hides or removes.
- Errors say what happened and what to do next. Say which part failed, and never show a failure as "nothing found".
- A page that crashes or does not exist uses `ErrorMessage`, inside the app layout where there is one, and `ErrorScreen` where there is none. A part that fails uses `EmptyState` in its place, or `DebridLoadError` for a list from the debrid service. Raw error text stays behind "Error details".
- An empty screen says what to do first.

### Loading

Content replaces its skeleton without moving anything.

- Build skeletons from `src/components/skeletons.tsx`, never `animate-pulse` on a plain `div`:
    - `SkeletonText` for text. Give it the type classes of the real text, which set its height, and never a height by hand.
    - `SkeletonTile` for artwork with text under it.
    - `SkeletonRepeat` for several of the same, instead of `Array.from`.
    - `Skeleton` for anything else, in the shape of what it stands for: a round button, a pill, artwork with its fade.
- Look for a skeleton that already exists before drawing one, such as `MediaTileSkeleton`, `PillPickerSkeleton` or `HeroTextSkeleton`. `MediaHeaderSkeleton` is the example to follow.
- Keep a component's skeleton in its file, with the same wrapper, padding, gaps and number of lines. Change both together.
- Draw blocks, not details: one bar for a group of icons, and no badges or logos inside a shape.
- Where text wraps on phones, the skeleton has the extra line there too.
- Skeletons are for content whose shape is known. A `Spinner` is for an action in progress, or content of unknown size.
- Don't return `null` while loading. Text that arrives late reserves its lines with `min-h-[2lh]`.
- Compare the skeleton with the loaded page on a cold cache with slow responses: rows are equally tall, and [layout shift](https://web.dev/articles/cls) is zero on phone and desktop.

### Motion

- Motion answers an action. Things seen constantly, or opened from the keyboard, get none.
- Animate only movement, scale and fade: `transition-colors`, `transition-opacity` and `transition-transform`, never `transition-all`.
- `globals.css` cuts motion short for people who ask for that. Don't repeat it per component.
- Dialogs and drawers animate only while mounted. Keep them mounted and toggle `open`, and clear their content in `onOpenChangeComplete`, not on close.
- Anything that advances by itself can be paused, and never runs with reduced motion.

### Performance

- Scroll natively. No carousel library or `ScrollArea`: both run code on every scroll.
- No `backdrop-blur` or `filter: blur` on anything that scrolls.
- At most 20 posters per row at first, more as people scroll. Rows ask for data when they come near the screen.
- [`content-visibility: auto`](https://web.dev/articles/content-visibility) on long lists, with a fixed shape or `contain-intrinsic-size` so heights stay right.
- Images load lazily, except the first ones on screen. Load heavy, rarely opened parts with `next/dynamic`.

## Research

Why the rules are what they are, from December 2026. Speed was measured in Chrome with a slowed processor, not on a real phone.

| Topic         | Finding                                                                                                               | Source                                                                                                                                                          |
| ------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Touch         | 44x44 by default, 28x28 at the very least                                                                             | [Apple](https://developer.apple.com/design/human-interface-guidelines/accessibility)                                                                            |
| Contrast      | 4.5:1 for text, 3:1 for large or bold text                                                                            | [Apple](https://developer.apple.com/design/human-interface-guidelines/accessibility)                                                                            |
| Tab bar       | Few tabs, always visible, for moving around and not for actions                                                       | [Apple](https://developer.apple.com/design/human-interface-guidelines/tab-bars)                                                                                 |
| Surfaces      | No glass in the content layer                                                                                         | [Apple](https://developer.apple.com/design/human-interface-guidelines/materials)                                                                                |
| Keyboard      | Letter shortcuts need an off switch. Keyboards need a ring on any device, touch does not                              | [WCAG 2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), [2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) |
| Toggles       | A switch belongs in a list row, which says what it does. That is why ours shows both views when it has no row         | [Apple](https://developer.apple.com/design/human-interface-guidelines/toggles)                                                                                  |
| Haptics       | Too much makes people turn all of it off. Safari has no vibration API                                                 | [Android](https://developer.android.com/develop/ui/views/haptics/haptics-principles), [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/vibrate) |
| Light status  | On its own 10% tint, `green-700` is 4.1:1 and `green-800` 5.9:1; `blue-600` is 4.3:1 and `blue-700` 5.6:1             | Measured                                                                                                                                                        |
| Faded text    | `#a0a0a0` on black is 8.0:1, but 3.3:1 at 60% opacity. Fade the artwork, not the card                                 | Measured                                                                                                                                                        |
| Posters       | 1,887 waiting to load gave freezes of 50 to 95ms; 473 gave none                                                       | Measured                                                                                                                                                        |
| Carousels     | On a 99-poster row, a script-driven one was late on 37 of 64 frames; native scrolling on 3 of 97                      | Measured                                                                                                                                                        |
| Hidden rows   | Reserved heights a few pixels off put people 119px from where they left. Remembering exact heights (`auto`) made it 0 | Measured                                                                                                                                                        |
| Blur          | Slow to draw while scrolling                                                                                          | [web.dev](https://web.dev/articles/backdrop-filter)                                                                                                             |
| Motion timing | Press 100 to 160ms, menus 150 to 250ms, sheets 200 to 500ms. Ease-out, never ease-in; leaving is faster than arriving | [Emil Kowalski](https://aiforui.dev/skills/emil-design-eng)                                                                                                     |
| Streaming     | Depth from steps of grey, no frames around posters, few and large titles, ranked rows                                 | [Netflix, third party](https://www.shadcn.io/design/netflix)                                                                                                    |
| Generic looks | Small capital labels, dots between every fact, the same rounded card everywhere, a fade-up on every section           | Judgement                                                                                                                                                       |

Not tested: a real slow phone, or a real iPhone.
