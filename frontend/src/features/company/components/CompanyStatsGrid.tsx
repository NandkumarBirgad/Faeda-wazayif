import React from "react"
import { Briefcase, Users, UserCheck, Clock, CheckCircle2, Layers, TrendingUp } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { CompanyStats } from "../types/company.types"

interface CompanyStatsGridProps {
  stats?: CompanyStats
  isRtl?: boolean
}

export const CompanyStatsGrid: React.FC<CompanyStatsGridProps> = ({
  stats,
  isRtl = true,
}) => {
  const { tl } = useTrilingual()
  if (!stats) return null

  const cards = [
    {
      title: tl("الوظائف المفتوحة", "Active Jobs", "सक्रिय नौकरियां"),
      value: stats.activeJobs,
      sub: tl(`من أصل ${stats.totalJobs} وظيفة`, `out of ${stats.totalJobs} total`, `कुल ${stats.totalJobs} में से`),
      badge: tl("نشط الآن", "Active", "सक्रिय"),
      icon: Briefcase,
      color: "from-emerald-500/15 via-slate-900/90 to-slate-900 border-emerald-500/30 text-emerald-400",
      badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    },
    {
      title: tl("إجمالي المتقدمين", "Total Applicants", "कुल आवेदक"),
      value: stats.totalApplicants,
      sub: tl("طلبات تقديم مسجلة", "registered submissions", "दर्ज आवेदन"),
      badge: "+18%",
      icon: Users,
      color: "from-sky-500/15 via-slate-900/90 to-slate-900 border-sky-500/30 text-sky-400",
      badgeColor: "bg-sky-500/20 text-sky-300 border-sky-500/30",
    },
    {
      title: tl("قيد المراجعة", "Under Review", "समीक्षाधीन"),
      value: stats.underReview,
      sub: tl("بانتظار الفرز الأولي", "awaiting initial review", "प्रारंभिक समीक्षा की प्रतीक्षा"),
      badge: tl("أولوية", "Priority", "प्राथमिकता"),
      icon: Clock,
      color: "from-amber-500/15 via-slate-900/90 to-slate-900 border-amber-500/30 text-amber-400",
      badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    },
    {
      title: tl("المرشحون للمقابلة", "Shortlisted", "शॉर्टलिस्टेड"),
      value: stats.shortlisted + stats.interview,
      sub: tl("مرحلة التقييم المتقدم", "in interview stage", "साक्षात्कार चरण में"),
      badge: tl("متقدم", "Adv.", "उन्नत"),
      icon: UserCheck,
      color: "from-teal-500/15 via-slate-900/90 to-slate-900 border-teal-500/30 text-teal-400",
      badgeColor: "bg-teal-500/20 text-teal-300 border-teal-500/30",
    },
    {
      title: tl("القبول النهائي", "Accepted / Hired", "चयनित / नियुक्त"),
      value: stats.accepted,
      sub: tl("تم التعيين والاعتماد", "hired candidates", "नियुक्त उम्मीदवार"),
      badge: tl("معتمد", "Hired", "नियुक्त"),
      icon: CheckCircle2,
      color: "from-emerald-500/20 via-slate-900/90 to-slate-900 border-emerald-500/40 text-emerald-300",
      badgeColor: "bg-emerald-500/25 text-emerald-200 border-emerald-500/40",
    },
    {
      title: tl("عروض الفرق المهنية", "Team Offers", "टीम ऑफ़र"),
      value: stats.teamOffers,
      sub: tl("مشاريع الفرق والفرق المتكاملة", "squad opportunities", "स्क्वॉड अवसर"),
      badge: tl("فرق جاهزة", "Squads", "टीमें"),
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
              <div className="h-8 w-8 rounded-xl bg-[#061329]/60 border border-white/10 flex items-center justify-center shadow-inner">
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
