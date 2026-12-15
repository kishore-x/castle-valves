# CLAUDE.md — Castle Valves

Enterprise sales/operations CRM. React 19 + Vite + TypeScript + Tailwind frontend;
Node/Express + Postgres backend. This file is guidance for future Claude sessions.

## System design

One GitHub repo, two independent deploy pipelines — they never touch each other:

- **Frontend** (`src/**`) → **Vercel** (static Vite build). Live: https://castle-valves.vercel.app
- **Backend** (`server/**`) → **Docker Compose on an EC2 VM**. Stack: Caddy (80/443, TLS) → Node/Express API → Postgres (volume).
- **CI/CD** (`.github/workflows/deploy-backend.yml`): backend push → GitHub Actions builds an arm64 image → pushes to **ECR** → **AWS SSM `SendCommand`** tells the VM to pull + `docker compose up -d`. OIDC for GitHub→AWS auth; no SSH; no long-lived keys.

```
GitHub ──frontend push (src/**)──▶ Vercel
       └─backend push (server/**)─▶ GitHub Actions ─build▶ ECR ─SSM pull/up▶ EC2[ Caddy → API → Postgres ]
Vercel frontend ──HTTPS──▶ EC2 Caddy
```

## AWS (deployment target)

- Account: `568684527928`, user `Kv_admin_2`. Region: **ap-southeast-2 only** (others blocked by SCP).
- Credentials come from the CSV the user supplies, loaded as env vars — never printed, never committed, never put in an AWS profile.
- Rules: free/credit-covered sizing, **ports 80 + 443 only**, **SSM not SSH**, do not touch other VMs, and show a plan + cost before creating any AWS resource.
- Instance: `t4g.small` (ARM/Graviton). Account is on the credit-based free tier (~$89 credits, expires 2027-05-23).

## Backend (`server/`)

- `src/config.ts` — resource list (18), roles, write-roles. `src/index.ts` — Express app + generic CRUD.
- Storage: one table per resource, `(id TEXT PK, data JSONB, timestamps)`. The API returns `data` directly, so JSON shapes match the frontend interfaces in `src/data/index.ts`.
- `migrate.ts` and `seed.ts` are idempotent and run on every boot. Demo users live in `seed.ts`; seed records come from `src/seed-data.json` (regenerate with `node server/scripts/extract-seed.mjs` after editing `src/data/index.ts` — do not hand-edit `seed-data.json`).
- Auth: JWT, roles admin/sales_manager/regional_manager/sales_executive/accounts/operations. Reads need auth; writes need a write-role.

## Conventions

- Default model Sonnet; Opus for architecture/hard debugging.
- No emojis in code or commit messages unless asked.
- Commit subject: present tense, < 60 chars. Never push/merge without explicit user approval.
- Prefer editing existing files; regenerate `seed-data.json`, don't hand-edit it.
- Frontend data currently comes from the mock layer (`src/data/index.ts`); wiring it to the API (`VITE_API_URL`) is the in-progress integration step.
