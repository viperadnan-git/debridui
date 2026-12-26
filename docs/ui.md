# Cinema Design System

Design system for DebridUI: a dark, artwork-led streaming interface.

---

## Design Philosophy

- **Artwork first** — True black page, so posters and backdrops carry the colour
- **Grey acts, white selects, yellow informs** — `button` fills the main action; `primary` marks active navigation and selection; `brand` marks ratings, progress and film/series
- **Surfaces, not outlines** — `bg-card` lifts content; borders are for nested panels and lists
- **Sentence-case headings** — Semibold and direct; uppercase only for underline tabs and Film/Series kickers

---

## Golden Rules

Before diving into specifics, follow these core principles to maintain consistency:

### 0. Use shadcn/ui Components & Standard Sizes (CRITICAL)

**Always use shadcn/ui components as the foundation.** Never create custom buttons, inputs, badges, or other primitives.

**Always use standard shadcn sizes:**

```tsx
// ✓ CORRECT - Use standard sizes
<Button size="sm">Small</Button>      // h-8 (32px)
<Button size="default">Default</Button> // h-9 (36px)
<Button size="lg">Large</Button>      // h-11 (44px)
<Input />                              // h-9 (36px)

// ✗ WRONG - Don't create custom sizes
<Button className="h-7">Custom</Button>
<div className="h-[38px]">Custom input</div>
```

**Standard icon size in components:** `size-4` (16px)

**Exception — one-time code input:** `InputOTPSlot` (`src/components/ui/input-otp.tsx`) is deliberately larger (`h-14`, `text-2xl` mono digits, separate boxes) so codes copied from an email are easy to read and tap on mobile. Keep that sizing in the ui component; call sites only set layout (e.g. `flex-1`).

### 1. Reuse Before Creating

Always search existing components before creating new ones:

- `src/components/ui/` — Primitives (Button, Badge, Skeleton, Dialog, Input)
- `src/components/` — Shared components (dialogs, selection bar, pagination, layout pieces)
- `src/features/[feature]/components/` — Domain-specific patterns
- `src/app/[route]/_components/` — Sections used by a single page

Placement rules: [project-structure.md](./project-structure.md).

**IMPORTANT:** Before implementing any new UI, read the existing `src/components/ui/` files. All shadcn components have been pre-styled: colors, radius, weight and transitions are already baked in. Don't add redundant class overrides.

### 2. Compose, Don't Duplicate

Build complex UIs by combining simpler components:

```tsx
// Compose existing components
<Card>
    <Header {...props} />
    <Stats {...props} />
</Card>;

// Don't copy markup from other components
```

### 3. Extract Repeated Patterns

If markup appears 3+ times, extract it into a component:

```tsx
// This pattern → extract to SectionDivider
<h2 className="text-lg sm:text-xl font-semibold">{label}</h2>;
```

### 4. Extend, Don't Modify

Use `className` and `variant` props to customize, not source changes:

```tsx
// Extend via props
<Button className="h-12 px-8 tracking-wide" variant="outline" size="lg">

// Don't add one-off variants to base components
```

### 5. Follow the Token System

Use design tokens consistently:

- Colors: `text-muted-foreground`, `bg-muted/30`, `border-border/50`
- Typography: `text-lg font-semibold` for section headings, `text-xs text-muted-foreground` for labels
- Spacing: Multiples of 4px (`gap-4`, `p-6`, `py-12`)

### 6. Place Components Correctly

| Scope                    | Location                                  |
| ------------------------ | ----------------------------------------- |
| Generic, reusable        | `src/components/ui/` or `src/components/` |
| Domain-specific          | `src/features/[feature]/components/`      |
| Used once, page-specific | `src/app/[route]/_components/`            |

See [project-structure.md](./project-structure.md#where-does-this-go) for the full placement rules.

---

## Pre-Styled shadcn/ui Components

The style is `radix-vega` (`components.json`), with controls and menus following `radix-luma` fills and spacing at our own radii. `bunx shadcn add <name> --overwrite` replaces our styling, so diff the result, restore the defaults below, and import `cn` from `@/lib/utils` instead of adding the `cn` package.

All base UI primitives in `src/components/ui/` have been customized for this design system. **Always build upon these components** — they include the design system tokens so you don't need to re-apply them.

### What's Already Baked In

| Component         | Pre-styled Defaults                                                                                                                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Button**        | `rounded-sm`; `default` grey (`bg-button`), `secondary` translucent grey so artwork shows through, `outline` transparent with a border, filling softly on hover. Filled buttons dim on hover, never brighten; all shrink slightly on press |
| **Input, Select** | `rounded-md`, translucent `bg-input` with no border, so they lift off the page and off cards alike; yellow border on focus; `h-9`. Don't add borders                                                                                       |
| **Badge**         | `rounded-sm`; `outline` by default, `brand` for ratings                                                                                                                                                                                    |
| **Card**          | `rounded-xl bg-card`, no border, semibold title                                                                                                                                                                                            |
| **Dialog**        | `rounded-xl bg-popover`, `bg-black/60` backdrop                                                                                                                                                                                            |
| **Sheet, Drawer** | `bg-popover`, `rounded-t-2xl` from the bottom                                                                                                                                                                                              |
| **Menus**         | `rounded-lg bg-popover` with `p-1.5`; `rounded-sm` medium-weight items, `focus:bg-accent`                                                                                                                                                  |
| **Tabs**          | `default` is a pill segment with a `primary` thumb; `line` is uppercase and underlined                                                                                                                                                     |
| **Switch**        | Wide pill thumb                                                                                                                                                                                                                            |
| **Item**          | Title and description truncate; pass `whitespace-normal` to wrap                                                                                                                                                                           |
| **Collapsible**   | Content animates open and closed                                                                                                                                                                                                           |
| **Skeleton**      | `rounded-md bg-muted/50`                                                                                                                                                                                                                   |

### Usage Guidelines

```tsx
// ✓ CORRECT: Use shadcn components directly
<Button variant="outline" size="sm">Add</Button>
<Badge>PG-13</Badge>
<Dialog><DialogContent>...</DialogContent></Dialog>

// ✗ WRONG: Don't add redundant overrides
<Button className="rounded-sm border-border/50">  // Already in base
<Badge className="h-5 text-xs">              // Already in base
<DialogContent className="rounded-sm">            // Already in base
```

### When to Add Custom Classes

Only add classes for:

- **Layout specifics**: `className="w-full"`, `className="ml-auto"`
- **Contextual sizing**: `className="h-12"` for hero CTAs
- **Extra spacing**: `className="tracking-wide"` for emphasis
- **Custom colors**: `className="text-blue-500"` for type indicators

### Read Before Implementing

Before creating any UI:

1. Check if a shadcn component exists in `src/components/ui/`
2. Read the component file to understand its pre-baked styles
3. Compose existing components rather than building from scratch
4. Only add className overrides for truly custom behavior

---

## Standard Sizes (shadcn/ui)

**IMPORTANT:** Always use standard shadcn sizes. Don't create custom sizes unless absolutely necessary.

### Component Sizes

| Component | Size      | Height | Class    | Usage              |
| --------- | --------- | ------ | -------- | ------------------ |
| Button    | `sm`      | 32px   | `h-8`    | Compact, secondary |
| Button    | `default` | 36px   | `h-9`    | Standard actions   |
| Button    | `lg`      | 44px   | `h-11`   | Primary CTAs       |
| Button    | `icon`    | 36px   | `size-9` | Icon-only buttons  |
| Input     | `sm`      | 32px   | `h-8`    | Compact forms      |
| Input     | `default` | 36px   | `h-9`    | Standard forms     |
| Select    | `sm`      | 32px   | `h-8`    | Compact forms      |
| Select    | `default` | 36px   | `h-9`    | Standard forms     |

### Icon Sizes

| Size     | Pixels | Usage                              |
| -------- | ------ | ---------------------------------- |
| `size-3` | 12px   | Inline with small text             |
| `size-4` | 16px   | Default (buttons, inline, lists)   |
| `size-5` | 20px   | Section headers, brand icons       |
| `size-6` | 24px   | Page headers (with `text-primary`) |

### Spacing Scale (4px base unit)

| Token | Value | Tailwind          | Usage                     |
| ----- | ----- | ----------------- | ------------------------- |
| 1     | 4px   | `gap-1`, `p-1`    | Tight spacing             |
| 2     | 8px   | `gap-2`, `p-2`    | Inline element spacing    |
| 3     | 12px  | `gap-3`, `p-3`    | Card padding, button gaps |
| 4     | 16px  | `gap-4`, `p-4`    | Section padding           |
| 6     | 24px  | `gap-6`, `p-6`    | Container padding         |
| 8     | 32px  | `gap-8`, `py-8`   | Section margins           |
| 12    | 48px  | `gap-12`, `py-12` | Large section gaps        |
| 16    | 64px  | `gap-16`          | Feature grid gaps         |
| 20    | 80px  | `py-20`           | Page section padding      |

### Typography Scale

| Name      | Tailwind Classes                   | Usage                 |
| --------- | ---------------------------------- | --------------------- |
| Caption   | `text-xs` (12px)                   | Metadata, timestamps  |
| Body      | `text-sm` (14px)                   | Descriptions, content |
| Base      | `text-base` (16px)                 | Primary content       |
| Large     | `text-lg` (18px)                   | Emphasized text       |
| Heading 3 | `text-xl` (20px)                   | Subsection titles     |
| Heading 2 | `text-2xl md:text-3xl`             | Section titles        |
| Heading 1 | `text-3xl sm:text-4xl lg:text-5xl` | Hero/display titles   |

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

## 1. Design System Foundations

### 1.1 Color Palette

This design system uses OKLCH color space for perceptually uniform colors with CSS custom properties for theme support.

#### Semantic Colors

Values live in `src/app/globals.css`.

| Token         | Light      | Dark    | Usage                                         |
| ------------- | ---------- | ------- | --------------------------------------------- |
| `background`  | Cool grey  | Black   | Page                                          |
| `card`        | White      | #1d1d1d | Raised surfaces, mobile tab bar               |
| `button`      | Near black | #4d4d4d | Main action                                   |
| `primary`     | Near black | White   | Active navigation, selection                  |
| `brand`       | Yellow     | Yellow  | Ratings, progress, film/series marks          |
| `brand-text`  | Dark gold  | Yellow  | Yellow text                                   |
| `secondary`   | Pale grey  | #2c2c2c | Secondary buttons                             |
| `accent`      | Pale grey  | #333333 | Hover and focus fills                         |
| `muted`       | Grey       | #3c3c3c | Usually with opacity: `/30` fill, `/50` hover |
| `destructive` | Red        | Red     | Errors, destructive actions                   |

#### Opacity Conventions

```css
/* Border opacity — subtle dividers */
border-border/50     /* 50% opacity for understated lines */

/* Background opacity — subtle fills */
bg-muted/30          /* 30% for gentle backgrounds */
bg-muted/50          /* 50% for interactive hover states */
bg-muted/20          /* 20% for very subtle tints */

/* Text opacity — hierarchy through transparency */
text-foreground/80   /* 80% for body text */
text-foreground/70   /* 70% for less prominent text */
text-muted-foreground/* Dedicated muted color */
```

#### Primary Color Accents

- `button` is the one main action; `primary` is active navigation and selection. A white button outshines the artwork, so don't use `bg-primary` for one
- `brand` is the only accent colour: `bg-brand` for progress bars, `text-brand` for small marks
- Never use `brand` for buttons, headings or body text; yellow text is unreadable on light backgrounds

#### Accessibility

- All text meets WCAG 2.1 AA contrast requirements (4.5:1 for normal text, 3:1 for large text)
- Interactive elements maintain 3:1 contrast against backgrounds
- Keyboard focus uses the `focus-ring` utility, a 2px yellow outline (`--ring`, dark gold in light mode); text fields turn their border yellow instead, never both. No decorative `ring-*` on surfaces, menus or icons

### 1.2 Typography

#### Font Stack

Instrument Sans, self-hosted through `next/font` in `src/app/layout.tsx`. Monospace uses the system stack.

#### Type Scale

| Name      | Size                     | Weight                | Tracking | Usage                        |
| --------- | ------------------------ | --------------------- | -------- | ---------------------------- |
| Display   | `text-3xl` to `text-5xl` | `font-bold` (700)     | Default  | Hero titles, page headers    |
| Heading 1 | `text-xl` to `text-2xl`  | `font-semibold` (600) | Default  | Page sections                |
| Heading 2 | `text-lg` to `text-xl`   | `font-semibold` (600) | Default  | Rows and settings sections   |
| Heading 3 | `text-sm` to `text-base` | `font-medium` (500)   | Default  | Card titles, list items      |
| Body      | `text-sm` to `text-base` | `font-normal` (400)   | Default  | Paragraphs, descriptions     |
| Caption   | `text-xs`                | `font-normal` (400)   | Default  | Metadata, labels, timestamps |

**Important**: Always use standard Tailwind text sizes (`text-xs`, `text-sm`, `text-base`, `text-lg`, etc.). Never use custom arbitrary values like `text-xs` or `text-xs`.

#### Labels

Labels are plain `text-xs text-muted-foreground` in sentence case. Uppercase with `tracking-wider` is reserved for the `line` tabs and the Film/Series kicker.

#### Line Heights

```css
leading-tight    /* 1.25 — Headlines */
leading-snug     /* 1.375 — Subheadlines */
leading-relaxed  /* 1.625 — Body text, descriptions */
```

### 1.3 Spacing System

Base unit: `0.25rem` (4px)

#### Scale Progression

| Token | Value | Tailwind          | Usage                       |
| ----- | ----- | ----------------- | --------------------------- |
| 1     | 4px   | `p-1`, `gap-1`    | Icon padding, tight spacing |
| 2     | 8px   | `p-2`, `gap-2`    | Inline element spacing      |
| 3     | 12px  | `p-3`, `gap-3`    | Card padding, button gaps   |
| 4     | 16px  | `p-4`, `gap-4`    | Section padding             |
| 6     | 24px  | `p-6`, `gap-6`    | Container padding           |
| 8     | 32px  | `py-8`, `gap-8`   | Section margins             |
| 12    | 48px  | `py-12`, `gap-12` | Large section gaps          |
| 16    | 64px  | `gap-16`          | Feature grid gaps           |
| 20    | 80px  | `py-20`           | Page section padding        |
| 32    | 128px | `py-32`           | Hero section padding        |

#### Container Widths

```css
max-w-6xl        /* 1152px — Primary content container */
max-w-2xl        /* 672px — Text content, forms */
max-w-xl         /* 576px — Search bars, narrow content */
max-w-md         /* 448px — Modals, small forms */
```

### 1.4 Icon Sizes

Standardized icon sizes ensure visual consistency across the interface:

| Size     | Pixels | Usage                                                   |
| -------- | ------ | ------------------------------------------------------- |
| `size-4` | 16px   | Default for inline icons, buttons, list items, metadata |
| `size-5` | 20px   | Brand icons, section header icons                       |
| `size-6` | 24px   | Page header icons (with `text-primary`)                 |

```tsx
// Page header icon
<Icon className="size-6 text-primary" strokeWidth={1.5} />

// Button with icon (default)
<Button><Icon className="size-4" /> Label</Button>

// Inline with text
<span className="flex items-center gap-2">
  <Icon className="size-4 text-muted-foreground" />
  {label}
</span>

// Brand/external service icons
<img src="..." className="size-5 dark:invert" />
```

**Important**: Always use `size-4` as the default icon size. Only use larger sizes for specific contexts like page headers (`size-6`) or brand icons (`size-5`).

### 1.5 Border Radii

See [Border Radius](#border-radius). Nest smaller radii inside larger ones: a `rounded-md` input in a `rounded-xl` card.

### 1.6 Shadows & Elevation

Elevation comes from surface colour. Shadows (`shadow-md` and up) are only for floating layers such as menus and the selection bar.

---

## 2. Component Creation Guide

This section provides a systematic approach for creating any new component in this system.

### 2.1 Decision Flow

Before writing code, answer these questions:

```
1. Does a shadcn/ui component already exist?
   → Yes: Use it directly from src/components/ui/
   → No: Continue to step 2

2. Does a custom component exist in src/components/ or src/features/[feature]/components/?
   → Yes: Compose with it
   → No: Continue to step 3

3. What type of component is it?
   → Container (section, card, list) → Use section pattern
   → Interactive (button, link, form) → Use shadcn primitives + design tokens
   → Display (stat, badge, label) → Use inline patterns
   → Image card (thumbnail, vertical) → Use card patterns with hover states
```

### 2.2 Core Building Blocks

Every component in this system is built from these atomic pieces:

**Typography Atoms:**

```tsx
// Hero/Display heading
"text-3xl sm:text-4xl lg:text-5xl font-bold";

// Section heading
"text-xl sm:text-2xl font-semibold";

// Subsection heading
"text-xl font-medium";

// Card/Item title
"text-sm font-medium";

// Label
"text-xs text-muted-foreground";

// Body/Description text
"text-sm text-muted-foreground";

// Caption/Metadata
"text-xs text-muted-foreground";
```

**Spacing Atoms:**

```tsx
// Vertical rhythm
"space-y-2"; // Tight (related elements)
"space-y-4"; // Standard (within sections)
"space-y-6"; // Loose (section internals)
"space-y-8"; // Sections
"space-y-10"; // Major sections

// Horizontal gaps
"gap-2"; // Inline elements
"gap-3"; // Icon + text
"gap-4"; // Standard
"gap-8"; // Columns
```

**Border & Background Atoms:**

```tsx
// Borders
"border border-border/50"; // Subtle container
"border-b border-border/50"; // Divider line
"border-l border-border/50"; // Left accent

// Backgrounds
"bg-muted/30"; // Subtle fill
"bg-muted/50"; // Hover state
"bg-black/60 backdrop-blur-sm"; // Overlay badge

// Radius
"rounded-lg"; // Panels and artwork
```

**Interactive Atoms:**

```tsx
// Hover color change
"hover:bg-muted/50 transition-colors";
"text-muted-foreground hover:text-foreground transition-colors";

// Hover reveal
"opacity-0 group-hover:opacity-100 transition-opacity duration-300";

// Hover scale
"transition-transform duration-300 hover:scale-hover";

// Selected state
"ring-2 ring-primary ring-offset-1 ring-offset-background";
```

### 2.3 Section Templates

Use these templates as starting points for common section types:

**Template A: Section (content + action)**

```tsx
<section className="space-y-6">
    {/* Section heading */}
    <h2 className="text-lg sm:text-xl font-semibold">{sectionLabel}</h2>

    {/* Asymmetric content layout */}
    <div className="grid lg:grid-cols-[1fr_auto] gap-8 items-start">
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <Icon className="size-5" />
                <h2 className="text-xl font-medium">{title}</h2>
            </div>
            <p className="text-sm text-muted-foreground max-w-lg">{description}</p>
            {/* Optional: feature list, metadata, etc. */}
        </div>
        <div className="flex flex-col sm:flex-row lg:flex-col gap-2">{/* Action buttons */}</div>
    </div>
</section>;
```

**Template B: List Section (items with dividers)**

```tsx
<section className="space-y-4">
    <h3 className="text-lg font-semibold">{sectionLabel}</h3>

    <div className="border border-border/50 rounded-lg overflow-hidden divide-y divide-border/50">
        {items.map((item) => (
            <div key={item.id} className="px-4 py-3 hover:bg-muted/30 transition-colors">
                <div className="text-sm">{item.title}</div>
                <div className="text-xs text-muted-foreground">
                    {item.meta1} <span className="text-muted-foreground/60">·</span> {item.meta2}
                </div>
            </div>
        ))}
    </div>
</section>;
```

**Template C: Grid Section (cards)**

```tsx
<section className="space-y-4">
    <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{sectionLabel}</h3>
        {viewAllLink && (
            <Link className="text-xs text-muted-foreground hover:text-foreground transition-colors">View All</Link>
        )}
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {items.map((item) => (
            <Card key={item.id} {...item} />
        ))}
    </div>
</section>;
```

**Template D: Stat/Info Section (bordered stats)**

```tsx
<section className="space-y-4">
    <h3 className="text-lg font-semibold">{sectionLabel}</h3>

    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat) => (
            <div key={stat.label} className="pl-3 border-l border-border/50">
                <div className="text-xs text-muted-foreground mb-1">{stat.label}</div>
                <div className="text-sm font-medium">{stat.value}</div>
            </div>
        ))}
    </div>
</section>;
```

### 2.4 Card Templates

**Vertical Image Card**

```tsx
<div className="group cursor-pointer">
    <div className="aspect-2/3 relative overflow-hidden bg-muted/30 rounded-lg">
        <img className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-hover" />

        {/* Optional: rank/label badge */}
        <span className="absolute top-2 left-2 text-xs font-medium tabular-nums text-white/90 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded-sm">
            {label}
        </span>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Content revealed on hover */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <h4 className="font-medium text-sm text-white">{title}</h4>
            <span className="text-xs text-white/70">{subtitle}</span>
        </div>
    </div>
</div>;
```

**Horizontal Card (thumbnail + content)**

```tsx
<div className="rounded-lg border border-border/50 overflow-hidden">
    <div className="flex flex-col sm:flex-row">
        {/* Thumbnail */}
        <div className="relative w-full sm:w-48 shrink-0 aspect-video bg-muted/30">
            <img className="object-cover w-full h-full" />
        </div>

        {/* Content */}
        <div className="flex-1 p-4 space-y-2">
            <h4 className="text-sm font-medium">{title}</h4>
            <span className="text-xs text-muted-foreground">
                {meta1} <span className="text-muted-foreground/60">·</span> {meta2}
            </span>
            {description && <p className="text-xs text-muted-foreground line-clamp-2">{description}</p>}
        </div>
    </div>
</div>;
```

**Simple Card (bordered container)**

```tsx
<div className="rounded-lg border border-border/50 p-4 space-y-3 hover:bg-muted/30 transition-colors">
    <div className="flex items-center gap-3">
        <Icon className="size-5 text-primary" />
        <h4 className="text-sm font-medium">{title}</h4>
    </div>
    <p className="text-xs text-muted-foreground">{description}</p>
</div>;
```

### 2.5 Interactive Element Patterns

**Link with Icon:**

```tsx
// Internal navigation
<Link className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
  <Icon className="size-4" />
  {label}
</Link>

// External link
<a href={url} target="_blank" rel="noopener noreferrer"
   className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
  <Icon className="size-4" />
  {label}
  <ArrowUpRight className="size-4 opacity-50" />
</a>
```

**Button Groups:**

```tsx
// Horizontal (responsive to vertical on mobile)
<div className="flex flex-col sm:flex-row gap-2">
  <Button>{primaryAction}</Button>
  <Button variant="outline">{secondaryAction}</Button>
</div>

// Icon button group
<div className="flex items-center gap-1">
  {actions.map(action => (
    <Button key={action.id} variant="ghost" size="icon">
      <action.icon className="size-4" />
    </Button>
  ))}
</div>
```

**Form Field:**

```tsx
<div className="space-y-2">
    <label className="text-xs text-muted-foreground">{label}</label>
    <Input placeholder={placeholder} />
    {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
</div>;
```

### 2.6 Animation Recipes

**Staggered Entrance (for lists/grids):**

```tsx
{
    items.map((item, index) => (
        <div
            key={item.id}
            className="animate-in fade-in-0 slide-in-from-bottom-4"
            style={{
                animationDuration: "600ms",
                animationDelay: `${index * 100}ms`,
                animationFillMode: "backwards",
            }}>
            <ItemComponent {...item} />
        </div>
    ));
}
```

**Hover Slide-Up Reveal:**

```tsx
<div className="group relative overflow-hidden">
    {/* Base content always visible */}
    <div>{baseContent}</div>

    {/* Content revealed on hover */}
    <div className="absolute inset-x-0 bottom-0 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
        {revealContent}
    </div>
</div>;
```

### 2.7 Responsive Patterns

**Typography Scaling:**

```tsx
// Display → Section → Card
"text-3xl sm:text-4xl lg:text-5xl"; // Display
"text-2xl md:text-3xl"; // Section
"text-xl"; // Subsection
"text-sm"; // Card/Body
```

**Layout Shifts:**

```tsx
// Stack on mobile → Grid on desktop
"flex flex-col sm:flex-row";
"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

// Hide/Show based on viewport
"hidden sm:flex"; // Hide on mobile
"flex md:hidden"; // Show only on mobile
```

**Spacing Adaptation:**

```tsx
// Tighter on mobile
"gap-4 sm:gap-6";
"p-4 sm:p-6";
"py-12 md:py-20";
```

---

## 3. Core Component Patterns

These are the fundamental patterns used throughout the design system. Adapt them to your specific use case.

### 3.1 Page Header

Use `PageHeader` (`src/components/layout/page-header.tsx`). Titles stand alone: no icon beside a page or section title.

```tsx
<div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
    </div>
    <div className="h-px bg-border/50" />
</div>;
```

**Key Patterns:**

- Icon uses `text-primary` for visual accent
- `strokeWidth={1.5}` for refined icon appearance
- `size-6` (24px) icon balances with heading size
- Description on second line for clear hierarchy
- Optional action slot for buttons (right-aligned on desktop)

### 3.2 Section Heading

Use `src/components/layout/section-divider.tsx`: a left-aligned `text-lg sm:text-xl font-semibold` `h2`, separated by spacing rather than rules.

### 3.3 Button

Based on shadcn/ui.

#### Variants

| Variant       | Appearance                          | Usage               |
| ------------- | ----------------------------------- | ------------------- |
| `default`     | White (black in light mode)         | Primary actions     |
| `outline`     | Border with transparent background  | Secondary actions   |
| `ghost`       | No border, transparent background   | Tertiary actions    |
| `destructive` | Red background, semantic foreground | Destructive actions |
| `link`        | Underlined text                     | Inline links        |

#### Sizes

| Size      | Height | Padding | Usage             |
| --------- | ------ | ------- | ----------------- |
| `sm`      | 32px   | `px-3`  | Compact contexts  |
| `default` | 36px   | `px-4`  | Standard buttons  |
| `lg`      | 40px   | `px-6`  | Hero CTAs         |
| `icon`    | 36px   | —       | Icon-only buttons |

#### Small Button Pattern

Use standard `size="sm"` for smaller contexts:

```tsx
// Small action button - h-8 (32px)
<Button variant="outline" size="sm">
  <Icon className="size-4" />
  <span>{label}</span>
</Button>

// Icon-only button
<Button variant="ghost" size="icon">
  <Icon className="size-4" />
</Button>
```

#### States

```tsx
// Default
className = "bg-primary text-primary-foreground";

// Hover
className = "hover:bg-primary/90";

// Disabled
className = "disabled:pointer-events-none disabled:opacity-50";

// Focus
className = "focus-ring";
```

#### Button Patterns

```tsx
// Hero CTA
<Button size="lg" className="h-12 px-6 text-sm tracking-wide">
  Open App
  <ArrowRightIcon className="size-4 ml-2" />
</Button>

// Ghost with external indicator
<Button variant="ghost" className="text-muted-foreground">
  Website
  <ArrowUpRightIcon className="size-4 ml-1 opacity-50" />
</Button>

// Branded button (Discord example)
<Button
  variant="outline"
  className="border-[#5865F2]/30 text-[#5865F2] hover:bg-[#5865F2]/10"
>
  Discord
</Button>
```

### 3.4 Badge & Inline Metadata

Prefer inline text with separators over badge components.

#### When to Use Badges

| Use Case                    | Approach                             |
| --------------------------- | ------------------------------------ |
| Ratings                     | Badge component with brand variant   |
| Certifications              | Badge component with outline variant |
| Status indicators           | Inline text with color               |
| Metadata (size, resolution) | Inline text with `·` separators      |
| Genre tags                  | Span with muted background           |

#### Inline Metadata Pattern (Preferred)

```tsx
// Metadata with separators - cleaner than badges
<span className="text-xs text-muted-foreground">
  {resolution} <span className="text-muted-foreground/60">·</span> {size} <span className="text-muted-foreground/60">·</span> {addon}
</span>

// Cached indicator - inline, not badge
<span className="inline-flex items-center gap-1 text-xs tracking-wide text-green-600 dark:text-green-500">
  <Zap className="size-2.5" />
  Cached
</span>
```

#### Badge Component (When Needed)

```tsx
// Certification badge
<Badge variant="outline" className="text-xs px-1.5 py-0 h-5 border-border/50">
  PG-13
</Badge>

// Genre tag (custom span, not Badge)
<span className="text-xs text-muted-foreground px-2.5 py-1 bg-muted/50 rounded-full">
  Action
</span>
```

### 3.5 Vertical Image Card

Displays vertical aspect ratio images with hover interactions.

```tsx
<div className="group relative overflow-hidden transition-transform duration-300 ease-out hover:scale-hover">
    <div className="aspect-2/3 relative overflow-hidden bg-muted/30 rounded-lg">
        <img src={imageUrl} className="object-cover w-full h-full" />

        {/* Optional rank/label badge */}
        {label && (
            <span className="absolute top-2 left-2 text-xs font-medium tabular-nums text-white/90 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded-sm">
                {label}
            </span>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Content on hover */}
        <div className="absolute inset-x-0 bottom-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
            <h4 className="font-medium text-sm text-white">{title}</h4>
            <span className="text-xs text-white/70">{subtitle}</span>
        </div>
    </div>
</div>;
```

**States:**

- Default: artwork only; title, year and rating appear on hover and keyboard focus
- Hover: Scale up (1.03), reveal gradient overlay, slide up content
- Label visible: Zero-padded number or text in top-left ("01", "New")

**Performance Optimization:**

```css
/* Content visibility for virtualization */
[content-visibility:auto]
aspect-2/3  // on the same element, so off-screen cards keep their real height

/* Responsive image sizes */
sizes="(max-width: 640px) 120px, (max-width: 768px) 150px, 180px"
```

### 3.6 Detail Page Hero

`src/features/media/components/media-header.tsx` is the reference for movie and show pages.

- Portrait artwork on portrait screens, landscape artwork otherwise, edge to edge
- Always inside a `dark` wrapper, so it looks the same in light mode
- Order: title logo (`MediaTitle`, falls back to text), facts, actions, overview; credits beside them from `lg`
- The play button says what it will play: the file for a film, the episode for a series (`play-button.tsx`). Take the film's file from `selectBestSource`, the same choice Play makes
- `Rating` shows the IMDb score with its icon where the data has one (title pages, addon catalogs) and the star score otherwise; don't fetch ratings per title for lists
- Missing artwork uses `ArtPlaceholder`: the title on posters, the number on episodes, no text where the title is printed beside it. Never an outside placeholder service
- Credits use `CreditRoll`: role and names meet at a shared axis, one name per line
- From `md`, the app header is transparent over the artwork and turns solid on scroll (`app-header.tsx`). Artwork pulls itself up by `--page-top` and `--header-h`, set in the app layout

### 3.7 Stats with Border Accent

Left-border accent pattern for displaying statistics or key-value pairs.

```tsx
<div className="pl-3 border-l border-border/50">
    <div className="text-xs text-muted-foreground mb-1">{label}</div>
    <div className="text-sm font-medium">{value}</div>
</div>;
```

**Grid Layout:**

```tsx
<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
    {stats.map((stat) => (
        <div key={stat.label} className="pl-3 border-l border-border/50">
            <div className="text-xs text-muted-foreground mb-1">{stat.label}</div>
            <div className="text-sm font-medium">{stat.value}</div>
        </div>
    ))}
</div>;
```

### 3.8 Tab Navigation

Use `Tabs` from `src/components/ui/tabs.tsx`; `variant="line"` gives the underline style. The mobile tab bar shows icons only, in fixed equal slots; one `bg-primary` pill slides to the active tab, and nothing else moves. Holding the Settings tab switches debrid account. Tapping Search while it is open scrolls to the top and focuses the field.

From `md` up, `app-sidebar.tsx` is a fixed icon rail (`w-18`) with the same destinations (`TABS` in `bottom-tab-bar.tsx`), names as tooltips, and the debrid account menu above the avatar.

Phones have no header; Home shows the logo over its hero. `mobile-chrome.tsx` floats a back button over every page that isn't a tab, so pages must not add their own on phones.

```tsx
// Tab button states
<button className={cn(
  "px-3 sm:px-4 py-2 text-xs sm:text-sm tracking-wide transition-all duration-300",
  "border-b-2 -mb-px",
  isActive
    ? "text-foreground border-foreground"
    : "text-muted-foreground border-transparent hover:text-foreground/70 hover:border-border"
)}>
  {tabLabel}
</button>

// Progress dot states (for carousels)
<button className={cn(
  "h-1 rounded-full transition-all duration-300",
  isActive
    ? "w-6 bg-foreground/70"
    : "w-1.5 bg-foreground/20 hover:bg-foreground/40"
)} />
```

### Files

- Closed rows share one height: full name on one line, truncated, then size, status and date. Never rewrite or split a release name
- An opened torrent has a `bg-secondary` header over a `bg-card` file tree
- Actions live in `SelectionBar` (press and hold on phones, checkboxes from `md`) and the right-click menu, not in the row. On phones the bar covers the tab bar
- Yellow marks add, play, transfer progress and selection here

### Settings pages

Each group of settings is a route under `src/app/(auth)/(app)/settings/`, listed in `settings-menu.tsx`. Phones show the menu, then the page; from `md` they sit side by side.

- Build pages from `SettingsPage`, `SettingsSection` and `SettingsRow` (`settings-list.tsx`): label left, control right, saved as soon as it changes
- Say what a setting does, and show its current value in the menu
- Longer forms such as passwords open in a dialog

### 3.9 Search Input

Faux input button that opens search dialog, or actual input field.

```tsx
// Faux input (clickable, opens dialog)
<button className="w-full max-w-xl mx-auto flex items-center gap-3 h-12 px-4 text-sm text-muted-foreground bg-muted/30 hover:bg-muted/50 border border-border/50 rounded-lg transition-colors">
  <SearchIcon className="size-4" />
  <span>{placeholder}</span>
  <kbd className="ml-auto hidden sm:inline-flex h-5 items-center gap-0.5 rounded border border-border/50 bg-muted/50 px-1.5 font-mono text-xs text-muted-foreground">
    <SearchShortcut />
  </kbd>
</button>

// Real input with icon
<div className="relative">
  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
  <Input className="pl-10" placeholder={placeholder} />
</div>
```

### 3.10 Selectable Card

Card with selection state indicator, useful for multi-select interfaces.

```tsx
<div className="group cursor-pointer w-28 sm:w-32 md:w-36 pt-1">
    <div
        className={cn(
            "aspect-2/3 relative overflow-hidden bg-muted/30 rounded-lg transition-all duration-300",
            isSelected ? "ring-2 ring-primary ring-offset-1 ring-offset-background" : "hover:ring-1 hover:ring-border"
        )}>
        <img className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-hover" />

        {/* Always-visible gradient for text legibility */}
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

        {/* Label badge - changes style when selected */}
        <span
            className={cn(
                "absolute top-2.5 left-2.5 text-xs font-medium tabular-nums px-1.5 py-0.5 rounded-sm backdrop-blur-sm",
                isSelected ? "bg-primary text-primary-foreground" : "bg-black/60 text-white/90"
            )}>
            {label}
        </span>

        {/* Bottom info - always visible */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
            <p className="text-xs text-white/90 font-medium">{primaryInfo}</p>
            <p className="text-xs text-white/60">{secondaryInfo}</p>
        </div>
    </div>
</div>;
```

**Key Patterns:**

- `pt-1` on outer container prevents ring clipping
- `ring-offset-1 ring-offset-background` creates visible gap around ring
- Selected state uses `ring-primary` and label switches to `bg-primary`
- Gradient always visible for text readability over images

### 3.11 Horizontal Content Card

Collapsible horizontal card with thumbnail and metadata, useful for list items.

```tsx
<Collapsible>
    <div className="rounded-lg border border-border/50 overflow-hidden">
        <CollapsibleTrigger asChild>
            <button className="w-full text-left group">
                <div className="flex flex-col sm:flex-row">
                    {/* Thumbnail */}
                    <div className="relative w-full sm:w-48 md:w-56 shrink-0 aspect-video bg-muted/30 overflow-hidden">
                        <img className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-hover" />
                        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />

                        {/* Label badge */}
                        <span className="absolute top-2.5 left-2.5 text-xs font-medium tabular-nums text-white/90 bg-black/60 backdrop-blur-sm px-1.5 py-0.5 rounded-sm">
                            {label}
                        </span>

                        {/* Hover action indicator */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <span className="text-xs tracking-wider uppercase text-white bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-sm">
                                {actionLabel}
                            </span>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-4 space-y-2">
                        <h4 className="text-sm font-medium">{title}</h4>
                        <span className="text-xs text-muted-foreground">
                            {meta1} <span className="text-muted-foreground/60">·</span> {meta2}
                        </span>
                        {description && <p className="text-xs text-muted-foreground line-clamp-2">{description}</p>}
                    </div>
                </div>
            </button>
        </CollapsibleTrigger>

        <CollapsibleContent>{/* Expandable content */}</CollapsibleContent>
    </div>
</Collapsible>;
```

### 3.12 List with Actions

Clean list pattern for items with metadata and action buttons.

```tsx
<div className="border border-border/50 rounded-lg overflow-hidden">
    {/* Loading state */}
    {isLoading && (
        <div className="flex items-center justify-center gap-2 px-4 py-3 border-b border-border/50 bg-muted/20">
            <Spinner className="text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{loadingMessage}</span>
        </div>
    )}

    {/* List items */}
    {items.map((item) => (
        <div
            key={item.id}
            className="flex flex-col gap-2 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/30 transition-colors">
            <div className="text-sm">{item.title}</div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                {/* Inline metadata with separators */}
                <span className="text-xs text-muted-foreground">
                    {item.meta1} <span className="text-muted-foreground/60">·</span> {item.meta2}
                    {item.meta3 && (
                        <>
                            {" "}
                            <span className="text-muted-foreground/60">·</span> {item.meta3}
                        </>
                    )}
                </span>
                {/* Action buttons */}
                <div className="flex gap-2 sm:ml-auto">
                    <Button variant="outline" size="sm">
                        <Icon className="size-4" /> {actionLabel}
                    </Button>
                </div>
            </div>
        </div>
    ))}
</div>;
```

**Key Patterns:**

- Inline metadata with `·` separators instead of badges
- Standard small buttons: `size="sm"` (h-8), `size-4` icons
- Subtle borders: `border-border/50`
- Hover state: `hover:bg-muted/30`

### 3.13 Skeleton Loading States

Loading placeholders with pulse animation. Content must replace its skeleton without moving anything:

- Build the skeleton from the same wrapper, padding, gaps and line count as the loaded component; size text lines with the line height (`h-5` for `text-sm`), not the letter height
- A section that loads later shows a skeleton; don't return `null` while loading
- Text that arrives late or may wrap reserves its lines with `min-h-[2lh]`
- `MediaRow` takes a `skeleton` card; give it the same text lines as the real card
- Check on a cold cache with slowed responses that the [layout shift](https://web.dev/articles/cls) is zero on phone and desktop

```tsx
// Basic shapes
<Skeleton className="h-[35vh]" />                    // Large hero area
<Skeleton className="aspect-2/3 rounded-lg" />       // Vertical image (3:4 ratio)
<Skeleton className="aspect-video rounded-lg" />     // Video/horizontal image
<Skeleton className="h-10 w-3/4" />                  // Large text (title)
<Skeleton className="h-4 w-full max-w-2xl" />        // Body text line
<Skeleton className="h-3 w-1/2" />                   // Caption text

// Horizontal card skeleton
<div className="rounded-lg border border-border/50 overflow-hidden">
  <div className="flex flex-col sm:flex-row">
    <Skeleton className="w-full sm:w-48 md:w-56 aspect-video rounded-none" />
    <div className="flex-1 p-4 space-y-3">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <Skeleton className="h-3 w-full" />
    </div>
  </div>
</div>

// List item skeleton
<div className="flex flex-col gap-2 px-4 py-3 border-b border-border/50">
  <Skeleton className="h-4 w-3/4" />
  <div className="flex items-center gap-2">
    <Skeleton className="h-3 w-20" />
    <Skeleton className="h-3 w-16" />
    <Skeleton className="h-3 w-24" />
  </div>
</div>

// Grid of card skeletons
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
  {Array.from({ length: 8 }).map((_, i) => (
    <Skeleton key={i} className="aspect-2/3 rounded-lg" />
  ))}
</div>
```

---

## 4. Layout & Grid

### 4.1 Grid System

**Horizontal Scroll Carousel:**

```tsx
<div className="flex w-max gap-3 pb-4">
    {items.map((item) => (
        <div key={item.id} className="w-28 sm:w-32 md:w-36 shrink-0">
            <Card {...item} />
        </div>
    ))}
</div>;
```

**Responsive Grid:**

```tsx
// 2-6 columns depending on viewport
<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
  {items.map(item => <Card key={item.id} {...item} />)}
</div>

// Fixed 3-column feature grid
<div className="grid md:grid-cols-3 gap-12 md:gap-16">
  {features.map(feature => <Feature key={feature.id} {...feature} />)}
</div>
```

**Detail Page Layout:**

```tsx
// Sidebar + content
<div className="grid md:grid-cols-[180px_1fr] lg:grid-cols-[240px_1fr] gap-6 md:gap-8">
    <aside>{/* Sidebar content */}</aside>
    <main>{/* Main content */}</main>
</div>;
```

**Asymmetric Layout (Content + Actions):**

```tsx
// Content fills space, actions auto-size
<div className="grid lg:grid-cols-[1fr_auto] gap-8 items-start">
    <div className="space-y-4">{/* Main content */}</div>
    <div className="flex flex-col sm:flex-row lg:flex-col gap-2">{/* Action buttons */}</div>
</div>;
```

### 4.2 Section Patterns

**Section with Action:**

```tsx
<section className="space-y-6">
    {/* Section heading */}
    <h2 className="text-lg sm:text-xl font-semibold">{label}</h2>

    {/* Section content with asymmetric layout */}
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

### 4.3 Breakpoints

| Breakpoint | Min Width | Usage                           |
| ---------- | --------- | ------------------------------- |
| `sm`       | 640px     | Mobile landscape, small tablets |
| `md`       | 768px     | Tablets, layout shifts          |
| `lg`       | 1024px    | Desktop, sidebar layouts        |
| `xl`       | 1280px    | Large desktops                  |
| `2xl`      | 1536px    | Ultra-wide displays             |

### 4.4 Container Strategy

**Mobile padding rule:** Never add `px-*` on mobile for private pages. The layout wrapper provides `p-4` (16px). Only add horizontal padding for desktop using `lg:px-6`.

```tsx
// Base padding (private layout wrapper - all authenticated pages inherit this)
<div className="p-4 pt-6">{children}</div>

// Page content sections - desktop padding only
<div className="lg:px-6">{children}</div>  // ✓ correct
<div className="px-4 lg:px-6">{children}</div>  // ✗ wrong - double padding on mobile

// Edge-to-edge scroll on mobile (negates layout p-4)
<ScrollCarousel>
  <ScrollCarouselItem>{content}</ScrollCarouselItem>
</ScrollCarousel>

// Page container (public pages)
<div className="px-6 md:px-12 lg:px-20">
  <div className="max-w-6xl mx-auto">
    {children}
  </div>
</div>
```

**Exceptions (no base padding):**

- File explorer: rows run edge to edge on phones
- Hero carousel - bleeds to screen edges with negative margins

### 4.5 Responsive Patterns

**Typography Scaling:**

```tsx
// Hero title
className = "text-3xl sm:text-4xl lg:text-5xl";

// Section title
className = "text-2xl md:text-3xl";

// Body text
className = "text-sm sm:text-base";
```

**Visibility:**

```tsx
// Hide on mobile
className = "hidden sm:flex";

// Show only on mobile
className = "flex md:hidden";
```

**Spacing Adaptation:**

```tsx
// Section padding
className = "py-20 md:py-32";

// Grid gaps
className = "gap-12 md:gap-16";

// Container padding
className = "px-6 md:px-12 lg:px-20";
```

---

## 5. Interaction Patterns

### 5.1 Transitions

**Duration Scale:**

| Duration | Value          | Usage                      |
| -------- | -------------- | -------------------------- |
| Fast     | `duration-200` | Micro-interactions, hovers |
| Normal   | `duration-300` | Standard transitions       |
| Slow     | `duration-500` | Crossfades, reveals        |

**Easing:**

```css
ease-out         /* Default for most interactions */
transition-all   /* Catch-all for multiple properties */
```

### 5.2 Hover States

**Scale Transforms:**

```tsx
// Media cards
hover: scale - [1.03];

// Subtle scale
hover: scale - 105;
```

**Color Transitions:**

```tsx
// Text links
className = "text-muted-foreground hover:text-foreground transition-colors";

// Backgrounds
className = "bg-muted/30 hover:bg-muted/50 transition-colors";
```

**Opacity Reveals:**

```tsx
// Overlay appear
className = "opacity-0 group-hover:opacity-100 transition-opacity duration-300";

// Slide + fade
className = "translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300";
```

### 5.3 Staggered Entrance Animations

Page load reveals use staggered timing for elegant content appearance.

```tsx
// Staggered fade-in with slide
<div
    className="animate-in fade-in-0 slide-in-from-bottom-4"
    style={{
        animationDuration: "600ms",
        animationDelay: "100ms", // Increment: 0, 100, 200, 300ms
        animationFillMode: "backwards",
    }}>
    {content}
</div>;
```

**Timing Pattern:**

- Element 1: `0ms` delay
- Element 2: `100ms` delay
- Element 3: `200ms` delay
- Element 4: `300ms` delay
- Element 5: `400ms` delay

### 5.4 Media Hero

See `src/features/media/components/hero-carousel.tsx`.

- Wrap artwork-led heroes in `dark`: title logos are mostly white and disappear on light backgrounds
- Landscape: backdrop with the title logo. Portrait: the poster with the same logo, edge to edge on phones (9:14, lower part faded behind the text) and uncropped over a blurred copy from `md` up
- Keep the metadata line to a type icon, year and genres split by hairlines; score and certificate opposite the title
- `animate-hero-progress` is the autoplay timer, so pausing the animation pauses the carousel

### 5.5 Focus States

```tsx
className = "focus-ring"; // controls
className = "outline-none focus-visible:border-ring"; // text fields
```

### 5.6 Haptics

Vibration confirms a change you made, not every touch:

- `selection`: a choice changed. Switches, checkboxes, toggles, tabs, radio and select options are matched by `data-slot` in `src/components/haptics.tsx`; the phone tab bar and row selection call it themselves
- `hold`: a press and hold took effect
- `success` and `error`: played by the toast that reports the result (`src/components/ui/sonner.tsx`)

Call `haptic()` from `src/lib/haptics.ts`, never `navigator.vibrate`: it follows the Vibration setting. Always beside a visible change. Buttons, links and scrolling stay silent. Background: [Apple](https://developer.apple.com/design/human-interface-guidelines/playing-haptics), [Android](https://developer.android.com/develop/ui/views/haptics/haptics-principles).

### 5.7 Loading States

**Pulse Animation:**

```tsx
className = "animate-pulse bg-muted/50";
```

**Skeleton Patterns:**

```tsx
// Match content dimensions
<Skeleton className="aspect-2/3" />      // Vertical image
<Skeleton className="aspect-video" />    // Video shape
<Skeleton className="h-4 w-3/4" />       // Text line
```

---

## 6. UX Rationale

### 6.1 Neutral Interface, One Accent

Posters and backdrops are the content, so the interface stays black, white and grey around them. One accent colour then reads instantly as "rating" or "progress".

### 6.2 Section Headings

Plain semibold headings give a scan line down the left edge. Rules on both sides of a small label made sections harder to find.

### 6.3 Hover Reveal on Cards

**Problem:** Showing all metadata on cards creates visual noise; hiding it reduces discoverability.

**Solution:** Show the image and rating by default; reveal title and metadata on hover with a smooth gradient overlay.

**Result:** Clean browse experience with information available on demand.

### 6.4 Left-Border Accent Stats

**Problem:** Traditional stat displays (cards, boxes) can feel heavy and repetitive.

**Solution:** A simple left border creates visual grouping without enclosure, maintaining the open feel.

**Result:** Stats are clearly delineated but feel lightweight and modern.

### 6.5 Dot Separators

**Problem:** Traditional separators (slashes, pipes) can feel dated or heavy.

**Solution:** Using the middle dot (`·`) in `text-muted-foreground/60` creates subtle, elegant separation.

**Result:** Metadata lines feel refined and easy to scan.

### 6.6 Heading Weight

Page and media titles are bold, section headings semibold and item titles medium. Avoid `font-light`.

---

## 7. Accessibility Considerations

### 7.1 Color Contrast

- All text meets WCAG 2.1 AA requirements
- `text-muted-foreground` tested against both light and dark backgrounds
- Interactive elements have sufficient contrast in all states

### 7.2 Focus Visibility

```tsx
className = "focus-ring";
```

- The outline appears on keyboard navigation only
- 2px, neutral, offset from the control so it stays visible over artwork

### 7.3 Touch Targets

- Minimum 44x44px for interactive elements on mobile
- Buttons use `h-12` (48px) for primary CTAs
- Card hit areas span full card dimensions

### 7.4 Motion Preferences

`globals.css` cuts every animation and transition short under `prefers-reduced-motion`, except `animate-spin`. Components need no handling of their own.

### 7.5 Screen Reader Support

- Semantic HTML structure (`<section>`, `<nav>`, `<main>`)
- Decorative images use `alt=""`
- Interactive elements have accessible names
- Progress indicators use `aria-label`

---

## 8. Implementation Notes

### 8.1 Tailwind Configuration

Tokens, radii and shadows are defined in `src/app/globals.css`.

### 8.2 Animation Timing

```css
/* Collapsible animations */
--animate-collapsible-down: collapsible-down 0.2s ease-out;
--animate-collapsible-up: collapsible-up 0.2s ease-out;

/* Standard transitions */
transition-all duration-300 ease-out
transition-opacity duration-300
transition-colors
```

### 8.3 Z-Index Layering

| Layer    | Z-Index | Usage                         |
| -------- | ------- | ----------------------------- |
| Backdrop | `z-0`   | Background images             |
| Content  | `z-10`  | Primary content, badges       |
| Overlay  | `z-20`  | Hover overlays, progress dots |
| Modal    | `z-50`  | Dialogs, drawers              |
| Toast    | `z-100` | Notifications                 |

### 8.4 Performance Optimizations

**Content Visibility:**

```tsx
className = "aspect-2/3 [content-visibility:auto]";
```

**Image Loading:**

```tsx
loading = "lazy"; // Off-screen images
loading = "eager"; // Above-fold images
unoptimized; // External URLs
```

**Component Memoization:**

```tsx
export const Component = memo(function Component(props) { ... });
```

**Dynamic Imports:**

```tsx
const HeavyComponent = dynamic(
    () => import("@/features/feature/components/heavy-component").then((m) => ({ default: m.HeavyComponent })),
    { loading: () => <Skeleton className="h-64" /> }
);
```

### 8.5 Common Class Patterns

**Section Container:**

```tsx
className = "px-6 py-20 md:px-12 md:py-32 lg:px-20";
```

**Content Wrapper:**

```tsx
className = "max-w-6xl mx-auto";
```

**Label:**

```tsx
className = "text-xs text-muted-foreground";
```

**Subtle Border:**

```tsx
className = "border border-border/50";
```

**Muted Background:**

```tsx
className = "bg-muted/30";
```

**Text Link:**

```tsx
className = "text-muted-foreground hover:text-foreground transition-colors";
```

---

## 9. Component Checklist

When creating new components, ensure:

- [ ] Uses semantic HTML elements
- [ ] Supports dark/light themes via CSS variables
- [ ] Has appropriate focus states for keyboard navigation
- [ ] Follows spacing scale (multiples of 4px)
- [ ] Uses `font-semibold` for section headings, `font-medium` for titles
- [ ] Labels use `text-xs text-muted-foreground`
- [ ] Borders use `border-border/50` for subtle appearance
- [ ] Uses the radius for its role (see [Border Radius](#border-radius))
- [ ] Prefers inline metadata with `·` separators over badge components
- [ ] Standard shadcn button sizes (sm=`h-8`, default=`h-9`, lg=`h-11`)
- [ ] Transitions use `duration-300` for standard animations
- [ ] Includes loading skeleton if data-dependent
- [ ] Memoized if receiving props that rarely change
- [ ] Responsive at all breakpoints (mobile-first)
- [ ] Selected states use `ring-2 ring-primary` with offset
- [ ] `brand` only for ratings, progress and small marks

---

## 10. Project Structure

Where components, hooks and other code belong — feature folders, route-local `_components/`, import rules and naming — is defined in [project-structure.md](./project-structure.md). It links to the Next.js, bulletproof-react and shadcn/ui references it follows.

---

_Design System: Cinema v2.0_
