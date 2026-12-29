/**
 * features/candidate/pages/CandidateDashboardPage.tsx
 *
 * Screen #11 — Job Seeker Dashboard (/candidate/dashboard)
 * Rebuilt to match PDF page 15 ("لوحة الباحث عن عمل"):
 *   - Top account perspective bar: باحث عن عمل · فرد | فريق | شركة
 *   - Hero welcome card with avatar, completion ring, تعديل الملف + رسالة جديدة
 *   - 4 KPI cards (مشاهدات الملف, دعوات الشركات, طلبات التقديم, مقابلات قادمة)
 *   - Right 8/12: دعوات من الشركات, طلبات التقديم table, مشاهدات ملفك 7-day SVG chart
 *   - Left 4/12: قيمتي السوقية, خطوات لرفع مستواك, آخر الرسائل
 *   - Bottom: المسار المهني horizontal progression card + preserved Co-op/activity accordion + واصل رحلتك
 *   - Arabic-Indic digits everywhere in Arabic UI; demo seed strictly DEV && ?demo=1
 */
import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useCandidateDashboard } from "../hooks/useCandidateDashboard"
import { useCandidateTeamInvitations } from "../hooks/useCandidateTeamInvitations"
import { interviewService } from "@/features/interviews/services/interview.service"
import type { InterviewItem } from "@/features/interviews/types/interview.types"
import { ProfileHealthCard } from "../components/dashboard/ProfileHealthCard"
import { NextBestActions } from "../components/dashboard/NextBestActions"
import { RecentActivityCard } from "../components/dashboard/RecentActivityCard"
import { QuickActionsGrid } from "../components/dashboard/QuickActionsGrid"
import { CandidateCoopCard } from "../components/dashboard/CandidateCoopCard"
import { candidateService, DEFAULT_CANDIDATE_DASHBOARD } from "../services/candidate.service"
import type { CandidateApplicationItem } from "../types/candidate.types"
import { portalService } from "@/shared/services/portal.service"
import toast from "react-hot-toast"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { localizeCodeLabel } from "@/lib/domain-labels"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { CANDIDATE_DASHBOARD_DEMO } from "@/mocks/candidateDashboardDemo"
import {
  User,
  Users,
  Building2,
  BarChart3,
  Search,
  Briefcase,
  Video,
  Award,
  FilePlus2,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Loader2,
} from "lucide-react"

function CompletionRing({ percentage, displayPct }: { percentage: number; displayPct: string }) {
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
        <span className="text-[8.5px] text-[#A9BCDC] mt-1 font-semibold leading-tight">اكتمال الملف</span>
      </div>
    </div>
  )
}

export function CandidateDashboardPage() {
  const [searchParams] = useSearchParams()
  const { dashboard, isLoading } = useCandidateDashboard()
  const { data: teamInvitesData } = useCandidateTeamInvitations()
  const { language, isRTL } = useTranslation()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const [upcomingInterviews, setUpcomingInterviews] = useState<InterviewItem[]>([])
  const [realExperiences, setRealExperiences] = useState<any[]>([])
  const [realApplications, setRealApplications] = useState<CandidateApplicationItem[]>([])
  const [dismissedDemoInvites, setDismissedDemoInvites] = useState<string[]>([])
  const [inviteNotice, setInviteNotice] = useState<string>("")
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

    candidateService
      .getApplications({ page_size: 3 })
      .then((res) => {
        if (active && Array.isArray(res?.applications)) setRealApplications(res.applications)
      })
      .catch(() => {})

    portalService
      .getExperience()
      .then((rows) => {
        if (active && Array.isArray(rows)) setRealExperiences(rows)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [useDemoMode])

  if (!useDemoMode && isLoading && !dashboard) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#2F6BF0]" />
      </div>
    )
  }

  const activeDashboard = dashboard || DEFAULT_CANDIDATE_DASHBOARD
  const candidate = activeDashboard.candidate
  const marketVal = activeDashboard.market_value
  const health = activeDashboard.profile_health
  const quickStats = activeDashboard.quick_stats
  const pendingTeamInvites = teamInvitesData?.invitations || []
  const realViewsCount = quickStats?.profile_views
  const hasRealViews = typeof realViewsCount === "number" && Number.isFinite(realViewsCount)
  const realApplicationsCount =
    typeof quickStats?.applications_count === "number" ? quickStats.applications_count : realApplications.length

  const completionPct = useDemoMode
    ? CANDIDATE_DASHBOARD_DEMO.profile.completeness
    : health.percentage || 0

  const kpiCards = [
    {
      label: "مشاهدات الملف",
      value: useDemoMode
        ? CANDIDATE_DASHBOARD_DEMO.kpis.views
        : hasRealViews
        ? fmtDigits(realViewsCount)
        : "—",
      sub: useDemoMode
        ? "هذا الأسبوع"
        : hasRealViews
        ? "هذا الأسبوع"
        : "غير متوفر حالياً",
      icon: BarChart3,
      to: ROUTES.CANDIDATE.PROFILE,
    },
    {
      label: "دعوات الشركات",
      value: useDemoMode ? CANDIDATE_DASHBOARD_DEMO.kpis.invites : fmtDigits(pendingTeamInvites.length),
      sub: useDemoMode ? CANDIDATE_DASHBOARD_DEMO.kpis.invitesNewSub : `${fmtDigits(pendingTeamInvites.length)} جديدة`,
      icon: Search,
      to: "/candidate/campaigns",
    },
    {
      label: "طلبات التقديم",
      value: useDemoMode ? CANDIDATE_DASHBOARD_DEMO.kpis.applications : fmtDigits(realApplicationsCount),
      sub: "قيد المتابعة",
      icon: Briefcase,
      to: ROUTES.CANDIDATE.APPLICATIONS,
    },
    {
      label: "مقابلات قادمة",
      value: useDemoMode ? CANDIDATE_DASHBOARD_DEMO.kpis.interviews : fmtDigits(upcomingInterviews.length),
      sub: "هذا الأسبوع",
      icon: Video,
      to: ROUTES.CANDIDATE.INTERVIEWS,
    },
  ]

  const weeklyChartPoints = useDemoMode
    ? CANDIDATE_DASHBOARD_DEMO.weeklyViews
    : [0, 0, 0, 0, 0, 0, 0]
  const dayLabels = ["س", "ح", "ن", "ث", "ر", "خ", "ج"]

  const appStageProgress: Record<string, number> = {
    applied: 25,
    under_review: 40,
    shortlisted: 60,
    interview: 75,
    accepted: 95,
    rejected: 15,
  }

  const applicationsToShow = useDemoMode
    ? CANDIDATE_DASHBOARD_DEMO.applications
    : realApplications.slice(0, 3).map((app) => ({
        role: localizeCodeLabel(app.job?.title || "وظيفة", language),
        company: app.company?.name || "شركة معتمدة",
        stage: app.statusLabelAr || (app.statusKey === "interview" ? "مقابلة" : "فرز"),
        progress: appStageProgress[app.statusKey] ?? 35,
      }))

  const boostSteps = [
    {
      title: "أضف شهادة احترافية",
      sub: "ترفع القيمة السوقية",
      bonus: `${fmtDigits(1)}+٪`,
      to: ROUTES.CANDIDATE.PROFILE,
      icon: Award,
    },
    {
      title: "أرفق مشروعاً جديداً",
      sub: "يزيد ظهورك للشركات الكبرى",
      bonus: `${fmtDigits(4)}+٪`,
      to: "/candidate/experience",
      icon: FilePlus2,
    },
    {
      title: "فيديو تعريفي قصير",
      sub: "يرفع معدل الدعوات",
      bonus: `${fmtDigits(3)}+٪`,
      to: ROUTES.CANDIDATE.VIDEO_INTERVIEW,
      icon: Video,
    },
  ]

  const careerStepsToShow = useDemoMode
    ? CANDIDATE_DASHBOARD_DEMO.careerSteps
    : [...realExperiences]
        .sort((a: any, b: any) => Number(a?.fromYear || 0) - Number(b?.fromYear || 0))
        .slice(0, 5)
        .map((exp: any) => ({
          year: fmtDigits(exp.fromYear || "٢٠٢٤"),
          role: localizeCodeLabel(exp.title || "دور مهني", language),
          company: exp.company || "جهة عمل",
          badge: exp.verified ? "موثّق" : "بانتظار الرد",
          verified: Boolean(exp.verified),
        }))

  const realVerifiedCount = careerStepsToShow.filter((s) => s.verified).length
  const careerSummaryLine = useDemoMode
    ? CANDIDATE_DASHBOARD_DEMO.careerSummary
    : careerStepsToShow.length > 0
    ? `${fmtDigits(realVerifiedCount)} من ${fmtDigits(careerStepsToShow.length)} أدوار موثّقة`
    : ""

  const visibleDemoInvites = CANDIDATE_DASHBOARD_DEMO.companyInvites.filter(
    (inv) => !dismissedDemoInvites.includes(inv.id)
  )

  const ConnectorIcon = isRTL ? ArrowLeft : ArrowRight

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Account View Bar matching PDF Page 15 ── */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#A9BCDC]">عرض الحساب:</span>
        <div className="inline-flex flex-wrap items-center gap-1.5">
          <Link
            to={ROUTES.CANDIDATE.DASHBOARD}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
          >
            <User className="w-3.5 h-3.5" />
            <span>باحث عن عمل · فرد</span>
          </Link>
          <Link
            to={ROUTES.CANDIDATE.TEAMS}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white"
          >
            <Users className="w-3.5 h-3.5" />
            <span>فريق</span>
          </Link>
          <Link
            to="/switch-accounts"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>شركة</span>
          </Link>
        </div>
      </div>

      {/* ── Hero Greeting Banner matching PDF Page 15 ── */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 rounded-full bg-[#E2ECFF] border-2 border-[#2F6BF0] flex items-center justify-center text-xl font-black text-[#07152E] overflow-hidden shrink-0">
            {useDemoMode ? (
              <User className="w-9 h-9 text-[#0B1E42] fill-[#0B1E42]/85 mt-1" />
            ) : candidate?.avatar ? (
              <img src={candidate.avatar} alt={candidate.name} className="w-full h-full object-cover" />
            ) : (
              (candidate?.name || "ف").charAt(0)
            )}
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold text-[#A9BCDC]">مرحباً بعودتك</p>
            <h1 className="text-2xl sm:text-3xl font-black text-white truncate leading-tight">
              {useDemoMode ? CANDIDATE_DASHBOARD_DEMO.profile.name : candidate?.name || "عضو فائدة"}
            </h1>
            <p className="text-xs text-[#A9BCDC] truncate">
              {useDemoMode
                ? CANDIDATE_DASHBOARD_DEMO.profile.subtitle
                : localizeCodeLabel((candidate as any)?.specialty || (candidate as any)?.headline || "ملف مهني نشط ومعتمد", language)}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
                {useDemoMode ? "ملف مكتمل" : health.cv_uploaded ? "ملف مكتمل" : "ملف قيد الاستكمال"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
                متاحة للفرق
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <CompletionRing percentage={completionPct} displayPct={`٪${fmtDigits(completionPct)}`} />
          <div className="flex flex-col gap-2 min-w-[140px]">
            <Link
              to={ROUTES.CANDIDATE.PROFILE}
              className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white text-center shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
            >
              تعديل الملف
            </Link>
            <Link
              to={ROUTES.CANDIDATE.CHAT}
              className="w-full rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white text-center"
            >
              رسالة جديدة
            </Link>
          </div>
        </div>
      </section>

      {/* ── 4 KPI Cards Row matching PDF Page 15 ── */}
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

      {/* ── Main 2-Column Grid matching PDF Page 15 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Right (8/12): Company Invites + Applications Table + Profile Views Chart */}
        <div className="lg:col-span-8 space-y-4">
          {/* Company Invites Card */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">دعوات من الشركات</h2>
              </div>
              <Link to="/candidate/mail" className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                كل الرسائل
              </Link>
            </div>

            {inviteNotice && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-[11px] font-semibold text-amber-200">
                {inviteNotice}
              </div>
            )}

            {useDemoMode ? (
              visibleDemoInvites.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-5 text-center text-xs text-[#A9BCDC]">
                  تمت مراجعة جميع الدعوات التجريبية.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleDemoInvites.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                          ش
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-white truncate">{inv.company}</p>
                          <p className="text-[11px] text-[#A9BCDC] truncate">{inv.detail}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {inv.hasDecision ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setInviteNotice("قبول دعوات الشركات غير متاح حالياً لعدم توفر واجهة API للقبول. هذا عرض تجريبي فقط ولم يُقبل أي عرض.")
                                toast("قبول دعوات الشركات غير متاح حالياً (عرض تجريبي فقط)")
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold cursor-pointer"
                            >
                              قبول
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDismissedDemoInvites((prev) => [...prev, inv.id])
                                setInviteNotice("تم إخفاء البطاقة في العرض التجريبي فقط — لم يُرفض أي عرض فعلي.")
                                toast("إخفاء تجريبي فقط — لم يُحفظ أي تغيير")
                              }}
                              className="px-3.5 py-1.5 rounded-lg border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] cursor-pointer"
                            >
                              رفض
                            </button>
                          </>
                        ) : (
                          <Link
                            to="/candidate/teams"
                            className="px-3.5 py-1.5 rounded-lg border border-[#244482] bg-[#0B1E42] text-[11px] font-bold text-[#D7E3F8]"
                          >
                            عرض
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : pendingTeamInvites.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-6 text-center text-xs text-[#A9BCDC]">
                لا توجد دعوات شركات أو فرق جديدة حالياً.
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingTeamInvites.map((inv: any) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-white truncate">{inv.teamName || "دعوة انضمام"}</p>
                      <p className="text-[11px] text-[#A9BCDC] truncate">{inv.invitedByName || "إدارة الفريق"}</p>
                    </div>
                    <Link
                      to="/candidate/teams"
                      className="px-3.5 py-1.5 rounded-lg bg-[#2F6BF0] text-white text-[11px] font-bold shrink-0"
                    >
                      عرض
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Applications Table */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">طلبات التقديم</h2>
              </div>
              {!useDemoMode && (
                <Link to={ROUTES.CANDIDATE.JOBS} className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                  تصفح الفرص
                </Link>
              )}
            </div>

            {applicationsToShow.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-6 text-center text-xs text-[#A9BCDC]">
                لا توجد طلبات تقديم نشطة حالياً.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                      <th className="py-2.5 px-3 font-semibold text-start">الوظيفة</th>
                      <th className="py-2.5 px-3 font-semibold text-start">الشركة</th>
                      <th className="py-2.5 px-3 font-semibold text-start">المرحلة</th>
                      <th className="py-2.5 px-3 font-semibold text-start">التقدم</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E3B75]/60">
                    {applicationsToShow.map((appRow, idx) => (
                      <tr key={idx} className="hover:bg-[#091936]/50">
                        <td className="py-3 px-3 font-bold text-white">{appRow.role}</td>
                        <td className="py-3 px-3 text-[#A9BCDC]">{appRow.company}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-0.5 text-[10px] font-bold ${
                              appRow.stage === "مقابلة"
                                ? "bg-[#2F6BF0] text-white"
                                : "border border-[#244482] bg-[#091936] text-[#D7E3F8]"
                            }`}
                          >
                            {appRow.stage}
                          </span>
                        </td>
                        <td className="py-3 px-3 w-36">
                          <div className="h-1.5 w-full rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
                            <div
                              className="h-full rounded-full bg-[#2F6BF0]"
                              style={{ width: `${appRow.progress}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Weekly Profile Views Line Chart */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">مشاهدات ملفك</h2>
              </div>
              {!useDemoMode && (
                <span className="text-[11px] text-[#7C95BC]">
                  {hasRealViews ? `آخر ${fmtDigits(7)} أيام` : "غير متوفر حالياً"}
                </span>
              )}
            </div>
            <div className="w-full overflow-hidden">
              <svg viewBox="0 0 600 150" className="w-full h-36 overflow-visible">
                <defs>
                  <linearGradient id="viewsArea11" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2F6BF0" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#2F6BF0" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[30, 75, 120].map((y) => (
                  <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#1E3B75" strokeDasharray="3 4" />
                ))}
                {(useDemoMode || hasRealViews) && (
                  <>
                    <polygon
                      fill="url(#viewsArea11)"
                      points={`20,126 ${weeklyChartPoints
                        .map((val, i) => `${20 + i * 93},${126 - val * 2.4}`)
                        .join(" ")} 578,126`}
                    />
                    <polyline
                      fill="none"
                      stroke="#2F6BF0"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={weeklyChartPoints
                        .map((val, i) => `${20 + i * 93},${126 - val * 2.4}`)
                        .join(" ")}
                    />
                    {weeklyChartPoints.map((val, i) => {
                      const cx = 20 + i * 93
                      const cy = 126 - val * 2.4
                      return (
                        <circle key={i} cx={cx} cy={cy} r="4.5" fill="#FFFFFF" stroke="#2F6BF0" strokeWidth="2.5" />
                      )
                    })}
                  </>
                )}
                {!useDemoMode && !hasRealViews && (
                  <text x="300" y="76" textAnchor="middle" fill="#7C95BC" fontSize="13" fontWeight="600">
                    لا تتوفر إحصائيات مشاهدات أسبوعية حالياً
                  </text>
                )}
                {dayLabels.map((lbl, i) => (
                  <text key={i} x={20 + i * 93} y="146" textAnchor="middle" fill="#A9BCDC" fontSize="11" fontWeight="600">
                    {lbl}
                  </text>
                ))}
              </svg>
            </div>
          </section>
        </div>

        {/* Left (4/12): Compact Market Value + Boost Steps + Recent Mail */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">قيمتي السوقية</h3>
              </div>
              <Link to={ROUTES.CANDIDATE.MARKET_VALUE} className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                التفاصيل
              </Link>
            </div>

            <p className="text-xl font-black text-white">
              {useDemoMode
                ? CANDIDATE_DASHBOARD_DEMO.marketValue.range
                : marketVal.available && marketVal.value
                ? `${fmtDigits(marketVal.value.toLocaleString("en-US"))} ر.س`
                : "غير متوفر"}
            </p>
            <p className="text-[11px] text-[#A9BCDC]">
              {useDemoMode ? CANDIDATE_DASHBOARD_DEMO.marketValue.level : "بناءً على ملفك وتخصصك"}
            </p>
            <div className="h-1.5 w-full rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
              <div
                className="h-full rounded-full bg-[#2F6BF0]"
                style={{ width: `${useDemoMode ? CANDIDATE_DASHBOARD_DEMO.marketValue.pct : Math.min(100, marketVal.score || 45)}%` }}
              />
            </div>
            <p className="text-[11px] text-[#7C95BC]">
              {useDemoMode
                ? CANDIDATE_DASHBOARD_DEMO.marketValue.percentile
                : marketVal.percentile_label || "أكمل ملفك لرفع القيمة السوقية"}
            </p>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h3 className="text-sm font-extrabold text-white">خطوات لرفع مستواك</h3>
            </div>
            <div className="space-y-2.5">
              {boostSteps.map((st) => {
                const Icon = st.icon
                return (
                  <Link
                    key={st.title}
                    to={st.to}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936]/90 hover:border-[#2F6BF0] px-3 py-2.5 transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#0B1E42] flex items-center justify-center text-[#8FB4FF] shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{st.title}</p>
                        <p className="text-[10px] text-[#A9BCDC] truncate">{st.sub}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#0B1E42] text-[10px] font-bold text-[#D7E3F8] shrink-0">
                      {st.bonus}
                    </span>
                  </Link>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">آخر الرسائل</h3>
              </div>
              <Link to="/candidate/mail" className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                فتح البريد
              </Link>
            </div>
            {useDemoMode ? (
              <div className="space-y-2">
                {CANDIDATE_DASHBOARD_DEMO.recentMail.map((m) => (
                  <Link
                    key={m.id}
                    to="/candidate/mail"
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936]/90 hover:border-[#2F6BF0] px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#2459C7] text-white text-[10px] font-black flex items-center justify-center shrink-0">
                        {m.avatar}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{m.sender}</p>
                        <p className="text-[10px] text-[#A9BCDC] truncate">{m.preview}</p>
                      </div>
                    </div>
                    {m.isNew && (
                      <span className="px-2 py-0.5 rounded-full bg-[#2F6BF0] text-white text-[10px] font-bold shrink-0">
                        جديد
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-3 py-4 text-center text-xs text-[#A9BCDC]">
                يمكنك متابعة كل الرسائل من صندوق بريد فائدة.
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Sample/Real Data Notice matching PDF Page 15 placement */}
      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط."
          : "البيانات والأرقام المباشرة تعكس سجل حسابك الفعلي في المنصة."}
      </p>

      {/* ── Career Path 4+1 Grid Card matching PDF Page 15 ── */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <span className="mt-1 w-1 h-5 rounded-full bg-[#2F6BF0] shrink-0" />
          <div>
            <h2 className="text-base font-extrabold text-white">المسار المهني</h2>
            <p className="text-xs text-[#A9BCDC] mt-0.5">
              {useDemoMode
                ? "تسلسل الأدوار من الأقدم إلى الأحدث، وحالة توثيق كل دور (بيانات توضيحية)."
                : "تسلسل الأدوار من الأقدم إلى الأحدث، وحالة توثيق كل دور."}
            </p>
          </div>
        </div>

        {careerStepsToShow.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 p-6 text-center text-xs text-[#A9BCDC]">
            لم تضف خبرات مهنية بعد. أضف خبراتك من صفحة «مساري المهني» لتظهر هنا.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
            {careerStepsToShow.map((st, idx, arr) => (
              <div key={`${st.year}-${idx}`} className="relative flex items-stretch">
                <div className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] p-4 text-center flex flex-col items-center justify-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#8FB4FF]">{st.year}</span>
                  <p className="text-xs font-extrabold text-white">{st.role}</p>
                  <p className="text-[10px] text-[#A9BCDC]">{st.company}</p>
                  <span
                    className={`mt-1 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      st.verified
                        ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                        : "bg-[#0B1E42] border-[#1E3B75] text-[#A9BCDC]"
                    }`}
                  >
                    {st.badge}
                  </span>
                </div>
                {idx < arr.length - 1 && (idx + 1) % 4 !== 0 && (
                  <ConnectorIcon className="hidden lg:block w-3.5 h-3.5 text-[#4E6B9D] shrink-0 absolute -end-[14px] top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                )}
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-[#A9BCDC] font-semibold">{careerSummaryLine}</p>
          <Link
            to="/candidate/experience"
            className="px-4 py-2 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white"
          >
            فتح المسار الكامل
          </Link>
        </div>
      </section>

      {/* Preserved Co-op, Profile Health & Extended Tools Accordion (collapsed by default) */}
      <div>
        <button
          type="button"
          onClick={() => setShowExtendedTools((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7C95BC] hover:text-[#D7E3F8] cursor-pointer px-1"
        >
          <span>
            {showExtendedTools ? "إخفاء الأدوات التفصيلية" : "عرض أدوات السيرة والتدريب والنشاط"}
          </span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showExtendedTools ? "rotate-180" : ""}`} />
        </button>

        {showExtendedTools && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start mt-4">
            <div className="lg:col-span-8 space-y-5">
              <CandidateCoopCard />
              <RecentActivityCard activity={activeDashboard.activity} />
            </div>
            <div className="lg:col-span-4 space-y-5">
              <ProfileHealthCard health={activeDashboard.profile_health} />
              {activeDashboard.next_actions && activeDashboard.next_actions.length > 0 && (
                <NextBestActions actions={activeDashboard.next_actions} />
              )}
              <QuickActionsGrid />
            </div>
          </div>
        )}
      </div>

      {/* ── Continue Your Journey matching PDF Page 15 (candidate-safe links only) ── */}
      <ContinueJourneyStrip
        items={[
          { title: "تحويل الحسابات", description: "التبديل بين أدوارك وحساباتك", to: "/switch-accounts" },
          { title: "تقاريري", description: "تقارير المستخدم", to: "/candidate/reports" },
          { title: "الرئيسية", description: "الصفحة الرئيسية", to: "/" },
        ]}
      />
    </div>
  )
}
