/**
 * features/candidate/pages/CandidateDashboardPage.tsx
 *
 * Candidate Career Command Center — Overview, Individual & Team Dashboard Views.
 * Matches the Midnight Navy & Electric Cobalt design system (#061329 / #0C1F44 / #1E3B75 / #2F6BF0)
 * while preserving all real candidate APIs, interviews, coop supervision, and market insights.
 */
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useCandidateDashboard } from "../hooks/useCandidateDashboard"
import { interviewService } from "@/features/interviews/services/interview.service"
import type { InterviewItem } from "@/features/interviews/types/interview.types"
import { MarketValueCard } from "../components/dashboard/MarketValueCard"
import { ProfileHealthCard } from "../components/dashboard/ProfileHealthCard"
import { NextBestActions } from "../components/dashboard/NextBestActions"
import { RecommendedOpportunities } from "../components/dashboard/RecommendedOpportunities"
import { RecentActivityCard } from "../components/dashboard/RecentActivityCard"
import { QuickActionsGrid } from "../components/dashboard/QuickActionsGrid"
import { CandidateCampaignInvitesCard } from "../components/dashboard/CandidateCampaignInvitesCard"
import { CandidateCoopCard } from "../components/dashboard/CandidateCoopCard"
import { DEFAULT_CANDIDATE_DASHBOARD } from "../services/candidate.service"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { useEcosystemStore } from "@/store/ecosystem.store"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import {
  TrendingUp,
  Sparkles,
  Compass,
  ShieldCheck,
  Video,
  Calendar,
  Clock,
  User,
  Users,
  Building2,
  Edit3,
  MessageSquare,
  Award,
  FilePlus2,
  GraduationCap,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Mail,
  ChevronDown,
} from "lucide-react"

function CompletionRing({ percentage }: { percentage: number }) {
  const safePct = Math.max(0, Math.min(100, percentage))
  const r = 34
  const circumference = 2 * Math.PI * r
  const offset = circumference - (safePct / 100) * circumference

  return (
    <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={r} fill="none" stroke="#1E3B75" strokeWidth="6" />
        <circle
          cx="42"
          cy="42"
          r={r}
          fill="none"
          stroke="#2F6BF0"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-base font-extrabold text-white leading-none tabular-nums">%{safePct}</span>
        <span className="text-[9px] text-[#A9BCDC] mt-0.5 font-semibold">اكتمال الملف</span>
      </div>
    </div>
  )
}

export function CandidateDashboardPage() {
  const { dashboard, isLoading } = useCandidateDashboard()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const [upcomingInterviews, setUpcomingInterviews] = useState<InterviewItem[]>([])
  const [accountView, setAccountView] = useState<"individual" | "team">("individual")
  const [showExtendedTools, setShowExtendedTools] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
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
  }, [])

  if (isLoading && !dashboard) {
    // Allow immediate baseline render using DEFAULT_CANDIDATE_DASHBOARD while API settles cleanly
  }

  const activeDashboard = dashboard || DEFAULT_CANDIDATE_DASHBOARD
  const candidate = activeDashboard.candidate
  const marketVal = activeDashboard.market_value
  const health = activeDashboard.profile_health
  const matchedJobsCount = activeDashboard.recommended_jobs?.length || 0
  const engagementPoints = useEcosystemStore((s) => s.engagementPoints)
  const incubatedProjectsCount = useEcosystemStore((s) => s.incubatedProjects.length)

  const nextInterview = upcomingInterviews[0]
  const nextMeetingPath = nextInterview?.meeting_link
    ? nextInterview.meeting_link.startsWith("/")
      ? nextInterview.meeting_link
      : nextInterview.meeting_link.includes("/meeting/")
        ? `/meeting/${nextInterview.meeting_link.split("/meeting/")[1]}`
        : `/meeting/fae-room-${nextInterview.id}`
    : nextInterview
      ? `/meeting/fae-room-${nextInterview.id}`
      : null

  const boostSteps = [
    {
      title: health.skills_count && health.skills_count > 3
        ? L("شارك آخر مهارة في الشبكة", "Share Top Skill on Network", "कौशल साझा करें")
        : L("أضف شهادة أو مهارة مهنية", "Add Skill or Certification", "प्रमाणपत्र जोड़ें"),
      sub: L("ترفع القيمة السوقية وتوافق ATS", "Boosts Market Value & ATS score", "बाज़ार मूल्य बढ़ाता है"),
      bonus: "+1,200 ر.س",
      to: health.skills_count && health.skills_count > 3 ? "/posts/create" : ROUTES.CANDIDATE.PROFILE,
      icon: Award,
    },
    {
      title: incubatedProjectsCount > 0
        ? L(`مشاريعك بالحاضنة (${incubatedProjectsCount})`, `Incubated Projects (${incubatedProjectsCount})`, "इनक्यूबेटर प्रोजेक्ट")
        : L("ارفع مشروعاً للسيرة والحاضنة", "Add Project → Incubator", "नया प्रोजेक्ट जोड़ें"),
      sub: L("يفتح لك تبني الشركات وتكوين الفرق", "Connects CV projects to squads & sponsors", "कंपनियों में दृश्यता बढ़ाता है"),
      bonus: "+4%",
      to: ROUTES.CANDIDATE.PROFILE,
      icon: FilePlus2,
    },
    {
      title: L("تحديث ساعات التدريب أو المقابلة", "Co-op Check-in / Video Intro", "साक्षात्कार परिचय"),
      sub: L("استمرارية يومية ترفع موثوقية ملفك", "Daily check-in boosts employer trust", "दैनिक गतिविधि स्कोर बढ़ाता है"),
      bonus: "+3%",
      to: ROUTES.CANDIDATE.VIDEO_INTERVIEW,
      icon: Video,
    },
  ]

  const weeklyChartPoints = [14, 21, 19, 29, 34, 31, 42]
  const dayLabels = isRTL ? ["س", "ح", "ن", "ث", "ر", "خ", "ج"] : ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"]

  const kpiCards = [
    {
      title: L("القيمة السوقية التقديرية", "Estimated Market Value"),
      value:
        marketVal.available && marketVal.value
          ? `${marketVal.value.toLocaleString()} ${marketVal.currency || "SAR"}`
          : L("قيد الحساب", "Calculating"),
      sub: marketVal.percentile_label || L("بناءً على مؤهلاتك", "Based on profile"),
      icon: TrendingUp,
      to: ROUTES.CANDIDATE.MARKET_VALUE,
    },
    {
      title: L("مؤشر التوافق مع ATS", "ATS Match Score"),
      value: `${health.ats_score || 88}/100`,
      sub: health.cv_uploaded ? L("سيرة متوافقة مع الفلترة", "ATS Optimized CV") : L("ارفع السيرة للتحليل", "Upload CV"),
      icon: Sparkles,
      to: `${ROUTES.CANDIDATE.PROFILE}?section=cv`,
    },
    {
      title: L("فرص وظيفية مطابقة", "Matched Opportunities"),
      value: `${matchedJobsCount}`,
      sub: `${health.skills_count || 0} ${L("مهارات", "skills")} • ${health.projects_count || 0} ${L("مشاريع", "projects")}`,
      icon: Compass,
      to: ROUTES.CANDIDATE.JOBS,
    },
    {
      title: L("مقابلات قادمة", "Upcoming Interviews"),
      value: `${upcomingInterviews.length}`,
      sub: upcomingInterviews.length > 0 ? L("غرف فيديو جاهزة", "WebRTC rooms ready") : L("لا توجد مقابلات حالياً", "No pending slots"),
      icon: Video,
      to: ROUTES.CANDIDATE.INTERVIEWS,
    },
  ]

  return (
    <div className="space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      {/* Account Perspective Switcher matching Reference */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#A9BCDC]">
            {L("عرض الحساب:", "Account View:")}
          </span>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0C1F44] border border-[#1E3B75]">
            <button
              type="button"
              onClick={() => setAccountView("individual")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                accountView === "individual"
                  ? "bg-[#2F6BF0] text-white"
                  : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{L("باحث عن عمل · فرد", "Job Seeker · Individual")}</span>
            </button>
            <button
              type="button"
              onClick={() => setAccountView("team")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                accountView === "team"
                  ? "bg-[#2F6BF0] text-white"
                  : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{L("فريق", "Team Mode")}</span>
            </button>
            <Link
              to="/candidate/coop-training"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#A9BCDC] hover:text-white hover:bg-[#091936] transition-all"
            >
              <GraduationCap className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span>{L("طالب · التدريب التعاوني", "Student · Co-op")}</span>
            </Link>
          </div>
        </div>

        <Link
          to={ROUTES.TEAMS.LIST}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
        >
          <Building2 className="w-3.5 h-3.5 text-[#8FB4FF]" />
          <span>{L("استكشاف سوق الفرق", "Explore Team Marketplace")}</span>
        </Link>
      </div>

      {/* Upcoming Live Interview Alert Banner */}
      {nextInterview && nextMeetingPath && (
        <div className="rounded-2xl border border-[#2F6BF0] bg-[#0C1F44] p-4 sm:p-5 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#2F6BF0] flex items-center justify-center shrink-0 text-white">
                <Video className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-[11px] font-bold">
                    {L(`لديك ${upcomingInterviews.length} مقابلة قادمة`, `Upcoming Interview (${upcomingInterviews.length})`)}
                  </span>
                  <span className="text-xs font-bold text-[#D7E3F8]">{nextInterview.company_name}</span>
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-white">{nextInterview.title}</h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#A9BCDC]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#8FB4FF]" />
                    {nextInterview.scheduled_date_str}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#8FB4FF]" />
                    {nextInterview.scheduled_time_str} ({nextInterview.duration_minutes} {L("د", "min")})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                to={ROUTES.CANDIDATE.INTERVIEWS}
                className="px-4 py-2.5 rounded-xl bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                {L("التحضير والمقابلات", "Prep & Schedule")}
              </Link>
              <Link
                to={nextMeetingPath}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold transition-all"
              >
                <Video className="w-4 h-4" />
                <span>{L("دخول غرفة المقابلة", "Join Interview Room")}</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {accountView === "team" ? (
        /* ── TEAM DASHBOARD VIEW matching Screenshot #24 ── */
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-2xl font-black text-white shrink-0">
                ف
              </div>
              <div>
                <p className="text-xs text-[#8FB4FF] font-semibold">{L("مرحباً بعودتك", "Welcome Back")}</p>
                <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-white mt-0.5">
                  {L("فريق فائدة المهني", "Faeda Professional Squad")}
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#D7E3F8]">
                    {L("متاح كفريق", "Available as Full Team")}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#8FB4FF]">
                    {L("متاح جزئياً", "Flexible Squad")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <CompletionRing percentage={Math.min(100, Math.max(85, health.percentage || 90))} />
              <div className="flex flex-col gap-2">
                <Link
                  to={ROUTES.CANDIDATE.TEAMS}
                  className="px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold text-center transition-all"
                >
                  {L("ملف الفريق", "Manage Team")}
                </Link>
                <Link
                  to={ROUTES.POSTS.LIST}
                  className="px-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] hover:text-white text-xs font-bold text-center transition-all"
                >
                  {L("منشورات الفريق", "Network Posts")}
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: L("الفرق النشطة", "Active Squads"), value: "1", sub: L("إدارة الفرق والأعضاء", "Squad workspace"), to: ROUTES.CANDIDATE.TEAMS },
              { label: L("حملات استقطاب الفريق", "Team Invitations"), value: "2", sub: L("طلبات الشركات", "Employer invites"), to: ROUTES.CANDIDATE.CAMPAIGNS },
              { label: L("تقديمات الفريق", "Team Applications"), value: `${matchedJobsCount}`, sub: L("فرص متوافقة", "Team-friendly jobs"), to: ROUTES.CANDIDATE.JOBS },
              { label: L("مقابلات الفريق", "Team Interviews"), value: `${upcomingInterviews.length}`, sub: L("عبر غرف فائدة", "On-site WebRTC"), to: ROUTES.CANDIDATE.INTERVIEWS },
            ].map((item, idx) => (
              <Link
                key={idx}
                to={item.to}
                className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] p-5 transition-all"
              >
                <p className="text-xs font-bold text-[#A9BCDC]">{item.label}</p>
                <p className="text-2xl font-extrabold font-heading text-white mt-1.5 tabular-nums">{item.value}</p>
                <p className="text-[11px] text-[#8FB4FF] mt-1">{item.sub}</p>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <CandidateCampaignInvitesCard />

              {/* PDF Page 36: تقديمات الفريق Table */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white">{L("تقديمات الفريق", "Team Applications")}</h3>
                  <Link to="/candidate/jobs" className="text-xs font-bold text-[#8FB4FF] hover:underline">{L("تقديم جديد", "Apply Now")}</Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-start">
                    <thead>
                      <tr className="border-b border-[#1E3B75] text-[#8FB4FF]">
                        <th className="py-2 px-2">{L("الوظيفة", "Role")}</th>
                        <th className="py-2 px-2">{L("الشركة", "Company")}</th>
                        <th className="py-2 px-2">{L("المرحلة", "Stage")}</th>
                        <th className="py-2 px-2">{L("الأعضاء", "Members")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1E3B75]/40">
                      <tr>
                        <td className="py-2.5 px-2 font-bold text-white">{L("مطور مواقع", "Web Squad")}</td>
                        <td className="py-2.5 px-2 text-[#A9BCDC]">{L("شركة — نموذج 1", "Partner Co 1")}</td>
                        <td className="py-2.5 px-2"><span className="px-2 py-0.5 rounded bg-[#2F6BF0] text-white text-[10px] font-bold">{L("مقابلة", "Interview")}</span></td>
                        <td className="py-2.5 px-2 text-[#D7E3F8] tabular-nums">{L("3 من 3", "3 of 3")}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-2 font-bold text-white">{L("مصمم واجهات", "UI Designer")}</td>
                        <td className="py-2.5 px-2 text-[#A9BCDC]">{L("شركة — نموذج 2", "Partner Co 2")}</td>
                        <td className="py-2.5 px-2"><span className="px-2 py-0.5 rounded bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-[10px] font-bold">{L("فرز", "Screening")}</span></td>
                        <td className="py-2.5 px-2 text-[#D7E3F8] tabular-nums">{L("2 من 3", "2 of 3")}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PDF Page 36: مهام الأسبوع (3-Day Snapshot) & أداء منشورات الفريق */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white">{L("مهام الأسبوع", "Weekly Tasks Snapshot")}</h3>
                  <Link to={ROUTES.CANDIDATE.TEAMS} className="text-xs font-bold text-[#8FB4FF] hover:underline">{L("كل المهام", "All Tasks")}</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { day: L("الأحد", "Sun"), task: L("تصميم الصفحة", "Page UI"), owner: L("مصمم UX", "UX") },
                    { day: L("الثلاثاء", "Tue"), task: L("ربط البيانات", "API Sync"), owner: L("مطور", "Dev") },
                    { day: L("الخميس", "Thu"), task: L("تسليم العرض", "Delivery"), owner: L("الفريق", "Squad") },
                  ].map((item) => (
                    <div key={item.day} className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 space-y-1">
                      <div className="text-[11px] font-bold text-[#8FB4FF]">{item.day}</div>
                      <div className="text-xs font-extrabold text-white">{item.task}</div>
                      <div className="text-[10px] text-[#A9BCDC]">{item.owner}</div>
                    </div>
                  ))}
                </div>
              </div>

              <RecommendedOpportunities jobs={activeDashboard.recommended_jobs} />

              {/* PDF Page 36: أداء منشورات الفريق Bar Chart */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white">{L("أداء منشورات الفريق", "Team Posts Engagement")}</h3>
                  <Link to={ROUTES.POSTS.LIST} className="text-xs font-bold text-[#8FB4FF] hover:underline">{L("الشبكة المهنية", "Network")}</Link>
                </div>
                <div className="grid grid-cols-5 gap-3 items-end h-28 pt-2 px-2">
                  {[42, 67, 31, 55, 48].map((val, idx) => (
                    <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[11px] font-bold text-[#D7E3F8] tabular-nums">{val}</span>
                      <div
                        className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#2F6BF0] to-[#5B8DEF]"
                        style={{ height: `${Math.round((val / 72) * 100)}%` }}
                      />
                      <span className="text-[10px] text-[#A9BCDC]">{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-white">{L("قيمة الفريق السوقية", "Team Market Valuation")}</h3>
                  <Link to={ROUTES.CANDIDATE.MARKET_VALUE} className="text-xs font-bold text-[#8FB4FF] hover:underline">
                    {L("التفاصيل", "Details")}
                  </Link>
                </div>
                <p className="text-2xl font-extrabold text-white tabular-nums">
                  {marketVal.available && marketVal.value
                    ? `${(marketVal.value * 2).toLocaleString()} - ${Math.round(marketVal.value * 2.6).toLocaleString()} ${L("ر.س", "SAR")}`
                    : L("24,000 – 35,000 ر.س", "24,000 – 35,000 SAR")}
                </p>
                <p className="text-xs text-[#A9BCDC]">{L("شهرياً • تقدير الفريق المتكامل", "Monthly • Multi-role squad range")}</p>
              </div>
              <QuickActionsGrid />
            </div>
          </div>
        </div>
      ) : (
        /* ── INDIVIDUAL JOB SEEKER DASHBOARD matching Screenshot #21 ── */
        <>
          {/* Hero Greeting + Completion Ring */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#091936] border-2 border-[#2F6BF0] flex items-center justify-center text-xl font-extrabold text-white overflow-hidden shrink-0">
                {candidate?.avatar ? (
                  <img src={candidate.avatar} alt={candidate.name} className="w-full h-full object-cover" />
                ) : (
                  (candidate?.name || "ف").charAt(0)
                )}
              </div>
              <div>
                <p className="text-xs font-semibold text-[#8FB4FF]">{L("مرحباً بعودتك", "Welcome back")}</p>
                <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-white mt-0.5">
                  {candidate?.name || L("عضو فائدة", "Faeda Talent")}
                </h1>
                <p className="text-xs text-[#A9BCDC] mt-0.5">
                  {(candidate as any)?.specialty || (candidate as any)?.headline || L("ملف مهني نشط ومعتمد", "Active Verified Candidate Profile")}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#D7E3F8]">
                    <ShieldCheck className="w-3 h-3 text-[#2F6BF0]" />
                    <span>{health.cv_uploaded ? L("ملف مكتمل", "Verified Profile") : L("أكمل سيرتك", "Complete CV")}</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#8FB4FF]">
                    {L("متاح للفرق والفرص", "Open to Teams & Roles")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <CompletionRing percentage={health.percentage || 85} />
              <div className="flex flex-col gap-2">
                <Link
                  to={ROUTES.CANDIDATE.PROFILE}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold transition-all"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{L("تعديل الملف", "Edit Profile")}</span>
                </Link>
                <Link
                  to={ROUTES.CANDIDATE.CHAT}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] hover:text-white text-xs font-bold transition-all"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#8FB4FF]" />
                  <span>{L("رسالة جديدة", "New Message")}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* 4 KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpiCards.map((kpi, idx) => {
              const Icon = kpi.icon
              return (
                <Link
                  key={idx}
                  to={kpi.to}
                  className="group rounded-2xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] p-5 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#7C95BC] group-hover:text-white transition-colors" />
                  </div>
                  <p className="text-[11px] font-bold text-[#A9BCDC]">{kpi.title}</p>
                  <p className="text-xl sm:text-2xl font-extrabold font-heading text-white mt-1 tabular-nums">{kpi.value}</p>
                  <p className="text-[11px] text-[#8FB4FF] truncate mt-1">{kpi.sub}</p>
                </Link>
              )
            })}
          </div>

          {/* Main Asymmetric Grid matching Reference */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Column (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              <CandidateCampaignInvitesCard />

              {/* PDF Page 35: طلبات التقديم & مشاهدات ملفك */}
              <RecommendedOpportunities jobs={activeDashboard.recommended_jobs} />

              {/* Weekly Profile Engagement SVG Chart matching PDF Page 35 */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm sm:text-base font-extrabold font-heading text-white">
                    {L("مشاهدات ملفك", "Profile Views")}
                  </h3>
                  <span className="text-xs font-bold text-[#8FB4FF] bg-[#091936] border border-[#1E3B75] px-2.5 py-1 rounded-lg tabular-nums">
                    {L("آخر 7 أيام", "Last 7 Days")}
                  </span>
                </div>
                <div className="w-full overflow-hidden">
                  <svg viewBox="0 0 600 150" className="w-full h-36 overflow-visible">
                    <defs>
                      <linearGradient id="viewsArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2F6BF0" stopOpacity="0.38" />
                        <stop offset="100%" stopColor="#2F6BF0" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    {[30, 75, 120].map((y) => (
                      <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#1E3B75" strokeDasharray="3 4" />
                    ))}
                    <polygon
                      fill="url(#viewsArea)"
                      points={`20,130 ${weeklyChartPoints
                        .map((val, i) => `${20 + i * 93},${130 - val * 2.4}`)
                        .join(" ")} 578,130`}
                    />
                    <polyline
                      fill="none"
                      stroke="#2F6BF0"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={weeklyChartPoints
                        .map((val, i) => `${20 + i * 93},${130 - val * 2.4}`)
                        .join(" ")}
                    />
                    {weeklyChartPoints.map((val, i) => {
                      const cx = 20 + i * 93
                      const cy = 130 - val * 2.4
                      return (
                        <g key={i}>
                          <circle cx={cx} cy={cy} r="5" fill="#FFFFFF" stroke="#2F6BF0" strokeWidth="2.5" />
                          <text x={cx} y="146" textAnchor="middle" fill="#A9BCDC" fontSize="11" fontWeight="600">
                            {dayLabels[i]}
                          </text>
                        </g>
                      )
                    })}
                  </svg>
                </div>
              </div>
            </div>

            {/* Sidebar Column (4 cols) matching PDF Page 35 */}
            <div className="lg:col-span-4 space-y-6">
              <MarketValueCard marketValue={activeDashboard.market_value} />

              {/* Upgrade / Level-Up Steps Card */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold font-heading text-white">
                    {L("خطوات لرفع مستواك", "Steps to Boost Your Value")}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[10px] font-bold text-[#8FB4FF] tabular-nums">
                    {engagementPoints} {L("نقطة", "pts")}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {boostSteps.map((step, i) => {
                    const StepIcon = step.icon
                    return (
                      <Link
                        key={i}
                        to={step.to}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] transition-all group"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-[#0C1F44] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] shrink-0">
                            <StepIcon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white group-hover:text-[#8FB4FF] truncate">{step.title}</p>
                            <p className="text-[10px] text-[#A9BCDC] truncate">{step.sub}</p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg bg-[#2F6BF0] text-white text-[11px] font-extrabold shrink-0 tabular-nums">
                          {step.bonus}
                        </span>
                      </Link>
                    )
                  })}
                </div>
              </div>

              {/* PDF Page 35: آخر الرسائل Card */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold font-heading text-white flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#8FB4FF]" />
                    <span>{L("آخر الرسائل", "Recent Mail")}</span>
                  </h3>
                  <Link to="/candidate/mail" className="text-xs font-bold text-[#8FB4FF] hover:underline">
                    {L("فتح البريد", "Open Mail")}
                  </Link>
                </div>
                <div className="space-y-2">
                  {[
                    { sender: L("مسؤول توظيف — شركة كبرى", "Hiring Lead — Partner Co"), preview: L("نرغب بتحديد موعد للمقابلة الفنية.", "Scheduling technical interview."), badge: L("جديد", "New") },
                    { sender: L("فريق التوظيف", "Talent Team"), preview: L("شكراً لتقديمكم، سنوافيكم بالتحديث.", "Thanks for applying, reviewing profile."), badge: "" },
                  ].map((msg, i) => (
                    <Link
                      key={i}
                      to="/candidate/mail"
                      className="flex items-center justify-between gap-2.5 p-3 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] transition-all"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{msg.sender}</p>
                        <p className="text-[11px] text-[#A9BCDC] truncate mt-0.5">{msg.preview}</p>
                      </div>
                      {msg.badge && (
                        <span className="px-2 py-0.5 rounded-lg bg-[#2F6BF0] text-white text-[10px] font-bold shrink-0">
                          {msg.badge}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Extended Analytics & Legacy Tools Accordion (Keeps PDF Page 35 clean while preserving every tool) */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowExtendedTools((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] text-xs font-bold text-[#8FB4FF] hover:text-white transition-all cursor-pointer"
            >
              <span>{showExtendedTools ? L("إخفاء الأدوات التفصيلية", "Hide Extended Tools") : L("عرض أدوات السيرة والتدريب والنشاط التفصيلية", "Show Extended Profile, Co-op & Activity Tools")}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showExtendedTools ? "rotate-180" : ""}`} />
            </button>

            {showExtendedTools && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mt-5">
                <div className="lg:col-span-8 space-y-6">
                  <CandidateCoopCard />
                  <RecentActivityCard activity={activeDashboard.activity} />
                </div>
                <div className="lg:col-span-4 space-y-6">
                  <ProfileHealthCard health={activeDashboard.profile_health} />
                  {activeDashboard.next_actions && activeDashboard.next_actions.length > 0 && (
                    <NextBestActions actions={activeDashboard.next_actions} />
                  )}
                  <QuickActionsGrid />
                </div>
              </div>
            )}
          </div>
          {/* Sample Notice matching PDF Page 15 */}
          <p className="text-[11px] text-[#A9BCDC] text-start">
            {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
          </p>

          {/* ── Career Path Horizontal Timeline Card (PDF p.15 / Screen 11) ── */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-1 w-1 h-5 rounded-full bg-[#2F6BF0] shrink-0" />
                <div>
                  <h2 className="text-base font-extrabold text-white font-heading">
                    {L("المسار المهني", "Career Path")}
                  </h2>
                  <p className="text-xs text-[#A9BCDC] mt-0.5">
                    {L(
                      "تسلسل الأدوار من الأقدم إلى الأحدث، وحالة توثيق كل دور (بيانات توضيحية).",
                      "Chronological sequence of roles from oldest to newest and each role's verification status."
                    )}
                  </p>
                </div>
              </div>
              <Link
                to="/candidate/experience"
                className="px-4 py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all whitespace-nowrap"
              >
                {L("فتح المسار الكامل", "Open Full Timeline")}
              </Link>
            </div>

            <div className="flex items-stretch gap-2.5 overflow-x-auto pb-2">
              {[
                {
                  year: "2018",
                  role: L("متدرب تطوير برمجيات", "Software Dev Intern"),
                  company: L("شركة — نموذج 3", "Partner Co 3"),
                  badge: L("بانتظار الرد", "Pending"),
                  verified: false,
                },
                {
                  year: "2019",
                  role: L("مطور برمجيات", "Software Developer"),
                  company: L("شركة — نموذج 2", "Partner Co 2"),
                  badge: L("موثّق", "Verified"),
                  verified: true,
                },
                {
                  year: "2021",
                  role: L("مطور متقدم", "Senior Developer"),
                  company: L("شركة — نموذج 2", "Partner Co 2"),
                  badge: L("موثّق · ترقية", "Verified · Promo"),
                  verified: true,
                },
                {
                  year: "2023",
                  role: L("مطور أول", "Lead Developer"),
                  company: L("شركة — نموذج 1", "Partner Co 1"),
                  badge: L("موثّق رسمياً", "Officially Verified"),
                  verified: true,
                },
                {
                  year: "2026",
                  role: L("قائد فريق تقني", "Tech Team Lead"),
                  company: L("شركة — نموذج 1", "Partner Co 1"),
                  badge: L("بانتظار الرد · ترقية", "Pending · Promo"),
                  verified: false,
                },
              ].map((step, idx, arr) => {
                const ConnectorIcon = isRTL ? ArrowLeft : ArrowRight
                return (
                  <div key={step.year} className="flex items-center gap-2.5 shrink-0">
                    <div className="w-[185px] rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 text-center space-y-2 hover:border-[#2F6BF0]/70 transition-colors">
                      <span className="text-[11px] font-bold text-[#8FB4FF] tabular-nums">{step.year}</span>
                      <div className="text-xs font-extrabold text-white leading-snug">{step.role}</div>
                      <div className="text-[10px] text-[#A9BCDC]">{step.company}</div>
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          step.verified
                            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                            : "bg-[#0C1F44] border-[#1E3B75] text-[#A9BCDC]"
                        }`}
                      >
                        {step.badge}
                      </span>
                    </div>
                    {idx < arr.length - 1 && (
                      <ConnectorIcon className="w-3.5 h-3.5 text-[#4E6B9D] shrink-0" />
                    )}
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#1E3B75]/60 text-[11px] text-[#A9BCDC]">
              <span className="tabular-nums">
                {L("8 سنوات خبرة · 3 ترقيات · 3 من 5 أدوار موثقة", "8 years experience · 3 promotions · 3 of 5 roles verified")}
              </span>
              <Link to="/candidate/experience" className="text-[#8FB4FF] hover:text-white font-bold">
                {L("توثيق الخبرات وإضافة دور ←", "Verify roles & add experience")}
              </Link>
            </div>
          </section>
        </>
      )}

      {/* ── Continue Your Journey (PDF p.15 / Screen 11) ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: L("لوحة الشركة", "Company Dashboard"),
            description: L("لوحة الشركة", "Hiring & teams hub"),
            to: ROUTES.COMPANY.DASHBOARD,
          },
          {
            title: L("تقاريري", "My Reports"),
            description: L("تقارير المستخدم", "Analytics & PDF exports"),
            to: "/candidate/reports",
            accent: "sky",
          },
          {
            title: L("الرئيسية", "Home"),
            description: L("الصفحة الرئيسية", "Platform overview"),
            to: "/",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
