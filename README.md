# Nutrition Tracker

A full-stack daily macro & nutrition tracking web application built with **Next.js 14 (App Router)**, **TypeScript**, **TanStack Query**, **Zustand**, **Tailwind CSS**, **Recharts**, and **Supabase (Auth + PostgreSQL RLS)**.

**[Live Demo → nutrition-gym-tracker-v2.vercel.app](https://nutrition-gym-tracker-v2.vercel.app/)**

> **Instant 1-Click Guest Demo:** Open the live site and click **Try Live Demo** (no signup required). You'll sign in anonymously via Supabase Auth and land on a populated dashboard pre-seeded with 19 default foods, 6 days of realistic food history, and personalized Mifflin-St Jeor daily targets.

---

## Shipped Features

- **Minimalist Pre-Login & Auth Flow**: Pure-dark obsidian landing page with interactive semi-circle macro preview and 1-click anonymous guest sign-in, plus matching `/login`, `/register`, `/forgot-password`, and `/reset-password` flows (with password visibility toggles and anti-enumeration UX).
- **1-Click Food Logging & Live Macro Totals**: Browse foods in **Gallery** or **List** view, search by name, sort by **High Protein**, **Low Cal**, **High Cal**, **High Carbs**, or **Low Carb**, add/delete custom foods, and watch the sticky live totals bar and macro progress rings update in real time.
- **Same-Day Merging & Daily History**: Save today's logged foods into a daily summary — saving multiple times on the same day automatically merges overlapping and new foods into today's single summary with animated progress rings and a detailed modal breakdown.
- **Mifflin-St Jeor Target & BMI Calculator**: Calculate daily calories, protein, carbs, and BMI using biological sex, height, weight (Metric or Imperial), optional age, activity level, and fitness goal (*Build Muscle*, *Lose Weight*, *Maintain*). Access via the compact click-to-expand **Daily Goals** card or **My Account → Macro & BMI Goals**.
- **Protein History Trend Chart**: Interactive paginated 7-day Recharts line chart anchored to your daily protein target reference line, plus contextual hover/focus macro tooltips across the dashboard.

---

## Architecture & Technical Decisions

### 1. Auth & Zero-Flash SSR Gating
- Uses `@supabase/ssr` with server-side JWT verification (`supabase.auth.getUser()`) in [`lib/supabase/middleware.ts`](./lib/supabase/middleware.ts) and [`app/layout.tsx`](./app/layout.tsx) rather than trusting client-side `getSession()` alone.
- Unauthenticated visitors to `/` receive the SSR landing page immediately with zero redirect or blank flash; authenticated users render the dashboard directly.
- Registration and password reset return neutral status messages to prevent account enumeration.

### 2. Server State vs. Client State Split
- **TanStack Query** ([`hooks/useFoodData.ts`](./hooks/useFoodData.ts), [`hooks/useFoodSummaries.ts`](./hooks/useFoodSummaries.ts), [`hooks/useUserTargets.ts`](./hooks/useUserTargets.ts)) manages all Supabase server state with shared query keys ([`lib/query-keys.ts`](./lib/query-keys.ts)) and optimistic mutations with atomic rollback on error.
- **Zustand** ([`store/useFoodSelectionStore.ts`](./store/useFoodSelectionStore.ts)) manages the active day's food selection using SSR-safe manual `persist` rehydration (`skipHydration: true`).
- **Session Isolation**: Switching accounts or signing out calls [`clearUserClientState`](./lib/clear-user-state.ts) to flush both the TanStack Query cache and persisted Zustand storage.

### 3. Database Security & Schema
- All user data lives in PostgreSQL (`foods`, `food_summaries`, `user_targets`) with **Row Level Security (RLS)** enabled enforcing `auth.uid() = user_id` for both registered and anonymous guest sessions.
- Full DDL, constraints, indexes, and RLS policies are documented in [`supabase/schema.sql`](./supabase/schema.sql).

### 4. Testing Architecture (Unit, Hook, Component & E2E)
- **Vitest + React Testing Library** (`__tests__/`): covers pure domain logic ([`lib/nutrition-targets.ts`](./lib/nutrition-targets.ts), [`lib/bmi-utils.ts`](./lib/bmi-utils.ts), [`lib/food-summary-utils.ts`](./lib/food-summary-utils.ts), [`lib/nutrition-totals.ts`](./lib/nutrition-totals.ts), [`lib/auth-errors.ts`](./lib/auth-errors.ts), [`lib/guest-demo-seed.ts`](./lib/guest-demo-seed.ts), [`lib/nutrition-cues.ts`](./lib/nutrition-cues.ts)), Next.js SSR middleware ([`lib/supabase/middleware.ts`](./lib/supabase/middleware.ts)), session isolation & Zustand stores ([`app/context/AuthContext.tsx`](./app/context/AuthContext.tsx), [`lib/clear-user-state.ts`](./lib/clear-user-state.ts), [`store/useFoodSelectionStore.ts`](./store/useFoodSelectionStore.ts)), all TanStack Query hooks (`useFoodData`, `useFoodSummaries`, `useUserTargets`), and interactive flows (`AuthForm`, `BMITargetsManager`, `FoodList`, `AddFoodModal`).
- **Playwright E2E** (`e2e/`): runs full-stack browser journeys against an isolated `.next-e2e` production build and an in-memory local mock Supabase GoTrue + PostgREST server ([`e2e/mock-supabase-server.mjs`](./e2e/mock-supabase-server.mjs)), covering guest demo onboarding, auth & middleware redirects, cross-user logout isolation, food logging + same-day summary merging, mobile `375px` layout, target calculation persistence, and trend charts.

---

## Tech Stack

- **Framework:** Next.js 14 (App Router), React 18, TypeScript (strict)
- **State & Data:** TanStack Query v5, Zustand v5, React Hook Form
- **Backend & Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL + RLS)
- **Styling & UI:** Tailwind CSS, Radix UI primitives (`shadcn/ui`), Lucide Icons, Recharts
- **Testing & CI:** Vitest, React Testing Library, Playwright, ESLint, GitHub Actions ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml))

---

## Local Setup

### Prerequisites
- Node.js 22+
- A [Supabase](https://supabase.com/) project with **Anonymous Sign-Ins** enabled (for the guest demo flow)

### Steps

1. **Clone & install dependencies**
   ```bash
   git clone https://github.com/Vasil1001/nutrition-gym-tracker-v2.git
   cd nutrition-gym-tracker-v2
   npm ci
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from your Supabase project settings.

3. **Apply the database schema & RLS policies**
   Run [`supabase/schema.sql`](./supabase/schema.sql) in your Supabase SQL Editor.

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Scripts & Quality Checks

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npx tsc --noEmit` | Run strict TypeScript typechecking |
| `npm run lint` | Run Next.js + Tailwind ESLint checks |
| `npm test` | Run Vitest unit, hook & component test suite |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Run Playwright full-stack E2E suite (isolated `.next-e2e` build + mock Supabase) |
| `npm run test:e2e:ui` | Open Playwright interactive UI test runner |
| `npm run build` | Build production bundle |

GitHub Actions ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)) automatically runs `tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, and `npm run test:e2e` on every push to `main` and every pull request.

## License

MIT
