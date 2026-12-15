// Regenerates server/src/seed-data.json from the frontend mock layer so the
// deployed demo shows the exact same records as the UI prototype.
// Usage: node server/scripts/extract-seed.mjs   (run from repo root)
import { writeFileSync, mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '../..')
const bundle = resolve(tmpdir(), 'cv-data.' + Date.now() + '.mjs')

// Node here isn't built with TS stripping, so transpile with esbuild (a Vite dep).
const esbuild = resolve(repo, 'node_modules/.bin/esbuild')
execFileSync(esbuild, [
  resolve(repo, 'src/data/index.ts'),
  '--bundle', '--format=esm', '--platform=node', '--log-level=error',
  '--outfile=' + bundle,
], { stdio: 'inherit' })

const d = await import(bundle)
const resources = {
  customers: d.customers, leads: d.leads, projects: d.projects, consultants: d.consultants,
  sales_enquiries: d.salesEnquiries, sales_team: d.salesTeam, purchase_enquiries: d.purchaseEnquiries,
  quotations: d.quotations, orders: d.orders, employees: d.employees, visits: d.visits,
  targets: d.targets, tasks: d.tasks, communications: d.communications, comm_templates: d.commTemplates,
  follow_ups: d.followUps, notifications: d.notifications, alerts: d.alerts,
}
const datasets = {
  primaryKpis: d.primaryKpis, secondaryKpis: d.secondaryKpis, salesMonthly: d.salesMonthly,
  salesQuarterly: d.salesQuarterly, salesYearly: d.salesYearly, customerSegments: d.customerSegments,
  totalCustomers: d.totalCustomers, projectStatus: d.projectStatus, totalProjects: d.totalProjects,
  regionalApproval: d.regionalApproval, pipelineFunnel: d.pipelineFunnel, topOpportunities: d.topOpportunities,
  salespersonPerf: d.salespersonPerf, recentActivities: d.recentActivities, sampleQuotationItems: d.sampleQuotationItems,
  assignmentHistory: d.assignmentHistory, aiSuggestions: d.aiSuggestions,
}
mkdirSync(resolve(here, '../src'), { recursive: true })
writeFileSync(resolve(here, '../src/seed-data.json'), JSON.stringify({ resources, datasets }, null, 2))
let rows = 0
for (const a of Object.values(resources)) rows += a.length
console.log(`seed-data.json: ${Object.keys(resources).length} resources, ${rows} rows, ${Object.keys(datasets).length} datasets`)
