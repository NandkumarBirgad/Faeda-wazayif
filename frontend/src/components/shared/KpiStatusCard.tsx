import type { LucideIcon } from "lucide-react"

export type KpiGoalStatus = "goal_met" | "on_track" | "needs_push"

export interface KpiStatusCardProps {
  icon: LucideIcon
  label: string
  value: string | number
  goalLabel: string
  progress: number
  status: KpiGoalStatus
  subLabel?: string
}

const STATUS_META: Record<KpiGoalStatus, { label: string; pill: string; bar: string; hover: string }> = {
  goal_met: {
    label: "Goal met",
    pill: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
    bar: "bg-emerald-400",
    hover: "hover:border-emerald-400/70 hover:shadow-[0_0_24px_rgba(16,185,129,0.22)]",
  },
  on_track: {
    label: "On track",
    pill: "bg-amber-500/20 text-amber-300 border-amber-500/40",
    bar: "bg-amber-400",
    hover: "hover:border-amber-400/70 hover:shadow-[0_0_24px_rgba(245,158,11,0.22)]",
  },
  needs_push: {
    label: "Needs a push",
    pill: "bg-rose-500/20 text-rose-300 border-rose-500/40",
    bar: "bg-rose-400",
    hover: "hover:border-rose-400/70 hover:shadow-[0_0_24px_rgba(244,63,94,0.22)]",
  },
}

export function KpiStatusCard({
  icon: Icon,
  label,
  value,
  goalLabel,
  progress,
  status,
  subLabel,
}: KpiStatusCardProps) {
  const meta = STATUS_META[status]
  const pct = Math.max(0, Math.min(100, progress))

  return (
    <div
      className={`group rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4 transition-all duration-200 hover:-translate-y-0.5 ${meta.hover}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#061329] text-blue-300 transition group-hover:scale-105">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xl font-extrabold leading-tight text-white">{value}</p>
            <p className="text-[11px] font-medium text-slate-300">{label}</p>
          </div>
        </div>
        {subLabel && <span className="text-[10px] font-semibold text-blue-300">{subLabel}</span>}
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full transition-all duration-500 ${meta.bar}`} style={{ width: `${pct}%` }} />
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px]">
        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${meta.pill}`}>
          {meta.label}
        </span>
        <span className="font-semibold text-slate-400">{goalLabel}</span>
      </div>
    </div>
  )
}
