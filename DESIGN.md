# GymTracker – Design System

This file is the single source of truth for the frontend's look and behavior.
Every new screen or component follows it. If something isn't covered here,
decide once, then add it to this file.

## Principles
1. **Data first.** Weights, reps and progress are the content. Decoration never
   competes with numbers.
2. **Dark and calm.** Black surfaces, one accent color (gold). Gold means
   "primary action" or "achievement", nothing else.
3. **Fast to use mid-workout.** Big tap targets, minimal typing, the next action is
   always obvious. Logging a set should take two taps.
4. **Phone and desktop are equal.** Phone is for logging in the gym, desktop is for
   reviewing stats. Both get a layout designed for them, not a stretched version.
5. **Consistent over clever.** Reuse existing components before creating new ones.

## Color

Dark mode only. No light theme.

### Surfaces (layered from back to front)
| Token | Hex | Use |
|---|---|---|
| `bg` | `#0A0A0A` | App background |
| `surface-1` | `#141414` | Cards, panels |
| `surface-2` | `#1C1C1C` | Inputs, nested elements, hovered rows |
| `surface-3` | `#262626` | Pressed states, active nav item background |
| `border` | `#2A2A2A` | Default hairline borders |
| `border-strong` | `#3A3A3A` | Hover/focus borders, dividers that must be visible |

Depth comes from these surface steps, not from shadows. No drop shadows, no
gradients, no blur.

### Text
| Token | Hex | Use |
|---|---|---|
| `text-primary` | `#F5F5F5` | Headings, numbers, main content |
| `text-secondary` | `#A3A3A3` | Labels, secondary info |
| `text-muted` | `#737373` | Hints, placeholders, timestamps only (never body text) |

### Accent: gold
| Token | Hex | Use |
|---|---|---|
| `gold` | `#F5C542` | Primary buttons, active states, PR highlights, main chart series |
| `gold-hover` | `#DDB13B` | Hover/pressed on gold elements |
| `gold-subtle` | `rgba(245, 197, 66, 0.12)` | Background tint for selected items, PR badges |
| `on-gold` | `#0A0A0A` | Text and icons on gold backgrounds (always black, never white) |

Gold is used sparingly: at most one primary gold button per screen.

### Chart colors
| Token | Hex | Use |
|---|---|---|
| `chart-1` | `#F5C542` (gold) | First series, always squat when lifts are compared |
| `chart-2` | `#E5E5E5` (white) | Second series, always bench |
| `chart-3` | `#C8553D` (warm red) | Third series, always deadlift |
| `chart-bar` | `#3A3A3A` | Default bar color in bar charts |

### Functional colors
| Token | Hex | Use |
|---|---|---|
| `success` | `#4ADE80` | Completed set checkmark, saved confirmation |
| `danger` | `#F87171` | Delete, errors, failed reps |
| `danger-subtle` | `rgba(248, 113, 113, 0.12)` | Error message backgrounds |

Rules:
- Chart colors are only for charts. Green is only for "done/completed".
  `danger` is only for destructive actions and errors, always with an icon or text,
  so it never gets confused with the warm red chart color.
- Never use color as the only signal. Pair with an icon or text
  (e.g. checkmark + green, warning icon + red).

## Typography

Fonts: **Geist** for all UI text, **Geist Mono** for numbers that should line up
(weights, reps, timers, tables, stats).

| Style | Size / line height | Weight | Use |
|---|---|---|---|
| Display | 32 / 40 | 600 | Big stats (e.g. current 1RM on the progress page) |
| H1 | 24 / 32 | 600 | Page titles |
| H2 | 18 / 28 | 600 | Section and card titles |
| Body | 16 / 24 | 400 | Default text |
| Small | 14 / 20 | 400 | Labels, secondary info |
| Caption | 12 / 16 | 500 | Badges, chart axes, timestamps |

Rules:
- Sentence case everywhere ("Log workout", not "Log Workout" or "LOG WORKOUT").
- Numbers in Geist Mono with tabular figures, so columns line up.
- Units are smaller and secondary: **140** `kg` (number in text-primary, unit in
  text-secondary, small size).

## Spacing and layout

Base unit: 4px. Use only these steps: 4, 8, 12, 16, 24, 32, 48, 64.

- Card padding: 16 (phone), 24 (desktop)
- Gap between cards: 12 (phone), 16 (desktop)
- Page padding: 16 (phone), 32 (desktop)
- Minimum tap target: 44 × 44 px

### Breakpoints
- **Phone:** < 768px. Single column, bottom tab bar.
- **Desktop:** ≥ 1024px. Left sidebar, content max width 1200px, stats in a grid.
- Tablet (768–1023px) uses the phone layout with wider cards.

## Shape
- Cards and panels: radius **12px**
- Buttons and inputs: radius **10px**
- Chips, tags, badges: fully rounded (pill)
- Modals/sheets: radius **16px** (bottom sheets on phone: top corners only)

## Iconography
- Lucide icons (shipped with shadcn), outline style, stroke width 1.75.
- Sizes: 20px in buttons and lists, 24px in navigation.
- Icons inherit text color. Gold icons only for active nav items and PRs.

## Components

### Buttons
| Variant | Look | Use |
|---|---|---|
| Primary | Gold background, black text | The one main action per screen ("Finish workout", "Add set") |
| Secondary | `surface-2` background, `text-primary`, `border` | Other actions |
| Ghost | Transparent, `text-secondary`, hover `surface-2` | Low-priority actions, icon buttons |
| Destructive | Transparent, `danger` text; filled `danger` only in confirm dialogs | Delete |

Height 44px (phone) / 40px (desktop). Destructive actions always need a confirm step.

### Inputs
- `surface-2` background, `border`, radius 10px, height 44px.
- Focus: `gold` 1px border plus 2px `gold-subtle` ring.
- Number inputs (weight, reps, RIR) use Geist Mono, large size (18px), with
  +/− steppers on phone. Weight steps: 2.5 kg; reps and RIR steps: 1.

### Cards
- `surface-1`, 1px `border`, radius 12px. No shadows.
- Card title in H2, optional action (ghost icon button) top right.

### Set row (core component)
One row per set in a workout:
`Set # | previous (muted) | weight | reps | RIR | ✓`
- Warm-up sets show a "W" badge instead of the number and use `text-secondary`.
- Completed set: checkmark turns `success`, row background `surface-2`.
- New PR: small gold "PR" badge (pill, `gold-subtle` background, gold text).

### Rest timer
- Starts automatically after a set is checked off.
- Phone: sticky bar above the tab bar. Desktop: card in the right column.
- Big countdown in Geist Mono (Display size), thin progress bar in gold.
- Buttons: −15s, +15s, Skip. Vibration/sound when it ends.
- Last 10 seconds: countdown turns gold.

### Plate calculator
- Input: target weight. Output: plates per side as horizontal bars, largest first,
  each labeled (25, 20, 15, 10, 5, 2.5, 1.25 kg). Bar weight default 20 kg.
- Bars use `surface-3` with `text-primary` labels; no rainbow plate colors.

### Charts
- Library: Recharts (shadcn chart components).
- Single-lift charts: one line in `chart-1` (gold), regardless of the lift.
- Comparing the three lifts: squat `chart-1`, bench `chart-2`, deadlift `chart-3`.
  Color follows the lift, never its rank, and never changes when filtering.
- Previous period ("last month"): same color as the current line, dashed and at
  50% opacity, drawn behind the current line.
- Bar charts: all bars `chart-bar` (gray); only the current/highlighted bar is gold.
  This keeps gold special.
- Line width 2px, round caps. Grid lines: `border`, axis labels: Caption style in
  `text-muted`. No vertical grid lines on time axes.
- No 3D, no gradients, no area fills stronger than 15% opacity.
- Tooltips: `surface-2` background, 1px `border-strong`, values in Geist Mono.

### Navigation
- Phone: bottom tab bar with 4 items: Workout, History, Progress, Profile.
  Active item: gold icon + label; inactive: `text-muted`.
- Desktop: left sidebar (240px) with the same 4 items, active item `surface-3`
  background with gold icon.

### Empty, loading and error states
- Empty: short sentence plus one primary action ("No workouts yet." + "Start workout").
- Loading: skeleton blocks in `surface-2`, no spinners for content areas.
- Errors: inline, `danger-subtle` background, `danger` icon and text, with a retry action.

## Motion
- Durations: 150ms (hover, press), 250ms (sheets, dialogs).
- Easing: ease-out. Respect `prefers-reduced-motion`.
- No decorative animation. Motion only confirms an action or shows a state change.

## Content and copy
- Language: English. Units: kg (lb not supported for now).
- Short, direct labels: "Add set", "Finish workout", "Delete exercise?".
- Numbers: 1 decimal max for weights (102.5), no decimals for reps and RIR.
- Dates: "Mon, 30 Nov" in lists, "30 Nov 2026" in details.

## Accessibility
- Text contrast at least 4.5:1 (`text-muted` only for non-essential hints).
- Visible focus state on every interactive element (gold ring).
- All icon-only buttons have an `aria-label`.

## Implementation (shadcn / Tailwind v4)
Define the tokens once as CSS variables in `src/index.css` and expose them to
Tailwind in the `@theme inline` block of the same file (Tailwind v4 has no
`tailwind.config`). Never hardcode hex values in components.

```css
:root {
  --bg: #0A0A0A;
  --surface-1: #141414;
  --surface-2: #1C1C1C;
  --surface-3: #262626;
  --border: #2A2A2A;
  --border-strong: #3A3A3A;
  --text-primary: #F5F5F5;
  --text-secondary: #A3A3A3;
  --text-muted: #737373;
  --gold: #F5C542;
  --gold-hover: #DDB13B;
  --gold-subtle: rgba(245, 197, 66, 0.12);
  --on-gold: #0A0A0A;
  --chart-1: #F5C542;
  --chart-2: #E5E5E5;
  --chart-3: #C8553D;
  --chart-bar: #3A3A3A;
  --success: #4ADE80;
  --danger: #F87171;
  --danger-subtle: rgba(248, 113, 113, 0.12);
  --radius-card: 12px;
  --radius-control: 10px;
}
```

Map shadcn's variables to these: `background` → `bg`, `card` → `surface-1`,
`input` → `surface-2`, `primary` → `gold`, `primary-foreground` → `on-gold`,
`destructive` → `danger`, `border` → `border`, `ring` → `gold`.

Tailwind class names follow the token names: `bg-surface-1`, `text-gold`,
`border-border-strong`, `rounded-card`, `rounded-control`. Text colors use
`text-fg`, `text-fg-secondary` and `text-fg-muted` to avoid `text-text-*`.
Numbers use `font-mono tabular-nums`.
