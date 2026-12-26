import { Briefcase, MousePointerClick, TrendingUp, Users } from "lucide-react"
import { InteractiveOrgChart } from "@/components/shared/InteractiveOrgChart"
import { KpiStatusCard } from "@/components/shared/KpiStatusCard"

export function OrgChartPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Interactive KPI Status Strip (Video Reference) */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiStatusCard
          icon={TrendingUp}
          label="Acceptance rate"
          value="100%"
          goalLabel="Goal 80%"
          progress={100}
          status="goal_met"
        />
        <KpiStatusCard
          icon={Users}
          label="Eligible investors"
          value={4}
          goalLabel="Goal 5"
          progress={80}
          status="on_track"
        />
        <KpiStatusCard
          icon={Briefcase}
          label="Campaign responses"
          value={1}
          goalLabel="Goal 5"
          progress={20}
          status="needs_push"
        />
        <KpiStatusCard
          icon={MousePointerClick}
          label="Clicks"
          value={1}
          subLabel="50% CTR"
          goalLabel="Goal 10"
          progress={50}
          status="on_track"
        />
      </section>

      <InteractiveOrgChart
        scope="default"
        title="Interactive Organization Chart"
        subtitle="Click any person card to inspect duties, edit info, move to another manager, or add a direct report."
      />
    </div>
  )
}
