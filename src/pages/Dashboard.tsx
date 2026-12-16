import { primaryKpis } from '../data'
import KpiCard from '../components/dashboard/KpiCard'
import SalesPerformanceChart from '../components/dashboard/SalesPerformanceChart'
import PipelineStageStatus from '../components/dashboard/PipelineStageStatus'
import FollowUpsStatus from '../components/dashboard/FollowUpsStatus'
import AlertsPanel from '../components/dashboard/AlertsPanel'
import SalespersonPerformance from '../components/dashboard/SalespersonPerformance'
import RecentActivities from '../components/dashboard/RecentActivities'

export default function Dashboard() {
  return (
    <div className="space-y-4 animate-fade">
      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
        {primaryKpis.map((k) => (
          <KpiCard key={k.id} kpi={k} />
        ))}
      </div>

      {/* Sales performance + pipeline by stage */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2">
          <SalesPerformanceChart />
        </div>
        <PipelineStageStatus />
      </div>

      {/* Follow-ups + alerts + recent activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <FollowUpsStatus />
        <AlertsPanel />
        <RecentActivities />
      </div>

      {/* Salesperson performance */}
      <SalespersonPerformance />
    </div>
  )
}
