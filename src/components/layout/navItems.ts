import {
  LayoutDashboard,
  Sparkles,
  Inbox,
  Mail,
  MailCheck,
  Users2,
  Target,
  Building2,
  Route,
  CalendarClock,
  FolderKanban,
  ClipboardCheck,
  ShoppingBag,
  FileText,
  PackageCheck,
  MessageSquare,
  BarChart3,
  BellRing,
  Boxes,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  badge?: number
  section?: string // header shown above this item
}

// Mirrors Shivam Cast's sales module: Operations / CRM / Configuration,
// with Castle Valves' manufacturing modules kept in their own group.
export const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, section: 'Operations' },
  { label: 'AI Assistant', to: '/ai-assistant', icon: Sparkles },
  { label: 'Inbox', to: '/inbox', icon: Inbox, badge: 1 },
  { label: 'Enquiries', to: '/sales-enquiry', icon: Mail },
  { label: 'Sales Assignments', to: '/sales-force', icon: Users2 },
  { label: 'Approvals', to: '/approvals', icon: MailCheck, badge: 3 },
  { label: 'Task & Alert Centre', to: '/tasks', icon: BellRing, badge: 3 },

  { label: 'Pipeline & Leads', to: '/sales-pipeline', icon: Target, section: 'CRM' },
  { label: 'Accounts & Contacts', to: '/accounts', icon: Building2 },
  { label: 'Follow-ups', to: '/follow-ups', icon: CalendarClock, badge: 3 },

  { label: 'Projects', to: '/projects', icon: FolderKanban, section: 'Manufacturing' },
  { label: 'Consultant Approval', to: '/consultant-approval', icon: ClipboardCheck },
  { label: 'Purchase Enquiry', to: '/purchase-enquiry', icon: ShoppingBag },
  { label: 'Quotation', to: '/quotations', icon: FileText },
  { label: 'Orders', to: '/orders', icon: PackageCheck },

  { label: 'Item Master', to: '/item-master', icon: Boxes, section: 'Configuration' },
  { label: 'Salespersons', to: '/salespersons', icon: Users2 },
  { label: 'Routing Rules', to: '/routing', icon: Route },
  { label: 'Email Templates', to: '/communication', icon: MessageSquare },
  { label: 'Target Management', to: '/target-management', icon: Target },
  { label: 'Reports & Analytics', to: '/reports', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
]
