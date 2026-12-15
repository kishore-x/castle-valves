// Exercises computeDashboard() against the seed data, without a database.
// Usage: node server/scripts/check-dashboard.mjs   (run from repo root)
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { rolldown } from 'rolldown'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '../..')
const seed = JSON.parse(readFileSync(resolve(here, '../src/seed-data.json'), 'utf8'))

// dashboard.ts imports db.js at module scope; stub it so no connection is made.
const entry = resolve(tmpdir(), 'cv-dash.' + Date.now() + '.mjs')
writeFileSync(entry, `export { computeDashboard, parseMoney } from ${JSON.stringify(resolve(repo, 'server/src/dashboard.ts'))}`)
const bundle = resolve(tmpdir(), 'cv-dash-out.' + Date.now() + '.mjs')
const build = await rolldown({
  input: entry,
  platform: 'node',
  plugins: [{
    name: 'stub-db',
    resolveId: (id) => (id.endsWith('db.js') || id.endsWith('db.ts') ? '\0stub-db' : null),
    load: (id) => (id === '\0stub-db' ? 'export const query = async () => []; export const pool = {}; export const waitForDb = async () => {}' : null),
  }],
})
await build.write({ file: bundle, format: 'esm' })
await build.close()

const { computeDashboard, parseMoney } = await import(pathToFileURL(bundle).href)

const r = seed.resources
const out = computeDashboard(seed.datasets, {
  customers: r.customers, projects: r.projects, quotations: r.quotations,
  orders: r.orders, leads: r.leads, enquiries: r.sales_enquiries,
  consultants: r.consultants, team: r.sales_team, targets: r.targets,
  visits: r.visits, crmLeads: r.crm_leads,
})

let failures = 0
const check = (name, cond, detail) => {
  if (!cond) { failures++; console.error(`FAIL ${name}: ${detail}`) }
  else console.log(`ok   ${name}: ${detail}`)
}

check('parseMoney Cr', parseMoney('₹1.20 Cr') === 12000000, parseMoney('₹1.20 Cr'))
check('parseMoney L', parseMoney('₹80.5 L') === 8050000, parseMoney('₹80.5 L'))
check('parseMoney junk', parseMoney('—') === 0, parseMoney('—'))

check('totalCustomers', out.totalCustomers === r.customers.length, `${out.totalCustomers} (rows ${r.customers.length})`)
check('totalProjects', out.totalProjects === r.projects.length, `${out.totalProjects} (rows ${r.projects.length})`)

const segSum = out.customerSegments.reduce((a, s) => a + s.value, 0)
check('customerSegments sum', segSum === r.customers.length, `${segSum} of ${r.customers.length}`)
check('customerSegments keeps colour', out.customerSegments.every((s) => s.color && s.to), 'color + link preserved')

const psSum = out.projectStatus.reduce((a, s) => a + s.value, 0)
check('projectStatus sum', psSum === r.projects.length, `${psSum} of ${r.projects.length}`)

for (const k of ['primaryKpis', 'secondaryKpis']) {
  check(`${k} shape`, Array.isArray(out[k]) && out[k].every((x) => x.id && x.label && typeof x.value === 'string' && x.icon && x.color && x.to), `${out[k].length} cards`)
  check(`${k} no stale deltas`, out[k].every((x) => x.delta === undefined), 'hardcoded deltas dropped')
}
check('enquiries KPI', out.primaryKpis.find((k) => k.id === 'enquiries').value === String(r.sales_enquiries.length), out.primaryKpis.find((k) => k.id === 'enquiries').value)
check('quotpending KPI', out.secondaryKpis.find((k) => k.id === 'quotpending').value === String(r.quotations.filter((q) => q.status === 'Pending').length), out.secondaryKpis.find((k) => k.id === 'quotpending').value)

check('pipelineFunnel', out.pipelineFunnel.every((s) => typeof s.value === 'number' && s.color), out.pipelineFunnel.map((s) => `${s.stage}=${s.value}`).join(' '))
check('regionalApproval', out.regionalApproval.every((x) => typeof x.cx === 'number' && typeof x.approved === 'number'), out.regionalApproval.map((x) => `${x.region}:${x.approved}/${x.pending}/${x.notApproved}`).join(' '))
check('topOpportunities', out.topOpportunities.length === 5 && out.topOpportunities[0].rank === 1 && /₹/.test(out.topOpportunities[0].value), out.topOpportunities.map((o) => o.value).join(' '))
check('salespersonPerf', out.salespersonPerf.every((p) => p.name && typeof p.visits === 'number' && /₹/.test(p.sales)), out.salespersonPerf.map((p) => `${p.name}:${p.visits}/${p.enquiries}/${p.quotations}`).join(' '))

// Keys with no table behind them must survive untouched.
for (const k of ['salesMonthly', 'salesQuarterly', 'salesYearly', 'recentActivities', 'sampleQuotationItems', 'assignmentHistory', 'aiSuggestions']) {
  check(`${k} preserved`, JSON.stringify(out[k]) === JSON.stringify(seed.datasets[k]), 'unchanged from snapshot')
}

console.log(failures ? `\n${failures} check(s) failed` : '\nall dashboard checks passed')
process.exit(failures ? 1 : 0)
