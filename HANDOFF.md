# Castle Valves — handoff

**Date:** 2026-12-16
**Branch:** `main`, pushed and deployed.
**Commits this session:** `79d883b`, `57c6497`, `a548947`, `1134db1`

Live: https://castle-valves.vercel.app · API: `http://3.24.32.164/api` (EC2, Elastic IP)

Read `CLAUDE.md` first — it was rewritten this session and now describes the
system accurately, including the import-cycle trap in `src/data/`.

---

## What changed

### 1. Real login and role gating (`79d883b`)

The app auto-logged in as `manager@castlevalves.in` on every load, so the six
demo accounts had no effect and every visitor was a sales manager.

- `src/auth.tsx` — new. Owns the session: resolves the stored token via
  `/auth/me`, gates every route, runs `bootstrapData()` only once signed in.
- `src/pages/Login.tsx` — new. Real sign-in screen; bad credentials rejected.
- Identity comes from the token: sidebar and topbar show the signed-in name,
  initials and role. `CURRENT_USER` is set from it, so records are attributed
  to whoever created them. Sign out actually signs out.
- Writes gated to `WRITE_ROLES` (admin, sales_manager, regional_manager),
  mirroring the server: `PageHeader` hides its `actions`, `<WriteOnly>` wraps
  row-level controls, and `createRecord`/`updateRecord`/`deleteRecord` refuse
  before the request leaves the browser.
- Failed writes report the real reason (`src/lib/errors.ts`) instead of
  "check connection" for every failure.

### 2. Dashboard computed from live data (`57c6497`, `1134db1`)

`GET /api/dashboard` served `app_datasets`, a snapshot seeded at first boot,
so no write ever moved a number.

- `server/src/dashboard.ts` — new. Recomputes customers, projects, both KPI
  rows, the funnel, regional approval, top opportunities and per-salesperson
  figures from the tables. Falls back to the snapshot for what the schema
  cannot derive. Hardcoded deltas ("+18% vs last month") are dropped, not faked.
- `computeDashboard()` is pure. `npm run check:dashboard` exercises it against
  the seed data with no database — 25 assertions, all passing.
- Verified live: creating a customer moved `totalCustomers` 12 → 13 and the
  Dealer segment 2 → 3; deleting it moved both back.

### 3. CRM tables that did not exist (`57c6497`)

`accounts`, `contacts` and `drafts` were `const` arrays in `src/data/sales.ts`
with no table behind them, so Accounts & Contacts and the Approvals drafts
rendered bundled literals. They are resources now (25 total), and `crm_leads`,
`routing_rules` and `inbox_emails` are seeded server-side rather than merged
from literals. All six return 200 with rows on the live API.

### 4. Smaller fixes (`57c6497`)

- `TODAY` was pinned to `'2026-12-15'`; it is the real date now, so overdue
  calculations stop drifting.
- Reports' four stat cards were hardcoded strings; they derive from the same
  live figures as the dashboard.
- `server/scripts/extract-seed.mjs` was broken — it shelled out to `esbuild`,
  which Vite 8 no longer ships, and tripped the data module import cycle. It
  uses rolldown now and pins the evaluation order the way `main.tsx` does.
- `vite dev` had no `/api` proxy, so local runs could not reach the backend.
- `.claude/launch.json` pointed at a macOS path.
- `.gitignore` now covers `TESTER-ACCESS.txt`, `HANDOFF-cicd.md`,
  `graphify-out/`. **The repo is public and that first file holds passwords.**

---

## Traps

- **`src/data/index.ts` and `src/data/sales.ts` import each other.** `sales.ts`
  needs `index.ts`'s arrays at module load; `index.ts` only needs `sales.ts`'s
  inside a function. So `sales.ts` must evaluate first. `src/main.tsx` and
  `server/scripts/extract-seed.mjs` both pin that order. Remove either and the
  app dies at load with `Cannot access 'salesTeam' before initialization`. Any
  new import that reaches the data modules early can retrigger it.
- **`server/node_modules` is not installed by default.** Run `npm ci` in
  `server/` before trusting a backend typecheck; without it `tsc` reports ~38
  phantom errors.
- **No Docker locally**, so the backend cannot be run end to end here. The
  deploy health check only hits `/health`, not `/api/dashboard` — a broken
  dashboard would deploy "successfully". `npm run check:dashboard` is the
  substitute; extend it rather than trusting CI.
- **`accounts` is both a role and a resource.** Different arrays in
  `server/src/config.ts`; no conflict, but it reads confusingly.

---

## Still open

- **Vercel→VM traffic is plain HTTP to the IP.** Caddy holds 443 but there is
  no DNS name for a public certificate, so JWTs cross the internet
  unencrypted. This is the most serious item left.
- **OIDC trust policy ends in `:*`** (any ref), so a write-access collaborator
  could assume the AWS role from any branch and get `ssm:SendCommand` on the
  VM. One-line fix: pin `sub` to `:ref:refs/heads/main`. Offered twice, not
  taken — it would not change the push-to-deploy behaviour.
- `SEED_PASSWORD` defaults to `castle123` in `server/src/config.ts`, in a
  public repo.
- `salesMonthly` / `salesQuarterly` / `salesYearly` and `recentActivities` are
  still snapshot data; the schema records no history to compute them from.
- Deletes are wired only on follow-ups, though the API supports `DELETE` on
  every resource.
- No unit tests beyond `check:dashboard`; the CI gate is `tsc`.
- The IP lives in two places that must stay in step: `vercel.json` and the
  `API_HOST` repo variable.

---

## Deploy model (unchanged, confirmed wanted)

Any collaborator pushes to `main`; `paths:` filters route it. No branch
protection, no approval gate. Demonstrated repeatedly this session: `1134db1`
touched only `server/**` and ran the backend pipeline alone; `a548947` touched
both and ran both. Backend ~1 min, frontend ~45 s.

Credentials for testers are in `TESTER-ACCESS.txt` (untracked, local only).
