# Design System — DevOps Store

**Edition:** Obsidian × Alabaster (`ed-*` token system)  
**Inspiration:** Apple Keynote hardware restraint × Google Labs editorial motion  
**Applies to:** Home (`/`), Feed Library (`/feed`), Email Access Gate & Modal, Shared Navigation, and Card System.

---

## 1. Visual Philosophy

1. **Monochrome stage, colorful content.** The chrome (backgrounds, hairlines, buttons, navigation, and typography) stays strictly neutral so real product posters, YouTube thumbnails, GitHub cards, and live infrastructure simulations carry all visual energy.
2. **Machined depth over drop-shadows.** Containers use **Double-Bezel** nested enclosures (outer tray + concentric inner core + hairline borders) instead of heavy dark shadows.
3. **Typography carries the hierarchy.** Monumental tight-tracked sans (`Plus Jakarta Sans`) paired with editorial italic serif (`Instrument Serif`) and tabular monospace (`JetBrains Mono`) for indices, counters, and commands.
4. **Fluid, physical motion.** All interactive transitions use `cubic-bezier(0.32, 0.72, 0, 1)` or tuned springs — never `linear` or `ease-in-out` for UI movement.
5. **Single source of truth.** Home (`/`) and Feed (`/feed`) share the exact same CSS variables, fonts, film-grain overlay, and `localStorage.landing_theme` state (`"dark"` | `"light"`).

---

## 2. Color Tokens

Defined on `:root` in [src/index.css](../src/index.css) with `color-scheme: light dark`, `light-dark()`, `prefers-color-scheme` fallbacks, and Forced Colors Mode overrides.

| Token | Light Mode (Alabaster) | Dark Mode (Obsidian) | Usage |
| --- | --- | --- | --- |
| `--ed-bg` | `#F5F5F7` | `#030304` | Primary page canvas |
| `--ed-surface` | `#FFFFFF` | `#0B0B0E` | Cards, sidebar, modals, inputs |
| `--ed-tray` | `rgba(15, 23, 42, 0.04)` | `rgba(255, 255, 255, 0.045)` | Hover fills, outer bezel trays, subtle pills |
| `--ed-ink` | `#0A0A0C` | `#F5F5F7` | Primary text, headings, active icons |
| `--ed-muted` | `#52525B` | `#A1A1AA` | Secondary text, labels, inactive nav items |
| `--ed-line` | `rgba(10, 10, 12, 0.11)` | `rgba(255, 255, 255, 0.11)` | Hairline dividers & card borders |
| `--ed-line-strong` | `rgba(10, 10, 12, 0.24)` | `rgba(255, 255, 255, 0.24)` | Hover/focused borders, pill outlines |
| `--ed-accent` | `#0A0A0C` | `#FFFFFF` | Primary buttons, active sidebar pill, selected badges |
| `--ed-accent-ink` | `#FFFFFF` | `#050507` | Text/icons rendered on `--ed-accent` |
| `--ed-signal` | `#0F766E` | `#5EEAD4` | Sparingly used live dot, focus rings, active accents |

### Dedicated Dark Scopes
- **`.ed-studio-dark`**: Forces OLED Obsidian tokens inside the **Cosmic Hero**, **Hero Aperture Stage**, and **Studio Runbook / AWS Topology** regardless of page theme so white/teal telemetry stays high-contrast.
- **Forced Colors Mode**: Maps all `--ed-*` tokens to system keywords (`Canvas`, `CanvasText`, `GrayText`, `Highlight`, `ButtonText`, `ButtonFace`, `LinkText`).

---

## 3. Typography

Loaded in [src/index.css](../src/index.css):

| Role | Family | Weight / Style | Tracking & Leading |
| --- | --- | --- | --- |
| Primary UI & Display | `Plus Jakarta Sans` | 400–800 | `-0.045em` (hero) / `-0.03em` (section) / `0.98–1.08` leading |
| Editorial Accent | `Instrument Serif` | 400 Italic | `-0.01em` (used for key contrast phrases & page headers) |
| Metadata & Code | `JetBrains Mono` | 400–500 | `0.14em–0.24em` uppercase micro-labels, `tabular-nums` counters |

### Type Scale
- **Hero H1**: `clamp(2.9rem, 8.2vw, 7.2rem)`
- **Section H2**: `text-4xl sm:text-5xl md:text-6xl`
- **Feed Page Title**: `text-3xl sm:text-4xl` (`font-semibold tracking-[-0.035em]`)
- **Card Titles**: `text-[15px]`–`text-base` (`font-semibold tracking-[-0.015em]`)
- **Micro Labels / Badges**: `10px`–`11px` uppercase monospace (`font-mono`)

---

## 4. Layout & Surface Primitives

### Theme Wrapper
Every editorial page wraps its root in:
```tsx
<div data-theme={theme} className="ed-root min-h-screen ...">
  <div className="ed-grain" aria-hidden="true" />
  ...
</div>
```

### Double-Bezel (`.ed-bezel-shell` + `.ed-bezel-core`)
- Outer tray: `background: var(--ed-tray); border: 1px solid var(--ed-line); border-radius: 2rem; padding: 0.45rem;`
- Inner core: `background: var(--ed-surface); border-radius: calc(2rem - 0.45rem);` with subtle top specular highlight (`inset 0 1px 0 rgba(255,255,255,0.14)`).
- Used on the Hero Aperture Stage, Studio Terminal tray, AWS Topology plate, and Email Access card.

### Button-in-Button Pill CTA (`.ed-pill-cta`)
- Full pill (`rounded-full`) filled with `--ed-accent` / `--ed-accent-ink`.
- Trailing arrow icon sits inside a nested circular wrapper (`.ed-pill-cta-icon`) that glides diagonally on hover (`translate3d(2px, -2px, 0) scale(1.06)`).
- Press feedback: `active:scale-[0.97]`.

### Film Grain (`.ed-grain`)
- Fixed `pointer-events: none` SVG noise texture (`opacity: 0.028`, `background-size: 200px 200px`) for physical printed depth with zero scroll repaint cost.

---

## 5. Page Architectures

### Home Page (`/`)
1. **Floating Island Nav** (`FloatingNav.tsx`) — Detached frosted pill (`backdrop-blur: 22px`), 3 quiet anchors (`Index`, `Studio`, `Topology`), theme toggle, `EmailBadge`, pill CTA, and morphing 2-line hamburger with full-screen mobile overlay.
2. **Cosmic Parallax Hero** (`CosmicParallaxBg`) — 3-layer animated starfield, curved luminous horizon glow, Earth arc, rotating italic phrase, dual CTAs, ticker strip, and **Pause sky / Play sky** control.
3. **Scroll Aperture Hardware Stage** (`HeroApertureStage.tsx`) — Scroll-linked `scale`/`y` Double-Bezel frame switching between `CloudTraffic`, `K8sPods`, and `Pipeline` with a **Pause / Play** button.
4. **Swiss Editorial Index** (`EditorialIndex.tsx`) — Full-width hairline rows (`01`–`08`) covering all 14 formats with gliding titles and circular `↗` triggers.
5. **Dark Studio Runbook & AWS Topology** (`StudioRunbook.tsx`) — Double-bezel `Terminal`, copyable hairline `kubectl` rows with checkmark feedback, and `PipelineAnimation` blueprint.
6. **Monumental Sign-off & Architectural Footer**.

### Feed Library (`/feed`)
1. **Theme Parity** — Reads and writes the same `localStorage.landing_theme` key as Home, with a dedicated Light/Dark toggle in both the sidebar footer and mobile header.
2. **Left Editorial Sidebar (`w-[260px]`)** — Flat monochrome surface (`var(--ed-surface)`), hairline right divider (`var(--ed-line)`), grouped collections (`Video`, `Engineering`, `Social`, `Career`), crisp monochrome icons, and tabular monospace count badges. Active tab uses inverted `--ed-accent` / `--ed-accent-ink` pill fill.
3. **Frosted Sticky Top Bar** — Global search pill (across all 13 sections), date filter, starred toggle, mobile `Watch Reels` pill (`< 768px`), and `EmailBadge`.
4. **Responsive Card Grid** — `grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6` with refined hairline cards (`var(--ed-surface)`, `1px solid var(--ed-line)`, subtle hover lift & `--ed-line-strong` border highlight), clean card metadata bar (section chip in global search, complete/bookmark toggles, date), and consistent monochrome action buttons.
5. **Filter Pills & States** — Single-row horizontal scrollable filter pills (active pill uses `--ed-accent` / `--ed-accent-ink`), clean dashed empty state, subtle syncing spinner, and matching Quick Add modal + Toast notifications.

---

## 6. Motion & Accessibility Rules

- **Compositor only:** Animate `transform` and `opacity` exclusively. Never animate layout properties (`width`, `height`, `top`, `left`).
- **Reduced motion:** Every keyframe animation, scroll-driven transform, and pulse dot respects `@media (prefers-reduced-motion: reduce)` and `useReducedMotion()`. Content always defaults to visible final state.
- **Pause/Stop/Hide (WCAG 2.2.2):** Continuous animations (cosmic starfield in Hero, live telemetry in `HeroApertureStage`) expose explicit Pause/Play buttons.
- **Focus visibility:** All interactive elements use `focus-visible:outline-2` with `--ed-signal` and `scroll-padding-top: 6rem` to prevent sticky headers from obscuring focused controls.
- **Transparency fallback:** `.ed-island-nav` falls back to opaque `--ed-surface` under `@media (prefers-reduced-transparency: reduce)`.
- **Blur discipline:** Apply `backdrop-filter` only to fixed/sticky navigation and modal overlays — never on scrolling card lists.
