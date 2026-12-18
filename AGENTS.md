# AGENTS.md

## Execution Mode & Scope
- **Work end-to-end autonomously**: Once a plan or task is clear, implement the full feature, tests, and fixes without pausing mid-way for micro-reviews or artificial PR splits. Leave the app working so the user can test directly in the browser.
- **Flexible branch sizing**: Batching related features/ideas into one 15–25 file branch is fine when convenient — prioritize thorough final self-review and verification over arbitrary file-count caps.
- **Component size**: Keep interactive React components roughly **≤ 250–300 lines**; extract tab panels or sub-sections when a component grows past that (pure static data modules like `lib/nutrition-cues.ts` are exempt).

## Concrete Codebase Map & Invariants
- **Server state** (`hooks/useFoodData.ts`, `hooks/useFoodSummaries.ts`, `hooks/useUserTargets.ts`, `lib/query-keys.ts`): TanStack Query v5 (`staleTime: 60s`) with optimistic updates and atomic rollback.
- **Shared client UI state** (`store/useFoodSelectionStore.ts`): Zustand v5 with `persist` + `skipHydration: true` (rehydrated in `app/components/dashboard/nutrition-dashboard.tsx`).
- **Session isolation**: `lib/clear-user-state.ts` flushes both TanStack Query cache and persisted Zustand storage on sign-out or user switch.
- **Auth & DB security**: `app/layout.tsx` and `lib/supabase/middleware.ts` verify sessions via `supabase.auth.getUser()` (never `getSession()` alone). All tables in `supabase/schema.sql` enforce RLS (`auth.uid() = user_id`), and Guest Demo uses `signInAnonymously()`.
- **Pure domain logic**: Put math/merging helpers in `lib/` (`lib/nutrition-targets.ts`, `lib/food-summary-utils.ts`, `lib/nutrition-totals.ts`, `lib/bmi-utils.ts`, `lib/nutrition-cues.ts`) with Vitest coverage in `__tests__/`.
- **UI & scope**: Dark surfaces `#2e3039` (cards) and `#19191f` (framed tables/pills), calm `/` layout, no `/weights` route (gym tracking lives in the separate `kilo` repo).
- **Local notes**: `tasks/` is excluded via `.git/info/exclude`; never force-add it to git.

## Verification & Self-Review (Before Wrapping Up)
- Fast check after edits: `npx tsc --noEmit && npm run lint && npm test`
- Pre-merge / wrap-up check: `npm run build && npm run test:e2e`
- **Built-in end-of-feature review**: Before finishing a feature/branch, inspect `git diff` yourself for auth/middleware/RLS gaps, optimistic mutation rollback bugs, dead code, and components > 300 lines.

## Roadmap, Planning & Light Nudges
- **What's next**: `tasks/roadmap.md` is the source of truth for prioritized upcoming work. Whenever the user asks *"what's next?"* or seems unsure what to build, read `tasks/roadmap.md` and show a 3–5 line prioritized summary (highest-ROI next feature + optional bundle ideas).
- **Planning**: Use `/plan` for multi-file features, schema changes, or state refactors; keep plans concise (~30–60 lines: exact files, key decisions, what *not* to build, verification commands).
- **Thread & doc nudges**: Briefly nudge to commit and start a **new thread** (or run `/compact`) after completing a branch/feature or around ~15+ heavy turns. When a major feature ships, offer to sync `tasks/interview-prep.md` and `tasks/cheat-sheet.md`.
- **Maintenance**: Keep `AGENTS.md` under 100 lines and periodically audit/remove any stale or conflicting instructions.
