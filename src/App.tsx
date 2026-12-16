import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import { ToastProvider } from './components/ui/Toast'
import { AuthProvider, useAuth } from './auth'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AIAssistant from './pages/AIAssistant'
import Customers from './pages/Customers'
import Leads from './pages/Leads'
import Projects from './pages/Projects'
import ConsultantApproval from './pages/ConsultantApproval'
import SalesPipeline from './pages/SalesPipeline'
import LeadDetail from './pages/LeadDetail'
import SalesEnquiry from './pages/SalesEnquiry'
import EnquiryDetail from './pages/EnquiryDetail'
import Inbox from './pages/Inbox'
import Approvals from './pages/Approvals'
import Accounts from './pages/Accounts'
import Salespersons from './pages/Salespersons'
import RoutingRules from './pages/RoutingRules'
import ItemMaster from './pages/ItemMaster'
import QuotationBuilder from './pages/QuotationBuilder'
import PurchaseEnquiry from './pages/PurchaseEnquiry'
import Quotations from './pages/Quotations'
import Orders from './pages/Orders'
import Employees from './pages/Employees'
import SalesForce from './pages/SalesForce'
import TargetManagement from './pages/TargetManagement'
import Communication from './pages/Communication'
import FollowUps from './pages/FollowUps'
import TaskCentre from './pages/TaskCentre'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </ToastProvider>
  )
}

// Nothing behind the login screen renders until the session resolves, so no
// page can fire an authenticated request before we know who is signed in.
function Shell() {
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <div className="min-h-screen grid place-items-center text-[15px] text-ink-soft">
        Loading Castle Valves…
      </div>
    )
  }

  if (status === 'signedOut') return <Login />

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/consultant-approval" element={<ConsultantApproval />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/approvals" element={<Approvals />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/accounts/:id" element={<Accounts />} />
          <Route path="/salespersons" element={<Salespersons />} />
          <Route path="/routing" element={<RoutingRules />} />
          <Route path="/sales-pipeline" element={<SalesPipeline />} />
          <Route path="/sales-pipeline/:id" element={<LeadDetail />} />
          <Route path="/sales-enquiry" element={<SalesEnquiry />} />
          <Route path="/sales-enquiry/:id" element={<EnquiryDetail />} />
          <Route path="/item-master" element={<ItemMaster />} />
          <Route path="/quotation/new/:id" element={<QuotationBuilder />} />
          <Route path="/purchase-enquiry" element={<PurchaseEnquiry />} />
          <Route path="/quotations" element={<Quotations />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/sales-force" element={<SalesForce />} />
          <Route path="/target-management" element={<TargetManagement />} />
          <Route path="/communication" element={<Communication />} />
          <Route path="/follow-ups" element={<FollowUps />} />
          <Route path="/tasks" element={<TaskCentre />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
