/**
 * features/candidate/pages/CandidateDashboardPage.tsx
 * Screen #11 — Job Seeker Dashboard (/candidate/dashboard)
 * Trilingual (Arabic / English / Hindi) preserving all real & demo logic.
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
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { ROUTES } from "@/config/routes"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { localizeCodeLabel } from "@/lib/domain-labels"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { getAvatarInitial } from "@/lib/utils"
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

function CompletionRing({ percentage, displayPct, label }: { percentage: number; displayPct: string; label: string }) {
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

export function CandidateDashboardPage() {
  const [searchParams] = useSearchParams()
  const { dashboard, isLoading } = useCandidateDashboard()
  const { data: teamInvitesData } = useCandidateTeamInvitations()
  const { language, isRTL, tl } = useTrilingual()

  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const [upcomingInterviews, setUpcomingInterviews] = useState<InterviewItem[]>([])
  const [realExperiences, setRealExperiences] = useState<any[]>([])
  const [realApplications, setRealApplications] = useState<CandidateApplicationItem[]>([])
  const [dismissedDemoInvites, setDismissedDemoInvites] = useState<string[]>([])
  const [inviteNotice, setInviteNotice] = useState<string>("")
  const [showExtendedTools, setShowExtendedTools] = useState(false)

  const fmtDigits = (v: string | number | null | undefined) =>
    language === "ar" ? toArabicIndicDigits(v) : String(v ?? "")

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
      label: tl("مشاهدات الملف", "Profile Views", "प्रोफ़ाइल व्यूज़"),
      value: useDemoMode
        ? CANDIDATE_DASHBOARD_DEMO.kpis.views
        : hasRealViews
        ? fmtDigits(realViewsCount)
        : "—",
      sub: useDemoMode || hasRealViews
        ? tl("هذا الأسبوع", "This week", "इस सप्ताह")
        : tl("غير متوفر حالياً", "Unavailable", "उपलब्ध नहीं"),
      icon: BarChart3,
      to: ROUTES.CANDIDATE.PROFILE,
    },
    {
      label: tl("دعوات الشركات", "Company Invites", "कंपनी आमंत्रण"),
      value: useDemoMode ? CANDIDATE_DASHBOARD_DEMO.kpis.invites : fmtDigits(pendingTeamInvites.length),
      sub: useDemoMode
        ? CANDIDATE_DASHBOARD_DEMO.kpis.invitesNewSub
        : tl(`${fmtDigits(pendingTeamInvites.length)} جديدة`, `${pendingTeamInvites.length} new`, `${pendingTeamInvites.length} नए`),
      icon: Search,
      to: "/candidate/campaigns",
    },
    {
      label: tl("طلبات التقديم", "Applications", "आवेदन"),
      value: useDemoMode ? CANDIDATE_DASHBOARD_DEMO.kpis.applications : fmtDigits(realApplicationsCount),
      sub: tl("قيد المتابعة", "In progress", "प्रगति पर"),
      icon: Briefcase,
      to: ROUTES.CANDIDATE.APPLICATIONS,
    },
    {
      label: tl("مقابلات قادمة", "Upcoming Interviews", "आगामी साक्षात्कार"),
      value: useDemoMode ? CANDIDATE_DASHBOARD_DEMO.kpis.interviews : fmtDigits(upcomingInterviews.length),
      sub: tl("هذا الأسبوع", "This week", "इस सप्ताह"),
      icon: Video,
      to: ROUTES.CANDIDATE.INTERVIEWS,
    },
  ]

  const weeklyChartPoints = useDemoMode
    ? CANDIDATE_DASHBOARD_DEMO.weeklyViews
    : [0, 0, 0, 0, 0, 0, 0]
  const dayLabels =
    language === "ar"
      ? ["س", "ح", "ن", "ث", "ر", "خ", "ج"]
      : language === "hi"
      ? ["शनि", "रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र"]
      : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"]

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
        role: localizeCodeLabel(app.job?.title || tl("وظيفة", "Role", "पद"), language),
        company: app.company?.name || tl("شركة معتمدة", "Verified Company", "सत्यापित कंपनी"),
        stage:
          app.statusLabelAr && language === "ar"
            ? app.statusLabelAr
            : app.statusKey === "interview"
            ? tl("مقابلة", "Interview", "साक्षात्कार")
            : tl("فرز", "Screening", "समीक्षा"),
        progress: appStageProgress[app.statusKey] ?? 35,
      }))

  const boostSteps = [
    {
      title: tl("أضف شهادة احترافية", "Add a Certification", "प्रमाणपत्र जोड़ें"),
      sub: tl("ترفع القيمة السوقية", "Boosts market value", "बाज़ार मूल्य बढ़ाता है"),
      bonus: language === "ar" ? `${fmtDigits(1)}+٪` : "+1%",
      to: ROUTES.CANDIDATE.PROFILE,
      icon: Award,
    },
    {
      title: tl("أرفق مشروعاً جديداً", "Attach a New Project", "नया प्रोजेक्ट जोड़ें"),
      sub: tl("يزيد ظهورك للشركات الكبرى", "Increases employer visibility", "कंपनियों में दृश्यता बढ़ाता है"),
      bonus: language === "ar" ? `${fmtDigits(4)}+٪` : "+4%",
      to: "/candidate/experience",
      icon: FilePlus2,
    },
    {
      title: tl("فيديو تعريفي قصير", "Short Intro Video", "छोटा परिचय वीडियो"),
      sub: tl("يرفع معدل الدعوات", "Improves invite rate", "आमंत्रण दर बढ़ाता है"),
      bonus: language === "ar" ? `${fmtDigits(3)}+٪` : "+3%",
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
          year: fmtDigits(exp.fromYear || "2024"),
          role: localizeCodeLabel(exp.title || tl("دور مهني", "Role", "भूमिका"), language),
          company: exp.company || tl("جهة عمل", "Employer", "नियोक्ता"),
          badge: exp.verified ? tl("موثّق", "Verified", "सत्यापित") : tl("بانتظار الرد", "Pending", "लंबित"),
          verified: Boolean(exp.verified),
        }))

  const realVerifiedCount = careerStepsToShow.filter((s) => s.verified).length
  const careerSummaryLine = useDemoMode
    ? CANDIDATE_DASHBOARD_DEMO.careerSummary
    : careerStepsToShow.length > 0
    ? tl(
        `${fmtDigits(realVerifiedCount)} من ${fmtDigits(careerStepsToShow.length)} أدوار موثّقة`,
        `${realVerifiedCount} of ${careerStepsToShow.length} roles verified`,
        `${careerStepsToShow.length} में से ${realVerifiedCount} भूमिकाएँ सत्यापित`
      )
    : ""

  const visibleDemoInvites = CANDIDATE_DASHBOARD_DEMO.companyInvites.filter(
    (inv) => !dismissedDemoInvites.includes(inv.id)
  )

  const ConnectorIcon = isRTL ? ArrowLeft : ArrowRight

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* Account View Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#A9BCDC]">{tl("عرض الحساب:", "Account View:", "खाता दृश्य:")}</span>
        <div className="inline-flex flex-wrap items-center gap-1.5">
          <Link
            to={ROUTES.CANDIDATE.DASHBOARD}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
          >
            <User className="w-3.5 h-3.5" />
            <span>{tl("باحث عن عمل · فرد", "Job Seeker · Individual", "उम्मीदवार · व्यक्तिगत")}</span>
          </Link>
          <Link
            to={ROUTES.CANDIDATE.TEAMS}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white"
          >
            <Users className="w-3.5 h-3.5" />
            <span>{tl("فريق", "Team", "टीम")}</span>
          </Link>
          <Link
            to="/switch-accounts"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>{tl("شركة", "Company", "कंपनी")}</span>
          </Link>
        </div>
      </div>

      {/* Hero Greeting Banner */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-16 rounded-full bg-[#E2ECFF] border-2 border-[#2F6BF0] flex items-center justify-center text-xl font-black text-[#07152E] overflow-hidden shrink-0">
            {useDemoMode ? (
              <User className="w-9 h-9 text-[#0B1E42] fill-[#0B1E42]/85 mt-1" />
            ) : candidate?.avatar ? (
              <img src={candidate.avatar} alt={candidate.name} className="w-full h-full object-cover" />
            ) : (
              getAvatarInitial(candidate?.name, language) || (
                <User className="w-9 h-9 text-[#0B1E42] fill-[#0B1E42]/85 mt-1" />
              )
            )}
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold text-[#A9BCDC]">{tl("مرحباً بعودتك", "Welcome back", "वापसी पर स्वागत है")}</p>
            <h1 className="text-2xl sm:text-3xl font-black text-white truncate leading-tight">
              {useDemoMode ? CANDIDATE_DASHBOARD_DEMO.profile.name : candidate?.name || tl("عضو فائدة", "Faeda Member", "फ़ायदा सदस्य")}
            </h1>
            <p className="text-xs text-[#A9BCDC] truncate">
              {useDemoMode
                ? CANDIDATE_DASHBOARD_DEMO.profile.subtitle
                : localizeCodeLabel((candidate as any)?.specialty || (candidate as any)?.headline || tl("ملف مهني نشط ومعتمد", "Active Verified Profile", "सक्रिय सत्यापित प्रोफ़ाइल"), language)}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
                {useDemoMode || health.cv_uploaded ? tl("ملف مكتمل", "Complete Profile", "पूर्ण प्रोफ़ाइल") : tl("ملف قيد الاستكمال", "In Progress", "प्रगति पर")}
              </span>
              <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
                {tl("متاحة للفرق", "Open to Teams", "टीमों के लिए उपलब्ध")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <CompletionRing
            percentage={completionPct}
            displayPct={language === "ar" ? `٪${fmtDigits(completionPct)}` : `${completionPct}%`}
            label={tl("اكتمال الملف", "Completion", "पूर्णता")}
          />
          <div className="flex flex-col gap-2 min-w-[140px]">
            <Link
              to={ROUTES.CANDIDATE.PROFILE}
              className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white text-center shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
            >
              {tl("تعديل الملف", "Edit Profile", "प्रोफ़ाइल संपादित करें")}
            </Link>
            <Link
              to={ROUTES.CANDIDATE.CHAT}
              className="w-full rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white text-center"
            >
              {tl("رسالة جديدة", "New Message", "नया संदेश")}
            </Link>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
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

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* Company Invites */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("دعوات من الشركات", "Invitations from Companies", "कंपनियों के आमंत्रण")}</h2>
              </div>
              <Link to="/candidate/mail" className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                {tl("كل الرسائل", "All Mail", "सभी संदेश")}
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
                  {tl("تمت مراجعة جميع الدعوات التجريبية.", "All demo invitations reviewed.", "सभी डेमो आमंत्रण देखे गए।")}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {visibleDemoInvites.map((inv) => (
                    <div key={inv.id} className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                          {tl("ش", "C", "क")}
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
                                const msg = tl(
                                  "قبول دعوات الشركات غير متاح حالياً لعدم توفر واجهة API للقبول. هذا عرض تجريبي فقط ولم يُقبل أي عرض.",
                                  "Accepting invites is currently unavailable (no API yet). Demo preview only.",
                                  "आमंत्रण स्वीकार करना अभी उपलब्ध नहीं है (केवल डेमो)।"
                                )
                                setInviteNotice(msg)
                                toast(msg)
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold cursor-pointer"
                            >
                              {tl("قبول", "Accept", "स्वीकार")}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDismissedDemoInvites((prev) => [...prev, inv.id])
                                const msg = tl("تم إخفاء البطاقة في العرض التجريبي فقط — لم يُرفض أي عرض فعلي.", "Hidden in demo preview only.", "केवल डेमो दृश्य में छिपाया गया।")
                                setInviteNotice(msg)
                                toast(msg)
                              }}
                              className="px-3.5 py-1.5 rounded-lg border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] cursor-pointer"
                            >
                              {tl("رفض", "Decline", "अस्वीकार")}
                            </button>
                          </>
                        ) : (
                          <Link to="/candidate/teams" className="px-3.5 py-1.5 rounded-lg border border-[#244482] bg-[#0B1E42] text-[11px] font-bold text-[#D7E3F8]">
                            {tl("عرض", "View", "देखें")}
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : pendingTeamInvites.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-6 text-center text-xs text-[#A9BCDC]">
                {tl("لا توجد دعوات شركات أو فرق جديدة حالياً.", "No new company or team invitations right now.", "अभी कोई नए आमंत्रण नहीं हैं।")}
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingTeamInvites.map((inv: any) => (
                  <div key={inv.id} className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-white truncate">{inv.teamName || tl("دعوة انضمام", "Invitation", "आमंत्रण")}</p>
                      <p className="text-[11px] text-[#A9BCDC] truncate">{inv.invitedByName || tl("إدارة الفريق", "Team Admin", "टीम प्रबंधन")}</p>
                    </div>
                    <Link to="/candidate/teams" className="px-3.5 py-1.5 rounded-lg bg-[#2F6BF0] text-white text-[11px] font-bold shrink-0">
                      {tl("عرض", "View", "देखें")}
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
                <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("طلبات التقديم", "Applications", "मेरे आवेदन")}</h2>
              </div>
              {!useDemoMode && (
                <Link to={ROUTES.CANDIDATE.JOBS} className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                  {tl("تصفح الفرص", "Browse Jobs", "नौकरियाँ देखें")}
                </Link>
              )}
            </div>

            {applicationsToShow.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-6 text-center text-xs text-[#A9BCDC]">
                {tl("لا توجد طلبات تقديم نشطة حالياً.", "No active applications right now.", "अभी कोई सक्रिय आवेदन नहीं है।")}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                      <th className="py-2.5 px-3 font-semibold text-start">{tl("الوظيفة", "Role", "पद")}</th>
                      <th className="py-2.5 px-3 font-semibold text-start">{tl("الشركة", "Company", "कंपनी")}</th>
                      <th className="py-2.5 px-3 font-semibold text-start">{tl("المرحلة", "Stage", "चरण")}</th>
                      <th className="py-2.5 px-3 font-semibold text-start">{tl("التقدم", "Progress", "प्रगति")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E3B75]/60">
                    {applicationsToShow.map((appRow, idx) => (
                      <tr key={idx} className="hover:bg-[#091936]/50">
                        <td className="py-3 px-3 font-bold text-white">{appRow.role}</td>
                        <td className="py-3 px-3 text-[#A9BCDC]">{appRow.company}</td>
                        <td className="py-3 px-3">
                          <span className={`inline-flex rounded-full px-3 py-0.5 text-[10px] font-bold ${appRow.stage === "مقابلة" || appRow.stage === "Interview" ? "bg-[#2F6BF0] text-white" : "border border-[#244482] bg-[#091936] text-[#D7E3F8]"}`}>
                            {appRow.stage}
                          </span>
                        </td>
                        <td className="py-3 px-3 w-36">
                          <div className="h-1.5 w-full rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
                            <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${appRow.progress}%` }} />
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
                <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("مشاهدات ملفك", "Profile Views Trend", "प्रोफ़ाइल व्यूज़ ट्रेंड")}</h2>
              </div>
              {!useDemoMode && (
                <span className="text-[11px] text-[#7C95BC]">
                  {hasRealViews ? tl(`آخر ${fmtDigits(7)} أيام`, "Last 7 days", "पिछले 7 दिन") : tl("غير متوفر حالياً", "Unavailable", "उपलब्ध नहीं")}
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
                    <polygon fill="url(#viewsArea11)" points={`20,126 ${weeklyChartPoints.map((val, i) => `${20 + i * 93},${126 - val * 2.4}`).join(" ")} 578,126`} />
                    <polyline fill="none" stroke="#2F6BF0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={weeklyChartPoints.map((val, i) => `${20 + i * 93},${126 - val * 2.4}`).join(" ")} />
                    {weeklyChartPoints.map((val, i) => (
                      <circle key={i} cx={20 + i * 93} cy={126 - val * 2.4} r="4.5" fill="#FFFFFF" stroke="#2F6BF0" strokeWidth="2.5" />
                    ))}
                  </>
                )}
                {!useDemoMode && !hasRealViews && (
                  <text x="300" y="76" textAnchor="middle" fill="#7C95BC" fontSize="13" fontWeight="600">
                    {tl("لا تتوفر إحصائيات مشاهدات أسبوعية حالياً", "Weekly view analytics unavailable right now", "साप्ताहिक व्यू डेटा अभी उपलब्ध नहीं है")}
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

        {/* Side Column */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">{tl("قيمتي السوقية", "My Market Value", "मेरा बाज़ार मूल्य")}</h3>
              </div>
              <Link to={ROUTES.CANDIDATE.MARKET_VALUE} className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                {tl("التفاصيل", "Details", "विवरण")}
              </Link>
            </div>

            <p className="text-xl font-black text-white">
              {useDemoMode
                ? CANDIDATE_DASHBOARD_DEMO.marketValue.range
                : marketVal.available && marketVal.value
                ? `${fmtDigits(marketVal.value.toLocaleString("en-US"))} ${tl("ر.س", "SAR", "SAR")}`
                : tl("غير متوفر", "Unavailable", "उपलब्ध नहीं")}
            </p>
            <p className="text-[11px] text-[#A9BCDC]">
              {useDemoMode ? CANDIDATE_DASHBOARD_DEMO.marketValue.level : tl("بناءً على ملفك وتخصصك", "Based on your profile & field", "आपकी प्रोफ़ाइल के आधार पर")}
            </p>
            <div className="h-1.5 w-full rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
              <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${useDemoMode ? CANDIDATE_DASHBOARD_DEMO.marketValue.pct : Math.min(100, marketVal.score || 45)}%` }} />
            </div>
            <p className="text-[11px] text-[#7C95BC]">
              {useDemoMode
                ? CANDIDATE_DASHBOARD_DEMO.marketValue.percentile
                : marketVal.percentile_label || tl("أكمل ملفك لرفع القيمة السوقية", "Complete your profile to raise value", "मूल्य बढ़ाने हेतु प्रोफ़ाइल पूरी करें")}
            </p>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h3 className="text-sm font-extrabold text-white">{tl("خطوات لرفع مستواك", "Steps to Level Up", "स्तर बढ़ाने के कदम")}</h3>
            </div>
            <div className="space-y-2.5">
              {boostSteps.map((st) => {
                const Icon = st.icon
                return (
                  <Link key={st.title} to={st.to} className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936]/90 hover:border-[#2F6BF0] px-3 py-2.5 transition-all">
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
                <h3 className="text-sm font-extrabold text-white">{tl("آخر الرسائل", "Recent Messages", "हाल के संदेश")}</h3>
              </div>
              <Link to="/candidate/mail" className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                {tl("فتح البريد", "Open Mail", "मेल खोलें")}
              </Link>
            </div>
            {useDemoMode ? (
              <div className="space-y-2">
                {CANDIDATE_DASHBOARD_DEMO.recentMail.map((m) => (
                  <Link key={m.id} to="/candidate/mail" className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936]/90 hover:border-[#2F6BF0] px-3 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#2459C7] text-white text-[10px] font-black flex items-center justify-center shrink-0">
                        {m.avatar}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{m.sender}</p>
                        <p className="text-[10px] text-[#A9BCDC] truncate">{m.preview}</p>
                      </div>
                    </div>
                    {m.isNew && <span className="px-2 py-0.5 rounded-full bg-[#2F6BF0] text-white text-[10px] font-bold shrink-0">{tl("جديد", "New", "नया")}</span>}
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-3 py-4 text-center text-xs text-[#A9BCDC]">
                {tl("يمكنك متابعة كل الرسائل من صندوق بريد فائدة.", "Check all messages inside Faeda Mail.", "सभी संदेश फ़ायदा मेल में देखें।")}
              </div>
            )}
          </section>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? tl("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample figures shown are illustrative only.", "ये आँकड़े केवल उदाहरण के लिए हैं।")
          : tl("البيانات والأرقام المباشرة تعكس سجل حسابك الفعلي في المنصة.", "Live metrics reflect your real platform records.", "लाइव आँकड़े आपके वास्तविक खाते को दर्शाते हैं।")}
      </p>

      {/* Career Path Grid */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <span className="mt-1 w-1 h-5 rounded-full bg-[#2F6BF0] shrink-0" />
          <div>
            <h2 className="text-base font-extrabold text-white">{tl("المسار المهني", "Career Path", "करियर पथ")}</h2>
            <p className="text-xs text-[#A9BCDC] mt-0.5">
              {useDemoMode
                ? tl("تسلسل الأدوار من الأقدم إلى الأحدث، وحالة توثيق كل دور (بيانات توضيحية).", "Chronological roles & verification status (demo).", "भूमिकाओं का क्रम और सत्यापन स्थिति (डेमो)।")
                : tl("تسلسل الأدوار من الأقدم إلى الأحدث، وحالة توثيق كل دور.", "Chronological roles and verification status.", "भूमिकाओं का क्रम और सत्यापन स्थिति।")}
            </p>
          </div>
        </div>

        {careerStepsToShow.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 p-6 text-center text-xs text-[#A9BCDC]">
            {tl("لم تضف خبرات مهنية بعد. أضف خبراتك من صفحة «مساري المهني» لتظهر هنا.", "No experience added yet. Add roles on Career Path.", "अभी कोई अनुभव नहीं जोड़ा गया है।")}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
            {careerStepsToShow.map((st, idx, arr) => (
              <div key={`${st.year}-${idx}`} className="relative flex items-stretch">
                <div className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] p-4 text-center flex flex-col items-center justify-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#8FB4FF]">{st.year}</span>
                  <p className="text-xs font-extrabold text-white">{st.role}</p>
                  <p className="text-[10px] text-[#A9BCDC]">{st.company}</p>
                  <span className={`mt-1 inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${st.verified ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" : "bg-[#0B1E42] border-[#1E3B75] text-[#A9BCDC]"}`}>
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
          <Link to="/candidate/experience" className="px-4 py-2 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white">
            {tl("فتح المسار الكامل", "Open Full Career Path", "पूरा करियर पथ खोलें")}
          </Link>
        </div>
      </section>

      {/* Extended Tools Accordion */}
      <div>
        <button
          type="button"
          onClick={() => setShowExtendedTools((v) => !v)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7C95BC] hover:text-[#D7E3F8] cursor-pointer px-1"
        >
          <span>
            {showExtendedTools
              ? tl("إخفاء الأدوات التفصيلية", "Hide Detailed Tools", "विस्तृत टूल छिपाएँ")
              : tl("عرض أدوات السيرة والتدريب والنشاط", "Show CV, Co-op & Activity Tools", "CV, को-ऑप और गतिविधि टूल दिखाएँ")}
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

      <ContinueJourneyStrip
        items={[
          { title: tl("تحويل الحسابات", "Switch Accounts", "खाते बदलें"), description: tl("التبديل بين أدوارك وحساباتك", "Switch between your roles", "अपनी भूमिकाएँ बदलें"), to: "/switch-accounts" },
          { title: tl("تقاريري", "My Reports", "मेरी रिपोर्ट"), description: tl("تقارير المستخدم", "Candidate analytics", "उम्मीदवार रिपोर्ट"), to: "/candidate/reports" },
          { title: tl("الرئيسية", "Home", "होम"), description: tl("الصفحة الرئيسية", "Platform overview", "प्लेटफ़ॉर्म अवलोकन"), to: "/" },
        ]}
      />
    </div>
  )
}
