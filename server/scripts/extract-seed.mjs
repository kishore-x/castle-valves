// Regenerates server/src/seed-data.json from the frontend mock layer so the
// deployed demo shows the exact same records as the UI prototype.
// Usage: node server/scripts/extract-seed.mjs   (run from repo root)
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { rolldown } from 'rolldown'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '../..')
const bundle = resolve(tmpdir(), 'cv-data.' + Date.now() + '.mjs')

// Node here isn't built with TS stripping, so bundle to JS first. Vite 8 ships
// rolldown (not esbuild), so use that.
//
// src/data/index.ts and src/data/sales.ts import each other and sales.ts needs
// index.ts's arrays at module load, so sales.ts has to evaluate first. The app
// pins that order in src/main.tsx; this entry does the same for the bundle.
const entry = resolve(tmpdir(), 'cv-entry.' + Date.now() + '.mjs')
writeFileSync(entry, [
  `import ${JSON.stringify(resolve(repo, 'src/data/sales.ts'))}`,
  `export * from ${JSON.stringify(resolve(repo, 'src/data/index.ts'))}`,
].join('\n'))

const build = await rolldown({ input: entry, platform: 'node' })
await build.write({ file: bundle, format: 'esm' })
await build.close()

const d = await import(pathToFileURL(bundle).href)
const resources = {
  customers: d.customers, leads: d.leads, projects: d.projects, consultants: d.consultants,
  sales_enquiries: d.salesEnquiries, sales_team: d.salesTeam, purchase_enquiries: d.purchaseEnquiries,
  quotations: d.quotations, orders: d.orders, employees: d.employees, visits: d.visits,
  targets: d.targets, tasks: d.tasks, communications: d.communications, comm_templates: d.commTemplates,
  follow_ups: d.followUps, notifications: d.notifications, alerts: d.alerts,
  // CRM-side tables. These used to ship only as bundled literals in
  // src/data/sales.ts, so the DB had no rows for them.
  crm_leads: d.crmLeads, routing_rules: d.routingRules, inbox_emails: d.inboxEmails,
  accounts: d.accounts, contacts: d.contacts, drafts: d.drafts,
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
