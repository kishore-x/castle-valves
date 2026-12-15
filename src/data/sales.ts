// Shivam-style sales/CRM data layer, wired to Castle Valves content.
// Mirrors the entities behind Shivam Cast's sales module: inbox emails,
// email drafts (approvals), routing rules, CRM leads with stages + activities,
// accounts & contacts, follow-up tasks — all valve-manufacturer flavoured.
import { salesTeam, salesEnquiries, CURRENT_USER } from './index'

// Real today, not a pinned date — every overdue/due-in calculation hangs off
// this, so a frozen value silently skews the whole follow-up view.
export const TODAY = new Date().toISOString().slice(0, 10)

export const verticals = [
  'HVAC & Building Services',
  'Fire Fighting',
  'Power & Energy',
  'Water & Wastewater',
  'Chemical & Process',
  'Oil & Gas',
]

export function inr(n?: number): string {
  if (!n) return '₹0'
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} L`
  return `₹${n.toLocaleString('en-IN')}`
}

export { initials } from '../lib/format'

export function dayDiff(due?: string): number | null {
  if (!due) return null
  return Math.round((new Date(due).getTime() - new Date(TODAY).getTime()) / 864e5)
}
export function dueTxt(due?: string): string {
  const d = dayDiff(due)
  if (d == null) return 'No date'
  if (d < 0) return `${-d} day${d === -1 ? '' : 's'} overdue`
  if (d === 0) return 'Due today'
  return `Due in ${d} day${d === 1 ? '' : 's'}`
}

// ---------------------------------------------------------------- Routing rules
export interface RoutingRule {
  id: string
  industry: string
  salespersonId: string
  salesperson: string
  priority: number
  active: boolean
}
export const routingRules: RoutingRule[] = verticals.map((v, i) => {
  const sp = salesTeam.find((s) => s.vertical === v)!
  return { id: `RR-${(i + 1).toString().padStart(2, '0')}`, industry: v, salespersonId: sp.id, salesperson: sp.name, priority: i + 1, active: true }
})
export const fallbackPerson = salesTeam.find((s) => s.fallback)!

// ---------------------------------------------------------------- Inbox emails
export type EmailState = 'Converted' | 'Linked' | 'Needs Review' | 'Ignored' | 'Error'
export interface InboxEmail {
  id: string
  fromName: string
  fromEmail: string
  subject: string
  snippet: string
  receivedAt: string
  category: string
  confidence: number | null
  state: EmailState
  enquiryId?: string
  attachments: number
  body: string
}
export const inboxEmails: InboxEmail[] = [
  { id: 'EM-9001', fromName: 'Rajesh Gupta', fromEmail: 'projects@globalhvac.example', subject: 'Enquiry for Butterfly Valves DN200', snippet: 'We require 40 Nos butterfly valves DN200, PN16 for our HVAC project…', receivedAt: '2026-12-14 09:12 am', category: 'Enquiry', confidence: 0.96, state: 'Converted', enquiryId: 'CV-ENQ-7001', attachments: 1, body: 'Sir,\n\nWe require 40 Nos Butterfly Valve DN200, PN16, CI body with SS disc, lever operated, for our upcoming HVAC project. Kindly share your best offer with delivery schedule and datasheet.\n\nRegards,\nRajesh Gupta\nGlobal HVAC' },
  { id: 'EM-9002', fromName: 'S. Khanna', fromEmail: 'mep@dlfprojects.example', subject: 'PICV requirement – DLF Mall', snippet: 'Pressure independent control valves DN50 with actuator, 120 Nos…', receivedAt: '2026-12-12 11:40 am', category: 'Enquiry', confidence: 0.94, state: 'Converted', enquiryId: 'CV-ENQ-7002', attachments: 2, body: 'Please quote for 120 Nos PICV DN50 (pressure independent, brass) with actuator for DLF Mall HVAC.' },
  { id: 'EM-9003', fromName: 'V. Iyer', fromEmail: 'procurement@tatapower.example', subject: 'Gate valves DN300 – tender', snippet: '25 Nos gate valve DN300, PN25, WCB, gear operated…', receivedAt: '2026-12-11 02:05 pm', category: 'Enquiry', confidence: 0.92, state: 'Converted', enquiryId: 'CV-ENQ-7003', attachments: 1, body: 'Enquiry for 25 Nos Gate Valve DN300, PN25, WCB body, gear operated. Attached tender specification.' },
  { id: 'EM-9004', fromName: 'Ravi', fromEmail: 'ravi.buyer@gmail.example', subject: 'valves', snippet: 'need some valves urgently, pls call', receivedAt: '2026-12-15 08:50 am', category: 'Enquiry (low confidence)', confidence: 0.38, state: 'Needs Review', enquiryId: 'CV-ENQ-7009', attachments: 0, body: 'need some valves urgently, pls call' },
  { id: 'EM-9005', fromName: 'SteelCast Foundry', fromEmail: 'sales@steelcast.example', subject: 'Updated casting price list – Dec 2026', snippet: 'Please find our revised WCB / CF8M casting rates…', receivedAt: '2026-12-13 04:20 pm', category: 'Vendor', confidence: 0.88, state: 'Ignored', attachments: 1, body: 'Dear Sir, please find our revised casting price list for December 2026.' },
  { id: 'EM-9006', fromName: 'J. Sethi', fromEmail: 'ff.tenders@metrorail.example', subject: 'Re: Fire Hydrant Valve offer', snippet: 'Thanks, can you confirm GM body as per IS 5290…', receivedAt: '2026-12-13 10:02 am', category: 'Thread reply', confidence: 0.9, state: 'Linked', enquiryId: 'CV-ENQ-7006', attachments: 0, body: 'Thanks for the offer. Please confirm GM body as per IS 5290 and lead time.' },
  { id: 'EM-9007', fromName: 'Placement Cell', fromEmail: 'careers@jobs.example', subject: 'Application for Sales Engineer role', snippet: 'Resume attached for your valve sales opening…', receivedAt: '2026-12-12 06:30 pm', category: 'Not a customer', confidence: 0.82, state: 'Ignored', attachments: 1, body: 'Please find my resume attached for the Sales Engineer position.' },
  { id: 'EM-9008', fromName: 'D. Kapoor', fromEmail: 'purchase@hindchem.example', subject: 'Lined ball valves – PFA', snippet: '36 Nos lined ball valve DN80, PFA lined SS316 flanged…', receivedAt: '2026-12-09 12:15 pm', category: 'Enquiry', confidence: 0.91, state: 'Converted', enquiryId: 'CV-ENQ-7008', attachments: 1, body: 'Enquiry for 36 Nos Lined Ball Valve DN80, PFA lined, SS316, flanged. Share offer and lining datasheet.' },
]

// ---------------------------------------------------------------- Email drafts (approvals)
export type DraftStatus = 'Pending Approval' | 'Sent' | 'Rejected' | 'Cancelled'
export interface Draft {
  id: string
  enquiryId: string
  type: 'acknowledgement' | 'clarification'
  to: string
  company: string
  owner: string
  subject: string
  body: string
  status: DraftStatus
  createdAt: string
  approvedBy?: string
  sentAt?: string
}
export const drafts: Draft[] = [
  {
    id: 'DR-5001', enquiryId: 'CV-ENQ-7001', type: 'acknowledgement', to: 'projects@globalhvac.example', company: 'Global HVAC', owner: 'Rahul Sharma',
    subject: 'Re: Enquiry for Butterfly Valves DN200', status: 'Pending Approval', createdAt: '2026-12-14 09:20 am',
    body: 'Dear Mr. Gupta,\n\nThank you for your enquiry for 40 Nos Butterfly Valve DN200 (PN16, CI body, SS disc, lever operated). We confirm receipt and our engineer is preparing a technical offer with delivery schedule.\n\nWe will revert within 2 working days.\n\nRegards,\nRahul Sharma\nCastle Valves',
  },
  {
    id: 'DR-5002', enquiryId: 'CV-ENQ-7007', type: 'clarification', to: 'ee.projects@gwb.example', company: 'Gujarat Water Board', owner: 'Sandeep Verma',
    subject: 'Clarification required – Sluice Valve DN400', status: 'Pending Approval', createdAt: '2026-12-13 05:30 am',
    body: 'Dear Sir,\n\nTo prepare an accurate offer for the Sluice Valve DN400, kindly confirm:\n1. Operating pressure rating (PN10 / PN16)\n2. End connection (flanged drilling standard)\n3. Operation (handwheel / gear / electric actuator)\n\nAwaiting your confirmation.\n\nRegards,\nSandeep Verma\nCastle Valves',
  },
  {
    id: 'DR-5003', enquiryId: 'CV-ENQ-7004', type: 'acknowledgement', to: 'fire.mep@lntconstruction.example', company: 'L&T Construction', owner: 'Amit Kumar',
    subject: 'Re: Ball Valve DN100 – Fire Fighting', status: 'Sent', createdAt: '2026-12-13 10:30 am', approvedBy: 'Amit Kumar', sentAt: '2026-12-13 11:05 am',
    body: 'Dear Mr. Raju,\n\nThank you for your enquiry. We confirm receipt of your requirement for 80 Nos Ball Valve DN100 (full bore, SS316, UL/FM). Offer follows shortly.\n\nRegards,\nAmit Kumar\nCastle Valves',
  },
  {
    id: 'DR-5004', enquiryId: 'CV-ENQ-7009', type: 'clarification', to: 'ravi.buyer@gmail.example', company: 'Unknown', owner: 'Unassigned',
    subject: 'Your valve requirement – a few details', status: 'Pending Approval', createdAt: '2026-12-15 09:00 am',
    body: 'Dear Sir,\n\nThank you for reaching out. To assist you, kindly share:\n- Type and size of valves required\n- Quantity\n- Application / industry\n\nRegards,\nCastle Valves Sales',
  },
]

// ---------------------------------------------------------------- CRM: stages, leads, accounts, contacts
export const crmStages = ['Lead', 'Contacted', 'Qualified', 'Quotation', 'Negotiation', 'Won', 'Lost'] as const
export type CrmStage = (typeof crmStages)[number]

export interface Account {
  id: string
  name: string
  vertical: string
  city: string
  country: string
  website: string
  domain: string
}
export const accounts: Account[] = [
  { id: 'AC-01', name: 'Global HVAC', vertical: 'HVAC & Building Services', city: 'Delhi', country: 'India', website: 'globalhvac.example', domain: 'globalhvac.example' },
  { id: 'AC-02', name: 'DLF Projects Ltd', vertical: 'HVAC & Building Services', city: 'Gurugram', country: 'India', website: 'dlfprojects.example', domain: 'dlfprojects.example' },
  { id: 'AC-03', name: 'Tata Power', vertical: 'Power & Energy', city: 'Mumbai', country: 'India', website: 'tatapower.example', domain: 'tatapower.example' },
  { id: 'AC-04', name: 'L&T Construction', vertical: 'Fire Fighting', city: 'Chennai', country: 'India', website: 'lntconstruction.example', domain: 'lntconstruction.example' },
  { id: 'AC-05', name: 'Reliance Infra', vertical: 'Oil & Gas', city: 'Mumbai', country: 'India', website: 'relianceinfra.example', domain: 'relianceinfra.example' },
  { id: 'AC-06', name: 'Metro Rail Corp', vertical: 'Fire Fighting', city: 'Delhi', country: 'India', website: 'metrorail.example', domain: 'metrorail.example' },
  { id: 'AC-07', name: 'Gujarat Water Board', vertical: 'Water & Wastewater', city: 'Ahmedabad', country: 'India', website: 'gwb.example', domain: 'gwb.example' },
  { id: 'AC-08', name: 'Hindustan Chemicals', vertical: 'Chemical & Process', city: 'Vadodara', country: 'India', website: 'hindchem.example', domain: 'hindchem.example' },
  { id: 'AC-09', name: 'Shapoorji Pallonji', vertical: 'Fire Fighting', city: 'Mumbai', country: 'India', website: 'shapoorji.example', domain: 'shapoorji.example' },
  { id: 'AC-10', name: 'AIIMS Delhi', vertical: 'HVAC & Building Services', city: 'Delhi', country: 'India', website: 'aiims.example', domain: 'aiims.example' },
]

export interface Contact {
  id: string
  name: string
  email: string
  phone: string
  accountId: string
}
export const contacts: Contact[] = [
  { id: 'CO-01', name: 'Rajesh Gupta', email: 'projects@globalhvac.example', phone: '+91 98100 23456', accountId: 'AC-01' },
  { id: 'CO-02', name: 'S. Khanna', email: 'mep@dlfprojects.example', phone: '+91 98100 44556', accountId: 'AC-02' },
  { id: 'CO-03', name: 'V. Iyer', email: 'procurement@tatapower.example', phone: '+91 98200 77889', accountId: 'AC-03' },
  { id: 'CO-04', name: 'M. Raju', email: 'fire.mep@lntconstruction.example', phone: '+91 98400 22110', accountId: 'AC-04' },
  { id: 'CO-05', name: 'A. Shah', email: 'projects@relianceinfra.example', phone: '+91 98200 33445', accountId: 'AC-05' },
  { id: 'CO-06', name: 'J. Sethi', email: 'ff.tenders@metrorail.example', phone: '+91 98100 66778', accountId: 'AC-06' },
  { id: 'CO-07', name: 'Er. Meena Kulkarni', email: 'ee.projects@gwb.example', phone: '+91 71220 56789', accountId: 'AC-07' },
  { id: 'CO-08', name: 'D. Kapoor', email: 'purchase@hindchem.example', phone: '+91 98250 99001', accountId: 'AC-08' },
  { id: 'CO-09', name: 'R. Mistry', email: 'procure@shapoorji.example', phone: '+91 98201 11223', accountId: 'AC-09' },
  { id: 'CO-10', name: 'Dr. S. Nair', email: 'engg@aiims.example', phone: '+91 98104 55667', accountId: 'AC-10' },
]

export type ActivityType = 'note' | 'call' | 'meeting' | 'task' | 'email' | 'stage' | 'system'
export interface LeadActivity {
  id: string
  type: ActivityType
  text: string
  by: string
  at: string
  dueAt?: string
  done?: boolean
}
export interface CrmLead {
  id: string
  accountId: string
  contactId: string
  title: string
  vertical: string
  stage: CrmStage
  value: number
  ownerId: string
  source: string
  createdAt: string
  expectedClose?: string
  lastActivityAt: string
  lostReason?: string
  enquiryIds: string[]
  activities: LeadActivity[]
}

// Each lead references the owner salesperson + account/contact.
const L = (
  id: string, accountId: string, contactId: string, title: string, vertical: string, stage: CrmStage,
  value: number, ownerVertical: string, source: string, createdAt: string, enquiryIds: string[],
  acts: LeadActivity[], expectedClose?: string, lostReason?: string,
): CrmLead => {
  const owner = salesTeam.find((s) => s.vertical === ownerVertical)!
  const last = acts.length ? acts[acts.length - 1].at : createdAt
  return { id, accountId, contactId, title, vertical, stage, value, ownerId: owner.id, source, createdAt, expectedClose, lostReason, enquiryIds, activities: acts, lastActivityAt: last }
}

export const crmLeads: CrmLead[] = [
  L('LD-0007', 'AC-01', 'CO-01', 'Butterfly Valve DN200 – 40 Nos', 'HVAC & Building Services', 'Qualified', 1200000, 'HVAC & Building Services', 'Email enquiry', '2026-12-14', ['CV-ENQ-7001'], [
    { id: 'A-7007-1', type: 'system', text: 'Lead created from email enquiry CV-ENQ-7001', by: 'AI', at: '2026-12-14 09:12 am' },
    { id: 'A-7007-2', type: 'email', text: 'Acknowledgement drafted (awaiting approval)', by: 'AI', at: '2026-12-14 09:20 am' },
    { id: 'A-7007-3', type: 'task', text: 'Call Rajesh to confirm actuator & delivery', by: 'Rahul Sharma', at: '2026-12-14 10:00 am', dueAt: '2026-12-14', done: false },
  ], '2026-12-28'),
  L('LD-0005', 'AC-02', 'CO-02', 'PICV DN50 – 120 Nos (DLF Mall)', 'HVAC & Building Services', 'Quotation', 1800000, 'HVAC & Building Services', 'Email enquiry', '2026-12-12', ['CV-ENQ-7002'], [
    { id: 'A-7005-1', type: 'system', text: 'Lead created from email enquiry CV-ENQ-7002', by: 'AI', at: '2026-12-12 11:40 am' },
    { id: 'A-7005-2', type: 'call', text: 'Spoke to Mr. Khanna – wants actuator included in offer', by: 'Rahul Sharma', at: '2026-12-13 03:10 pm' },
    { id: 'A-7005-3', type: 'task', text: 'Send revised PICV offer with actuator', by: 'Rahul Sharma', at: '2026-12-14 09:00 am', dueAt: '2026-12-15', done: false },
  ], '2026-12-30'),
  L('LD-0003', 'AC-03', 'CO-03', 'Gate Valve DN300 – 25 Nos', 'Power & Energy', 'Negotiation', 2200000, 'Power & Energy', 'Email enquiry', '2026-12-11', ['CV-ENQ-7003'], [
    { id: 'A-7003-1', type: 'system', text: 'Lead created from email enquiry CV-ENQ-7003', by: 'AI', at: '2026-12-11 02:05 pm' },
    { id: 'A-7003-2', type: 'meeting', text: 'Technical meeting with Tata procurement – price under review', by: 'Neha Singh', at: '2026-12-13 11:00 am' },
    { id: 'A-7003-3', type: 'task', text: 'Negotiation call on final price', by: 'Neha Singh', at: '2026-12-14 04:00 pm', dueAt: '2026-12-16', done: false },
  ], '2027-01-05'),
  L('LD-0004', 'AC-04', 'CO-04', 'Ball Valve DN100 – 80 Nos (FF)', 'Fire Fighting', 'Contacted', 1600000, 'Fire Fighting', 'Email enquiry', '2026-12-13', ['CV-ENQ-7004'], [
    { id: 'A-7004-1', type: 'system', text: 'Lead created from email enquiry CV-ENQ-7004', by: 'AI', at: '2026-12-13 10:20 am' },
    { id: 'A-7004-2', type: 'email', text: 'Acknowledgement sent to customer', by: 'Amit Kumar', at: '2026-12-13 11:05 am' },
    { id: 'A-7004-3', type: 'task', text: 'Share UL/FM datasheet', by: 'Amit Kumar', at: '2026-12-13 11:10 am', dueAt: '2026-12-13', done: false },
  ], '2026-12-29'),
  L('LD-0010', 'AC-05', 'CO-05', 'Check Valve DN150 – 60 Nos', 'Oil & Gas', 'Won', 900000, 'Oil & Gas', 'Email enquiry', '2026-12-05', ['CV-ENQ-7005'], [
    { id: 'A-7010-1', type: 'system', text: 'Lead created from email enquiry CV-ENQ-7005', by: 'AI', at: '2026-12-05 04:00 pm' },
    { id: 'A-7010-2', type: 'stage', text: 'Order confirmed – PO received', by: 'Imran Shaikh', at: '2026-12-11 02:00 pm' },
  ], '2026-12-11'),
  L('LD-0012', 'AC-06', 'CO-06', 'Fire Hydrant Valve – 150 Nos', 'Fire Fighting', 'Quotation', 2400000, 'Fire Fighting', 'Email enquiry', '2026-12-10', ['CV-ENQ-7006'], [
    { id: 'A-7012-1', type: 'system', text: 'Lead created from email enquiry CV-ENQ-7006', by: 'AI', at: '2026-12-10 09:30 am' },
    { id: 'A-7012-2', type: 'call', text: 'Customer asked to confirm GM body per IS 5290', by: 'Amit Kumar', at: '2026-12-13 10:05 am' },
    { id: 'A-7012-3', type: 'task', text: 'Submit hydrant valve quotation', by: 'Amit Kumar', at: '2026-12-14 05:00 pm', dueAt: '2026-12-15', done: false },
  ], '2026-12-31'),
  L('LD-0008', 'AC-07', 'CO-07', 'Sluice Valve DN400 – 18 Nos', 'Water & Wastewater', 'Lead', 2000000, 'Water & Wastewater', 'Email enquiry', '2026-12-13', ['CV-ENQ-7007'], [
    { id: 'A-7008-1', type: 'system', text: 'Lead created from email enquiry CV-ENQ-7007', by: 'AI', at: '2026-12-13 05:04 am' },
    { id: 'A-7008-2', type: 'task', text: 'Site visit – confirm pressure rating & actuation', by: 'Sandeep Verma', at: '2026-12-13 09:00 am', dueAt: '2026-12-18', done: false },
  ], '2027-01-10'),
  L('LD-0006', 'AC-08', 'CO-08', 'Lined Ball Valve DN80 – 36 Nos', 'Chemical & Process', 'Quotation', 1500000, 'Chemical & Process', 'Email enquiry', '2026-12-09', ['CV-ENQ-7008'], [
    { id: 'A-7006-1', type: 'system', text: 'Lead created from email enquiry CV-ENQ-7008', by: 'AI', at: '2026-12-09 12:15 pm' },
    { id: 'A-7006-2', type: 'note', text: 'PFA lining approval pending from customer QA', by: 'Priya Iyer', at: '2026-12-12 02:00 pm' },
    { id: 'A-7006-3', type: 'task', text: 'Follow up PFA lining approval', by: 'Priya Iyer', at: '2026-12-12 02:05 pm', dueAt: '2026-12-17', done: false },
  ], '2026-12-30'),
  L('LD-0011', 'AC-09', 'CO-09', 'FF system valves package', 'Fire Fighting', 'Negotiation', 3200000, 'Fire Fighting', 'Exhibition / trade fair', '2026-12-04', [], [
    { id: 'A-7011-1', type: 'meeting', text: 'Met at ACETECH expo – shared budgetary offer', by: 'Amit Kumar', at: '2026-12-04 01:00 pm' },
    { id: 'A-7011-2', type: 'task', text: 'Final price negotiation with Shapoorji', by: 'Amit Kumar', at: '2026-12-10 11:00 am', dueAt: '2026-12-12', done: false },
  ], '2026-12-28'),
  L('LD-0009', 'AC-10', 'CO-10', 'HVAC valve package – AIIMS', 'HVAC & Building Services', 'Lost', 1200000, 'HVAC & Building Services', 'Website form', '2026-11-20', [], [
    { id: 'A-7009-1', type: 'note', text: 'Enquiry via website', by: 'System', at: '2026-11-20 10:00 am' },
    { id: 'A-7009-2', type: 'stage', text: 'Lost – order placed with L1 bidder on price', by: 'Rahul Sharma', at: '2026-12-02 04:00 pm' },
  ], undefined, 'Lost to competitor on price (L1 bidder)'),
]

export function getLead(id: string): CrmLead | undefined {
  return crmLeads.find((l) => l.id === id)
}
export function getAccount(id: string): Account | undefined {
  return accounts.find((a) => a.id === id)
}
export function spName(id: string): string {
  return salesTeam.find((s) => s.id === id)?.name ?? '—'
}

// All follow-up tasks derived from lead activities of type task.
export interface FollowUpTask {
  id: string
  text: string
  by: string
  at: string
  dueAt?: string
  done: boolean
  lead: { id: string; account: string; vertical: string; owner: string }
}
export const followUpTasks: FollowUpTask[] = crmLeads.flatMap((l) =>
  l.activities
    .filter((a) => a.type === 'task')
    .map((a) => ({
      id: a.id,
      text: a.text,
      by: a.by,
      at: a.at,
      dueAt: a.dueAt,
      done: !!a.done,
      lead: { id: l.id, account: getAccount(l.accountId)?.name ?? l.accountId, vertical: l.vertical, owner: spName(l.ownerId) },
    })),
)

// ---------------------------------------------------------------- Derived summaries
export function leadValue(stage: CrmStage): boolean {
  return stage !== 'Won' && stage !== 'Lost'
}
export const crmSummary = {
  openLeads: crmLeads.filter((l) => leadValue(l.stage)).length,
  openValue: crmLeads.filter((l) => leadValue(l.stage)).reduce((n, l) => n + l.value, 0),
  won: crmLeads.filter((l) => l.stage === 'Won').length,
  wonValue: crmLeads.filter((l) => l.stage === 'Won').reduce((n, l) => n + l.value, 0),
  lost: crmLeads.filter((l) => l.stage === 'Lost').length,
  accounts: accounts.length,
  contacts: contacts.length,
  tasksOpen: followUpTasks.filter((t) => !t.done).length,
  tasksOverdue: followUpTasks.filter((t) => !t.done && (dayDiff(t.dueAt) ?? 1) < 0).length,
  byVertical: verticals.map((v) => ({
    vertical: v,
    open: crmLeads.filter((l) => l.vertical === v && leadValue(l.stage)).length,
    value: crmLeads.filter((l) => l.vertical === v && leadValue(l.stage)).reduce((n, l) => n + l.value, 0),
    won: crmLeads.filter((l) => l.vertical === v && l.stage === 'Won').length,
    owner: spName(routingRules.find((r) => r.industry === v)?.salespersonId ?? ''),
  })),
}

// Sales dashboard KPIs (enquiry pipeline overview).
export const salesOverview = {
  total: salesEnquiries.length,
  new24h: salesEnquiries.filter((e) => e.date === TODAY || e.date === '2026-12-14').length,
  autoAssigned: salesEnquiries.filter((e) => e.assigned && e.assignMethod === 'Auto').length,
  pendingReview: salesEnquiries.filter((e) => e.status === 'Manual Review' || !e.assigned).length,
  manualReview: salesEnquiries.filter((e) => e.status === 'Manual Review').length,
  pendingApprovals: drafts.filter((d) => d.status === 'Pending Approval').length,
  crmRegistered: crmLeads.length,
  emailsMonitored: inboxEmails.length,
  industries: verticals
    .map((v) => ({ name: v, count: salesEnquiries.filter((e) => e.industry === v).length }))
    .concat([{ name: 'Unclassified', count: salesEnquiries.filter((e) => e.industry === 'Unclassified').length }])
    .filter((i) => i.count > 0)
    .sort((a, b) => b.count - a.count),
}

export const aiActivity = [
  { msg: 'Classified email from Global HVAC as Enquiry (96%)', actor: 'AI', at: '2026-12-14 09:12 am', kind: 'cpu' },
  { msg: 'Auto-routed CV-ENQ-7001 to Rahul Sharma (HVAC rule)', actor: 'AI', at: '2026-12-14 09:13 am', kind: 'route' },
  { msg: 'Drafted acknowledgement for Global HVAC — awaiting approval', actor: 'AI', at: '2026-12-14 09:20 am', kind: 'mail' },
  { msg: 'Low-confidence email from Ravi flagged for manual review', actor: 'AI', at: '2026-12-15 08:50 am', kind: 'warn' },
  { msg: 'Lined ball valve enquiry linked to Hindustan Chemicals account', actor: 'AI', at: '2026-12-09 12:16 pm', kind: 'crm' },
  { msg: 'S. Kumar approved acknowledgement to L&T Construction', actor: 'S. Kumar', at: '2026-12-13 11:05 am', kind: 'user' },
  { msg: 'Vendor email from SteelCast Foundry ignored (not a customer)', actor: 'AI', at: '2026-12-13 04:20 pm', kind: 'cpu' },
]

export { CURRENT_USER, salesTeam, salesEnquiries }
