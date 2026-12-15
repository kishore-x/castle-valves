// Shared config: resource list, roles, and which roles may write.
export const ROLES = [
  'admin',
  'sales_manager',
  'regional_manager',
  'sales_executive',
  'accounts',
  'operations',
] as const
export type Role = (typeof ROLES)[number]

// Roles allowed to create/update/delete records. Everyone authenticated can read.
export const WRITE_ROLES: Role[] = ['admin', 'sales_manager', 'regional_manager']

// Every per-row CRUD resource. Key = URL segment + table name.
export const RESOURCES = [
  'customers',
  'leads',
  'projects',
  'consultants',
  'sales_enquiries',
  'sales_team',
  'purchase_enquiries',
  'quotations',
  'orders',
  'employees',
  'visits',
  'targets',
  'tasks',
  'communications',
  'comm_templates',
  'follow_ups',
  'notifications',
  'alerts',
  'crm_leads',
  'routing_rules',
  'inbox_emails',
  'app_settings',
  'accounts',
  'contacts',
  'drafts',
] as const
export type Resource = (typeof RESOURCES)[number]

export const PORT = Number(process.env.PORT ?? 3001)
export const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-insecure-change-me'
export const SEED_PASSWORD = process.env.SEED_PASSWORD ?? 'castle123'
export const CORS_ORIGINS = (process.env.CORS_ORIGINS ?? '*')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
