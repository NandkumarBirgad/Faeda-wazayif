import React from "react"
import { Briefcase, Users, UserCheck, Clock, CheckCircle2, Layers, TrendingUp } from "lucide-react"
import type { CompanyStats } from "../types/company.types"

interface CompanyStatsGridProps {
  stats?: CompanyStats
  isRtl?: boolean
}

export const CompanyStatsGrid: React.FC<CompanyStatsGridProps> = ({
  stats,
  isRtl = true,
}) => {
  if (!stats) return null

  const cards = [
    {
      title: isRtl ? "الوظائف المفتوحة" : "Active Jobs",
      value: stats.activeJobs,
      sub: isRtl ? `من أصل ${stats.totalJobs} وظيفة` : `out of ${stats.totalJobs} total`,
      badge: isRtl ? "نشط الآن" : "Active",
      icon: Briefcase,
      color: "from-emerald-500/15 via-slate-900/90 to-slate-900 border-emerald-500/30 text-emerald-400",
      badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    },
    {
      title: isRtl ? "إجمالي المتقدمين" : "Total Applicants",
      value: stats.totalApplicants,
      sub: isRtl ? "طلبات تقديم مسجلة" : "registered submissions",
      badge: "+18%",
      icon: Users,
      color: "from-sky-500/15 via-slate-900/90 to-slate-900 border-sky-500/30 text-sky-400",
      badgeColor: "bg-sky-500/20 text-sky-300 border-sky-500/30",
    },
    {
      title: isRtl ? "قيد المراجعة" : "Under Review",
      value: stats.underReview,
      sub: isRtl ? "بانتظار الفرز الأولي" : "awaiting initial review",
      badge: isRtl ? "أولوية" : "Priority",
      icon: Clock,
      color: "from-amber-500/15 via-slate-900/90 to-slate-900 border-amber-500/30 text-amber-400",
      badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    },
    {
      title: isRtl ? "المرشحون للمقابلة" : "Shortlisted",
      value: stats.shortlisted + stats.interview,
      sub: isRtl ? "مرحلة التقييم المتقدم" : "in interview stage",
      badge: isRtl ? "متقدم" : "Adv.",
      icon: UserCheck,
      color: "from-teal-500/15 via-slate-900/90 to-slate-900 border-teal-500/30 text-teal-400",
      badgeColor: "bg-teal-500/20 text-teal-300 border-teal-500/30",
    },
    {
      title: isRtl ? "القبول النهائي" : "Accepted / Hired",
      value: stats.accepted,
      sub: isRtl ? "تم التعيين والاعتماد" : "hired candidates",
      badge: isRtl ? "معتمد" : "Hired",
      icon: CheckCircle2,
      color: "from-emerald-500/20 via-slate-900/90 to-slate-900 border-emerald-500/40 text-emerald-300",
      badgeColor: "bg-emerald-500/25 text-emerald-200 border-emerald-500/40",
    },
    {
      title: isRtl ? "عروض الفرق المهنية" : "Team Offers",
      value: stats.teamOffers,
      sub: isRtl ? "مشاريع الفرق والفرق المتكاملة" : "squad opportunities",
      badge: isRtl ? "فرق جاهزة" : "Squads",
      icon: Layers,
      color: "from-purple-500/15 via-slate-900/90 to-slate-900 border-purple-500/30 text-purple-400",
      badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6" dir={isRtl ? "rtl" : "ltr"}>
      {cards.map((c, idx) => {
        const Icon = c.icon
        return (
          <div
            key={idx}
            className={`group relative flex flex-col justify-between rounded-2xl border bg-gradient-to-b p-4 sm:p-5 shadow-xl backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl overflow-hidden ${c.color}`}
          >
            {/* Ambient top light */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300 group-hover:text-white transition-colors">
                {c.title}
              </span>
              <div className="h-8 w-8 rounded-xl bg-slate-950/60 border border-white/10 flex items-center justify-center shadow-inner">
                <Icon className="h-4 w-4" />
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline justify-between gap-1">
                <span className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight">
                  {c.value}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${c.badgeColor} font-mono flex items-center gap-0.5`}>
                  {c.badge.startsWith("+") && <TrendingUp className="h-2.5 w-2.5 inline" />}
                  <span>{c.badge}</span>
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400 leading-tight truncate">{c.sub}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
