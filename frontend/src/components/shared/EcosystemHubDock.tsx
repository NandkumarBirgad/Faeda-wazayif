/**
 * components/shared/EcosystemHubDock.tsx
 *
 * Interactive floating Tri-Identity Hub allowing users to switch background mode
 * and jump seamlessly between Wazayif (Jobs/Teams), Seerat (CV/Market Value),
 * and Digital Incubator (Innovations/Startups) from any screen.
 */
import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Briefcase, FileCheck2, Rocket, Sparkles, X, ArrowUpLeft, ArrowUpRight, RotateCcw } from "lucide-react"
import { useTranslation } from "@/i18n"
import { useAuthStore } from "@/store/auth.store"
import { resolvePillarFromPath, useEcosystemStore, type EcosystemPillar } from "@/store/ecosystem.store"

export function EcosystemHubDock() {
  const { language, isRTL } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [open, setOpen] = useState(false)

  const { manualPillar, incubatedProjects, engagementPoints, setManualPillar } = useEcosystemStore()
  const activePillar = manualPillar || resolvePillarFromPath(location.pathname)

  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const ArrowIcon = isRTL ? ArrowUpLeft : ArrowUpRight

  const pillars: {
    id: EcosystemPillar
    label: string
    sub: string
    icon: any
    to: string
    accent: string
  }[] = [
    {
      id: "wazayif",
      label: L("وظائف فائدة", "Faeda Jobs"),
      sub: L("الشبكة، الفرق والمقابلات", "Network, Teams & Jobs"),
      icon: Briefcase,
      to: user?.role === "company" ? "/company/teams" : "/posts",
      accent: "text-[#8FB4FF] border-[#2F6BF0]/40 bg-[#2F6BF0]/15",
    },
    {
      id: "seerat",
      label: L("سيرة فائدة", "Seerat CV"),
      sub: L("السيرة الذاتية والقيمة السوقية", "Resume & Market Value"),
      icon: FileCheck2,
      to: user?.role === "company" ? "/company/profile" : "/candidate/profile",
      accent: "text-emerald-300 border-emerald-500/40 bg-emerald-500/15",
    },
    {
      id: "incubator",
      label: L("حاضنة فائدة", "Digital Incubator"),
      sub: L(`${incubatedProjects.length + 16} ابتكار ومشاريع ناشئة`, `${incubatedProjects.length + 16} active ventures`),
      icon: Rocket,
      to: "/university/incubator",
      accent: "text-sky-300 border-sky-500/40 bg-sky-500/15",
    },
  ]

  const handleSelectPillar = (pillar: (typeof pillars)[number]) => {
    setManualPillar(pillar.id)
    setOpen(false)
    if (pillar.id === "incubator" && user?.role !== "university") {
      // Allow candidates/companies to browse innovations or return cleanly
      navigate(user?.role === "candidate" ? "/candidate/coop-training" : "/universities")
      return
    }
    navigate(pillar.to)
  }

  return (
    <div className="fixed bottom-4 start-4 z-30 hidden lg:block opacity-85 hover:opacity-100 transition-opacity" dir={isRTL ? "rtl" : "ltr"}>
      {open && (
        <div className="mb-2.5 w-80 rounded-2xl border border-[#1E3B75] bg-[#07152E]/95 backdrop-blur-2xl p-4 shadow-[0_16px_48px_rgba(0,0,0,0.65)] space-y-3">
          <div className="flex items-center justify-between border-b border-[#1E3B75] pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8FB4FF]" />
              <div>
                <div className="text-xs font-extrabold text-white">{L("منظومة فائدة المتكاملة", "Faeda Connected Ecosystem")}</div>
                <div className="text-[10px] text-[#A9BCDC]">{L(`نقاط التفاعل: ${engagementPoints}`, `Momentum Score: ${engagementPoints}`)}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {manualPillar && (
                <button
                  type="button"
                  onClick={() => setManualPillar(null)}
                  title={L("العودة للوضع التلقائي", "Auto by page")}
                  className="p-1 rounded-lg text-[#8FB4FF] hover:bg-[#0C1F44] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-[#A9BCDC] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {pillars.map((p) => {
              const Icon = p.icon
              const isActive = activePillar === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPillar(p)}
                  className={`w-full rounded-xl border p-2.5 flex items-center justify-between gap-2.5 text-start transition-all cursor-pointer ${
                    isActive
                      ? "border-[#2F6BF0] bg-[#102652]"
                      : "border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0]/70"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${p.accent}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-white truncate">{p.label}</div>
                      <div className="text-[10px] text-[#A9BCDC] truncate">{p.sub}</div>
                    </div>
                  </div>
                  <ArrowIcon className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Sleek Compact Trigger Pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-full border border-[#1E3B75] bg-[#07152E]/92 backdrop-blur-xl px-3.5 py-2 text-[11px] font-extrabold text-white shadow-lg hover:border-[#2F6BF0] transition-all cursor-pointer"
      >
        <span
          className={`w-2 h-2 rounded-full animate-pulse ${
            activePillar === "seerat"
              ? "bg-emerald-400"
              : activePillar === "incubator"
                ? "bg-sky-400"
                : "bg-[#2F6BF0]"
          }`}
        />
        <span>
          {activePillar === "seerat"
            ? L("سيرة فائدة", "Seerat CV")
            : activePillar === "incubator"
              ? L("حاضنة فائدة", "Incubator")
              : L("وظائف فائدة", "Wazayif")}
        </span>
        <span className="text-[#8FB4FF] font-mono">⇄</span>
      </button>
    </div>
  )
}
