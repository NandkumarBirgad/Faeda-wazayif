import { useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { useCompanyDashboard } from "../hooks/useCompanyDashboard"
import { useCompanyActions } from "../hooks/useCompanyActions"
import { CompanyStatsGrid } from "../components/CompanyStatsGrid"
import { CompanyProfileHealthCard } from "../components/CompanyProfileHealthCard"
import { HiringMarketInsightsSection } from "../../market-insights/components/HiringMarketInsightsSection"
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
  Users,
  Search,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Building2,
  MessageSquare,
  Wifi,
  Laptop,
  CreditCard,
  Calendar,
} from "lucide-react"

export function CompanyDashboardPage() {
  const { isRTL } = useTranslation()
  const { data: dashboard, isLoading } = useCompanyDashboard()
  const { createJobMutation, updateApplicationStatusMutation, deleteJobMutation } =
    useCompanyActions()

  // Modals state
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
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
          <span className="text-xs font-semibold">
            {isRTL ? "جاري تحميل مركز عمليات المنشأة..." : "Loading Command Center..."}
          </span>
        </div>
      </div>
    )
  }

  const effectiveDashboard = dashboard || DEFAULT_COMPANY_DASHBOARD
  const { company, stats, profileCompleteness, recentApplications, recentJobs } = effectiveDashboard

  return (
    <div className="space-y-8 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Welcome Executive Command Banner ──────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-500/30 bg-gradient-to-r from-emerald-950/60 via-slate-900/90 to-teal-950/40 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Top edge glow line */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between relative z-10">
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-2xl border-2 border-emerald-500/40 bg-slate-950/80 flex items-center justify-center text-emerald-400 font-bold text-2xl overflow-hidden shadow-xl shadow-emerald-950/50">
              {company.logoUrl ? (
                <img
                  src={company.logoUrl}
                  alt={company.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <Building2 className="h-9 w-9 text-emerald-400" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white font-heading">
                  {company.name}
                </h1>
                {company.isVerified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 px-3 py-0.5 text-xs font-bold text-emerald-300 shadow-sm">
                    <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{isRTL ? "منشأة موثقة معتمدة" : "Verified Enterprise"}</span>
                  </span>
                )}
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700">
                  {isRTL ? "حملة الربع الحالي نشطة" : "Active Hiring Cycle"}
                </span>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed font-sans">
                {isRTL
                  ? "مرحباً بك في مركز قيادة استقطاب الكفاءات، فحص السير الذاتية ومتابعة الأداء الوظيفي المباشر."
                  : "Welcome to your Talent Acquisition & Team Hiring Command Center."}
              </p>
            </div>
          </div>

          {/* Quick Action buttons */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            <Link
              to={ROUTES.COMPANY.APPLICATIONS}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <Calendar className="h-4 w-4 text-sky-400" />
              <span>{isRTL ? "المتقدمون والمقابلات" : "Applicants & Interviews"}</span>
            </Link>

            <Link
              to={ROUTES.COMPANY.BILLING}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <CreditCard className="h-4 w-4 text-amber-400" />
              <span>{isRTL ? "الباقات والفوترة" : "Plans & Multi-Currency Billing"}</span>
            </Link>

            <Link
              to={ROUTES.COMPANY.CHAT}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-md hover:border-emerald-500/40 cursor-pointer"
            >
              <MessageSquare className="h-4 w-4 text-emerald-400" />
              <span>{isRTL ? "الرسائل" : "Messages"}</span>
            </Link>

            <Link
              to={ROUTES.COMPANY.TALENT}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-md hover:border-cyan-500/40 cursor-pointer"
            >
              <Search className="h-4 w-4 text-cyan-400" />
              <span>{isRTL ? "الكفاءات" : "Discover Talent"}</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsJobModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-xl shadow-emerald-950/60 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{isRTL ? "نشر فرصة جديدة" : "Post Opportunity"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Seerat Faeda Smart Desk Stand Live Telemetry Widget ───────── */}
      <div className="rounded-3xl border-2 border-cyan-500/30 bg-gradient-to-r from-slate-900/95 via-[#08182B]/95 to-slate-900/95 backdrop-blur-xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
        {/* Top edge light */}
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 shadow-lg shadow-cyan-950/50">
              <Laptop className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-black text-white font-heading">
                  {isRTL ? "ستاند سيرة فائدة المكتبي الذكي" : "Seerat Faeda Smart Stand Hub"}
                </h3>
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-black font-mono">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>ONLINE (#SF-ALAHSA-01)</span>
                </span>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-bold">
                  {isRTL ? "الاستقبال التنفيذي" : "Executive Reception"}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl font-sans leading-relaxed">
                {isRTL
                  ? "موقع الستاند: الاستقبال الرئيسي / واحة الابتكار التقني بالأحساء · يستقبل سير المتقدمين اللاتلامسية ويودعها في مسار التوظيف فوراً."
                  : "Location: Al-Ahsa Innovation Oasis Main Reception · Ingesting contactless candidate walk-in applications into ATS."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap lg:flex-nowrap justify-between lg:justify-end">
            <div className="text-end px-4 py-2 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-inner">
              <span className="text-[10px] text-slate-400 font-mono block">
                {isRTL ? "عمليات التمرير اليوم" : "Today's Taps"}
              </span>
              <span className="text-lg font-black text-cyan-300 font-mono">18 {isRTL ? "مرشح" : "CVs"}</span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to={ROUTES.COMPANY.APPLICATIONS}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                <Users className="h-3.5 w-3.5" />
                <span>{isRTL ? "طلبات الستاند (18)" : "View Stand CVs (18)"}</span>
              </Link>

              <Link
                to="/stand/demo-stand"
                target="_blank"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition-all shadow-sm cursor-pointer"
              >
                <Wifi className="h-3.5 w-3.5 rotate-90" />
                <span>{isRTL ? "شاشة الستاند" : "Live View"}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ── Key Statistics Grid ───────────────────────────────────────── */}
      <CompanyStatsGrid stats={stats} isRtl={isRTL} />

      {/* ── Profile Health Banner ─────────────────────────────────────── */}
      <CompanyProfileHealthCard completeness={profileCompleteness} isRtl={isRTL} />

      {/* ── Hiring Market Insights & Talent Requirements ───────────────── */}
      <HiringMarketInsightsSection companyId={company?.id} />

      {/* ── Two Column Sections: Recent Applications & Active Jobs ─────── */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Recent Applications Pipeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white font-heading">
                  {isRTL ? "أحدث المتقدمين للوظائف" : "Recent Applications"}
                </h2>
                <span className="text-[11px] text-slate-400">
                  {recentApplications.length} {isRTL ? "طلبات واردة مؤخراً" : "incoming applications"}
                </span>
              </div>
            </div>

            <Link
              to={ROUTES.COMPANY.APPLICATIONS}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>{isRTL ? "عرض كل المتقدمين" : "View Pipeline"}</span>
              <ArrowIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-500">
              <Users className="mx-auto h-8 w-8 text-slate-600 mb-2" />
              <p className="text-xs font-semibold text-slate-400">
                {isRTL ? "لا توجد طلبات تقديم حديثة حالياً" : "No recent applications yet"}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {isRTL
                  ? "عندما يتقدم المرشحون لوظائفك ستظهر طلباتهم هنا فوراً للفرز والمراجعة"
                  : "New applicants will appear here in real-time for evaluation"}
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

        {/* Recent Company Jobs */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white font-heading">
                  {isRTL ? "الوظائف والفرص المعلنة" : "Your Opportunities"}
                </h2>
                <span className="text-[11px] text-slate-400">
                  {recentJobs.length} {isRTL ? "وظائف نشطة" : "active postings"}
                </span>
              </div>
            </div>

            <Link
              to={ROUTES.COMPANY.JOBS}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <span>{isRTL ? "إدارة كل الوظائف" : "Manage All Jobs"}</span>
              <ArrowIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentJobs.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-slate-500">
              <Briefcase className="mx-auto h-8 w-8 text-slate-600 mb-2" />
              <p className="text-xs font-semibold text-slate-400">
                {isRTL ? "لم تقم بنشر أي وظائف بعد" : "No opportunities posted yet"}
              </p>
              <button
                type="button"
                onClick={() => setIsJobModalOpen(true)}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold hover:bg-emerald-600/30 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isRTL ? "نشر أول فرصة وظيفية" : "Post First Job"}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentJobs.map((j) => (
                <JobCard
                  key={j.id}
                  job={j}
                  onDelete={handleDeleteJob}
                  isRtl={isRTL}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Modals ───────────────────────────────────────────────────── */}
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
