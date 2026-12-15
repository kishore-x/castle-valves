// Dashboard figures computed from the live tables.
//
// These used to be served straight from `app_datasets`, a snapshot seeded at
// first boot, so adding a customer or approving a quotation never moved a
// number on the dashboard. We now recompute everything the tables can support
// and fall back to the stored snapshot for the rest (sales history, which the
// schema does not record, and the static chart geometry).
import { query } from './db.js'

type Row = Record<string, any>

// Values are stored the way the UI shows them ("₹1.20 Cr", "₹80.5 L"), so they
// have to be parsed back to rupees before anything can be summed.
export function parseMoney(v: unknown): number {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0
  if (typeof v !== 'string') return 0
  const m = v.replace(/[,\s₹]/g, '').match(/^(-?\d*\.?\d+)(Cr|L|K)?$/i)
  if (!m) return 0
  const n = Number(m[1])
  if (!Number.isFinite(n)) return 0
  switch ((m[2] ?? '').toLowerCase()) {
    case 'cr': return n * 1e7
    case 'l': return n * 1e5
    case 'k': return n * 1e3
    default: return n
  }
}

// "₹ 1.20 Cr" / "₹ 95 L" — the spaced form the KPI cards use.
function money(n: number, space = true): string {
  const s = space ? ' ' : ''
  if (n >= 1e7) return `₹${s}${(n / 1e7).toFixed(2)} Cr`
  if (n >= 1e5) return `₹${s}${Math.round(n / 1e5)} L`
  if (n >= 1e3) return `₹${s}${Math.round(n / 1e3)} K`
  return `₹${s}${Math.round(n)}`
}

function pct(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0
}

async function load(table: string): Promise<Row[]> {
  try {
    const rows = await query<{ data: Row }>(`SELECT data FROM "${table}" ORDER BY id`)
    return rows.map((r) => r.data)
  } catch {
    // A resource whose table is missing (older deployment) must not take the
    // whole dashboard down.
    return []
  }
}

// Keeps the presentation fields (icon, colour, link) of a seeded entry and
// replaces only what we can compute.
function patch<T extends Row>(base: unknown, id: string, next: Partial<T>): T | null {
  if (!Array.isArray(base)) return null
  const found = base.find((x: Row) => x.id === id)
  return found ? ({ ...found, ...next } as T) : null
}

export interface DashboardTables {
  customers: Row[]
  projects: Row[]
  quotations: Row[]
  orders: Row[]
  leads: Row[]
  enquiries: Row[]
  consultants: Row[]
  team: Row[]
  targets: Row[]
  visits: Row[]
  crmLeads: Row[]
}

export async function buildDashboard(): Promise<Record<string, unknown>> {
  const stored = await query<{ key: string; data: unknown }>('SELECT key, data FROM app_datasets')
  const snapshot: Record<string, unknown> = {}
  for (const r of stored) snapshot[r.key] = r.data

  const [
    customers, projects, quotations, orders, leads, enquiries,
    consultants, team, targets, visits, crmLeads,
  ] = await Promise.all([
    load('customers'), load('projects'), load('quotations'), load('orders'),
    load('leads'), load('sales_enquiries'), load('consultants'), load('sales_team'),
    load('targets'), load('visits'), load('crm_leads'),
  ])

  return computeDashboard(snapshot, {
    customers, projects, quotations, orders, leads, enquiries,
    consultants, team, targets, visits, crmLeads,
  })
}

// Pure so it can be exercised without a database (see scripts/check-dashboard.mjs).
export function computeDashboard(
  snapshot: Record<string, unknown>,
  t: DashboardTables,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...snapshot }
  const {
    customers, projects, quotations, orders, leads, enquiries,
    consultants, team, targets, visits, crmLeads,
  } = t

  // ---- customers -----------------------------------------------------------
  if (customers.length) {
    out.totalCustomers = customers.length
    const segBase = out.customerSegments
    if (Array.isArray(segBase)) {
      out.customerSegments = segBase.map((s: Row) => {
        const value = customers.filter((c) => c.category === s.name).length
        return { ...s, value, pct: pct(value, customers.length) }
      })
    }
  }

  // ---- projects ------------------------------------------------------------
  const projectValue = (status: string) =>
    projects.filter((p) => p.status === status).reduce((a, p) => a + parseMoney(p.value), 0)

  if (projects.length) {
    out.totalProjects = projects.length
    const statusBase = out.projectStatus
    if (Array.isArray(statusBase)) {
      const known = statusBase.filter((s: Row) => s.name !== 'Others').map((s: Row) => s.name)
      out.projectStatus = statusBase.map((s: Row) => {
        const value = s.name === 'Others'
          ? projects.filter((p) => !known.includes(p.status)).length
          : projects.filter((p) => p.status === s.name).length
        return { ...s, value, pct: pct(value, projects.length) }
      })
    }
  }

  // ---- headline KPIs -------------------------------------------------------
  const ordersTotal = orders.reduce((a, o) => a + parseMoney(o.value), 0)
  const targetTotal = targets.reduce((a, t) => a + parseMoney(t.target), 0)
  const achievedTotal = targets.reduce((a, t) => a + parseMoney(t.achieved), 0)
  const openStages = ['Lead', 'Contacted', 'Qualified', 'Quotation', 'Negotiation']
  const pipelineTotal = crmLeads.length
    ? crmLeads.filter((l) => openStages.includes(l.stage)).reduce((a, l) => a + parseMoney(l.value), 0)
    : projects.reduce((a, p) => a + parseMoney(p.value), 0)

  const primary = [
    // The deltas were hardcoded "+18% vs last month" strings; the schema keeps
    // no history to compute them from, so they are dropped rather than faked.
    patch(out.primaryKpis, 'sales', { value: money(achievedTotal), delta: undefined, deltaDir: undefined }),
    patch(out.primaryKpis, 'target', {
      value: money(targetTotal),
      sub: `${pct(achievedTotal, targetTotal)}%`,
      progress: pct(achievedTotal, targetTotal),
    }),
    patch(out.primaryKpis, 'leads', { value: String(leads.length + crmLeads.length), delta: undefined, deltaDir: undefined }),
    patch(out.primaryKpis, 'pipeline', { value: money(pipelineTotal), delta: undefined, deltaDir: undefined }),
    patch(out.primaryKpis, 'enquiries', { value: String(enquiries.length), delta: undefined, deltaDir: undefined }),
  ].filter(Boolean)
  if (primary.length) out.primaryKpis = primary

  const approvedValue = projectValue('Approved')
  // Compare approved business against the total book of projects, not the open
  // CRM pipeline — those are different denominators and gave figures over 100%.
  const projectsTotal = projects.reduce((a, p) => a + parseMoney(p.value), 0)
  const pendingCount = projects.filter((p) => p.status === 'Pending').length
  const notApprovedCount = projects.filter((p) => p.status === 'Not Approved').length
  const secondary = [
    patch(out.secondaryKpis, 'approved', {
      value: money(approvedValue),
      sub: `(${pct(approvedValue, projectsTotal)}% of all projects)`,
    }),
    patch(out.secondaryKpis, 'pending', {
      value: money(projectValue('Pending')),
      sub: `(${pendingCount} Project${pendingCount === 1 ? '' : 's'})`,
    }),
    patch(out.secondaryKpis, 'notapproved', {
      value: money(projectValue('Not Approved')),
      sub: `(${notApprovedCount} Project${notApprovedCount === 1 ? '' : 's'})`,
    }),
    patch(out.secondaryKpis, 'quotpending', {
      value: String(quotations.filter((q) => q.status === 'Pending').length),
      delta: undefined, deltaDir: undefined,
    }),
    patch(out.secondaryKpis, 'orders', { value: money(ordersTotal), delta: undefined, deltaDir: undefined }),
  ].filter(Boolean)
  if (secondary.length) out.secondaryKpis = secondary

  // ---- funnel --------------------------------------------------------------
  const funnelBase = out.pipelineFunnel
  if (Array.isArray(funnelBase)) {
    const counts: Record<string, number> = {
      Leads: leads.length + crmLeads.length,
      Projects: projects.length,
      Approvals: consultants.filter((c) => c.status === 'Approved').length,
      Enquiries: enquiries.length,
      Quotations: quotations.length,
      Orders: orders.length,
    }
    out.pipelineFunnel = funnelBase.map((s: Row) => ({ ...s, value: counts[s.stage] ?? s.value }))
  }

  // ---- regional approval (consultants carry the region) --------------------
  const regionBase = out.regionalApproval
  if (Array.isArray(regionBase) && consultants.length) {
    out.regionalApproval = regionBase.map((r: Row) => {
      const inRegion = consultants.filter((c) => c.region === r.region)
      return {
        ...r,
        approved: inRegion.filter((c) => c.status === 'Approved').length,
        pending: inRegion.filter((c) => c.status === 'Pending').length,
        notApproved: inRegion.filter((c) => c.status === 'Not Approved' || c.status === 'Rejected').length,
      }
    })
  }

  // ---- top opportunities ---------------------------------------------------
  if (projects.length) {
    const toneFor = (status: string) =>
      status === 'Approved' ? 'green' : status === 'Pending' ? 'orange' : status === 'Not Approved' ? 'red' : 'blue'
    out.topOpportunities = [...projects]
      .sort((a, b) => parseMoney(b.value) - parseMoney(a.value))
      .slice(0, 5)
      .map((p, i) => ({
        rank: i + 1,
        name: p.name,
        value: money(parseMoney(p.value)),
        status: p.stage ? `${p.stage} ${p.status}`.trim() : p.status,
        tone: toneFor(p.status),
      }))
  }

  // ---- per-salesperson performance ----------------------------------------
  if (team.length) {
    // Quotations carry a customer but no salesperson, so attribute them through
    // the customer record that does name one.
    const repOf = new Map<string, string>(
      customers.filter((c) => c.name && c.salesperson).map((c) => [c.name, c.salesperson]),
    )
    out.salespersonPerf = team.filter((s) => s.active !== false).map((s) => {
      const target = targets.find((t) => t.owner === s.name)
      return {
        name: s.name,
        visits: visits.filter((v) => v.salesperson === s.name).length,
        enquiries: enquiries.filter((e) => e.salesperson === s.name).length,
        quotations: quotations.filter((q) => (q.salesperson ?? repOf.get(q.customer)) === s.name).length,
        sales: money(parseMoney(target?.achieved), false),
        target: target?.pct ?? pct(parseMoney(target?.achieved), parseMoney(target?.target)),
      }
    })
  }

  return out
}
