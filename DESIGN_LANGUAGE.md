# Gram — Design Language & UI System

> Source of truth for visual craft, tokens, layout architecture, iconography, and motion across **Gram** (`nutrition-gym-tracker-v2`).
> Reference this document before building new features or reworking existing views (e.g. `/history` and `/trends`).

---

## 1. Design Philosophy

**Precision instrument meets playful pixel craft.**

- **Calm, high-contrast dark surfaces** let data and macro colors carry the visual hierarchy—no generic SaaS gradients, noisy shadows, or cluttered chrome.
- **Architectural framing**: thin `1px` hairlines (`white/[0.09]`), blocky segmented navbars, and symmetrical geometric curves create structure without heavy card boxes.
- **Crisp pixel iconography**: custom `shapeRendering="crispEdges"` SVG icons give Gram an unmistakable, tactile personality that contrasts cleanly against modern geometric typography.
- **1-click speed first**: primary logging actions happen directly in-place on `/`; deeper editing, portion math, and configuration live in focused sheets/modals.
- **Purposeful motion**: landing page animations invite exploration; authenticated app animations are **faster and quieter**, rewarding real actions (saving a day, hitting 100% of a goal) rather than distracting during daily use.

---

## 2. Color System & Surfaces

### Dark Surfaces (Default Theme)
| Role | Hex / Token | Usage |
| --- | --- | --- |
| **Landing Canvas** | `#0f0f12` | Full-bleed architectural landing page background |
| **App Background** | `hsl(240 12% 11%)` (`--background`) | Authenticated app canvas |
| **App Cards** | `#2e3039` / `hsl(229 11% 20%)` (`--card`) | Primary dashboard panels and elevated surfaces |
| **Framed Tables / Pills** | `#19191f` | Inset tables, food rows, sticky totals pills, flight chips |
| **Landing Inset Tiles** | `#121216` / `#141419` / `#18181f` | Demo CTA button, quick-log rows, tooltips, hover lifts |
| **Structural Hairlines** | `rgba(255, 255, 255, 0.09)` (`border-white/[0.09]`) | Navbar borders, vertical rails, section dividers, grid cells |
| **Interactive Hover Border** | `rgba(255, 255, 255, 0.25)`–`0.35` | Hovered buttons, interactive rows |

### Semantic Macro & Accent Palette
| Meaning | Landing / Pixel Accent | App Chart / Badge Accent | Usage |
| --- | --- | --- | --- |
| **Calories / Energy** | `#FFB000` (Amber) → `#FF7A00` (Orange) → `#FA4B21` (Coral) | `#FF9800` → `#FBBF24` | Calorie gauges, flame icons, sunset waves, warm curves |
| **Protein** | `#38BDF8` (Sky) / `#2563EB`–`#3B82F6` (Royal Azure in logo) | `#2196F3` → `#38BDF8` | Protein gauges, trend line, drumstick icon |
| **Carbs / Goal Hit / Primary CTA** | `#84E83B` (Electric Lime) | `#4CAF50` → `#34D399` / `--primary` | Goal-hit blocks, active focus bars, streak highlights, Save Day |
| **Consistency Heatmap Scale** | `#1a1b20` → `#163826` → `#1d6439` → `#2ea84b` → `#84E83B` | Same 5-step scale | 4×22 consistency matrix & adherence heatmaps |

### Light Mode Support
- App routes support `next-themes` (`defaultTheme="dark"`, `enableSystem`).
- Light surfaces use `#ffffff` background, `#f4f4f5` subtle cards, `border-black/10` hairlines, and `text-emerald-600` for high-contrast green accents.
- The marketing landing page (`/`, signed-out) is intentionally dark-only (`#0f0f12`) for maximum contrast.

---

## 3. Typography & Copy Rules

- **Primary UI Font**: `Inter` (`next/font/google`), clean sans-serif with tight display tracking (`tracking-[-0.04em]`, `leading-[1.03]`) on hero headlines (`text-4xl sm:text-6xl md:text-[72px]`).
- **Instrument / Micro-Labels**: `font-mono` (`text-[10px]`–`text-xs`), uppercase with `tracking-[0.05em]` or `tracking-wider` for navbar segments, section indices (`01 / DAILY ENERGY`), legends, and live status readouts.
- **Tabular Numbers**: Always apply `tabular-nums` to calories, macros, deltas, dates, and streak counts so live updates and hover flips never jitter horizontally.
- **Copy Invariants**:
  - **Never abbreviate protein as `P`** (e.g., write `62g protein`, never `62g P`).
  - Keep micro-copy crisp and action-oriented (`1-Click Log`, `Save Day`, `Goal Hit`, `7-Day Macro Cadence`).

---

## 4. Pixel Iconography & Brand Mark

All custom icons live in [`app/components/pixel-icons.tsx`](./app/components/pixel-icons.tsx) and [`app/components/brand-mark.tsx`](./app/components/brand-mark.tsx).

### Construction Rules
- **Grid**: Integer `<rect>` primitives on small integer `viewBox` grids (`9×9`, `10×10`, `10×11`, `10×12`).
- **Crispness**: Always set `style={{ shapeRendering: 'crispEdges' }}` and `aria-hidden="true"` on decorative SVGs.
- **Palette**: Multi-tone shaded pixels (highlight + midtone + shadow) drawn from the semantic palette (`#2563EB`/`#3B82F6`, `#38BDF8`, `#84E83B`, `#FFB000`, `#FF7A00`, `#FA4B21`, `#FFF3B0`).
- **Brand Mark (`PixelBoltIcon`)**: Active preset `custom-a-flush` with `royal-azure` palette (blue top → green center → orange → coral-red tip). On hover, lifts `-translate-y-0.5 scale-110` with a lime drop-shadow and reveals a 5×5 `PixelSparkle`.
- **Standard UI Chrome** (close `X`, chevrons, menu, spinners): Use `lucide-react` at small stroke sizes so pixel icons stay special and recognizable as domain signifiers (bolt, flame, protein, carbs, target, scale, bowl, calendar, trophy, bars, sun/moon).

---

## 5. Architectural Layout & Structural Lines

### Landing Page (`app/components/landing/`)
1. **Blocky Segmented Navbar (`h-12`, `max-w-[1360px]`)**:
   - Full-bleed bottom hairline (`border-b border-white/[0.09]`).
   - Sharp vertical cell dividers (`border-r` / `border-l border-white/[0.09]`), mono uppercase links, no rounded pill wrapper.
2. **Continuous Vertical Architectural Rails**:
   - On desktop (`min-[1100px]`), two continuous `1px` vertical rails (`left-[152px]` and `right-[144px]`) extend seamlessly from the navbar down through the hero to the capability strip.
3. **Symmetrical Corner Curves**:
   - Top-left warm orange quadratic curve (`rgba(255,138,0,0.28)`) aligned to the navbar's `248px` divider, extending full-bleed left.
   - Bottom-right lime quadratic curve (`rgba(132,232,59,0.26)`) aligned to the `80%` capability divider, extending full-bleed right.
   - Both use `vectorEffect="non-scaling-stroke"` so stroke width stays a razor-sharp `1px`.
4. **Hero Centerpiece**:
   - Giant display headline with inline pulsing `PixelBoltIcon`, borderless floating mini-charts (left protein sparkline, right breathing macro columns), dark pill CTA (`Try Live Demo · Guest account`), and the interactive **7-Day Macro Cadence** stacked-block equalizer.
5. **5-Cell Capability Strip**:
   - Full-bleed top hairline, 5 equal cells separated by `1px` borders. Each cell flips once on load from subtitle text to a live animated mini-widget (and flips back on hover).
6. **2×2 Numbered Showcase Grid (`01 /` – `04 /`)**:
   - Asymmetric 5/7 and 7/5 column splits (`md:grid-cols-12`) separated by `1px` hairlines—no outer card shadows or gaps.
   - `01 / Daily Energy` (semi-arc gauge + radial breathing ticks + flip metrics + sparkle burst)
   - `02 / Consistency Streak` (4×22 pixel matrix + diagonal sweep + streak badge spotlight)
   - `03 / 7-Day Protein Trend` (area line chart + dashed target line + magnetic crosshair + square pixel nodes)
   - `04 / Quick-Logged Meals` (1-click interactive rows with left `#84E83B` accent bar + `+1` flash)
7. **Brand Horizon Footer**:
   - Floating giant `PixelBoltIcon` with twinkling pixel sparkles above 5 layered, horizontally rolling sunset-orange SVG waves (`#23232c`, `#FACC15`, `#FFB000`, `#FF7A00`, `#EA580C`, `#C2410C`) with pixel macro sprites riding the wave crests.

### Authenticated Main Dashboard (`/`)
- **Navbar (`min-h-[46px]`, `max-w-7xl`) — Strict 4-Column Rail Alignment Invariant**:
  - On `xl`, the navbar MUST use `xl:grid xl:grid-cols-4` matching the 4-column KPI strip below (`01 / CALORIES`, `02 / PROTEIN`, `03 / CARBS`, `04 / BUDGET`).
  - **Left rail (25% / end of Col 1)**: The right vertical border of `TRENDS` MUST align pixel-for-pixel with the vertical divider between `01 / CALORIES` and `02 / PROTEIN`.
  - **Right rail (75% / end of Col 3 = start of Col 4)**: The vertical divider entering Col 4 MUST align pixel-for-pixel with the vertical divider between `03 / CARBS` and `04 / BUDGET`.
  - **Guest / Demo Mode**: Col 2–3 right-aligns `NavbarMomentum` (`7D` + `PROTEIN X/Y HIT`); Col 4 holds `DEMO MODE | CREATE ACCOUNT | Profile | Theme`.
  - **Regular (non-demo) account**: Col 4 replaces `DEMO MODE` + `CREATE ACCOUNT` with `NavbarMomentum` (`7D` + `PROTEIN X/Y HIT`, or `NavbarTargetsCta` if no targets saved) directly left of `Profile | Theme`. Col 2–3 remains empty while keeping its `xl:border-r` rail intact.
  - **Icon buttons (Profile & Theme)**: Use `border-l` only (never `border-y` or `border-r`) — watch out for `Button` base `border` + `dark:border-*` which overrides `border-transparent` on all four sides.
- **Two-Column Split Layout** (`app/components/dashboard/nutrition-dashboard.tsx`):
  - **Left Panel (`Foods | Meals`)**: Search/sort toolbar, grid or compact list table (`#19191f`), 1-click `+` logging, and `FoodDetailSheet` / `EditFoodForm` / `EditMealModal` for deeper edits.
  - **Right Panel**: `ProgressMetricsCard` (3 semi-circular gradient gauges for Calories, Protein, Carbs with soft glow layer), `BMIDailyGoals`, `SelectedFoodList` (live today log + Save Meal + Save Day), and `RemainingMacroCoach` ("What fits right now?").
  - **Mobile**: `StickyTotalsBar` pins live totals and quick Save Day access to the bottom of the viewport.

---

## 6. Motion & Micro-Interaction Grammar

All keyframes live in [`app/globals.css`](./app/globals.css) and are wrapped in `@media (prefers-reduced-motion: reduce)` disable rules.

| Pattern | Timing & Easing | Where Used |
| --- | --- | --- |
| **Spring / Precision Ease** | `cubic-bezier(0.22, 1, 0.36, 1)` (`300–650ms`) | Arc sweeps, gauge fills, flip metrics, save flight, card arrival |
| **Step / Pixel Flicker** | `steps(2, end)` (`1.15–1.6s`) | `PixelFlameIcon` flicker, `PixelBowlIcon` rising steam |
| **Hover Focus & Accent Bar** | `150–200ms ease-out` | Left `2.5px` `#84E83B` bar + subtle `translate-x-[3px]` lift on rows |
| **Diagonal Matrix Sweep** | `380ms` + `(col + row * 1.6) * 24–32ms` | Consistency heatmap reveal (initial mount only) |
| **Save Flight (`SaveFlightOverlay`)** | Web Animations API (`520ms` parabolic arc) | Flying saved-day card from dashboard to History nav item |
| **Goal-Hit Sparkle Burst** | One-shot `920ms` (`animate-gram-sparkle-burst`) | Crossing 100% of a daily target (never spammed on every click) |

### App vs. Landing Motion Rules
- **No scroll-blocking `IntersectionObserver` delays on `/`** — dashboard controls must be interactive immediately.
- **Never re-trigger entrance sweeps** on refetches, filter changes, or pagination.
- Keep live edit transitions snappy (`150–250ms`).

---

## 7. Implementation Guardrails

- Keep interactive React components roughly **≤ 250–300 lines**; extract cards, tab panels, and reusable visual primitives (e.g. `PixelSparkle`, `FlipMetric`, gauge components) early.
- Keep math and formatting logic in pure `lib/` modules with Vitest coverage—UI components should stay declarative and thin.
- Maintain WCAG contrast in both dark and light modes, keyboard focus rings (`focus-visible:ring-1 focus-visible:ring-[#84E83B]/50`), and `aria-label` / `aria-hidden` hygiene on decorative SVGs.
