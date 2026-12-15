import { Users, FolderKanban } from 'lucide-react'
import {
  primaryKpis,
  secondaryKpis,
  customerSegments,
  totalCustomers,
  projectStatus,
  totalProjects,
} from '../data'
import KpiCard from '../components/dashboard/KpiCard'
import SalesPerformanceChart from '../components/dashboard/SalesPerformanceChart'
import DonutChart from '../components/dashboard/DonutChart'
import RegionalApproval from '../components/dashboard/RegionalApproval'
import SalesPipelineFunnel from '../components/dashboard/SalesPipelineFunnel'
import SalesOpportunities from '../components/dashboard/SalesOpportunities'
import AlertsPanel from '../components/dashboard/AlertsPanel'
import SalespersonPerformance from '../components/dashboard/SalespersonPerformance'
import RecentActivities from '../components/dashboard/RecentActivities'

export default function Dashboard() {
  return (
    <div className="space-y-4 animate-fade">
      {/* KPI Row 1 */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {primaryKpis.map((k) => (
          <KpiCard key={k.id} kpi={k} />
        ))}
      </div>

      {/* KPI Row 2 */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {secondaryKpis.map((k) => (
          <KpiCard key={k.id} kpi={k} compact />
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-1">
          <SalesPerformanceChart />
        </div>
        <DonutChart
          title="Customer Segmentation"
          icon={<Users size={18} className="text-brand-blue" />}
          segments={customerSegments}
          centerValue={totalCustomers}
          centerLabel="Total Customers"
        />
        <DonutChart
          title="Project Status"
          icon={<FolderKanban size={18} className="text-brand-blue" />}
          segments={projectStatus}
          centerValue={totalProjects}
          centerLabel="Projects"
        />
      </div>

      {/* Regional + Funnel + Opportunities */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <RegionalApproval />
        <SalesPipelineFunnel />
        <SalesOpportunities />
      </div>

      {/* Alerts + Salesperson + Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <AlertsPanel />
        <div className="xl:col-span-1">
          <SalespersonPerformance />
        </div>
        <RecentActivities />
      </div>
    </div>
  )
}
