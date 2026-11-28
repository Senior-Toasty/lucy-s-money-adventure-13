# LUCY — Implementation Progress

> Permanent progress tracker. Updated after every meaningful milestone.
> Legend: `[x]` done & verified · `[~]` in progress · `[ ]` pending · `[!]` blocked

**Baseline commit at audit:** `56db995` ("test"), branch `main`
**Last updated:** 2026-11-28 (Phase 1 client work done & verified; backend decision pending)

---

## 1. Project objective

Evolve the existing Lucy app (Vite + React + TS + Tailwind/shadcn + Capacitor + Supabase)
into a **savings-first, gamified, highly customizable** companion:

- personalised savings goals with animated circular progress
- accurate contribution / withdrawal ledger
- XP, levels, coins, streaks, achievements, challenges
- deep but cohesive theming/customisation
- savings-centric dashboard
- preserved transaction / budget / analytics functionality
- no fake features, no placeholder buttons, no double-counted money

---

## 2. Current development phase

**Phase 0 — Audit: COMPLETE.**
**Phase 1 — Reliable savings data architecture: IN PROGRESS (client foundations done; DB work blocked).**

The repository audit is finished. Backend-independent work has started:
decimal-safe money helpers, clamped circular progress, goal create/edit/archive UX,
duplicate background removal and reduced-motion support. The single blocking question
is still the **dead Supabase backend** (see §7, B-01). Two viable paths are documented
in HANDOFF.md §11; a decision is required before schema/RPC work starts.

---

## 3. Audit — what the existing app already does

### Working foundations (to preserve)
- [x] Vite 5 + React 18 + TypeScript + Tailwind 3 + shadcn/ui component library
- [x] Supabase email/password auth (`useAuth`) with session persistence
- [x] Profile row auto-created on signup via DB trigger
- [x] Row Level Security on all user tables
- [x] Transaction CRUD hooks + add-transaction bottom sheet (create only in UI)
- [x] Budget data model + derived spend/percentage logic in `useBudgets`
- [x] Goal create + contribute (add-only) in `useGoals` / Goals page
- [x] XP/level math (`getLevelInfo`) + level titles
- [x] Streak + daily reward claim with `UNIQUE(user_id, claim_date)` guard
- [x] Achievement definitions (32 seeded) + checker + toast UI
- [x] Theme system: CSS variables, 54 working theme classes, particle backgrounds
- [x] Power-up shop (buy/activate) backed by DB tables
- [x] Onboarding flow (name, currency, theme)
- [x] JSON data export (profile, transactions, budgets, goals)
- [x] Capacitor Android wrapper + GitHub Actions build workflows (web build valid)

### Incomplete / partially wired
- [~] Challenges: table + hook exist, but **nothing ever creates a challenge row** and
      **progress is never updated** → screen is permanently empty.
- [~] Budgets: hook exists, **no UI to create/edit/delete budgets anywhere**.
- [~] Achievements: several condition types never evaluate correctly (see B-04…B-07).
- [~] Celebration overlay (`triggerCelebration`) is never called → dead feature.
- [~] Power-ups: multiplier helpers exist, but only 2x XP is actually applied (transactions).
- [~] `PremiumXpBar` is unused; `XpProgressBar` is used instead.
- [~] Settings notification switches are **local state only**, not persisted.
- [~] Goal contributions are stored but never displayed; no withdrawal support.

---

## 4. Audit — known bugs and architectural problems

### Blockers
- [!] **B-01 Supabase project is dead.** `lrnemomfeoxavjmlkhxa.supabase.co` does not
      resolve in DNS; REST/auth calls fail. The app cannot log in or persist data.
- [!] **B-02 No dependency install / no verification run yet.** `node_modules` was absent;
      `npm install` is running. No test/lint/typecheck/build has been executed at audit time.

### Financial correctness
- [~] **B-03 Goal balance is duplicated and not transactional.** RPCs now derive the cached
      balance from the ledger in one transaction; client is wired but migration not applied yet.
- [~] **B-04 Deleting a goal cascades away its contribution history.** UI now archives instead
      of deleting; prepared migration changes the FK to `RESTRICT`.
- [ ] **B-05 Float money math.** DECIMAL(15,2) in Postgres, but every calculation is JS
      `Number` + `parseFloat` + `toLocaleString`. Needs integer-minor-unit (cents) handling.
- [ ] **B-06 Transaction list is capped at 100 rows** (`useTransactions().limit(100)`), and
      totals/analytics are derived from that capped list → income/expense/balance and charts
      become wrong after 100 transactions.
- [ ] **B-07 Savings vs spending are not separated.** No concept of a "savings transfer";
      contributions never touch `transactions`, so the dashboard cannot distinguish
      money moved to savings from money spent. (Required by the brief.)

### Gamification
- [~] **B-08 Stale-closure XP/coin loss.** Client now calls atomic SQL functions
      (`award_profile_rewards`, `spend_coins`) instead of read-modify-write, but the migration
      is not applied until the backend decision is made.
- [~] **B-09 Achievement condition mismatch.** Checker now handles both `savings_total` and
      `total_saved`, comparing integer cents. Pending backend/verification.
- [ ] **B-10 `coins_earned` uses current coin balance**, not lifetime earned → wrong unlocks.
- [ ] **B-11 Secret achievements are unreachable / mis-thresholded.**
      `early_bird` shadows `night_owl` (`hour < 6` branch first), and `big_spender` triggers at
      1,000 while the definition says 10,000.
- [~] **B-12 Achievement XP/coin awards are not atomic with unlock insert.** Checker now calls
      the `unlock_achievement` RPC, which inserts and rewards in one transaction (pending migration).
- [ ] **B-13 Daily reward preview can lie.** Modal shows reward for `current_streak + 1`
      even when the streak has already lapsed (claim would reset to day 1).
- [ ] **B-14 Challenge rewards / progress are client-trusted and never generated.**
      No weekly seeding, no progress updates, claim not a conditional update (race window).
- [ ] **B-15 Onboarding promises "+100 Coins" and a "New Friend" achievement** that are not
      implemented as events (coins come from the column default only; the badge does not exist).
- [ ] **B-16 No lifetime counters** (total saved, total coins earned, goals completed ever) —
      needed for honest achievements and analytics.

### Customisation / UI
- [ ] **B-17 106 of 160 themes have no CSS.** `THEMES` lists them as selectable and the UI
      says "All Free! Tap any theme"; selecting a CSS-less theme changes nothing.
- [ ] **B-18 Duplicate background renderer.** `ThemeBackground` is mounted in `App.tsx` **and**
      inside every `AppLayout` → two particle layers / double animation cost on mobile.
- [ ] **B-19 No `prefers-reduced-motion` support**; infinite particle/celebration animations
      run unconditionally.
- [ ] **B-20 No sound, celebration-intensity, dashboard-layout, number-format or
      currency-placement preferences** despite being core requirements.
- [ ] **B-21 Settings "Themes" and "Power-ups" links both go to `/rewards`**; notification
      toggles do not persist; no per-goal theme fields in DB.

### Data / platform
- [ ] **B-22 Release workflow is broken**: `./gradlew assembleDevDebug--no-daemon` and the APK
      path `apk/prod/release` do not match the project.
- [ ] **B-23 `.env` is committed** (anon key only; acceptable but must never gain secrets).
- [ ] **B-24 `useAuth()` opens a new Supabase auth subscription in every calling component.**
- [ ] **B-25 No error boundaries / route guards**; pages redirect manually and can flash.
- [ ] **B-26 Only placeholder tests exist** (`expect(true).toBe(true)`).

---

## 4b. Phase 1 work completed (backend-independent)

- [x] `src/lib/money.ts`: integer-cent parsing, exact Decimal(15,2) bounds, safe summation,
      clamped progress, locale-aware currency formatting.
- [x] `src/test/money.test.ts`: real unit tests for parsing, rounding rejection, arithmetic,
      overfunding and formatting (**written, not yet executed — deps still installing**).
- [x] `src/components/goals/CircularProgress.tsx`: accessible SVG progress ring with
      reduced-motion support and clamped value.
- [x] `src/pages/Goals.tsx`: currency math now goes through money helpers; goal editor supports
      create **and edit** (name, description, target, deadline, icon, colour).
- [x] Hard delete replaced with **archive/restore** status changes so contribution rows survive.
- [x] Duplicate `ThemeBackground` removed from `AppLayout` (global mount in `App.tsx` remains).
- [x] `prefers-reduced-motion` CSS added; particle, coin-rain and celebration effects skip
      animation when reduced motion is requested.
- [x] `supabase/migrations/20261128120000_goal_ledger_v2.sql` prepared: typed contribution/
      withdrawal ledger, FK change to `RESTRICT`, ledger recomputation, atomic contribution/
      withdrawal/edit/soft-delete, reward and coin-spending functions. **Not applied or executed.**
- [x] `useProfile` XP/coin/spend mutations routed through the atomic SQL functions.
- [x] Achievement checker handles `savings_total` with integer cents and unlocks/rewards
      through the atomic `unlock_achievement` RPC.
- [x] Contributions and withdrawals now call `contribute_to_goal` / `withdraw_from_goal`
      RPCs; client-side duplicate reward calls removed; withdrawal UI validates available balance.
- [x] Goal history sheet reads the contribution/withdrawal ledger with loading/error/empty states.

---

## 5. Implementation roadmap (agreed priority)

| # | Phase | Scope | Status |
|---|-------|-------|--------|
| 0 | Audit | full repo + DB + live backend inspection | [x] |
| 1 | Savings data core | ledger as source of truth, RPCs, cents math, withdrawals, edit/delete, tests | [~] |
| 2 | Goals UX | full goal editor (icon/colour/description/category/milestones/settings), animated circular progress | [~] |
| 3 | Contributions UX | history, notes, dates, edit/delete, overfunding, goal detail view | [~] |
| 4 | Gamification | atomic XP/coins, levels, streak fixes, achievement engine, milestone rewards | [ ] |
| 5 | Dashboard | savings-first redesign, totals, deadlines, recent contributions, streak/XP/coins | [ ] |
| 6 | Customisation | theme presets that actually work, custom colours, motion/sound/celebration prefs, layout prefs, currency formatting | [ ] |
| 7 | Challenges | weekly/monthly generation, real progress tracking, claim safety | [ ] |
| 8 | Analytics & polish | savings analytics, export, accessibility, performance | [ ] |
| 9 | Verification & release | tests, lint, tsc, build, Android sync, docs | [ ] |

---

## 6. Tests performed

| Check | Command | Result |
|-------|---------|--------|
| Repository inventory | `find`, `git log`, `git status` | PASS (audit only) |
| Schema inspection | read 3 migrations + generated types | PASS |
| Live backend probe | `getent hosts <project>.supabase.co`, REST GET | **FAIL — NXDOMAIN / no backend** |
| Unit tests | `npm test` | **PASS** — 12 tests (2 files) including 11 money tests; run 2026-11-28 |
| Lint | `npm run lint` | **FAIL (baseline)** — 4 pre-existing errors in untouched files: `scripts/increment-version.js` (parse error on `assert`), `src/components/ui/command.tsx:24`, `src/components/ui/textarea.tsx:5`, `tailwind.config.ts:207`. 14 warnings. No errors in changed files. |
| Typecheck | `npx tsc -p tsconfig.app.json --noEmit` | **PASS** — after adding new RPC signatures/enums to generated types |
| Production build | `npm run build` | **PASS** — built in 3m 2s; 3313 modules; >500 kB chunk warning only |

> Rule: nothing is marked PASS until the command was actually executed. Commands were run
> in a clean copy at `/tmp/opencode/lucy-verify` because the original project install never
> completed. Two initial money tests failed (ceiling constant off by 10^2, non-breaking-space
> in locale output); both test expectations were corrected and the suite re-run until green.

---

## 7. Build status

- Web build: **verified PASS** (`npm run build`, production bundle emitted).
- Android: **unverified**; release workflow currently misconfigured (B-22).
- Backend: **unavailable** (B-01); migration written but not applied.

---

## 8. Important architectural decisions

1. **Preserve the stack** (Vite/React/TS/Tailwind/shadcn/Capacitor). No rewrite.
2. **Ledger over cached balance**: `goal_contributions` becomes the single source of truth;
   `goals.current_amount` becomes a derived cache updated inside a DB transaction/RPC.
3. **Money as integer minor units** in application code (cents), converted at the DB boundary.
4. **Server-side atomic gamification**: XP/coin awards and achievement unlocks via SQL
   functions so rewards cannot be double-claimed or lost.
5. **Savings ≠ spending**: contributions are a separate ledger and are explicitly excluded
   from expense analytics.
6. **No fake catalogue**: a theme is only listed if it has a real, tested CSS definition.
7. **Docs stay in sync** with every milestone (this file + HANDOFF.md).

---

## 9. Next tasks (exact)

1. **Resolve B-01** with the owner (new Supabase project **or** approved local-first mode).
   This is the only thing blocking end-to-end verification and migration application.
2. Apply `supabase/migrations/20261128120000_goal_ledger_v2.sql` to a live backend, then
   re-generate `src/integrations/supabase/types.ts` from that schema (types were manually
   extended for now and must be regenerated to avoid drift).
3. Phase 2+: contribution editing/soft-delete UI, goal detail view, challenges/weekly
   generation, deep customisation (per-goal themes, backgrounds, sounds), dashboard
   redesign, persisted Settings toggles and export of contributions.
4. Fix the 4 baseline lint errors in untouched files as a separate cleanup task.

---

## 10. Overall completion estimate

- Audit: **100%**
- Product brief delivered: **~27%** (existing shell plus decimal-safe money helpers,
  circular progress and goal edit/archive; ledger RPCs, history, customisation depth,
  challenges and dashboard redesign are still missing)
- Production-ready: **0%** until the backend is reachable and verification passes.


## CI repair log — 2026-11-28

- [x] Fixed Android SDK setup: removed obsolete `tools` package; installs `platform-tools` and `platforms;android-36`.
- [x] Fixed debug task selection: project has no product flavors, so workflow now runs `assembleDebug` and uploads `app/build/outputs/apk/debug/*.apk`.
- [x] Latest discovered failure: `:capacitor-android:compileDebugJavaWithJavac` reported `invalid source release: 21` because the shared action installed JDK 17 while Capacitor 8's generated Gradle config targets Java 21.
- [x] Updated `.github/actions/setup-capacitor/action.yml` to Temurin Java 21. Generated `android/app/capacitor.build.gradle` remains untouched.
- [x] Debug workflow verified PASS on commit `2af38a06c580a925b7bac89288b30804498776d9` (run `46177191103`). `Build Debug APK` and `Upload APK` both succeeded; artifact `lucy-debug-apk` uploaded (4,246,175 bytes). Run URL: https://github.com/Senior-Toasty/lucy-s-money-adventure-13/actions/runs/46177191103.
