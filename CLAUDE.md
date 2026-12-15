# CLAUDE.md — Castle Valves

Enterprise sales/operations CRM. React 19 + Vite + TypeScript + Tailwind frontend;
Node/Express + Postgres backend. This file is guidance for future Claude sessions.

## System design

One GitHub repo, two independent deploy pipelines — they never touch each other:

- **Frontend** (`src/**`) → **Vercel** (static Vite build). Live: https://castle-valves.vercel.app
- **Backend** (`server/**`) → **Docker Compose on an EC2 VM**. Stack: Caddy (80/443, TLS) → Node/Express API → Postgres (volume).
- **Backend CI/CD** (`.github/workflows/deploy-backend.yml`): `server/**` push → GitHub Actions builds an arm64 image on a native `ubuntu-24.04-arm` runner → pushes to **ECR** → **AWS SSM `SendCommand`** tells the VM to pull + `docker compose up -d`, with a health check and automatic rollback. OIDC for GitHub→AWS auth; no SSH; no long-lived keys. ~1 min end to end.
- **Frontend CI/CD** (`.github/workflows/deploy-frontend.yml`): frontend push → `npm ci && npm run build` as a gate → Vercel CLI build + deploy → smoke-check of the live URL. ~45 s.
- Any collaborator pushing to `main` deploys. There is deliberately no branch protection and no approval gate; the `paths:` filters decide which pipeline runs, so a commit touching only one side leaves the other idle.

```
GitHub ──frontend push (src/**)──▶ Vercel
       └─backend push (server/**)─▶ GitHub Actions ─build▶ ECR ─SSM pull/up▶ EC2[ Caddy → API → Postgres ]
Vercel frontend ──HTTPS──▶ EC2 Caddy
```

## AWS (deployment target)

- Account: `568684527928`, user `Kv_admin_2`. Region: **ap-southeast-2 only** (others blocked by SCP).
- Credentials come from the CSV the user supplies, loaded as env vars — never printed, never committed, never put in an AWS profile.
- Rules: free/credit-covered sizing, **ports 80 + 443 only**, **SSM not SSH**, do not touch other VMs, and show a plan + cost before creating any AWS resource.
- Instance: `t4g.small` (ARM/Graviton), Elastic IP `3.24.32.164`. Account is on the credit-based free tier (~$89 credits, expires 2027-05-23).
- The IP appears in two places that must stay in step: the `/api` rewrite in `vercel.json` and the `API_HOST` repo variable used by the backend deploy's health check.

## Backend (`server/`)

- `src/config.ts` — resource list (25), roles, write-roles. `src/index.ts` — Express app + generic CRUD. `src/dashboard.ts` — dashboard figures computed from the live tables.
- Storage: one table per resource, `(id TEXT PK, data JSONB, timestamps)`. The API returns `data` directly, so JSON shapes match the frontend interfaces in `src/data/index.ts`.
- `migrate.ts` and `seed.ts` are idempotent and run on every boot. Demo users live in `seed.ts`; seed records come from `src/seed-data.json` (see Conventions for how to regenerate it).
- Auth: JWT, roles admin/sales_manager/regional_manager/sales_executive/accounts/operations. Reads need auth; writes need a write-role (admin, sales_manager, regional_manager).
- `GET /api/dashboard` recomputes counts, sums and per-salesperson figures from the tables on each request, falling back to the `app_datasets` snapshot for what the schema cannot derive (sales history, chart geometry, canned AI prompts). `computeDashboard()` is pure — `npm run check:dashboard` exercises it against the seed data with no database.

## Frontend (`src/`)

- Data comes from the backend. `src/data/index.ts` holds the typed arrays as live bindings; `bootstrapData()` refills them from `/api/*` after sign-in. The bundled literals remain only as an offline fallback.
- **`src/data/index.ts` and `src/data/sales.ts` import each other**, and `sales.ts` needs `index.ts`'s arrays at module load while `index.ts` only needs `sales.ts`'s inside a function. So `sales.ts` must evaluate first. `src/main.tsx` and `server/scripts/extract-seed.mjs` both pin that order explicitly — don't remove either, and be careful adding imports that reach the data modules early.
- Auth: `src/auth.tsx` owns the session. It resolves the stored token via `/auth/me`, gates every route behind `src/pages/Login.tsx`, and runs `bootstrapData()` only once signed in.
- Role gating: `PageHeader`'s `actions` are hidden from non-write roles (pass `actionsNeedWrite={false}` for read-only ones like Export), row-level write controls use `<WriteOnly>`, and `createRecord`/`updateRecord`/`deleteRecord` refuse before the request leaves the browser. The server is still the authority.
- `vite dev` proxies `/api` to the VM, mirroring `vercel.json`. Override with `VITE_API_PROXY`.

## Known gaps

- Vercel→VM traffic is plain HTTP to the IP; Caddy holds 443 but there is no DNS name for a public certificate, so JWTs cross the internet unencrypted.
- No unit tests beyond `check:dashboard`; the CI gate is `tsc`.
- `salesMonthly` / `salesQuarterly` / `salesYearly` and `recentActivities` are still snapshot data — the schema records no history to compute them from.
- Deletes are wired only on follow-ups, though the API supports `DELETE` on every resource.

## Conventions

- Default model Sonnet; Opus for architecture/hard debugging.
- No emojis in code or commit messages unless asked.
- Commit subject: present tense, < 60 chars. Never push/merge without explicit user approval.
- Prefer editing existing files. Never hand-edit `server/src/seed-data.json`: regenerate it with `node server/scripts/extract-seed.mjs` after editing `src/data/index.ts` or `src/data/sales.ts` (it bundles them with rolldown; Vite 8 ships no esbuild).
- `TESTER-ACCESS.txt` and `HANDOFF-cicd.md` are gitignored on purpose — this repo is public and the first holds demo passwords.
