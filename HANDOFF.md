# LUCY — Developer Handoff

> Written to let another agent continue without the original conversation.
> Read this file completely before editing code. Then read `PROGRESS.md` for live status.
> Baseline: commit `56db995`, branch `main`, audited 2026-11-28.

---

## 1. Project overview

**Lucy** is a mobile-first, gamified personal-finance app (RPG-style: XP, levels, coins,
streaks, achievements, challenges, themes). The product direction is now **savings-first**:
personal savings goals with animated circular progress, a contribution/withdrawal ledger,
milestone celebrations and deep customisation — while keeping the existing
transaction/budget/analytics features intact.

The app ships as a web build wrapped by Capacitor for Android
(`appId com.lucy.lovable801`, `appName "Lucy Money Adventure"`).

---

## 2. Technology stack

| Layer | Choice |
|-------|--------|
| Build | Vite 5, `@vitejs/plugin-react-swc` |
| UI | React 18, TypeScript 5.8, Tailwind 3.4, shadcn/ui (Radix), lucide-react |
| Animation | framer-motion 12 |
| Charts | recharts 2 |
| State/data | TanStack Query v5 + Supabase JS v2 |
| Backend | Supabase (Postgres, RLS, Auth, triggers) |
| Mobile | Capacitor 8 (`android/`), GitHub Actions |
| Tests | Vitest 3 + jsdom + Testing Library |
| Validation | zod (auth form only today) |

No Redux/Zustand. Server state lives in React Query; UI state is local component state;
cross-cutting UI state (theme/effects, gamification toasts) uses React Context.

---

## 3. Repository structure

```
src/
  App.tsx                 route table + providers (QueryClient, Theme, Gamification)
  main.tsx                React root
  pages/                  Dashboard, Auth, Onboarding, Transactions, Goals,
                          Analytics, Rewards, Challenges, Settings, NotFound
  components/
    layout/               AppLayout (nav + add sheet), BottomNav
    transactions/         AddTransactionSheet
    gamification/         XP bars, streak, coins, daily-reward modal, toasts
    rewards/              AchievementsTab, ShopTab, ThemesTab
    effects/              ThemeBackground, CelebrationEffects, LiquidProgress,
                          ParticleSystem, GlassCard, ImmersiveCard
    lucy/                 LucyMascot (emoji mascot), AnimatedLucy
    ui/                   shadcn primitives (generated, do not hand-edit casually)
  contexts/
    ThemeContext.tsx      theme id, per-theme effects config, celebration trigger
    GamificationContext.tsx  daily-reward modal, achievement queue, level-up toast
  hooks/                  see §6
  lib/constants.ts        level math, XP/streak rewards, 160 themes, challenges, copy
  lib/utils.ts            cn() helper
  integrations/supabase/  client.ts (generated), types.ts (generated)
supabase/migrations/      3 SQL migrations (schema + seed + challenges table)
android/                  Capacitor Android project
.github/workflows/        pr-check, build-android, release
```

---

## 4. Database structure (as of baseline)

All user tables have RLS scoped to `auth.uid() = user_id`.

| Table | Purpose | Notable columns |
|-------|---------|-----------------|
| `profiles` | 1:1 with `auth.users`; gamification state | `xp`, `level`, `coins`, `current_streak`, `longest_streak`, `last_active_date`, `streak_freeze_available`, `currency`, `theme`, `onboarding_completed` |
| `categories` | user transaction categories | `name`, `icon`, `color`, `is_system` |
| `transactions` | income/expense ledger | `type` enum, `amount DECIMAL(15,2)`, `category_id`, `transaction_date`, `notes`, `tags[]`, `xp_earned` |
| `budgets` | per-category budgets | `amount`, `period`, `alert_threshold`, `rollover_*` |
| `goals` | savings goals | `target_amount`, **cached** `current_amount`, `deadline`, `icon`, `color`, `status` enum, `xp_reward` |
| `goal_contributions` | goal ledger | `goal_id` (ON DELETE CASCADE), `amount`, `note`, `created_at` |
| `achievement_definitions` | 32 seeded badges | `code`, `condition_type`, `condition_value`, `xp_reward`, `coin_reward`, `rarity`, `is_secret` |
| `user_achievements` | unlocks, `UNIQUE(user_id, achievement_id)` | `unlocked_at` |
| `powerup_definitions` | 6 seeded power-ups | `type`, `cost`, `duration_hours`, `effect_multiplier` |
| `user_powerups` | inventory | `quantity`, `is_active`, `active_until` |
| `user_themes` | theme unlocks (currently unused: all free) | `theme_id` |
| `daily_rewards` | claims, `UNIQUE(user_id, claim_date)` | `coins_earned`, `xp_earned`, `streak_day` |
| `weekly_challenges` | challenge instances (never created) | `challenge_id`, `start_date`, `end_date`, `current_progress`, `target`, `is_completed`, `reward_claimed` |

DB helper functions: `handle_updated_at()`, `handle_new_user()` (creates profile),
`calculate_level(xp)`, `get_level_title(level)`.

**Known schema gaps for the savings-first goal:** no withdrawal/type on contributions,
no per-goal theme/milestones/settings, no lifetime counters, no ledger-derived balance
invariant, no RPCs (all writes are multi-step client calls). A prepared-but-unapplied
migration, `supabase/migrations/20261128120000_goal_ledger_v2.sql`, addresses these gaps.

---

## 5. Authentication

- `src/hooks/useAuth.ts` wraps Supabase auth: `signIn`, `signUp` (metadata `display_name`),
  `signOut`, plus a per-component `onAuthStateChange` subscription.
- Profile row is created by the `on_auth_user_created` DB trigger.
- `Dashboard` redirects to `/auth` when unauthenticated, and to `/onboarding` when
  `profiles.onboarding_completed = false`.
- Signup immediately navigates to `/onboarding` even if email confirmation is required —
  this needs handling once the backend is live.
- **The configured Supabase project no longer exists** (see §11, B-01).

---

## 6. Important hooks and contexts

| File | Responsibility | Notes |
|------|----------------|-------|
| `useProfile` | profile query + `addXp`, `addCoins`, `spendCoins`, `updateProfile` | reward/spend mutations now call SQL functions from the pending ledger migration |
| `useGoals` | goals query + create/edit/contribute/withdraw/archive/restore | mutations call ledger RPCs from the pending migration; no client-side reward calls |
| `useTransactions` | list (limit 100), add/update/delete, totals | totals only over fetched page (B-06) |
| `useBudgets` | budgets + month spend enrichment, `overBudget`, `nearBudget` | no UI consumes mutations |
| `useCategories` | list + `initializeCategories` (13 defaults), CRUD | seeding runs from Dashboard |
| `useAchievements` | definitions + unlocks, split into unlocked/locked/secret | |
| `useAchievementChecker` | evaluates conditions and calls `unlock_achievement` RPC | handles both savings condition names; atomic unlock/reward pending migration |
| `useChallenges` | weekly challenge query, claim, manual progress update | never seeded or progressed |
| `useDailyRewards` | today's claim, history, streak calc, claim mutation | preview bug B-13 |
| `usePowerups` | definitions, inventory, buy/activate, multipliers | purchase not atomic |
| `useUserThemes` | theme list/unlock/apply | everything reported unlocked |
| `ThemeContext` | theme id, effects config, `setTheme`, `triggerCelebration` | celebration never triggered |
| `GamificationContext` | daily modal, achievement toast queue, level-up toast | mounts toasts globally |

---

## 7. Gamification architecture

- **XP/levels:** `getLevelInfo(xp)` in `lib/constants.ts`; thresholds 500 → 1,000 → 2,200 →
  3,500 → 10,000 per level with titles Coin Collector / Gem Hoarder / Savings Champion /
  Wealth Wizard / Financial Legend. `profiles.level` is stored but always recomputed.
- **Coins:** plain integer column; earned via rewards/achievements/challenges; spent in shop.
- **Streak:** `profiles.last_active_date` + `current_streak` updated only when a daily reward
  is claimed; `getStreakReward` has milestone bonuses at 7/14/30/100.
- **Achievements:** DB definitions + client-side evaluation. Reward XP/coins are applied by
  separate profile updates (not atomic).
- **Challenges:** definitions live in `CHALLENGE_DEFINITIONS` (8 types); the DB table stores
  instances, but no code creates or progresses them.
- **Celebrations:** `CelebrationOverlay` supports levelUp/achievement/streak/goal, driven by
  `ThemeContext.triggerCelebration`, which is currently never invoked.

---

## 8. Savings calculations and data flow (current, to be replaced)

```
Goals page
  ├─ useGoals.contributeToGoal → rpc contribute_to_goal
  │    ├─ INSERT goal_contributions (entry_type = 'contribution')
  │    ├─ recompute_goal_balance() from the ledger
  │    └─ award_profile_rewards() atomically (15 XP, or completion XP + 100 coins once)
  └─ useGoals.withdrawFromGoal → rpc withdraw_from_goal
       ├─ validates amount against ledger balance
       ├─ INSERT goal_contributions (entry_type = 'withdrawal')
       └─ recompute_goal_balance()
```
Progress is now computed with `progressPercent()` from `src/lib/money.ts` (integer cents,
clamped to 100) and rendered by `CircularProgress`. Amounts are parsed with
`parseMoneyToCents()` before they reach Supabase. **The underlying write path is still
non-atomic** and has no withdrawals/history UI; that requires the Phase 1 migration/RPCs.

**Target architecture (Phase 1):** contributions table is the source of truth with
`entry_type ('contribution'|'withdrawal')`; balance is derived by SUM and cached via a
transactional RPC; all money handled as integer cents in TS; progress clamped for display;
withdrawals validated against available balance; rewards awarded inside SQL.

---

## 9. Current implementation state

- Auth, profile, transactions, goals (create/edit/contribute/withdraw/archive/restore +
  history), daily rewards, achievements, shop, themes and onboarding are **implemented but
  unverified end-to-end** (no reachable backend).
- Verification run 2026-11-28 in a clean dependency install: `npm test` **PASS** (12 tests),
  `tsc --noEmit` **PASS**, `npm run build` **PASS**. `npm run lint` has **4 pre-existing
  errors in untouched baseline files** and 14 warnings; no errors in changed files.
- Budgets and challenges have data layers without usable UI.
- Customisation is theme-id selection only; 106/160 listed themes have no CSS.
- `CircularProgress`, withdrawal UI, and a goal history sheet are implemented and wired.
- Duplicate background mount removed; reduced-motion handling added.
- Generated Supabase types were manually extended to match the pending migration; **regenerate
  them from the live schema after applying the migration** to avoid drift.
- Backend unreachable → the migration is written but unapplied; E2E flows cannot be exercised.

---

## 10. Important technical decisions & constraints

1. Keep the existing stack; extend rather than rewrite.
2. Preserve existing routes and public component APIs where practical.
3. Financial writes must be atomic (Postgres functions), never multi-request.
4. Displayed progress is clamped to 100%; stored overfunding stays accurate.
5. Savings contributions must never be counted as expenses in analytics.
6. Only ship themes/features that genuinely work; remove or hide the rest.
7. Keep the generated `src/integrations/supabase/*` files in sync with migrations.
8. Mobile-first performance: avoid duplicate animation layers, respect reduced motion.

---

## 11. Known issues (blocking)

**B-01 — Dead backend (highest priority).**
`VITE_SUPABASE_URL` points to `https://lrnemomfeoxavjmlkhxa.supabase.co`, which returns
NXDOMAIN. Auth and all persistence fail. Two options:

- **A. New Supabase project (recommended).** Owner creates a project, supplies
  `VITE_SUPABASE_URL` + anon key and either a DB connection string or runs
  `supabase/migrations/*.sql` in the SQL editor. Stack, auth and RLS stay as designed.
- **B. Local-first mode.** Replace Supabase reads/writes with an IndexedDB repository and
  local (device) profiles. Works offline on the phone immediately, but changes the
  authentication architecture and defers cloud sync.

No schema work should start until this is decided.

**B-02 — Unverified baseline.** Dependencies were missing at audit time; install was started.
No test/lint/typecheck/build result exists yet.

Full bug list with IDs: see `PROGRESS.md` §4.

---

## 12. Commands

```bash
npm install            # dependencies (no node_modules in repo)
npm run dev            # Vite dev server on :8080
npm test               # Vitest (12 tests: 11 money + 1 placeholder)
npm run lint           # ESLint flat config
npx tsc -p tsconfig.app.json --noEmit   # typecheck
npm run build          # production web build → dist/
npx cap sync android   # copy web build into Android project
cd android && ./gradlew assembleDebug   # APK (slow; needs Android SDK/JDK 17)
```

Environment: `.env` must contain `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.

---

## 13. Exact next steps

1. Get the backend decision (B-01) from the owner.
2. Record real baseline results for test/lint/typecheck/build in `PROGRESS.md`.
3. Phase 1 migration + money utilities + tests (see `PROGRESS.md` §9).
4. Then Phase 2 goals UX, Phase 3 contributions, and so on in roadmap order.

---

## 14. Warnings for future developers

- **Never** update `goals.current_amount` from the client after Phase 1; use the RPC.
- **Never** award XP/coins with read-modify-write from the client (B-08).
- Do not trust `THEMES` length as a feature list — most entries lack CSS (B-17).
- Do not add a third `ThemeBackground`; remove the duplicate instead (B-18).
- Keep `goal_contributions` append-only for auditability. The UI now archives goals
  (`status = 'cancelled'`) instead of deleting them; never reintroduce a hard-delete path.
- `.env` is committed; never add service-role keys or secrets to it.
- The release workflow is currently broken (B-22); fix before tagging a release.


## CI handoff update — 2026-11-28

Latest debug workflow repair:
- `.github/actions/setup-capacitor/action.yml` now installs Temurin Java 21. The prior run failed at `:capacitor-android:compileDebugJavaWithJavac` with `invalid source release: 21` because the action had installed Java 17. Capacitor's generated Gradle config targets Java 21; do not edit that generated file to downgrade it.
- Debug workflow already builds the existing no-flavor variant using `./gradlew assembleDebug --stacktrace --no-daemon`.
- Android SDK setup installs `platform-tools` and `platforms;android-36`; the obsolete `tools` package was removed.
- Fix commit: `2af38a06c580a925b7bac89288b30804498776d9` (`fix(ci): use Java 21 for Capacitor Android builds`).
- Verified PASS: run `46177191103` completed successfully on commit `2af38a06c580a925b7bac89288b30804498776d9`; both `Build Debug APK` and `Upload APK` succeeded, and artifact `lucy-debug-apk` exists (4,246,175 bytes). Run URL: https://github.com/Senior-Toasty/lucy-s-money-adventure-13/actions/runs/46177191103.
- The two documentation-only commits after the code fix triggered redundant runs; they use the same verified workflow and contain no build configuration changes. Continue monitoring the latest-main run only if a fresh verification on the documentation commit is required.
