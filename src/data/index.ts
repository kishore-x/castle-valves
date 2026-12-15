// ============================================================================
// Castle Valves — Centralized mock data layer
// This is the single source of truth driving the whole demo UI.
// Swap this module for a real API/Supabase service without touching components.
// ============================================================================

import { api } from '../api'
import { PermissionError } from '../lib/errors'
import { crmLeads, routingRules, inboxEmails, accounts, contacts, drafts } from './sales'

// Re-exported so server/scripts/extract-seed.mjs, which bundles this module,
// can seed the CRM-side tables too.
export { accounts, contacts, drafts, crmLeads, routingRules, inboxEmails } from './sales'

export type StatusTone = 'green' | 'orange' | 'red' | 'blue' | 'purple' | 'cyan' | 'grey'

// ---------- KPIs ----------
export interface Kpi {
  id: string
  label: string
  value: string
  delta?: string
  deltaDir?: 'up' | 'down'
  sub?: string
  progress?: number
  icon: string
  color: StatusTone
  to: string
}

export let primaryKpis: Kpi[] = [
  { id: 'sales', label: 'Total Sales (MTD)', value: '₹ 2.48 Cr', delta: '+18% vs last month', deltaDir: 'up', icon: 'bar', color: 'blue', to: '/reports' },
  { id: 'target', label: 'Sales Target (MTD)', value: '₹ 3.00 Cr', sub: '83%', progress: 83, icon: 'target', color: 'green', to: '/target-management' },
  { id: 'leads', label: 'Total Leads', value: '246', delta: '+12%', deltaDir: 'up', icon: 'handshake', color: 'blue', to: '/leads' },
  { id: 'pipeline', label: 'Sales Pipeline', value: '₹ 8.75 Cr', delta: '+22%', deltaDir: 'up', icon: 'pipeline', color: 'purple', to: '/sales-pipeline' },
  { id: 'enquiries', label: 'Total Enquiries', value: '124', delta: '+15%', deltaDir: 'up', icon: 'mail', color: 'cyan', to: '/sales-enquiry' },
]

export let secondaryKpis: Kpi[] = [
  { id: 'approved', label: 'Approved Business', value: '₹ 5.12 Cr', sub: '(62% of Pipeline)', icon: 'shield', color: 'green', to: '/projects?status=Approved' },
  { id: 'pending', label: 'Pending Approvals', value: '₹ 2.20 Cr', sub: '(27 Projects)', icon: 'clock', color: 'orange', to: '/consultant-approval?status=Pending' },
  { id: 'notapproved', label: 'Not Approved', value: '₹ 0.75 Cr', sub: '(9 Projects)', icon: 'x', color: 'red', to: '/projects?status=Not Approved' },
  { id: 'quotpending', label: 'Quotations Pending', value: '48', delta: '+10%', deltaDir: 'up', icon: 'file', color: 'purple', to: '/quotations?status=Pending' },
  { id: 'orders', label: 'Orders Received', value: '₹ 1.96 Cr', delta: '+20%', deltaDir: 'up', icon: 'cart', color: 'green', to: '/orders' },
]

// ---------- Sales performance (crores) ----------
export let salesMonthly = [
  { label: 'Apr', sales: 1.8, target: 2.0 },
  { label: 'May', sales: 2.1, target: 2.3 },
  { label: 'Jun', sales: 2.0, target: 2.2 },
  { label: 'Jul', sales: 2.2, target: 2.5 },
  { label: 'Aug', sales: 2.4, target: 2.7 },
  { label: 'Sep', sales: 2.3, target: 2.6 },
  { label: 'Oct', sales: 2.48, target: 3.0 },
]

export let salesQuarterly = [
  { label: 'Q1', sales: 5.9, target: 6.5 },
  { label: 'Q2', sales: 6.9, target: 7.8 },
  { label: 'Q3', sales: 7.2, target: 8.3 },
  { label: 'Q4', sales: 2.48, target: 3.0 },
]

export let salesYearly = [
  { label: '2022', sales: 18.2, target: 20.0 },
  { label: '2023', sales: 21.6, target: 24.0 },
  { label: '2024', sales: 24.8, target: 27.0 },
  { label: '2025', sales: 22.6, target: 25.6 },
]

// ---------- Customer segmentation ----------
export let customerSegments = [
  { name: 'Consultant', value: 113, pct: 35, color: '#1769D2', to: '/customers?category=Consultant' },
  { name: 'Contractor', value: 146, pct: 45, color: '#16A36A', to: '/customers?category=Contractor' },
  { name: 'Dealer', value: 65, pct: 20, color: '#F59E0B', to: '/customers?category=Dealer' },
]
export let totalCustomers = 324

// ---------- Project status ----------
export let projectStatus = [
  { name: 'Approved', value: 42, pct: 36, color: '#16A36A', to: '/projects?status=Approved' },
  { name: 'Pending', value: 38, pct: 32, color: '#F59E0B', to: '/projects?status=Pending' },
  { name: 'Not Approved', value: 28, pct: 24, color: '#E24C4B', to: '/projects?status=Not Approved' },
  { name: 'Others', value: 10, pct: 8, color: '#8CA0BE', to: '/projects' },
]
export let totalProjects = 118

// ---------- Regional approval ----------
export interface RegionRow {
  region: string
  approved: number
  pending: number
  notApproved: number
  cx: number
  cy: number
}
export let regionalApproval: RegionRow[] = [
  { region: 'North', approved: 18, pending: 8, notApproved: 4, cx: 48, cy: 30 },
  { region: 'West', approved: 12, pending: 7, notApproved: 3, cx: 30, cy: 55 },
  { region: 'East', approved: 10, pending: 6, notApproved: 2, cx: 72, cy: 52 },
  { region: 'South', approved: 14, pending: 9, notApproved: 3, cx: 48, cy: 82 },
]

// ---------- Pipeline funnel ----------
export let pipelineFunnel = [
  { stage: 'Leads', value: 246, color: '#1769D2', to: '/leads' },
  { stage: 'Projects', value: 168, color: '#2E8FD6', to: '/projects' },
  { stage: 'Approvals', value: 97, color: '#16A36A', to: '/consultant-approval' },
  { stage: 'Enquiries', value: 72, color: '#36B37E', to: '/sales-enquiry' },
  { stage: 'Quotations', value: 48, color: '#F59E0B', to: '/quotations' },
  { stage: 'Orders', value: 32, color: '#FB8C3C', to: '/orders' },
]

// ---------- Top opportunities ----------
export interface Opportunity {
  rank: number
  name: string
  value: string
  status: string
  tone: StatusTone
}
export let topOpportunities: Opportunity[] = [
  { rank: 1, name: 'AIIMS Delhi – HVAC Project', value: '₹ 1.20 Cr', status: 'Approval Pending', tone: 'orange' },
  { rank: 2, name: 'DLF Mall – HVAC', value: '₹ 95 L', status: 'Quotation Pending', tone: 'blue' },
  { rank: 3, name: 'Tata Power – PHE', value: '₹ 80 L', status: 'On Track', tone: 'green' },
  { rank: 4, name: 'Metro Station – FF', value: '₹ 75 L', status: 'On Track', tone: 'green' },
  { rank: 5, name: 'Reliance – HVAC', value: '₹ 70 L', status: 'Follow-up', tone: 'cyan' },
]

// ---------- Alerts ----------
export interface AlertItem {
  id: number
  priority: 'High' | 'Medium' | 'Low'
  text: string
  age: string
}
export let alerts: AlertItem[] = [
  { id: 1, priority: 'High', text: 'ABC Hospital – PICV Approval Pending', age: '12 days' },
  { id: 2, priority: 'High', text: 'No reply from XYZ Consultants', age: '3 days' },
  { id: 3, priority: 'High', text: 'Quotation pending – ₹95 L', age: '7 days' },
  { id: 4, priority: 'Medium', text: 'Missed visit – North Region', age: 'Today' },
  { id: 5, priority: 'Medium', text: 'Project stuck at enquiry stage', age: '20 days' },
  { id: 6, priority: 'Low', text: 'Dealer target below 50% – South', age: 'This month' },
]

// ---------- Salesperson performance ----------
export interface SalespersonPerf {
  name: string
  visits: number
  enquiries: number
  quotations: number
  sales: string
  target: number
}
export let salespersonPerf: SalespersonPerf[] = [
  { name: 'Rahul Sharma', visits: 24, enquiries: 14, quotations: 10, sales: '₹48 L', target: 96 },
  { name: 'Amit Kumar', visits: 22, enquiries: 12, quotations: 8, sales: '₹42 L', target: 84 },
  { name: 'Neha Singh', visits: 26, enquiries: 16, quotations: 11, sales: '₹46 L', target: 92 },
  { name: 'Sandeep Verma', visits: 20, enquiries: 11, quotations: 7, sales: '₹38 L', target: 76 },
]

// ---------- Recent activities ----------
export interface Activity {
  time: string
  text: string
  type: 'enquiry' | 'approval' | 'order' | 'followup' | 'quotation'
}
export let recentActivities: Activity[] = [
  { time: '11:30 AM', text: 'New enquiry from Global HVAC', type: 'enquiry' },
  { time: '10:50 AM', text: 'Approval received – ABC Consultants', type: 'approval' },
  { time: '09:45 AM', text: 'PO received – Reliance Projects', type: 'order' },
  { time: '09:20 AM', text: 'Follow-up reminder – Tata Power', type: 'followup' },
  { time: '08:40 AM', text: 'Quotation sent – DLF Mall', type: 'quotation' },
]

// ---------- Notifications ----------
export let notifications = [
  { id: 1, text: 'New enquiry from Global HVAC', time: '2 min ago', unread: true },
  { id: 2, text: 'ABC Consultants approved PICV spec', time: '40 min ago', unread: true },
  { id: 3, text: 'PO received – Reliance Projects ₹70L', time: '2 hrs ago', unread: true },
  { id: 4, text: 'Quotation #QT-2045 pending > 7 days', time: '3 hrs ago', unread: false },
  { id: 5, text: 'Rahul Sharma logged 4 site visits', time: 'Yesterday', unread: false },
]

// ============================================================================
// Module records
// ============================================================================

export interface Customer {
  id: string
  name: string
  category: 'Consultant' | 'Contractor' | 'Dealer'
  city: string
  contact: string
  phone: string
  salesperson: string
  projects: number
  value: string
  status: 'Active' | 'Inactive'
}
export let customers: Customer[] = [
  { id: 'C-1001', name: 'AIIMS Delhi', category: 'Consultant', city: 'Delhi', contact: 'Dr. R. Mehta', phone: '+91 98100 11223', salesperson: 'Rahul Sharma', projects: 4, value: '₹1.20 Cr', status: 'Active' },
  { id: 'C-1002', name: 'DLF Projects Ltd', category: 'Contractor', city: 'Gurugram', contact: 'S. Khanna', phone: '+91 98100 44556', salesperson: 'Amit Kumar', projects: 6, value: '₹95 L', status: 'Active' },
  { id: 'C-1003', name: 'Tata Power', category: 'Consultant', city: 'Mumbai', contact: 'V. Iyer', phone: '+91 98200 77889', salesperson: 'Neha Singh', projects: 3, value: '₹80 L', status: 'Active' },
  { id: 'C-1004', name: 'L&T Construction', category: 'Contractor', city: 'Chennai', contact: 'M. Raju', phone: '+91 98400 22110', salesperson: 'Sandeep Verma', projects: 8, value: '₹1.60 Cr', status: 'Active' },
  { id: 'C-1005', name: 'Reliance Infra', category: 'Contractor', city: 'Mumbai', contact: 'A. Shah', phone: '+91 98200 33445', salesperson: 'Neha Singh', projects: 5, value: '₹70 L', status: 'Active' },
  { id: 'C-1006', name: 'Blue Star Dealers', category: 'Dealer', city: 'Pune', contact: 'P. Deshmukh', phone: '+91 98220 55667', salesperson: 'Amit Kumar', projects: 2, value: '₹28 L', status: 'Active' },
  { id: 'C-1007', name: 'Voltas Engineering', category: 'Consultant', city: 'Bengaluru', contact: 'K. Nair', phone: '+91 98450 88990', salesperson: 'Rahul Sharma', projects: 3, value: '₹52 L', status: 'Inactive' },
  { id: 'C-1008', name: 'Metro Rail Corp', category: 'Consultant', city: 'Delhi', contact: 'J. Sethi', phone: '+91 98100 66778', salesperson: 'Rahul Sharma', projects: 2, value: '₹75 L', status: 'Active' },
  { id: 'C-1009', name: 'Godrej Properties', category: 'Contractor', city: 'Mumbai', contact: 'D. Kapoor', phone: '+91 98200 99001', salesperson: 'Neha Singh', projects: 4, value: '₹64 L', status: 'Active' },
  { id: 'C-1010', name: 'Hind Pipes & Fittings', category: 'Dealer', city: 'Ahmedabad', contact: 'H. Patel', phone: '+91 98250 12345', salesperson: 'Sandeep Verma', projects: 1, value: '₹18 L', status: 'Active' },
  { id: 'C-1011', name: 'Shapoorji Pallonji', category: 'Contractor', city: 'Mumbai', contact: 'F. Mistry', phone: '+91 98200 54321', salesperson: 'Amit Kumar', projects: 7, value: '₹1.10 Cr', status: 'Active' },
  { id: 'C-1012', name: 'Kolkata Metro', category: 'Consultant', city: 'Kolkata', contact: 'B. Das', phone: '+91 98300 11224', salesperson: 'Sandeep Verma', projects: 2, value: '₹48 L', status: 'Active' },
]

export interface Lead {
  id: string
  name: string
  company: string
  source: string
  assignedTo: string
  status: 'New' | 'Contacted' | 'Qualified' | 'Proposal' | 'Converted' | 'Lost'
  value: string
  followUp: string
}
export let leads: Lead[] = [
  { id: 'L-5001', name: 'Rajesh Gupta', company: 'Global HVAC', source: 'Website', assignedTo: 'Rahul Sharma', status: 'New', value: '₹35 L', followUp: '2026-12-16' },
  { id: 'L-5002', name: 'Sunita Rao', company: 'Prime Builders', source: 'Referral', assignedTo: 'Neha Singh', status: 'Contacted', value: '₹22 L', followUp: '2026-12-15' },
  { id: 'L-5003', name: 'Imran Ali', company: 'Crescent MEP', source: 'Exhibition', assignedTo: 'Amit Kumar', status: 'Qualified', value: '₹48 L', followUp: '2026-12-18' },
  { id: 'L-5004', name: 'Deepa Nair', company: 'Southern Cooling', source: 'Cold Call', assignedTo: 'Sandeep Verma', status: 'Proposal', value: '₹60 L', followUp: '2026-12-17' },
  { id: 'L-5005', name: 'Vikram Singh', company: 'NorthEdge Infra', source: 'Website', assignedTo: 'Rahul Sharma', status: 'New', value: '₹18 L', followUp: '2026-12-20' },
  { id: 'L-5006', name: 'Anita Desai', company: 'Skyline MEP', source: 'LinkedIn', assignedTo: 'Neha Singh', status: 'Converted', value: '₹52 L', followUp: '—' },
  { id: 'L-5007', name: 'Mohit Jain', company: 'Urban Pipes', source: 'Referral', assignedTo: 'Amit Kumar', status: 'Lost', value: '₹12 L', followUp: '—' },
  { id: 'L-5008', name: 'Kavya Menon', company: 'Aqua Systems', source: 'Exhibition', assignedTo: 'Sandeep Verma', status: 'Contacted', value: '₹40 L', followUp: '2026-12-19' },
]

export interface Project {
  id: string
  name: string
  customer: string
  type: 'HVAC' | 'PHE' | 'Fire Fighting' | 'Plumbing'
  value: string
  consultant: string
  salesperson: string
  stage: string
  status: 'Approved' | 'Pending' | 'Not Approved' | 'Others'
  closure: string
}
export let projects: Project[] = [
  { id: 'P-9001', name: 'AIIMS Delhi – HVAC Project', customer: 'AIIMS Delhi', type: 'HVAC', value: '₹1.20 Cr', consultant: 'ABC Consultants', salesperson: 'Rahul Sharma', stage: 'Approval', status: 'Pending', closure: '2027-02-10' },
  { id: 'P-9002', name: 'DLF Mall – HVAC', customer: 'DLF Projects Ltd', type: 'HVAC', value: '₹95 L', consultant: 'Voltas Engineering', salesperson: 'Amit Kumar', stage: 'Quotation', status: 'Pending', closure: '2027-01-25' },
  { id: 'P-9003', name: 'Tata Power – PHE', customer: 'Tata Power', type: 'PHE', value: '₹80 L', consultant: 'Tata Consulting', salesperson: 'Neha Singh', stage: 'Negotiation', status: 'Approved', closure: '2027-01-15' },
  { id: 'P-9004', name: 'Metro Station – FF', customer: 'Metro Rail Corp', type: 'Fire Fighting', value: '₹75 L', consultant: 'Metro Consult', salesperson: 'Rahul Sharma', stage: 'Order', status: 'Approved', closure: '2026-12-30' },
  { id: 'P-9005', name: 'Reliance – HVAC', customer: 'Reliance Infra', type: 'HVAC', value: '₹70 L', consultant: 'ABC Consultants', salesperson: 'Neha Singh', stage: 'Follow-up', status: 'Pending', closure: '2027-03-05' },
  { id: 'P-9006', name: 'L&T Tower – Plumbing', customer: 'L&T Construction', type: 'Plumbing', value: '₹1.60 Cr', consultant: 'L&T Design', salesperson: 'Sandeep Verma', stage: 'Approval', status: 'Approved', closure: '2027-02-28' },
  { id: 'P-9007', name: 'Godrej Garden City – PHE', customer: 'Godrej Properties', type: 'PHE', value: '₹64 L', consultant: 'Godrej MEP', salesperson: 'Neha Singh', stage: 'Enquiry', status: 'Not Approved', closure: '2027-04-10' },
  { id: 'P-9008', name: 'Shapoorji Hub – FF', customer: 'Shapoorji Pallonji', type: 'Fire Fighting', value: '₹1.10 Cr', consultant: 'SP Consult', salesperson: 'Amit Kumar', stage: 'Quotation', status: 'Pending', closure: '2027-03-18' },
  { id: 'P-9009', name: 'Kolkata Metro – HVAC', customer: 'Kolkata Metro', type: 'HVAC', value: '₹48 L', consultant: 'Metro Consult', salesperson: 'Sandeep Verma', stage: 'Lost', status: 'Not Approved', closure: '—' },
  { id: 'P-9010', name: 'Blue Star Retail – HVAC', customer: 'Blue Star Dealers', type: 'HVAC', value: '₹28 L', consultant: 'Blue Star', salesperson: 'Amit Kumar', stage: 'Order', status: 'Approved', closure: '2026-12-22' },
]

export interface Consultant {
  id: string
  name: string
  region: string
  specialisation: string
  requestDate: string
  documents: number
  status: 'Approved' | 'Pending' | 'Rejected'
}
export let consultants: Consultant[] = [
  { id: 'CON-301', name: 'ABC Consultants', region: 'North', specialisation: 'HVAC', requestDate: '2026-11-28', documents: 6, status: 'Approved' },
  { id: 'CON-302', name: 'XYZ Consultants', region: 'North', specialisation: 'Fire Fighting', requestDate: '2026-12-01', documents: 4, status: 'Pending' },
  { id: 'CON-303', name: 'Tata Consulting', region: 'West', specialisation: 'PHE', requestDate: '2026-11-20', documents: 7, status: 'Approved' },
  { id: 'CON-304', name: 'Metro Consult', region: 'North', specialisation: 'HVAC', requestDate: '2026-12-05', documents: 5, status: 'Pending' },
  { id: 'CON-305', name: 'Southern Designs', region: 'South', specialisation: 'Plumbing', requestDate: '2026-11-15', documents: 3, status: 'Rejected' },
  { id: 'CON-306', name: 'East Coast MEP', region: 'East', specialisation: 'HVAC', requestDate: '2026-12-08', documents: 6, status: 'Pending' },
  { id: 'CON-307', name: 'SP Consult', region: 'West', specialisation: 'Fire Fighting', requestDate: '2026-11-30', documents: 8, status: 'Approved' },
]

export type EnquiryStatus = 'Open' | 'In Progress' | 'Quoted' | 'Closed' | 'Manual Review'

export interface EnquiryComm {
  dir: 'Received' | 'Sent' | 'Draft'
  subject: string
  from: string
  to: string
  date: string
  body: string
}
export interface TimelineEvent {
  label: string
  note?: string
  at: string
  kind: 'received' | 'routed' | 'assigned' | 'contacted' | 'quoted' | 'clarify' | 'closed' | 'note'
}
export interface AssignmentRecord {
  when: string
  enquiry: string
  from: string
  to: string
  method: 'Auto' | 'Manual'
  by: string
  reason: string
}

export interface Enquiry {
  id: string
  customer: string
  contactName: string
  email: string
  phone: string
  city: string
  industry: string
  product: string
  qty: number
  specs: string
  value: string
  salesperson: string
  salesEmail: string
  assigned: boolean
  assignMethod: 'Auto' | 'Manual'
  assignReason: string
  crmLead: string
  received: string
  status: EnquiryStatus
  date: string
  summary: string
  timeline: TimelineEvent[]
  comms: EnquiryComm[]
}

function emailBody(product: string, qty: number, specs: string): string {
  return `Sir,\n\nFor our upcoming project we require ${product.toLowerCase()} as per the requirement below. Kindly share your best offer with delivery schedule and technical datasheet.\n\nQuantity: ${qty} Nos\nSpecification: ${specs}\n\nPlease treat this as priority. Looking forward to your quotation.\n\nRegards`
}

export let salesEnquiries: Enquiry[] = [
  {
    id: 'CV-ENQ-7001', customer: 'Global HVAC', contactName: 'Rajesh Gupta', email: 'projects@globalhvac.example', phone: '+91 98100 23456', city: 'Delhi',
    industry: 'HVAC & Building Services', product: 'Butterfly Valve DN200', qty: 40, specs: 'PN16, CI body, SS disc, lever operated', value: '₹12 L',
    salesperson: 'Rahul Sharma', salesEmail: 'rahul.sharma@castlevalves.in', assigned: true, assignMethod: 'Auto',
    assignReason: 'Routing rule: HVAC & Building Services → Rahul Sharma', crmLead: 'LD-0007', received: '2026-12-14 09:12 am', status: 'Open', date: '2026-12-14',
    summary: 'Global HVAC enquired about 40 Nos × Butterfly Valve DN200 (HVAC & Building Services).',
    timeline: [], comms: [],
  },
  {
    id: 'CV-ENQ-7002', customer: 'DLF Projects Ltd', contactName: 'S. Khanna', email: 'mep@dlfprojects.example', phone: '+91 98100 44556', city: 'Gurugram',
    industry: 'HVAC & Building Services', product: 'PICV DN50', qty: 120, specs: 'Pressure independent, brass, with actuator', value: '₹18 L',
    salesperson: 'Rahul Sharma', salesEmail: 'rahul.sharma@castlevalves.in', assigned: true, assignMethod: 'Auto',
    assignReason: 'Routing rule: HVAC & Building Services → Rahul Sharma', crmLead: 'LD-0005', received: '2026-12-12 11:40 am', status: 'Quoted', date: '2026-12-12',
    summary: 'DLF Projects Ltd enquired about 120 Nos × PICV DN50 (HVAC & Building Services).',
    timeline: [], comms: [],
  },
  {
    id: 'CV-ENQ-7003', customer: 'Tata Power', contactName: 'V. Iyer', email: 'procurement@tatapower.example', phone: '+91 98200 77889', city: 'Mumbai',
    industry: 'Power & Energy', product: 'Gate Valve DN300', qty: 25, specs: 'PN25, WCB body, gear operated', value: '₹22 L',
    salesperson: 'Neha Singh', salesEmail: 'neha.singh@castlevalves.in', assigned: true, assignMethod: 'Auto',
    assignReason: 'Routing rule: Power & Energy → Neha Singh', crmLead: 'LD-0003', received: '2026-12-11 02:05 pm', status: 'In Progress', date: '2026-12-11',
    summary: 'Tata Power enquired about 25 Nos × Gate Valve DN300 (Power & Energy).',
    timeline: [], comms: [],
  },
  {
    id: 'CV-ENQ-7004', customer: 'L&T Construction', contactName: 'M. Raju', email: 'fire.mep@lntconstruction.example', phone: '+91 98400 22110', city: 'Chennai',
    industry: 'Fire Fighting', product: 'Ball Valve DN100', qty: 80, specs: 'Full bore, SS316, UL/FM', value: '₹16 L',
    salesperson: 'Amit Kumar', salesEmail: 'amit.kumar@castlevalves.in', assigned: true, assignMethod: 'Auto',
    assignReason: 'Routing rule: Fire Fighting → Amit Kumar', crmLead: 'LD-0004', received: '2026-12-13 10:20 am', status: 'Open', date: '2026-12-13',
    summary: 'L&T Construction enquired about 80 Nos × Ball Valve DN100 (Fire Fighting).',
    timeline: [], comms: [],
  },
  {
    id: 'CV-ENQ-7005', customer: 'Reliance Infra', contactName: 'A. Shah', email: 'projects@relianceinfra.example', phone: '+91 98200 33445', city: 'Mumbai',
    industry: 'Oil & Gas', product: 'Check Valve DN150', qty: 60, specs: 'Dual plate, CI, wafer type', value: '₹9 L',
    salesperson: 'Imran Shaikh', salesEmail: 'imran.shaikh@castlevalves.in', assigned: true, assignMethod: 'Auto',
    assignReason: 'Routing rule: Oil & Gas → Imran Shaikh', crmLead: 'LD-0010', received: '2026-12-05 04:00 pm', status: 'Closed', date: '2026-12-05',
    summary: 'Reliance Infra enquired about 60 Nos × Check Valve DN150 (Oil & Gas).',
    timeline: [], comms: [],
  },
  {
    id: 'CV-ENQ-7006', customer: 'Metro Rail Corp', contactName: 'J. Sethi', email: 'ff.tenders@metrorail.example', phone: '+91 98100 66778', city: 'Delhi',
    industry: 'Fire Fighting', product: 'Fire Hydrant Valve', qty: 150, specs: 'IS 5290, GM body, flanged', value: '₹24 L',
    salesperson: 'Amit Kumar', salesEmail: 'amit.kumar@castlevalves.in', assigned: true, assignMethod: 'Auto',
    assignReason: 'Routing rule: Fire Fighting → Amit Kumar', crmLead: 'LD-0012', received: '2026-12-10 09:30 am', status: 'In Progress', date: '2026-12-10',
    summary: 'Metro Rail Corp enquired about 150 Nos × Fire Hydrant Valve (Fire Fighting).',
    timeline: [], comms: [],
  },
  {
    id: 'CV-ENQ-7007', customer: 'Gujarat Water Board', contactName: 'Er. Meena Kulkarni', email: 'ee.projects@gwb.example', phone: '+91 71220 56789', city: 'Ahmedabad',
    industry: 'Water & Wastewater', product: 'Sluice Valve DN400', qty: 18, specs: 'PN10, CI body, resilient seated', value: '₹20 L',
    salesperson: 'Sandeep Verma', salesEmail: 'sandeep.verma@castlevalves.in', assigned: true, assignMethod: 'Auto',
    assignReason: 'Routing rule: Water & Wastewater → Sandeep Verma', crmLead: 'LD-0008', received: '2026-12-13 05:04 am', status: 'Open', date: '2026-12-13',
    summary: 'Gujarat Water Board enquired about 18 Nos × Sluice Valve DN400 (Water & Wastewater).',
    timeline: [], comms: [],
  },
  {
    id: 'CV-ENQ-7008', customer: 'Hindustan Chemicals', contactName: 'D. Kapoor', email: 'purchase@hindchem.example', phone: '+91 98250 99001', city: 'Vadodara',
    industry: 'Chemical & Process', product: 'Lined Ball Valve DN80', qty: 36, specs: 'PFA lined, SS316, flanged', value: '₹15 L',
    salesperson: 'Priya Iyer', salesEmail: 'priya.iyer@castlevalves.in', assigned: true, assignMethod: 'Manual',
    assignReason: 'Manually assigned by S. Kumar (vertical overlap)', crmLead: 'LD-0006', received: '2026-12-09 12:15 pm', status: 'Quoted', date: '2026-12-09',
    summary: 'Hindustan Chemicals enquired about 36 Nos × Lined Ball Valve DN80 (Chemical & Process).',
    timeline: [], comms: [],
  },
  {
    id: 'CV-ENQ-7009', customer: 'Unknown', contactName: 'Ravi', email: 'ravi.buyer@gmail.example', phone: '—', city: '—',
    industry: 'Unclassified', product: 'Valves (unspecified)', qty: 0, specs: 'Not specified in email', value: '—',
    salesperson: '', salesEmail: '', assigned: false, assignMethod: 'Manual',
    assignReason: 'No matching routing rule — awaiting human decision', crmLead: '—', received: '2026-12-15 08:50 am', status: 'Manual Review', date: '2026-12-15',
    summary: 'Unclassified enquiry from Ravi — product and industry could not be determined automatically.',
    timeline: [], comms: [],
  },
]

// Build timeline + communications for each enquiry from its fields.
salesEnquiries.forEach((e) => {
  const tl: TimelineEvent[] = [{ label: 'Enquiry received by email', note: `From ${e.contactName}`, at: e.received, kind: 'received' }]
  if (e.assigned) {
    tl.push({ label: `${e.assignMethod} routed to ${e.salesperson}`, note: e.assignReason, at: e.received, kind: 'routed' })
    tl.push({ label: `Assigned · ${e.salesperson}`, note: e.industry, at: e.received, kind: 'assigned' })
  } else {
    tl.push({ label: 'Flagged for manual review', note: e.assignReason, at: e.received, kind: 'note' })
  }
  if (['In Progress', 'Quoted', 'Closed'].includes(e.status))
    tl.push({ label: 'Acknowledgement sent to customer', at: e.date, kind: 'contacted' })
  if (['Quoted', 'Closed'].includes(e.status))
    tl.push({ label: 'Quotation prepared & sent', note: e.value, at: e.date, kind: 'quoted' })
  if (e.status === 'Closed') tl.push({ label: 'Enquiry closed — order secured', at: e.date, kind: 'closed' })
  e.timeline = tl

  const comms: EnquiryComm[] = [
    { dir: 'Received', subject: `Enquiry – ${e.product}`, from: e.email, to: 'sales@castlevalves.in', date: e.received, body: emailBody(e.product, e.qty, e.specs) },
  ]
  if (['In Progress', 'Quoted', 'Closed'].includes(e.status))
    comms.push({ dir: 'Sent', subject: `Re: Enquiry – ${e.product}`, from: e.salesEmail, to: e.email, date: e.date, body: 'Thank you for your enquiry. We acknowledge receipt and are preparing a technical offer. Our engineer will revert shortly.' })
  if (['Quoted', 'Closed'].includes(e.status))
    comms.push({ dir: 'Sent', subject: `Quotation – ${e.product}`, from: e.salesEmail, to: e.email, date: e.date, body: `Please find our offer for ${e.qty} Nos ${e.product}. Total value ${e.value}. Prices valid for 30 days.` })
  e.comms = comms
})

export function getEnquiry(id: string): Enquiry | undefined {
  return salesEnquiries.find((e) => e.id === id)
}

// ---------- Sales team / routing roster ----------
export interface SalesPerson {
  id: string
  name: string
  vertical: string
  email: string
  phone: string
  fallback: boolean
  active: boolean
}
export let salesTeam: SalesPerson[] = [
  { id: 'SP-01', name: 'Rahul Sharma', vertical: 'HVAC & Building Services', email: 'rahul.sharma@castlevalves.in', phone: '+91 98110 00002', fallback: true, active: true },
  { id: 'SP-02', name: 'Amit Kumar', vertical: 'Fire Fighting', email: 'amit.kumar@castlevalves.in', phone: '+91 98110 00003', fallback: false, active: true },
  { id: 'SP-03', name: 'Neha Singh', vertical: 'Power & Energy', email: 'neha.singh@castlevalves.in', phone: '+91 98110 00004', fallback: false, active: true },
  { id: 'SP-04', name: 'Sandeep Verma', vertical: 'Water & Wastewater', email: 'sandeep.verma@castlevalves.in', phone: '+91 98110 00005', fallback: false, active: true },
  { id: 'SP-05', name: 'Priya Iyer', vertical: 'Chemical & Process', email: 'priya.iyer@castlevalves.in', phone: '+91 98110 00008', fallback: false, active: true },
  { id: 'SP-06', name: 'Imran Shaikh', vertical: 'Oil & Gas', email: 'imran.shaikh@castlevalves.in', phone: '+91 98110 00009', fallback: false, active: true },
]

export function openEnquiriesFor(name: string): Enquiry[] {
  return salesEnquiries.filter((e) => e.salesperson === name && e.status !== 'Closed')
}

export let assignmentHistory: AssignmentRecord[] = salesEnquiries
  .filter((e) => e.assigned)
  .map((e) => ({ when: e.received, enquiry: e.id, from: '—', to: e.salesperson, method: e.assignMethod, by: e.assignMethod === 'Auto' ? 'AI' : 'S. Kumar', reason: e.assignReason }))
  .sort((a, b) => (a.when < b.when ? 1 : -1))

export interface PurchaseEnquiry {
  id: string
  vendor: string
  material: string
  qty: string
  value: string
  status: 'Open' | 'Quoted' | 'Ordered' | 'Received'
  date: string
}
export let purchaseEnquiries: PurchaseEnquiry[] = [
  { id: 'PE-401', vendor: 'Steelcast Foundry', material: 'WCB Castings', qty: '2.5 MT', value: '₹6.2 L', status: 'Quoted', date: '2026-12-10' },
  { id: 'PE-402', vendor: 'Precision Machining Co', material: 'SS316 Discs', qty: '400 nos', value: '₹3.8 L', status: 'Ordered', date: '2026-12-08' },
  { id: 'PE-403', vendor: 'Rubber Seals India', material: 'EPDM Seats', qty: '1200 nos', value: '₹1.4 L', status: 'Received', date: '2026-12-02' },
  { id: 'PE-404', vendor: 'FastenAll Ltd', material: 'SS Fasteners', qty: '5000 nos', value: '₹0.9 L', status: 'Open', date: '2026-12-13' },
  { id: 'PE-405', vendor: 'Bharat Forge', material: 'Forged Bodies', qty: '1.8 MT', value: '₹7.5 L', status: 'Quoted', date: '2026-12-11' },
]

export interface Quotation {
  id: string
  customer: string
  project: string
  amount: string
  gst: string
  total: string
  status: 'Draft' | 'Sent' | 'Pending' | 'Approved' | 'Rejected'
  date: string
}
export let quotations: Quotation[] = [
  { id: 'QT-2045', customer: 'DLF Projects Ltd', project: 'DLF Mall – HVAC', amount: '₹80.5 L', gst: '₹14.5 L', total: '₹95.0 L', status: 'Pending', date: '2026-12-08' },
  { id: 'QT-2046', customer: 'AIIMS Delhi', project: 'AIIMS Delhi – HVAC', amount: '₹1.01 Cr', gst: '₹18.3 L', total: '₹1.20 Cr', status: 'Sent', date: '2026-12-09' },
  { id: 'QT-2047', customer: 'Tata Power', project: 'Tata Power – PHE', amount: '₹67.8 L', gst: '₹12.2 L', total: '₹80.0 L', status: 'Approved', date: '2026-12-01' },
  { id: 'QT-2048', customer: 'Reliance Infra', project: 'Reliance – HVAC', amount: '₹59.3 L', gst: '₹10.7 L', total: '₹70.0 L', status: 'Pending', date: '2026-12-07' },
  { id: 'QT-2049', customer: 'L&T Construction', project: 'L&T Tower – Plumbing', amount: '₹1.36 Cr', gst: '₹24.4 L', total: '₹1.60 Cr', status: 'Draft', date: '2026-12-13' },
  { id: 'QT-2050', customer: 'Shapoorji Pallonji', project: 'Shapoorji Hub – FF', amount: '₹93.2 L', gst: '₹16.8 L', total: '₹1.10 Cr', status: 'Sent', date: '2026-12-12' },
]

export interface QuotationItem {
  product: string
  qty: number
  unit: string
  rate: number
  gst: number
}
export let sampleQuotationItems: QuotationItem[] = [
  { product: 'Butterfly Valve DN200 PN16', qty: 40, unit: 'nos', rate: 18500, gst: 18 },
  { product: 'PICV DN50 Brass', qty: 120, unit: 'nos', rate: 9800, gst: 18 },
  { product: 'Gate Valve DN300 WCB', qty: 25, unit: 'nos', rate: 42000, gst: 18 },
  { product: 'Actuator (electric) 230V', qty: 40, unit: 'nos', rate: 26500, gst: 18 },
]

export interface Order {
  id: string
  poRef: string
  customer: string
  value: string
  delivery: string
  status: 'Processing' | 'In Production' | 'Dispatched' | 'Delivered'
  payment: 'Paid' | 'Partial' | 'Pending'
}
export let orders: Order[] = [
  { id: 'SO-3012', poRef: 'PO-RIL-8841', customer: 'Reliance Infra', value: '₹70 L', delivery: '2027-01-20', status: 'In Production', payment: 'Partial' },
  { id: 'SO-3013', poRef: 'PO-METRO-553', customer: 'Metro Rail Corp', value: '₹75 L', delivery: '2026-12-30', status: 'Dispatched', payment: 'Paid' },
  { id: 'SO-3014', poRef: 'PO-TATA-209', customer: 'Tata Power', value: '₹80 L', delivery: '2027-01-15', status: 'Processing', payment: 'Pending' },
  { id: 'SO-3015', poRef: 'PO-BS-114', customer: 'Blue Star Dealers', value: '₹28 L', delivery: '2026-12-22', status: 'Delivered', payment: 'Paid' },
  { id: 'SO-3016', poRef: 'PO-LT-662', customer: 'L&T Construction', value: '₹1.60 Cr', delivery: '2027-02-28', status: 'In Production', payment: 'Partial' },
]

export interface Employee {
  id: string
  name: string
  department: string
  role: string
  phone: string
  region: string
  manager: string
}
export let employees: Employee[] = [
  { id: 'E-101', name: 'S. Kumar', department: 'Sales', role: 'Sales Manager', phone: '+91 98110 00001', region: 'All India', manager: '—' },
  { id: 'E-102', name: 'Rahul Sharma', department: 'Sales', role: 'Sales Executive', phone: '+91 98110 00002', region: 'North', manager: 'S. Kumar' },
  { id: 'E-103', name: 'Amit Kumar', department: 'Sales', role: 'Sales Executive', phone: '+91 98110 00003', region: 'West', manager: 'S. Kumar' },
  { id: 'E-104', name: 'Neha Singh', department: 'Sales', role: 'Sales Executive', phone: '+91 98110 00004', region: 'West', manager: 'S. Kumar' },
  { id: 'E-105', name: 'Sandeep Verma', department: 'Sales', role: 'Sales Executive', phone: '+91 98110 00005', region: 'South', manager: 'S. Kumar' },
  { id: 'E-106', name: 'Priya Menon', department: 'Operations', role: 'Operations Lead', phone: '+91 98110 00006', region: 'West', manager: 'S. Kumar' },
  { id: 'E-107', name: 'Rohit Bansal', department: 'Accounts', role: 'Accounts Manager', phone: '+91 98110 00007', region: 'All India', manager: '—' },
]

export interface Visit {
  id: string
  salesperson: string
  customer: string
  purpose: string
  outcome: string
  date: string
}
export let visits: Visit[] = [
  { id: 'V-801', salesperson: 'Rahul Sharma', customer: 'AIIMS Delhi', purpose: 'Spec discussion', outcome: 'Enquiry generated', date: '2026-12-14' },
  { id: 'V-802', salesperson: 'Amit Kumar', customer: 'DLF Projects Ltd', purpose: 'Quotation review', outcome: 'Follow-up set', date: '2026-12-13' },
  { id: 'V-803', salesperson: 'Neha Singh', customer: 'Tata Power', purpose: 'Negotiation', outcome: 'Verbal confirm', date: '2026-12-12' },
  { id: 'V-804', salesperson: 'Sandeep Verma', customer: 'Kolkata Metro', purpose: 'Site survey', outcome: 'Pending decision', date: '2026-12-11' },
  { id: 'V-805', salesperson: 'Rahul Sharma', customer: 'Metro Rail Corp', purpose: 'Order closure', outcome: 'PO received', date: '2026-12-10' },
]

export interface Target {
  id: string
  owner: string
  period: string
  region: string
  target: string
  achieved: string
  pct: number
}
export let targets: Target[] = [
  { id: 'T-01', owner: 'Rahul Sharma', period: 'Dec 2026', region: 'North', target: '₹50 L', achieved: '₹48 L', pct: 96 },
  { id: 'T-02', owner: 'Amit Kumar', period: 'Dec 2026', region: 'West', target: '₹50 L', achieved: '₹42 L', pct: 84 },
  { id: 'T-03', owner: 'Neha Singh', period: 'Dec 2026', region: 'West', target: '₹50 L', achieved: '₹46 L', pct: 92 },
  { id: 'T-04', owner: 'Sandeep Verma', period: 'Dec 2026', region: 'South', target: '₹50 L', achieved: '₹38 L', pct: 76 },
  { id: 'T-05', owner: 'North Region', period: 'Q4 FY26', region: 'North', target: '₹1.5 Cr', achieved: '₹1.32 Cr', pct: 88 },
  { id: 'T-06', owner: 'West Region', period: 'Q4 FY26', region: 'West', target: '₹2.0 Cr', achieved: '₹1.74 Cr', pct: 87 },
]

export interface Task {
  id: string
  title: string
  owner: string
  due: string
  priority: 'High' | 'Medium' | 'Low'
  status: 'Open' | 'In Progress' | 'Done' | 'Overdue'
}
export let tasks: Task[] = [
  { id: 'TK-01', title: 'Follow up DLF Mall quotation', owner: 'Amit Kumar', due: '2026-12-15', priority: 'High', status: 'Overdue' },
  { id: 'TK-02', title: 'Submit PICV approval docs – ABC', owner: 'Rahul Sharma', due: '2026-12-16', priority: 'High', status: 'In Progress' },
  { id: 'TK-03', title: 'Site visit – Godrej Garden City', owner: 'Neha Singh', due: '2026-12-18', priority: 'Medium', status: 'Open' },
  { id: 'TK-04', title: 'Prepare L&T Tower quotation', owner: 'Sandeep Verma', due: '2026-12-17', priority: 'High', status: 'In Progress' },
  { id: 'TK-05', title: 'Update dealer targets – South', owner: 'S. Kumar', due: '2026-12-20', priority: 'Low', status: 'Open' },
  { id: 'TK-06', title: 'Close Reliance PO paperwork', owner: 'Neha Singh', due: '2026-12-12', priority: 'Medium', status: 'Done' },
]

export interface CommMessage {
  id: string
  channel: 'Email' | 'Call' | 'WhatsApp' | 'Meeting'
  customer: string
  subject: string
  by: string
  date: string
}
export let communications: CommMessage[] = [
  { id: 'CM-01', channel: 'Email', customer: 'Global HVAC', subject: 'Enquiry acknowledgement sent', by: 'Rahul Sharma', date: '2026-12-14' },
  { id: 'CM-02', channel: 'Call', customer: 'DLF Projects Ltd', subject: 'Quotation clarification', by: 'Amit Kumar', date: '2026-12-13' },
  { id: 'CM-03', channel: 'WhatsApp', customer: 'Tata Power', subject: 'Delivery schedule shared', by: 'Neha Singh', date: '2026-12-12' },
  { id: 'CM-04', channel: 'Meeting', customer: 'L&T Construction', subject: 'Technical review meeting', by: 'Sandeep Verma', date: '2026-12-11' },
  { id: 'CM-05', channel: 'Email', customer: 'Reliance Infra', subject: 'PO confirmation received', by: 'Neha Singh', date: '2026-12-10' },
]

export let commTemplates = [
  { id: 'TMP-1', name: 'Enquiry Acknowledgement', channel: 'Email' },
  { id: 'TMP-2', name: 'Quotation Follow-up', channel: 'Email' },
  { id: 'TMP-3', name: 'Approval Reminder', channel: 'WhatsApp' },
  { id: 'TMP-4', name: 'Order Confirmation', channel: 'Email' },
]

// ---------- Follow-ups (tasks across all leads) ----------
export let CURRENT_USER = 'S. Kumar'

// Set from the signed-in user's token once auth resolves, so records created in
// the app are attributed to whoever is actually using it.
export function setCurrentUser(name: string): void {
  CURRENT_USER = name
}

export type FollowUpType = 'Call' | 'Offer' | 'Drawing' | 'Visit' | 'Email' | 'Approval'
export interface FollowUp {
  id: string
  title: string
  lead: string
  company: string
  vertical: string
  owner: string
  due: string // YYYY-MM-DD
  type: FollowUpType
}

export let followUps: FollowUp[] = [
  // Overdue (today is 2026-12-15)
  { id: 'FU-01', title: 'Send revised offer with 6-week delivery', lead: 'LD-0004', company: 'L&T Construction', vertical: 'Fire Fighting', owner: 'Amit Kumar', due: '2026-12-03', type: 'Offer' },
  { id: 'FU-02', title: 'Share test certificates (IBR / CE)', lead: 'LD-0005', company: 'DLF Projects Ltd', vertical: 'HVAC & Building Services', owner: 'Rahul Sharma', due: '2026-12-05', type: 'Email' },
  { id: 'FU-03', title: 'Follow up on quotation QT-2048 with Reliance', lead: 'LD-0010', company: 'Reliance Infra', vertical: 'Oil & Gas', owner: 'Imran Shaikh', due: '2026-12-06', type: 'Call' },
  { id: 'FU-04', title: 'Engineering to review DWG and confirm sizing', lead: 'LD-0003', company: 'Tata Power', vertical: 'Power & Energy', owner: 'Neha Singh', due: '2026-12-07', type: 'Drawing' },
  { id: 'FU-05', title: 'Approve DLF quotation QT-2045', lead: 'LD-0005', company: 'DLF Projects Ltd', vertical: 'HVAC & Building Services', owner: 'S. Kumar', due: '2026-12-12', type: 'Approval' },
  // Due today
  { id: 'FU-06', title: 'Call Gujarat Water Board on sluice valve sizes', lead: 'LD-0008', company: 'Gujarat Water Board', vertical: 'Water & Wastewater', owner: 'Sandeep Verma', due: '2026-12-15', type: 'Call' },
  { id: 'FU-07', title: 'Send PICV datasheet to MEP consultant', lead: 'LD-0005', company: 'DLF Projects Ltd', vertical: 'HVAC & Building Services', owner: 'Rahul Sharma', due: '2026-12-15', type: 'Email' },
  // Upcoming
  { id: 'FU-08', title: 'Site visit – AIIMS Delhi HVAC', lead: 'LD-0007', company: 'Global HVAC', vertical: 'HVAC & Building Services', owner: 'Rahul Sharma', due: '2026-12-17', type: 'Visit' },
  { id: 'FU-09', title: 'Prepare lined ball valve offer', lead: 'LD-0006', company: 'Hindustan Chemicals', vertical: 'Chemical & Process', owner: 'Priya Iyer', due: '2026-12-18', type: 'Offer' },
  { id: 'FU-10', title: 'Negotiation call – Metro fire hydrant order', lead: 'LD-0012', company: 'Metro Rail Corp', vertical: 'Fire Fighting', owner: 'Amit Kumar', due: '2026-12-20', type: 'Call' },
  { id: 'FU-11', title: 'Review South dealer targets', lead: 'LD-0011', company: 'Hind Pipes & Fittings', vertical: 'Water & Wastewater', owner: 'S. Kumar', due: '2026-12-22', type: 'Approval' },
]

// ---------- AI assistant ----------
export let aiSuggestions = [
  'What is our total sales this month?',
  'Which projects are waiting for consultant approval?',
  'Which quotations need follow-up?',
  'Who is performing best this month?',
  'Which projects have not progressed in 15 days?',
  'What is our current sales pipeline?',
  'Which customers have not been contacted recently?',
]

// A tiny deterministic "answer" engine over the mock data so the chat is
// demonstrable without an LLM. Clearly a stub — ready to swap for a real model.
export function aiAnswer(q: string): string {
  const s = q.toLowerCase()
  if (s.includes('total sales'))
    return 'Total Sales (MTD) is **₹2.48 Cr**, up +18% vs last month. The October target is ₹3.00 Cr, so achievement stands at 83%.'
  if (s.includes('approval') && s.includes('project'))
    return 'Projects awaiting consultant approval: **AIIMS Delhi – HVAC (₹1.20 Cr)**, DLF Mall – HVAC (₹95 L), Reliance – HVAC (₹70 L) and Shapoorji Hub – FF (₹1.10 Cr). Total pending approval value ≈ ₹2.20 Cr across 27 projects.'
  if (s.includes('quotation') && (s.includes('follow') || s.includes('pending')))
    return 'Quotations needing follow-up: **QT-2045 DLF Mall (₹95 L, 7 days)** and QT-2048 Reliance (₹70 L). 48 quotations are pending overall.'
  if (s.includes('performing') || s.includes('best'))
    return 'Top performer this month is **Rahul Sharma** at 96% of target (₹48 L), followed by Neha Singh at 92% (₹46 L).'
  if (s.includes('15 day') || s.includes('not progress') || s.includes('stuck'))
    return 'Projects with no movement in 15+ days: **Godrej Garden City – PHE** (stuck at enquiry stage, 20 days). One alert is flagged Medium priority.'
  if (s.includes('pipeline'))
    return 'Current sales pipeline is **₹8.75 Cr** (+22%). Funnel: 246 Leads → 168 Projects → 97 Approvals → 72 Enquiries → 48 Quotations → 32 Orders.'
  if (s.includes('not been contacted') || s.includes('recently'))
    return 'Customers without recent contact: **Voltas Engineering** (inactive) and Hind Pipes & Fittings. Recommend assigning a follow-up task to the regional executive.'
  return "I'm the Castle AI Sales Manager (demo mode). I can answer from live application data once an LLM is connected. Try one of the suggested questions — those are wired to the current dataset."
}

// ============================================================================
// Backend hydration — load the demo data from the VM's Postgres DB.
// The exports above are ES live bindings, so reassigning them here updates every
// page that imported them (the app render is gated on bootstrapData()). If the
// backend is unreachable, the bundled literals above remain as a fallback.
// ============================================================================
export let dataReady = false

export async function bootstrapData(): Promise<void> {
  try {
    const resourceNames = [
      'customers', 'leads', 'projects', 'consultants', 'sales_enquiries', 'sales_team',
      'purchase_enquiries', 'quotations', 'orders', 'employees', 'visits', 'targets',
      'tasks', 'communications', 'comm_templates', 'follow_ups', 'notifications', 'alerts',
    ] as const
    const [dash, res, opt] = await Promise.all([
      api.get('/dashboard'),
      (async () => {
        const out: Record<string, any[]> = {}
        await Promise.all(resourceNames.map(async (n) => { out[n] = await api.get('/' + n) }))
        return out
      })(),
      (async () => {
        const extra = [
          'crm_leads', 'routing_rules', 'inbox_emails', 'app_settings',
          'accounts', 'contacts', 'drafts',
        ] as const
        const out: Record<string, any[]> = {}
        await Promise.all(extra.map(async (n) => {
          try { out[n] = await api.get('/' + n) } catch { out[n] = [] }
        }))
        return out
      })(),
    ])

    if (dash) {
      primaryKpis = dash.primaryKpis ?? primaryKpis
      secondaryKpis = dash.secondaryKpis ?? secondaryKpis
      salesMonthly = dash.salesMonthly ?? salesMonthly
      salesQuarterly = dash.salesQuarterly ?? salesQuarterly
      salesYearly = dash.salesYearly ?? salesYearly
      customerSegments = dash.customerSegments ?? customerSegments
      totalCustomers = dash.totalCustomers ?? totalCustomers
      projectStatus = dash.projectStatus ?? projectStatus
      totalProjects = dash.totalProjects ?? totalProjects
      regionalApproval = dash.regionalApproval ?? regionalApproval
      pipelineFunnel = dash.pipelineFunnel ?? pipelineFunnel
      topOpportunities = dash.topOpportunities ?? topOpportunities
      salespersonPerf = dash.salespersonPerf ?? salespersonPerf
      recentActivities = dash.recentActivities ?? recentActivities
      sampleQuotationItems = dash.sampleQuotationItems ?? sampleQuotationItems
      assignmentHistory = dash.assignmentHistory ?? assignmentHistory
      aiSuggestions = dash.aiSuggestions ?? aiSuggestions
    }

    customers = res.customers ?? customers
    leads = res.leads ?? leads
    projects = res.projects ?? projects
    consultants = res.consultants ?? consultants
    salesEnquiries = res.sales_enquiries ?? salesEnquiries
    salesTeam = res.sales_team ?? salesTeam
    purchaseEnquiries = res.purchase_enquiries ?? purchaseEnquiries
    quotations = res.quotations ?? quotations
    orders = res.orders ?? orders
    employees = res.employees ?? employees
    visits = res.visits ?? visits
    targets = res.targets ?? targets
    tasks = res.tasks ?? tasks
    communications = res.communications ?? communications
    commTemplates = res.comm_templates ?? commTemplates
    followUps = res.follow_ups ?? followUps
    notifications = res.notifications ?? notifications
    alerts = res.alerts ?? alerts
    mergeById(crmLeads, opt.crm_leads)
    mergeById(routingRules, opt.routing_rules)
    mergeById(inboxEmails, opt.inbox_emails)
    mergeById(accounts, opt.accounts)
    mergeById(contacts, opt.contacts)
    mergeById(drafts, opt.drafts)
    if (opt.app_settings?.length) appSettings = opt.app_settings
    dataReady = true
  } catch (e) {
    console.warn('[castle] backend unavailable — using bundled demo data', e)
  }
}

export let appSettings: Record<string, any>[] = []

function mergeById<T extends { id: string }>(target: T[], incoming?: T[]) {
  if (!incoming?.length) return
  for (const row of incoming) {
    const idx = target.findIndex((x) => x.id === row.id)
    if (idx >= 0) target[idx] = row
    else target.unshift(row)
  }
}

// --- Writes -----------------------------------------------------------------
// Persist to the backend DB. The caller updates its in-memory array (the live
// bindings above) so the UI reflects the change without a reload.

// Mirrors the signed-in role's write permission. The server enforces this for
// real (403 from requireWrite); checking here turns a silent failure into a
// clear message without a round trip.
let writeAllowed = false
export function setWriteAllowed(v: boolean): void {
  writeAllowed = v
}

function assertWrite(): void {
  if (!writeAllowed) throw new PermissionError()
}

export async function createRecord<T = any>(resource: string, obj: object): Promise<T> {
  assertWrite()
  return api.post('/' + resource, obj) as Promise<T>
}

export async function updateRecord<T = any>(resource: string, id: string, patch: object): Promise<T> {
  assertWrite()
  return api.put(`/${resource}/${id}`, patch) as Promise<T>
}

export async function deleteRecord(resource: string, id: string): Promise<void> {
  assertWrite()
  await api.del(`/${resource}/${id}`)
}
