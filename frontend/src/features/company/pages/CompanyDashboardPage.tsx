/**
 * features/company/pages/CompanyDashboardPage.tsx
 *
 * Screen #12 — Company Dashboard (/company/dashboard)
 * Rebuilt to match PDF page 16 ("لوحة الشركة"):
 *   - Top account perspective bar: باحث عن عمل · فرد | فريق | شركة
 *   - Hero welcome card with avatar, 88px completion ring, نشر وظيفة + استقطاب فريق
 *   - 4 KPI cards (طلبات واردة، فرق مرشحة، مقابلات، حملات نشطة)
 *   - Right 8/12: مسار التوظيف (5-bar funnel), أبرز المرشحين (deduplicated!), المقابلات القادمة
 *   - Left 4/12: إجراءات سريعة (4 actions), الرسائل, الحملات النشطة
 *   - Sample/Real notice right above واصل رحلتك
 *   - Extra preserved tools (6 KPIs, verification grid, Stand card, posted jobs list) safely collapsed
 *   - Arabic-Indic digits in Arabic UI; demo seed strictly DEV && ?demo=1
 */
import { useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { getAvatarInitial } from "@/lib/utils"
import { ROUTES } from "@/config/routes"
import { useCompanyDashboard } from "../hooks/useCompanyDashboard"
import { useCompanyActions } from "../hooks/useCompanyActions"
import { CompanyStatsGrid } from "../components/CompanyStatsGrid"
import { CompanyProfileHealthCard } from "../components/CompanyProfileHealthCard"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { companyService, DEFAULT_COMPANY_DASHBOARD } from "../services/company.service"
import { interviewService } from "@/features/interviews/services/interview.service"
import type { InterviewItem } from "@/features/interviews/types/interview.types"
import { JobCard } from "../components/JobCard"
import { JobModal } from "../components/JobModal"
import { ApplicationStatusModal } from "../components/ApplicationStatusModal"
import { EmployerCandidateModal } from "../components/EmployerCandidateModal"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { COMPANY_DASHBOARD_DEMO } from "@/mocks/companyDashboardDemo"
import type {
  CompanyApplicationItem,
  CreateJobPayload,
  CompanyTalentDetail,
} from "../types/company.types"
import {
  Plus,
  Briefcase,
  User,
  Users,
  Search,
  Loader2,
  Building2,
  Wifi,
  Laptop,
  Megaphone,
  Send,
  Video,
  ChevronDown,
} from "lucide-react"

function CompanyCompletionRing({
  percentage,
  displayPct,
  label,
}: {
  percentage: number
  displayPct: string
  label: string
}) {
  const safePct = Math.max(0, Math.min(100, percentage))
  const r = 36
  const circumference = 2 * Math.PI * r
  const offset = circumference - (safePct / 100) * circumference
  return (
    <div className="relative w-[88px] h-[88px] shrink-0 flex items-center justify-center">
      <svg className="w-[88px] h-[88px] -rotate-90" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={r} fill="none" stroke="#1E3B75" strokeWidth="5.5" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke="#2F6BF0"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="text-sm font-black text-white leading-none">{displayPct}</span>
        <span className="text-[8.5px] text-[#A9BCDC] mt-1 font-semibold leading-tight">{label}</span>
      </div>
    </div>
  )
}

export function CompanyDashboardPage() {
  const [searchParams] = useSearchParams()
  const { isRTL, tl, language } = useTrilingual()
  const { data: dashboard, isLoading } = useCompanyDashboard()
  const { createJobMutation, updateApplicationStatusMutation, deleteJobMutation } =
    useCompanyActions()

  // Demo seed strictly gated behind DEV && ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const [isJobModalOpen, setIsJobModalOpen] = useState(false)
  const [selectedAppForStatus, setSelectedAppForStatus] =
    useState<CompanyApplicationItem | null>(null)
  const [selectedCandidate, setSelectedCandidate] =
    useState<CompanyTalentDetail | null>(null)
  const [upcomingInterviews, setUpcomingInterviews] = useState<InterviewItem[]>([])
  const [showExtendedTools, setShowExtendedTools] = useState(false)

  const fmtDigits = (v: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(v) : String(v ?? "")

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
    if (useDemoMode) return
    let active = true
    interviewService
      .getInterviews()
      .then((res) => {
        if (!active || !res?.interviews) return
        const pending = res.interviews.filter(
          (iv) => iv.status === "scheduled" || iv.status === "rescheduled" || iv.status === "in_progress"
        )
        setUpcomingInterviews(pending)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [useDemoMode])

  const effectiveDashboard = dashboard || DEFAULT_COMPANY_DASHBOARD
  const { company, stats, profileCompleteness, recentApplications, recentJobs } = effectiveDashboard

  // Deduplicate candidates so the same person (e.g., أحمد المنصور) never renders twice
  const distinctCandidates = useMemo(() => {
    const seen = new Map<string, { app: any; jobCount: number; roles: string[] }>()
    for (const app of (recentApplications || []) as any[]) {
      const candKey = String(app.candidate?.id || app.candidate?.name || app.id)
      const jobTitle = app.job?.title || ""
      const existing = seen.get(candKey)
      if (existing) {
        existing.jobCount += 1
        if (jobTitle && !existing.roles.includes(jobTitle)) existing.roles.push(jobTitle)
      } else {
        seen.set(candKey, { app, jobCount: 1, roles: jobTitle ? [jobTitle] : [] })
      }
    }
    return Array.from(seen.values())
  }, [recentApplications])

  const handleCreateJob = async (payload: CreateJobPayload) => {
    await createJobMutation.mutateAsync(payload)
    setIsJobModalOpen(false)
  }

  const handleUpdateStatus = async (status: string, note?: string) => {
    if (!selectedAppForStatus) return
    await updateApplicationStatusMutation.mutateAsync({
      id: selectedAppForStatus.id,
      status,
      note,
    })
    setSelectedAppForStatus(null)
  }

  const handleViewCandidate = async (app: CompanyApplicationItem) => {
    setSelectedCandidate(app.candidate as any)
    try {
      const fullApp = await companyService.getApplicationDetail(app.id)
      if (fullApp?.candidate) {
        setSelectedCandidate(fullApp.candidate)
      }
    } catch {
      // keep snapshot
    }
  }

  const handleDeleteJob = async (jobId: number) => {
    if (
      window.confirm(
        tl(
          "هل أنت متأكد من رغبتك في حذف هذه الفرصة الوظيفية؟",
          "Are you sure you want to delete this opportunity?",
          "क्या आप वाकई इस नौकरी अवसर को हटाना चाहते हैं?"
        )
      )
    ) {
      await deleteJobMutation.mutateAsync(jobId)
    }
  }

  const realStageCounts = useMemo(() => {
    const counts = { under_review: 0, shortlisted: 0, interview: 0, accepted: 0 }
    for (const a of (recentApplications || []) as any[]) {
      if (a.status === "under_review") counts.under_review += 1
      else if (a.status === "shortlisted") counts.shortlisted += 1
      else if (a.status === "interview") counts.interview += 1
      else if (a.status === "accepted") counts.accepted += 1
    }
    return counts
  }, [recentApplications])

  if (!useDemoMode && isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-[#A9BCDC]">
          <Loader2 className="h-8 w-8 animate-spin text-[#2F6BF0]" />
          <span className="text-xs font-semibold">
            {tl("جاري تحميل لوحة الشركة...", "Loading Company Dashboard...", "कंपनी डैशबोर्ड लोड हो रहा है...")}
          </span>
        </div>
      </div>
    )
  }

  const completionPct = useDemoMode
    ? COMPANY_DASHBOARD_DEMO.company.completeness
    : profileCompleteness?.percentage || 0

  const totalApps = stats?.totalApplicants ?? recentApplications.length ?? 0
  const activeJobsCount = stats?.activeJobs ?? recentJobs.length ?? 0

  const kpiCards = [
    {
      label: tl("طلبات واردة", "Applications", "प्राप्त आवेदन"),
      value: useDemoMode ? COMPANY_DASHBOARD_DEMO.kpis.applications : fmtDigits(totalApps),
      sub: useDemoMode ? COMPANY_DASHBOARD_DEMO.kpis.applicationsSub : tl("مسجلة فعلياً", "Recorded total", "कुल दर्ज"),
      icon: Briefcase,
      to: ROUTES.COMPANY.APPLICATIONS,
    },
    {
      label: tl("فرق مرشحة", "Candidate Teams", "उम्मीदवार टीमें"),
      value: useDemoMode ? COMPANY_DASHBOARD_DEMO.kpis.teams : "—",
      sub: useDemoMode ? COMPANY_DASHBOARD_DEMO.kpis.teamsSub : tl("غير متوفر حالياً", "Unavailable", "वर्तमान में अनुपलब्ध"),
      icon: Users,
      to: ROUTES.COMPANY.TEAMS,
    },
    {
      label: tl("مقابلات", "Interviews", "साक्षात्कार"),
      value: useDemoMode ? COMPANY_DASHBOARD_DEMO.kpis.interviews : fmtDigits(upcomingInterviews.length),
      sub: useDemoMode ? COMPANY_DASHBOARD_DEMO.kpis.interviewsSub : tl("قادمة", "Upcoming", "आगामी"),
      icon: Video,
      to: "/company/interviews",
    },
    {
      label: tl("حملات نشطة", "Active Campaigns", "सक्रिय अभियान"),
      value: useDemoMode ? COMPANY_DASHBOARD_DEMO.kpis.campaigns : fmtDigits(activeJobsCount),
      sub: useDemoMode ? COMPANY_DASHBOARD_DEMO.kpis.campaignsSub : tl("وظائف نشطة", "Active postings", "सक्रिय नौकरियां"),
      icon: Megaphone,
      to: ROUTES.COMPANY.CAMPAIGNS,
    },
  ]

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case "applied": return tl("تم التقديم", "Applied", "आवेदित")
      case "under_review": return tl("قيد المراجعة", "Under Review", "समीक्षाधीन")
      case "shortlisted": return tl("مرشّح", "Shortlisted", "शॉर्टलिस्टेड")
      case "interview": return tl("مقابلة", "Interview", "साक्षात्कार")
      case "accepted": return tl("مقبول", "Hired", "चयनित")
      case "rejected": return tl("مرفوض", "Rejected", "अस्वीकृत")
      default: return tl("قيد المراجعة", "In Review", "समीक्षाधीन")
    }
  }

  const funnelBars = useDemoMode
    ? COMPANY_DASHBOARD_DEMO.funnel
    : [
        { label: tl("طلبات", "Applied", "आवेदन"), value: totalApps, display: fmtDigits(totalApps) },
        {
          label: tl("فرز", "Screened", "छँटनी"),
          value: realStageCounts.under_review + realStageCounts.shortlisted,
          display: fmtDigits(realStageCounts.under_review + realStageCounts.shortlisted),
        },
        {
          label: tl("مقابلة", "Interview", "साक्षात्कार"),
          value: Math.max(realStageCounts.interview, upcomingInterviews.length),
          display: fmtDigits(Math.max(realStageCounts.interview, upcomingInterviews.length)),
        },
        {
          label: tl("عرض", "Offer", "ऑफ़र"),
          value: stats?.teamOffers ?? 0,
          display: fmtDigits(stats?.teamOffers ?? 0),
        },
        {
          label: tl("قبول", "Hired", "नियुक्त"),
          value: stats?.accepted ?? realStageCounts.accepted,
          display: fmtDigits(stats?.accepted ?? realStageCounts.accepted),
        },
      ]
  const maxFunnel = Math.max(...funnelBars.map((b) => b.value), 1)

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* Account Perspective Switcher matching PDF Page 16 */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#A9BCDC]">
          {tl("عرض الحساب:", "Account View:", "खाता दृश्य:")}
        </span>
        <div className="inline-flex flex-wrap items-center gap-1.5">
          <Link
            to="/switch-accounts"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white"
          >
            <User className="w-3.5 h-3.5" />
            <span>{tl("باحث عن عمل · فرد", "Job Seeker", "उम्मीदवार")}</span>
          </Link>
          <Link
            to={ROUTES.COMPANY.TEAMS}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white"
          >
            <Users className="w-3.5 h-3.5" />
            <span>{tl("فريق", "Teams", "टीमें")}</span>
          </Link>
          <Link
            to={ROUTES.COMPANY.DASHBOARD}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>{tl("شركة", "Company", "कंपनी")}</span>
          </Link>
        </div>
      </div>

      {/* ── Hero Greeting Banner matching PDF Page 16 ── */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-16 w-16 shrink-0 rounded-full bg-[#2459C7] border-2 border-[#4980F5]/60 flex items-center justify-center text-white font-black text-2xl overflow-hidden">
            {!useDemoMode && company.logoUrl ? (
              <img src={company.logoUrl} alt={company.name} className="h-full w-full object-cover" />
            ) : useDemoMode ? (
              language === "ar" ? "ش" : "C"
            ) : (
              getAvatarInitial(company.name, language) || <Building2 className="w-7 h-7" />
            )}
          </div>

          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold text-[#A9BCDC]">
              {tl("مرحباً بعودتك", "Welcome Back", "वापसी पर स्वागत है")}
            </p>
            <h1 className="text-2xl sm:text-3xl font-black text-white truncate leading-tight">
              {useDemoMode ? COMPANY_DASHBOARD_DEMO.company.name : company.name}
            </h1>
            <p className="text-xs text-[#A9BCDC] truncate">
              {useDemoMode
                ? COMPANY_DASHBOARD_DEMO.company.subtitle
                : company.location
                ? `${tl("شركة", "Company", "कंपनी")} · ${company.location}`
                : tl(
                    "بوابة استقطاب الكفاءات والفرق المهنية",
                    "Talent Acquisition & Team Hiring Portal",
                    "प्रतिभा अधिग्रहण और टीम भर्ती पोर्टल"
                  )}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
                {useDemoMode ? COMPANY_DASHBOARD_DEMO.company.badge1 : tl("حساب منشأة", "Company Account", "कंपनी खाता")}
              </span>
              {(useDemoMode || company.isVerified) && (
                <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
                  {useDemoMode ? COMPANY_DASHBOARD_DEMO.company.badge2 : tl("موثّقة", "Verified", "सत्यापित")}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <CompanyCompletionRing
            percentage={completionPct}
            displayPct={isRTL ? `٪${fmtDigits(completionPct)}` : `${completionPct}%`}
            label={tl("اكتمال الملف", "Profile", "प्रोफ़ाइल पूर्ण")}
          />
          <div className="flex flex-col gap-2 min-w-[140px]">
            <button
              type="button"
              onClick={() => setIsJobModalOpen(true)}
              className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white text-center shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)] cursor-pointer"
            >
              {tl("نشر وظيفة", "Post Job", "नौकरी पोस्ट करें")}
            </button>
            <Link
              to={ROUTES.COMPANY.TEAMS}
              className="w-full rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white text-center"
            >
              {tl("استقطاب فريق", "Hire Squads", "टीम भर्ती करें")}
            </Link>
          </div>
        </div>
      </section>

      {/* ── 4 KPI Cards Row matching PDF Page 16 ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <Link
              key={kpi.label}
              to={kpi.to}
              className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 hover:border-[#2F6BF0] px-5 py-4 flex items-center justify-between gap-3 transition-all"
            >
              <div className="text-start space-y-1 min-w-0">
                <p className="text-[11px] font-medium text-[#A9BCDC]">{kpi.label}</p>
                <p className="text-2xl sm:text-[26px] font-black text-white leading-none">{kpi.value}</p>
                <p className="text-[11px] text-[#7C95BC] truncate">{kpi.sub}</p>
              </div>
              <div className="w-10 h-10 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </Link>
          )
        })}
      </div>

      {/* ── Main 2-Column Grid matching PDF Page 16 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Right (8/12): Hiring Funnel + Top Candidates (Deduplicated) + Upcoming Interviews */}
        <div className="lg:col-span-8 space-y-4">
          {/* Hiring Funnel Bar Chart */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-5">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                {tl("مسار التوظيف", "Hiring Funnel", "भर्ती फ़नल")}
              </h2>
            </div>

            <div className="grid grid-cols-5 gap-3 sm:gap-5 items-end h-44 pt-6 border-b border-[#1E3B75] pb-2">
              {funnelBars.map((bar, idx) => {
                const heightPct = bar.value > 0 ? Math.max(10, Math.round((bar.value / maxFunnel) * 100)) : 4
                return (
                  <div key={idx} className="flex flex-col items-center justify-end h-full gap-2">
                    <span className="text-xs font-extrabold text-white">{bar.display}</span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[54px] rounded-t-xl transition-all ${
                        bar.value > 0 ? "bg-[#2F6BF0] hover:bg-[#4980F5]" : "bg-[#1E3B75]/70"
                      }`}
                    />
                  </div>
                )
              })}
            </div>
            <div className="grid grid-cols-5 gap-3 sm:gap-5 pt-2.5 text-center">
              {funnelBars.map((bar, idx) => (
                <span key={idx} className="text-[11px] font-bold text-[#A9BCDC]">
                  {bar.label}
                </span>
              ))}
            </div>
          </section>

          {/* Top Candidates (deduplicated by candidate ID/name in real mode!) */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">
                  {tl("أبرز المرشحين", "Top Candidates", "शीर्ष उम्मीदवार")}
                </h2>
              </div>
              <Link to={ROUTES.COMPANY.APPLICATIONS} className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                {tl("كل المرشحين", "All Candidates", "सभी उम्मीदवार")}
              </Link>
            </div>

            {useDemoMode ? (
              <div className="space-y-2.5">
                {COMPANY_DASHBOARD_DEMO.topCandidates.map((tc) => (
                  <div
                    key={tc.id}
                    className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                        ف
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">{tc.name}</p>
                        <p className="text-[11px] text-[#A9BCDC] truncate">{tc.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#0B1E42] text-[10px] font-bold text-[#D7E3F8]">
                        {tc.level}
                      </span>
                      <span className="text-xs font-black text-white min-w-[34px] text-center">{tc.match}</span>
                      <Link
                        to={tc.to}
                        className="px-3.5 py-1.5 rounded-lg border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] text-[11px] font-bold text-white"
                      >
                        {tl("فتح", "Open", "खोलें")}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : distinctCandidates.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-6 text-center text-xs text-[#A9BCDC]">
                {tl("لا توجد طلبات مرشحين واردة حالياً.", "No candidate applications yet.", "अभी कोई उम्मीदवार आवेदन नहीं है।")}
              </div>
            ) : (
              <div className="space-y-2.5">
                {distinctCandidates.slice(0, 5).map(({ app, jobCount, roles }) => {
                  const candName = app.candidate?.name || tl("مرشح", "Candidate", "उम्मीदवार")
                  const subtitle =
                    jobCount > 1
                      ? `${fmtDigits(jobCount)} ${tl("طلبات نشطة", "active applications", "सक्रिय आवेदन")} · ${roles[0] || ""}`
                      : roles[0] || app.candidate?.specialty || tl("ملف مهني موثق", "Verified profile", "सत्यापित प्रोफ़ाइल")
                  return (
                    <div
                      key={app.id}
                      className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                          {getAvatarInitial(candName, language) || <User className="w-4 h-4" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-white truncate">{candName}</p>
                          <p className="text-[11px] text-[#A9BCDC] truncate">{subtitle}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#0B1E42] text-[10px] font-bold text-[#D7E3F8]">
                          {getStatusLabel(String(app.status || ""))}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleViewCandidate(app)}
                          className="px-3.5 py-1.5 rounded-lg border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] text-[11px] font-bold text-white cursor-pointer"
                        >
                          {tl("فتح", "Open", "खोलें")}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Upcoming Interviews */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">
                  {tl("المقابلات القادمة", "Upcoming Interviews", "आगामी साक्षात्कार")}
                </h2>
              </div>
              <Link to="/company/interviews" className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                {tl("الجدول", "Schedule", "अनुसूची")}
              </Link>
            </div>

            {useDemoMode ? (
              <div className="space-y-2.5">
                {COMPANY_DASHBOARD_DEMO.interviews.map((iv) => (
                  <div
                    key={iv.id}
                    className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Video className="w-4 h-4 text-[#A9BCDC] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">{iv.title}</p>
                        <p className="text-[11px] text-[#A9BCDC] truncate">{iv.meta}</p>
                      </div>
                    </div>
                    {iv.hasJoin && (
                      <Link
                        to="/meeting/demo-room"
                        className="px-4 py-1.5 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold shrink-0"
                      >
                        {tl("انضمام", "Join", "शामिल हों")}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            ) : upcomingInterviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-5 text-center text-xs text-[#A9BCDC]">
                {tl("لا توجد مقابلات قادمة مجدولة حالياً.", "No upcoming interviews scheduled.", "अभी कोई आगामी साक्षात्कार निर्धारित नहीं है।")}
              </div>
            ) : (
              <div className="space-y-2.5">
                {upcomingInterviews.slice(0, 3).map((iv) => (
                  <div
                    key={iv.id}
                    className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Video className="w-4 h-4 text-[#8FB4FF] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">
                          {iv.title || iv.job_title || tl("مقابلة عمل", "Interview", "साक्षात्कार")}
                        </p>
                        <p className="text-[11px] text-[#A9BCDC] truncate">
                          {iv.scheduled_at || ""}
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/company/interviews"
                      className="px-4 py-1.5 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold shrink-0"
                    >
                      {tl("انضمام", "Join", "शामिल हों")}
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Left (4/12): Quick Actions + Messages + Active Campaigns */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h3 className="text-sm font-extrabold text-white">{tl("إجراءات سريعة", "Quick Actions", "त्वरित कार्य")}</h3>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setIsJobModalOpen(true)}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-white transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#8FB4FF]" />
                <span>{tl("نشر وظيفة", "Post Job", "नौकरी पोस्ट करें")}</span>
              </button>
              <Link
                to={ROUTES.COMPANY.TEAMS}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                <Search className="w-4 h-4 text-[#8FB4FF]" />
                <span>{tl("استقطاب فريق", "Hire Team", "टीम भर्ती करें")}</span>
              </Link>
              <Link
                to={ROUTES.COMPANY.CHAT}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                <Send className="w-4 h-4 text-[#8FB4FF]" />
                <span>{tl("إرسال رسالة لمرشح", "Message Candidate", "उम्मीदवार को संदेश भेजें")}</span>
              </Link>
              <Link
                to={ROUTES.COMPANY.CAMPAIGNS}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                <Megaphone className="w-4 h-4 text-[#8FB4FF]" />
                <span>{tl("حملة جديدة", "New Campaign", "नया अभियान")}</span>
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">{tl("الرسائل", "Messages", "संदेश")}</h3>
              </div>
              <Link to="/company/mail" className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                {tl("فتح البريد", "Open Mail", "मेल खोलें")}
              </Link>
            </div>
            {useDemoMode ? (
              <div className="space-y-2">
                {COMPANY_DASHBOARD_DEMO.messages.map((m) => (
                  <Link
                    key={m.id}
                    to="/company/mail"
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936]/90 hover:border-[#2F6BF0] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#2459C7] text-white text-[10px] font-black flex items-center justify-center shrink-0">
                        ف
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{m.sender}</p>
                        <p className="text-[10px] text-[#A9BCDC] truncate">{m.preview}</p>
                      </div>
                    </div>
                    {m.isNew && (
                      <span className="px-2 py-0.5 rounded-full bg-[#2F6BF0] text-white text-[10px] font-bold shrink-0">
                        {tl("جديد", "New", "नया")}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-3 py-4 text-center text-xs text-[#A9BCDC]">
                {tl("يمكنك متابعة رسائل المرشحين والفرق من صندوق البريد.", "Track messages in Company Mail.", "कंपनी मेल इनबॉक्स में उम्मीदवारों और टीमों के संदेश देखें।")}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">{tl("الحملات النشطة", "Active Campaigns", "सक्रिय अभियान")}</h3>
              </div>
              <Link to={ROUTES.COMPANY.CAMPAIGNS} className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                {tl("الحملات", "Campaigns", "अभियान")}
              </Link>
            </div>
            {useDemoMode ? (
              <div className="space-y-2">
                {COMPANY_DASHBOARD_DEMO.campaigns.map((c) => (
                  <Link
                    key={c.id}
                    to={ROUTES.COMPANY.CAMPAIGNS}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936]/90 hover:border-[#2F6BF0] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Megaphone className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{c.title}</p>
                        <p className="text-[10px] text-[#A9BCDC] truncate">{c.meta}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        c.active ? "bg-[#2F6BF0] text-white" : "border border-[#244482] bg-[#0B1E42] text-[#A9BCDC]"
                      }`}
                    >
                      {c.status}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-3 py-4 text-center text-xs text-[#A9BCDC]">
                {tl(
                  `عدد الوظائف والحملات النشطة حالياً: ${fmtDigits(activeJobsCount)}`,
                  `Active postings: ${activeJobsCount}`,
                  `सक्रिय पोस्टिंग और अभियान: ${activeJobsCount}`
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Preserved Extended Tools Accordion (collapsed by default — zero features removed unasked) */}
      <div>
        <button
          type="button"
          onClick={() => setShowExtendedTools((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7C95BC] hover:text-[#D7E3F8] cursor-pointer px-1"
        >
          <span>
            {showExtendedTools
              ? tl("إخفاء الأدوات التفصيلية", "Hide Extended Tools", "विस्तृत टूल छुपाएं")
              : tl(
                  "عرض الوظائف المعلنة وستاند فائدة وموثوقية المنشأة",
                  "Show Posted Jobs, Stand & Company Verification",
                  "पोस्ट की गई नौकरियां, स्टैंड और कंपनी सत्यापन दिखाएं"
                )}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showExtendedTools ? "rotate-180" : ""}`} />
        </button>

        {showExtendedTools && (
          <div className="space-y-5 mt-4">
            <CompanyStatsGrid stats={stats} isRtl={isRTL} />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-white">
                    {tl("الوظائف والفرص المعلنة", "Active Job Postings", "सक्रिय नौकरी पोस्टिंग")} ({fmtDigits(recentJobs.length)})
                  </h2>
                  <Link to={ROUTES.COMPANY.JOBS} className="text-xs font-bold text-[#8FB4FF] hover:text-white">
                    {tl("إدارة الوظائف", "Manage Jobs", "नौकरियां प्रबंधित करें")}
                  </Link>
                </div>
                {recentJobs.length === 0 ? (
                  <p className="text-xs text-[#A9BCDC] py-4 text-center">
                    {tl("لم تقم بنشر أي وظائف بعد.", "No opportunities posted yet.", "अभी तक कोई अवसर पोस्ट नहीं किया गया।")}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {recentJobs.map((j) => (
                      <JobCard key={j.id} job={j} onDelete={handleDeleteJob} isRtl={isRTL} />
                    ))}
                  </div>
                )}
              </div>
              <div className="lg:col-span-4 space-y-4">
                <CompanyProfileHealthCard completeness={profileCompleteness} isRtl={isRTL} />
                <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] shrink-0">
                      <Laptop className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-white">
                        {tl("ستاند سيرة فائدة المكتبي", "Smart Office Stand", "स्मार्ट ऑफिस स्टैंड")}
                      </h3>
                      <span className="text-[10px] font-mono text-[#8FB4FF]">#SF-ALAHSA-01</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/company/stand"
                      className="py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold text-center"
                    >
                      {tl("إدارة الستاند", "Manage Stand", "स्टैंड प्रबंधित करें")}
                    </Link>
                    <Link
                      to="/stand-screen/STD-0001"
                      className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] text-[11px] font-bold"
                    >
                      <Wifi className="h-3 w-3 rotate-90 text-[#8FB4FF]" />
                      <span>{tl("شاشة الستاند", "Live View", "लाइव स्क्रीन")}</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sample / Real Notice matching PDF Page 16 */}
      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? tl(
              "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.",
              "Sample data and figures shown on this page are illustrative.",
              "इस पृष्ठ पर दिखाया गया डेटा और आंकड़े केवल उदाहरण के लिए हैं।"
            )
          : tl(
              "البيانات والأرقام المباشرة تعكس سجل منشأتك الفعلي في المنصة.",
              "Live metrics reflect your company's actual records.",
              "लाइव आंकड़े प्लेटफ़ॉर्म पर आपकी कंपनी के वास्तविक रिकॉर्ड दर्शाते हैं।"
            )}
      </p>

      {/* ── Continue Your Journey matching PDF Page 16 (company-safe links only) ── */}
      <ContinueJourneyStrip
        items={[
          { title: tl("إدارة المتقدمين", "Applications Pipeline", "आवेदन पाइपलाइन"), description: tl("متابعة الطلبات ومراحل الفرز", "Track applicants & stages", "आवेदकों और चरणों को ट्रैक करें"), to: ROUTES.COMPANY.APPLICATIONS },
          { title: tl("الرئيسية", "Home", "होम"), description: tl("الصفحة الرئيسية", "Platform overview", "प्लेटफ़ॉर्म सारांश"), to: "/" },
          { title: tl("تحويل الحسابات", "Switch Accounts", "खाता बदलें"), description: tl("التبديل بين أدوارك وحساباتك", "Switch between your accounts", "अपने खातों के बीच बदलें"), to: "/switch-accounts" },
        ]}
      />

      {/* Modals */}
      <JobModal
        isOpen={isJobModalOpen}
        onClose={() => setIsJobModalOpen(false)}
        onSubmit={handleCreateJob}
        isLoading={createJobMutation.isPending}
        isRtl={isRTL}
      />

      <ApplicationStatusModal
        isOpen={Boolean(selectedAppForStatus)}
        onClose={() => setSelectedAppForStatus(null)}
        application={selectedAppForStatus}
        onSubmit={handleUpdateStatus}
        isLoading={updateApplicationStatusMutation.isPending}
        isRtl={isRTL}
      />

      <EmployerCandidateModal
        isOpen={Boolean(selectedCandidate)}
        onClose={() => setSelectedCandidate(null)}
        candidate={selectedCandidate}
        isRtl={isRTL}
      />
    </div>
  )
}
