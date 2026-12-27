import { useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { useCompanyDashboard } from "../hooks/useCompanyDashboard"
import { useCompanyActions } from "../hooks/useCompanyActions"
import { CompanyStatsGrid } from "../components/CompanyStatsGrid"
import { CompanyProfileHealthCard } from "../components/CompanyProfileHealthCard"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { companyService, DEFAULT_COMPANY_DASHBOARD } from "../services/company.service"
import { JobCard } from "../components/JobCard"
import { ApplicationCard } from "../components/ApplicationCard"
import { JobModal } from "../components/JobModal"
import { ApplicationStatusModal } from "../components/ApplicationStatusModal"
import { EmployerCandidateModal } from "../components/EmployerCandidateModal"
import type {
  CompanyApplicationItem,
  CreateJobPayload,
  CompanyTalentDetail,
} from "../types/company.types"
import {
  Sparkles,
  Plus,
  Briefcase,
  User,
  Users,
  Search,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Building2,
  Wifi,
  Laptop,
  CreditCard,
  Megaphone,
  Send,
} from "lucide-react"

function CompanyCompletionRing({ percentage }: { percentage: number }) {
  const safePct = Math.max(0, Math.min(100, percentage))
  const r = 32
  const circumference = 2 * Math.PI * r
  const offset = circumference - (safePct / 100) * circumference
  return (
    <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#1E3B75" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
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
        <span className="text-sm font-extrabold text-white leading-none tabular-nums">%{safePct}</span>
        <span className="text-[9px] text-[#A9BCDC] mt-0.5 font-semibold">اكتمال الملف</span>
      </div>
    </div>
  )
}

export function CompanyDashboardPage() {
  const { isRTL } = useTranslation()
  const { data: dashboard, isLoading } = useCompanyDashboard()
  const { createJobMutation, updateApplicationStatusMutation, deleteJobMutation } =
    useCompanyActions()

  const [isJobModalOpen, setIsJobModalOpen] = useState(false)
  const [selectedAppForStatus, setSelectedAppForStatus] =
    useState<CompanyApplicationItem | null>(null)
  const [selectedCandidate, setSelectedCandidate] =
    useState<CompanyTalentDetail | null>(null)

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
      // fallback
    }
  }

  const handleDeleteJob = async (jobId: number) => {
    if (
      window.confirm(
        isRTL
          ? "هل أنت متأكد من رغبتك في حذف هذه الفرصة الوظيفية؟"
          : "Are you sure you want to delete this opportunity?"
      )
    ) {
      await deleteJobMutation.mutateAsync(jobId)
    }
  }

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-[#A9BCDC]">
          <Loader2 className="h-8 w-8 animate-spin text-[#2F6BF0]" />
          <span className="text-xs font-semibold">
            {isRTL ? "جاري تحميل مركز عمليات المنشأة..." : "Loading Command Center..."}
          </span>
        </div>
      </div>
    )
  }

  const effectiveDashboard = dashboard || DEFAULT_COMPANY_DASHBOARD
  const { company, stats, profileCompleteness, recentApplications, recentJobs } = effectiveDashboard

  const totalApps = Math.max(12, stats?.totalApplicants || recentApplications.length || 24)
  const funnelBars = [
    { label: isRTL ? "طلبات" : "Applied", value: totalApps },
    { label: isRTL ? "فرز" : "Screened", value: Math.max(4, Math.round(totalApps * 0.55)) },
    { label: isRTL ? "مقابلة" : "Interview", value: Math.max(2, Math.round(totalApps * 0.25)) },
    { label: isRTL ? "عرض" : "Offer", value: Math.max(1, Math.round(totalApps * 0.1)) },
    { label: isRTL ? "قبول" : "Hired", value: Math.max(1, Math.round(totalApps * 0.05)) },
  ]
  const maxFunnel = Math.max(...funnelBars.map((b) => b.value), 1)

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* Account Perspective Switcher matching PDF Page 16 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#A9BCDC]">
            {isRTL ? "عرض الحساب:" : "Account View:"}
          </span>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0C1F44] border border-[#1E3B75]">
            <Link
              to={ROUTES.CANDIDATE.DASHBOARD}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#A9BCDC] hover:text-white hover:bg-[#091936] transition-all"
            >
              <User className="w-3.5 h-3.5" />
              <span>{isRTL ? "باحث عن عمل · فرد" : "Job Seeker"}</span>
            </Link>
            <Link
              to={ROUTES.COMPANY.TEAMS}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#A9BCDC] hover:text-white hover:bg-[#091936] transition-all"
            >
              <Users className="w-3.5 h-3.5" />
              <span>{isRTL ? "فريق" : "Teams"}</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#2F6BF0] text-white">
              <Building2 className="w-3.5 h-3.5" />
              <span>{isRTL ? "شركة" : "Company"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* ── Welcome Executive Command Banner matching Screenshot #26 ── */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 shadow-xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 shrink-0 rounded-2xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] font-bold text-2xl overflow-hidden">
              {company.logoUrl ? (
                <img src={company.logoUrl} alt={company.name} className="h-full w-full object-cover" />
              ) : (
                <Building2 className="h-8 w-8 text-[#2F6BF0]" />
              )}
            </div>

            <div>
              <p className="text-xs font-semibold text-[#8FB4FF]">{isRTL ? "مرحباً بعودتك" : "Welcome Back"}</p>
              <div className="flex items-center gap-2 flex-wrap mt-0.5">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                  {company.name}
                </h1>
                {company.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <Sparkles className="h-3 w-3 text-[#8FB4FF]" />
                    <span>{isRTL ? "منشأة موثقة" : "Verified"}</span>
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs sm:text-sm text-[#A9BCDC] max-w-2xl">
                {isRTL
                  ? "مركز قيادة استقطاب الكفاءات والفرق المهنية والمتابعة المباشرة للتوظيف."
                  : "Welcome to your Talent Acquisition & Team Hiring Command Center."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <CompanyCompletionRing percentage={profileCompleteness?.percentage || 78} />
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2">
              <button
                type="button"
                onClick={() => setIsJobModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>{isRTL ? "نشر وظيفة" : "Post Job"}</span>
              </button>
              <Link
                to={ROUTES.COMPANY.TEAMS}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[#D7E3F8] hover:text-white text-xs font-bold transition-all"
              >
                <Users className="h-3.5 w-3.5 text-[#8FB4FF]" />
                <span>{isRTL ? "استقطاب فريق" : "Hire Squads"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Key Statistics Grid ── */}
      <CompanyStatsGrid stats={stats} isRtl={isRTL} />

      {/* ── Split Dashboard Grid matching Screenshot #26 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Hiring Funnel Bar Chart */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-extrabold text-white font-heading">
                {isRTL ? "مسار التوظيف" : "Hiring Funnel"}
              </h2>
              <Link
                to={ROUTES.COMPANY.APPLICATIONS}
                className="text-xs font-bold text-[#8FB4FF] hover:text-white transition-colors"
              >
                {isRTL ? "عرض المسار الكامل" : "Full Pipeline"}
              </Link>
            </div>

            <div className="grid grid-cols-5 gap-3 sm:gap-5 items-end h-44 pt-6 border-b border-[#1E3B75] pb-3">
              {funnelBars.map((bar, idx) => {
                const heightPct = Math.max(12, Math.round((bar.value / maxFunnel) * 100))
                return (
                  <div key={idx} className="flex flex-col items-center justify-end h-full gap-2">
                    <span className="text-xs font-extrabold text-white tabular-nums">{bar.value}</span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[52px] rounded-t-xl bg-[#2F6BF0] hover:bg-[#4980F5] transition-all"
                    />
                  </div>
                )
              })}
            </div>
            <div className="grid grid-cols-5 gap-3 sm:gap-5 pt-2.5 text-center">
              {funnelBars.map((bar, idx) => (
                <span key={idx} className="text-xs font-bold text-[#A9BCDC]">
                  {bar.label}
                </span>
              ))}
            </div>
          </div>

          {/* Recent Applications */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-white font-heading">
                  {isRTL ? "أبرز المرشحين والمتقدمين" : "Top Candidates & Applications"}
                </h2>
                <span className="text-[11px] text-[#A9BCDC]">
                  {recentApplications.length} {isRTL ? "طلبات واردة مؤخراً" : "recent applications"}
                </span>
              </div>
              <Link
                to={ROUTES.COMPANY.APPLICATIONS}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#8FB4FF] hover:text-white transition-colors"
              >
                <span>{isRTL ? "كل المرشحين" : "View All"}</span>
                <ArrowIcon className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-8 text-center text-[#A9BCDC]">
                <Users className="mx-auto h-8 w-8 text-[#7C95BC] mb-2" />
                <p className="text-xs font-semibold text-[#D7E3F8]">
                  {isRTL ? "لا توجد طلبات تقديم حديثة حالياً" : "No recent applications yet"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <ApplicationCard
                    key={app.id}
                    application={app as any}
                    onViewCandidate={handleViewCandidate}
                    onChangeStatus={(a) => setSelectedAppForStatus(a)}
                    isRtl={isRTL}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Active Company Opportunities */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-white font-heading">
                  {isRTL ? "الوظائف والفرص المعلنة" : "Active Job Postings"}
                </h2>
                <span className="text-[11px] text-[#A9BCDC]">
                  {recentJobs.length} {isRTL ? "وظائف نشطة" : "active postings"}
                </span>
              </div>
              <Link
                to={ROUTES.COMPANY.JOBS}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#8FB4FF] hover:text-white transition-colors"
              >
                <span>{isRTL ? "إدارة الوظائف" : "Manage Jobs"}</span>
                <ArrowIcon className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentJobs.length === 0 ? (
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-8 text-center text-[#A9BCDC]">
                <Briefcase className="mx-auto h-8 w-8 text-[#7C95BC] mb-2" />
                <p className="text-xs font-semibold text-[#D7E3F8]">
                  {isRTL ? "لم تقم بنشر أي وظائف بعد" : "No opportunities posted yet"}
                </p>
                <button
                  type="button"
                  onClick={() => setIsJobModalOpen(true)}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isRTL ? "نشر أول فرصة وظيفية" : "Post First Job"}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentJobs.map((j) => (
                  <JobCard key={j.id} job={j} onDelete={handleDeleteJob} isRtl={isRTL} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Column (4 cols) matching Screenshot #26 */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Actions Panel */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white font-heading">
              {isRTL ? "إجراءات سريعة" : "Quick Actions"}
            </h3>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setIsJobModalOpen(true)}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-white transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#8FB4FF]" />
                <span>{isRTL ? "نشر وظيفة جديدة" : "Post New Job"}</span>
              </button>
              <Link
                to={ROUTES.COMPANY.TALENT}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                <Search className="w-4 h-4 text-[#8FB4FF]" />
                <span>{isRTL ? "استكشاف الكفاءات والفرق" : "Discover Talent & Teams"}</span>
              </Link>
              <Link
                to={ROUTES.COMPANY.CHAT}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                <Send className="w-4 h-4 text-[#8FB4FF]" />
                <span>{isRTL ? "إرسال رسالة لمرشح" : "Message a Candidate"}</span>
              </Link>
              <Link
                to={ROUTES.COMPANY.CAMPAIGNS}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                <Megaphone className="w-4 h-4 text-[#8FB4FF]" />
                <span>{isRTL ? "حملة إعلانية جديدة" : "Launch Hiring Campaign"}</span>
              </Link>
              <Link
                to={ROUTES.COMPANY.BILLING}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                <CreditCard className="w-4 h-4 text-[#8FB4FF]" />
                <span>{isRTL ? "الباقات والفوترة" : "Plans & Billing"}</span>
              </Link>
            </div>
          </div>

          <CompanyProfileHealthCard completeness={profileCompleteness} isRtl={isRTL} />

          {/* PDF Page 37: الرسائل + الحملات النشطة Cards */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white font-heading">{isRTL ? "الرسائل" : "Inbox Mail"}</h3>
              <Link to="/company/mail" className="text-xs font-bold text-[#8FB4FF] hover:underline">{isRTL ? "فتح البريد" : "Open Mail"}</Link>
            </div>
            <div className="space-y-2 text-xs">
              <Link to="/company/mail" className="block rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">فاطمة محمد</span>
                  <span className="px-2 py-0.5 rounded bg-[#2F6BF0] text-white text-[10px] font-bold">{isRTL ? "جديد" : "New"}</span>
                </div>
                <p className="text-[11px] text-[#A9BCDC] truncate mt-0.5">{isRTL ? "شكراً لدعوتكم، أؤكد حضور المقابلة..." : "Thanks for the invite, confirming slot..."}</p>
              </Link>
              <Link to="/company/mail" className="block rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-3">
                <span className="font-bold text-white">فريق فائدة</span>
                <p className="text-[11px] text-[#A9BCDC] truncate mt-0.5">{isRTL ? "نرفق ملف أعمال الفريق للاطلاع..." : "Attached squad portfolio deck..."}</p>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white font-heading">{isRTL ? "الحملات النشطة" : "Active Campaigns"}</h3>
              <Link to={ROUTES.COMPANY.CAMPAIGNS} className="text-xs font-bold text-[#8FB4FF] hover:underline">{isRTL ? "الحملات" : "Campaigns"}</Link>
            </div>
            <div className="space-y-2 text-xs">
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-white">{isRTL ? "إعلان: مطور مواقع" : "Ad: Web Developer"}</div>
                  <div className="text-[10px] text-[#A9BCDC] tabular-nums">{isRTL ? "مشاهدات 1.2 ألف · تقديمات 34" : "1.2K views · 34 apps"}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold whitespace-nowrap">{isRTL ? "نشطة" : "Active"}</span>
              </div>
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-white">{isRTL ? "التعريف بالعلامة" : "Brand Awareness"}</div>
                  <div className="text-[10px] text-[#A9BCDC] tabular-nums">{isRTL ? "مشاهدات 3.4 ألف" : "3.4K views"}</div>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#0C1F44] border border-[#1E3B75] text-[#8FB4FF] text-[10px] font-bold whitespace-nowrap">{isRTL ? "مجدولة" : "Scheduled"}</span>
              </div>
            </div>
          </div>

          {/* Smart Desk Stand Hub Card (unified Midnight Navy palette) */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Laptop className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-extrabold text-white truncate">
                  {isRTL ? "ستاند سيرة فائدة المكتبي" : "Smart Office Stand"}
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#8FB4FF]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2F6BF0]" />
                  <span>ONLINE (#SF-ALAHSA-01)</span>
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs bg-[#091936] border border-[#1E3B75] rounded-xl px-3.5 py-2.5">
              <span className="text-[#A9BCDC]">{isRTL ? "مسح اليوم" : "Today's Taps"}</span>
              <span className="font-extrabold text-white tabular-nums">18 {isRTL ? "مرشح" : "CVs"}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                to={ROUTES.COMPANY.APPLICATIONS}
                className="py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold text-center transition-all"
              >
                {isRTL ? "طلبات الستاند" : "Stand CVs"}
              </Link>
              <Link
                to="/stand/demo-stand"
                target="_blank"
                className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] text-[11px] font-bold transition-all"
              >
                <Wifi className="h-3 w-3 rotate-90 text-[#8FB4FF]" />
                <span>{isRTL ? "شاشة الستاند" : "Live View"}</span>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-extrabold text-white font-heading">{isRTL ? "المقابلات القادمة" : "Upcoming Interviews"}</p>
              <Link to="/company/interviews" className="text-xs font-bold text-[#8FB4FF] hover:underline">
                {isRTL ? "الجدول" : "Schedule"}
              </Link>
            </div>
            <div className="space-y-2 text-xs">
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-white">{isRTL ? "مقابلة فريق فائدة" : "Faeda Squad Interview"}</div>
                  <div className="text-[10px] text-[#A9BCDC] mt-0.5">{isRTL ? "الخميس · مطور مواقع" : "Thu · Web Dev"}</div>
                </div>
                <Link
                  to="/meeting/demo-room"
                  className="px-3 py-1.5 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold transition-all whitespace-nowrap"
                >
                  {isRTL ? "انضمام" : "Join"}
                </Link>
              </div>
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
                <div className="font-bold text-white">{isRTL ? "مقابلة مرشح" : "Candidate Interview"}</div>
                <div className="text-[10px] text-[#A9BCDC] mt-0.5">{isRTL ? "السبت · مصمم واجهات" : "Sat · UI Designer"}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sample Notice matching PDF Page 16 */}
      <p className="text-[11px] text-[#A9BCDC] text-start">
        {isRTL ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط." : "Sample data and figures shown on this page are illustrative."}
      </p>

      {/* ── Continue Your Journey (PDF p.16 / Screen 12) ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: isRTL ? "تقاريري" : "My Reports",
            description: isRTL ? "تقارير المستخدم" : "Analytics & PDF exports",
            to: "/candidate/reports",
          },
          {
            title: isRTL ? "الرئيسية" : "Home",
            description: isRTL ? "الصفحة الرئيسية" : "Platform overview",
            to: "/",
            accent: "sky",
          },
          {
            title: isRTL ? "لوحتي · باحث عن عمل" : "My Dashboard · Job Seeker",
            description: isRTL ? "لوحة الباحث عن عمل" : "Job seeker command center",
            to: ROUTES.CANDIDATE.DASHBOARD,
            accent: "emerald",
          },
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
