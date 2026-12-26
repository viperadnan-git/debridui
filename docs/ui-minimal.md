# Cinema Design System — Quick Reference

> **Audience:** AI assistants & developers | **Version:** 2.0
> **Use this for:** Quick token lookups, copy-paste patterns, checklist verification
> **Use [ui.md](./ui.md) for:** Deep dives, rationale, accessibility, full component specs
> **Use [project-structure.md](./project-structure.md) for:** Where files go, import rules, naming

## Core Principles

- **Artwork first** — True black page, so posters and backdrops carry the colour
- **Grey acts, white selects, yellow informs** — `button` fills the main action; `primary` marks active navigation and selection; `brand` marks ratings, progress and film/series
- **Surfaces, not outlines** — `bg-card` lifts content; borders are for nested panels and lists
- **Sentence-case headings** — Semibold and direct; uppercase only for underline tabs and Film/Series kickers

---

## Standard Sizes (shadcn/ui)

### Button Sizes

| Size      | Height | Class    | Usage              |
| --------- | ------ | -------- | ------------------ |
| `sm`      | 32px   | `h-8`    | Compact, secondary |
| `default` | 36px   | `h-9`    | Standard actions   |
| `lg`      | 44px   | `h-11`   | Primary CTAs       |
| `icon`    | 36px   | `size-9` | Icon-only buttons  |

### Input Sizes

| Size      | Height | Class |
| --------- | ------ | ----- |
| `sm`      | 32px   | `h-8` |
| `default` | 36px   | `h-9` |

### Icon Sizes

| Size     | Pixels | Usage                           |
| -------- | ------ | ------------------------------- |
| `size-4` | 16px   | Default (buttons, inline, list) |
| `size-5` | 20px   | Brand icons, large buttons      |

### Spacing Scale (4px base)

| Token | Value | Usage                     |
| ----- | ----- | ------------------------- |
| `1`   | 4px   | Tight gaps                |
| `2`   | 8px   | Inline spacing            |
| `3`   | 12px  | Button gaps, card padding |
| `4`   | 16px  | Section padding           |
| `6`   | 24px  | Container padding         |
| `8`   | 32px  | Section margins           |

### Border Radius

| Class          | Size   | Usage                                         |
| -------------- | ------ | --------------------------------------------- |
| `rounded-sm`   | 6px    | Buttons, badges, menu items                   |
| `rounded-md`   | 8px    | Inputs, selects, toggles, icon tiles          |
| `rounded-lg`   | 12px   | Posters, stills, bordered panels, menus       |
| `rounded-xl`   | 20px   | Cards, dialogs                                |
| `rounded-2xl`  | 24px   | Bottom sheets                                 |
| `rounded-full` | 9999px | Avatars, genre chips, segmented tabs, tab bar |

---

## Design Tokens

```tsx
// Typography
"text-xs"; // 12px - captions, labels, metadata
"text-sm"; // 14px - body text, descriptions
"text-base"; // 16px - primary content
"text-lg"; // 18px - emphasized text
"text-xl"; // 20px - subsection headings
"text-2xl md:text-3xl"; // Section headings
"text-3xl sm:text-4xl lg:text-5xl"; // Hero/display headings

// Font weights (Instrument Sans)
"font-normal"; // Body text (400)
"font-medium"; // Titles, buttons (500)
"font-semibold"; // Section headings (600)
"font-bold"; // Page and media titles (700)

// Label: sentence case. Uppercase only for line tabs and the Film/Series kicker
"text-xs text-muted-foreground";

// Backgrounds
"bg-card"; // Raised surface, no border
"bg-muted/30"; // Default fill
"bg-muted/50"; // Hover state
"bg-black/60 backdrop-blur-sm"; // Overlay badge

// Borders
"border-border/50"; // Subtle borders (50% opacity)
"rounded-lg"; // Panels and artwork

// Text colors
"text-foreground"; // Primary text
"text-muted-foreground"; // Secondary text
"text-brand"; // Yellow accent: ratings, progress, small marks only
"text-brand-text"; // Yellow for text; darker in light mode so it stays readable

// Transitions
"duration-200"; // Fast (micro-interactions)
"duration-300"; // Standard (hovers)
"duration-500"; // Slow (page transitions)
"transition-colors"; // Color changes
"transition-all"; // Multiple properties
```

---

## Component Patterns

### Page Header

```tsx
<div className="space-y-2">
    <h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>
    <p className="text-sm text-muted-foreground">{description}</p>
</div>;
```

### Section Heading

```tsx
<SectionDivider label={label} />; // src/components/layout/section-divider.tsx
```

### Rating

A yellow star next to the number. On posters it appears with the title on hover, never as a permanent badge.

### Button Patterns

```tsx
// Standard button with icon
<Button size="default">
  <Icon className="size-4" />
  {label}
</Button>

// Small action button
<Button variant="outline" size="sm">
  <Icon className="size-4" />
  {label}
</Button>

// External link button
<Button variant="ghost" className="text-muted-foreground" asChild>
  <a href={url} target="_blank" rel="noopener noreferrer">
    {label}
    <ArrowUpRight className="size-4 ml-1 opacity-50" />
  </a>
</Button>
```

### Inline Metadata

```tsx
// Prefer this over badges
<span className="text-xs text-muted-foreground">
    {item1} <span className="text-muted-foreground/60">·</span> {item2}{" "}
    <span className="text-muted-foreground/60">·</span> {item3}
</span>;
```

### Stat Block

```tsx
<div className="pl-3 border-l border-border/50">
    <div className="text-xs text-muted-foreground mb-1">{label}</div>
    <div className="text-sm font-medium">{value}</div>
</div>;
```

### Selected State

```tsx
"ring-2 ring-primary ring-offset-1 ring-offset-background";
```

---

## Layout Patterns

### Asymmetric (Content + Actions)

```tsx
<div className="grid lg:grid-cols-[1fr_auto] gap-8 items-start">
    <div className="space-y-4">{content}</div>
    <div className="flex flex-col gap-2">{actions}</div>
</div>;
```

### Sidebar + Content

```tsx
<div className="grid md:grid-cols-[200px_1fr] lg:grid-cols-[240px_1fr] gap-6 md:gap-8">
    <aside>{sidebar}</aside>
    <main>{content}</main>
</div>;
```

### Responsive Grid

```tsx
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
    {items.map((item) => (
        <Card key={item.id} {...item} />
    ))}
</div>;
```

### Container

```tsx
// Page section
<section className="px-4 py-12 md:px-6 md:py-20 lg:px-8">
    <div className="max-w-6xl mx-auto">{children}</div>
</section>;
```

---

## Templates

### Section with Actions

```tsx
<section className="space-y-6">
    <h2 className="text-lg sm:text-xl font-semibold">{label}</h2>
    <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-start">
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <Icon className="size-5" />
                <h2 className="text-xl font-medium">{title}</h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-lg">{description}</p>
        </div>
        <Button>{action}</Button>
    </div>
</section>;
```

### Card with Hover

```tsx
<div className="group cursor-pointer">
    <div className="aspect-3/4 relative overflow-hidden bg-muted/30 rounded-lg">
        <img className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <h4 className="font-medium text-sm text-white">{title}</h4>
            <span className="text-xs text-white/70">{subtitle}</span>
        </div>
    </div>
</div>;
```

### Horizontal Card

```tsx
<div className="rounded-lg border border-border/50 overflow-hidden">
    <div className="flex flex-col sm:flex-row">
        <div className="relative w-full sm:w-48 shrink-0 aspect-video bg-muted/30">
            <img className="object-cover w-full h-full" />
        </div>
        <div className="flex-1 p-4 space-y-2">
            <h4 className="text-sm font-medium">{title}</h4>
            <span className="text-xs text-muted-foreground">
                {meta1} <span className="text-muted-foreground/60">·</span> {meta2}
            </span>
        </div>
    </div>
</div>;
```

### List Item

```tsx
<div className="flex flex-col gap-2 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
    <div className="text-sm">{title}</div>
    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
        <span className="text-xs text-muted-foreground">
            {meta1} <span className="text-muted-foreground/60">·</span> {meta2}
        </span>
        <div className="flex gap-2 sm:ml-auto">
            <Button variant="outline" size="sm">
                <Icon className="size-4" /> {action}
            </Button>
        </div>
    </div>
</div>;
```

---

## Animations

```tsx
// Staggered entrance
<div
  className="animate-in fade-in-0 slide-in-from-bottom-4"
  style={{
    animationDuration: "600ms",
    animationDelay: `${index * 100}ms`,
    animationFillMode: "backwards"
  }}
>

// Hover reveal
"translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300"

// Media hero autoplay progress (always inside a `dark` wrapper)
"motion-safe:animate-hero-progress"
```

---

## Design Rules

### shadcn/ui First (IMPORTANT)

- **Always use shadcn components** when one exists: `Item` for rows, `Empty` for empty states, `Spinner` for loading, `ButtonGroup` for joined buttons, `AspectRatio` for thumbnails
- Skeletons match the loaded size, padding and line count; nothing may shift when content arrives. Reserve late text with `min-h-[2lh]`
- Rows of titles use `MediaSection`, or `MediaRow` for custom cards; other rows use `ScrollCarousel` with `ScrollCarouselItem`
- Inputs and selects are borderless `bg-input` fills; don't add borders
- Settings pages use `SettingsSection` and `SettingsRow`; phones have no header, only the floating back button (`docs/ui.md`)
- Style is `radix-vega`; after `shadcn add --overwrite`, restore our defaults (see `docs/ui.md`)
- **Always use standard shadcn sizes** — never create custom sizes
- Button: `size="sm"` (h-8), `size="default"` (h-9), `size="lg"` (h-11)
- Input/Select: `size="sm"` (h-8), `size="default"` (h-9)
- Icon in buttons: `size-4` (16px)
- **You can override styles** to match this system (colors, borders, typography) but **never change sizes or Radix primitives**
- Exception: `InputOTPSlot` is intentionally `h-14` with `text-2xl` mono digits for readable one-time codes (see `docs/ui.md`)

### Typography

- Section headings: `font-semibold`; titles: `font-medium`
- Labels: `text-xs text-muted-foreground`, sentence case
- Body: `text-sm` or `text-base`

### Spacing

- Use Tailwind's 4px scale: `gap-2`, `gap-4`, `gap-6`, `gap-8`
- Vertical rhythm: `space-y-2` → `space-y-4` → `space-y-6` → `space-y-8`

### Colors

- Borders: `border-border/50` (50% opacity)
- Backgrounds: `bg-muted/30` (default), `bg-muted/50` (hover)
- Over artwork use `text-white`, not `text-primary`, which turns black in light mode
- `button` (grey) is the main action; `primary` (white) is the active state; `brand` (yellow) is ratings, progress and small marks

### Borders

- Cards have no border; use `border-border/50` for nested panels and lists
- Pick the radius by role from the table above

### Interactions

- Press feedback is built into `Button` and `Toggle`; haptics only confirm a changed value, a press and hold, or a task's result (`haptic()` in `src/lib/haptics.ts`)
- Reduced motion is handled in `globals.css`
- Standard: `duration-300` transitions
- Hover: `hover:bg-muted/50` or `hover:text-foreground`
- Selected: `ring-2 ring-primary ring-offset-1 ring-offset-background`
- Focus: `focus-ring`; text fields turn their border yellow (`border-ring`). No other `ring-*`

### Touch Selection

- File explorer on phones (`mobile-touch:` variant): no checkboxes. Long-press selects, then taps toggle (`useTouchSelect`)
- Selected files use `bg-brand/10`; partially selected folders use `bg-brand/5`
- Actions sit in `SelectionBar`; file rows keep one height and show the original name

### Metadata

- Prefer inline text with `·` separators over badges
- Use Badge only for status indicators
- No icon beside page or section titles

---

## Checklist

**Before Starting:**

- [ ] Check `src/components/ui/`, `src/components/` and the feature's `components/` for existing components
- [ ] Place new files per [project-structure.md](./project-structure.md#where-does-this-go)
- [ ] Use standard shadcn sizes (don't override)
- [ ] Choose appropriate template

**Typography:**

- [ ] `font-semibold` for section headings, `font-medium` for titles
- [ ] Sentence-case labels
- [ ] Standard text sizes (`text-xs`, `text-sm`, `text-base`)

**Styling:**

- [ ] `border-border/50` borders
- [ ] `bg-muted/30` backgrounds
- [ ] Radius matches the role
- [ ] No redundant overrides

**Interactions:**

- [ ] `duration-300` transitions
- [ ] Proper hover/focus/selected states

**Layout:**

- [ ] Mobile-first responsive
- [ ] Standard spacing scale
- [ ] Semantic HTML
