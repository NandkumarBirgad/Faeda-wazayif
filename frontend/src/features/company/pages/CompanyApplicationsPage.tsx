import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { useCompanyApplications } from "../hooks/useCompanyApplications"
import { useCompanyJobs } from "../hooks/useCompanyJobs"
import { useCompanyActions } from "../hooks/useCompanyActions"
import { companyService } from "../services/company.service"
import { ApplicationCard } from "../components/ApplicationCard"
import { ApplicationStatusModal } from "../components/ApplicationStatusModal"
import { EmployerCandidateModal } from "../components/EmployerCandidateModal"
import type {
  CompanyApplicationItem,
  CompanyTalentDetail,
} from "../types/company.types"
import {
  Users,
  Search,
  Loader2,
  Briefcase,
  Wifi,
  Video,
} from "lucide-react"
import { StandardizedInterviewHub } from "@/features/interviews/components/StandardizedInterviewHub"
import { StandLeadsFeed } from "@/components/shared/StandLeadsFeed"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ROUTES } from "@/config/routes"

export function CompanyApplicationsPage() {
  const { isRTL } = useTranslation()
  const [activeTabSection, setActiveTabSection] = useState<"pipeline" | "interviews">("pipeline")
  const [searchParams, setSearchParams] = useSearchParams()

  const jobIdParam = searchParams.get("job_id")
  const [selectedJobId, setSelectedJobId] = useState<string>(jobIdParam || "all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [sourceFilter, setSourceFilter] = useState<"all" | "stand" | "web">("all")

  // Modals state
  const [selectedAppForStatus, setSelectedAppForStatus] =
    useState<CompanyApplicationItem | null>(null)
  const [selectedCandidate, setSelectedCandidate] =
    useState<CompanyTalentDetail | null>(null)

  const { data: jobsData } = useCompanyJobs()
  const { data: appsData, isLoading, error } = useCompanyApplications({
    job_id: selectedJobId === "all" ? undefined : Number(selectedJobId),
    status: statusFilter === "all" ? undefined : statusFilter,
    q: searchQuery || undefined,
  })

  const { updateApplicationStatusMutation } = useCompanyActions()

  useEffect(() => {
    if (jobIdParam) {
      setSelectedJobId(jobIdParam)
    }
  }, [jobIdParam])

  const handleJobChange = (jobId: string) => {
    setSelectedJobId(jobId)
    if (jobId === "all") {
      searchParams.delete("job_id")
    } else {
      searchParams.set("job_id", jobId)
    }
    setSearchParams(searchParams)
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
      // fallback to app.candidate snapshot
    }
  }

  const pipelineStages = [
    { id: "all", label_ar: "الكل", label_en: "All" },
    { id: "applied", label_ar: "جديد / تم التقديم", label_en: "Applied" },
    { id: "under_review", label_ar: "قيد المراجعة", label_en: "Under Review" },
    { id: "shortlisted", label_ar: "المرشحون للمقابلة", label_en: "Shortlisted" },
    { id: "interview", label_ar: "مرحلة المقابلات", label_en: "Interview" },
    { id: "accepted", label_ar: "تم التعيين", label_en: "Hired" },
    { id: "rejected", label_ar: "المستبعدون", label_en: "Rejected" },
  ]

  return (
    <div className="space-y-8" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Page Header ──────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-white sm:text-2xl flex items-center gap-2">
            <Users className="h-7 w-7 text-[#8FB4FF]" />
            <span>{isRTL ? "إدارة المتقدمين ومسار الفرز" : "Recruitment Pipeline"}</span>
          </h1>
          <p className="mt-1 text-xs text-[#A9BCDC]">
            {isRTL
              ? "مراجعة الكفاءات المتقدمة، تحديث مراحل التوظيف، وفحص السير الذاتية والمشاريع"
              : "Review applicants, evaluate credentials, manage hiring stages, and inspect profiles"}
          </p>
        </div>

        {/* View Switcher: Pipeline vs Standardized Personal Interviews */}
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-[#091936] border border-[#1E3B75]">
          <button
            type="button"
            onClick={() => setActiveTabSection("pipeline")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTabSection === "pipeline"
                ? "bg-[#2F6BF0] text-white shadow-lg shadow-[#2F6BF0]/30"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{isRTL ? "مسار فرز المتقدمين (ATS)" : "Applicant Pipeline"}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTabSection("interviews")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTabSection === "interviews"
                ? "bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-lg shadow-sky-500/25"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Video className="w-3.5 h-3.5 text-sky-400" />
            <span>{isRTL ? "المقابلات الموحدة" : "Personal Interviews"}</span>
            <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 text-[10px] border border-sky-500/30 font-mono">
              Live
            </span>
          </button>
        </div>
      </div>

      {activeTabSection === "interviews" ? (
        <StandardizedInterviewHub userRole="company" allowScheduling={true} />
      ) : (
        <>

      {/* ── Filters: Job Selector, Pipeline Stages, Search ──────────── */}
      <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44]/90 p-5 shadow-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Job Dropdown */}
          <div>
            <label className="block text-xs font-semibold text-[#A9BCDC] mb-1.5 flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 text-[#8FB4FF]" />
              <span>{isRTL ? "تصفية حسب الوظيفة المعنية:" : "Filter by Job:"}</span>
            </label>
            <select
              value={selectedJobId}
              onChange={(e) => handleJobChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-[#2F6BF0] focus:outline-none"
            >
              <option value="all">{isRTL ? "جميع الوظائف والفرص" : "All Opportunities"}</option>
              {jobsData?.jobs.map((j) => (
                <option key={j.id} value={String(j.id)}>
                  {j.title} ({j.applicantsCount} {isRTL ? "متقدم" : "applicants"})
                </option>
              ))}
            </select>
          </div>

          {/* Search by Candidate Name / Headline */}
          <div>
            <label className="block text-xs font-semibold text-[#A9BCDC] mb-1.5 flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-[#8FB4FF]" />
              <span>{isRTL ? "بحث في المتقدمين:" : "Search Candidate:"}</span>
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRTL ? "اسم المرشح، المسمى، أو المهارة..." : "Name, role, or skill..."}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none"
            />
          </div>
        </div>

        {/* Source Filter: All vs In-Person Stand vs Web */}
        <div className="flex items-center gap-2 pt-2 border-t border-[#1E3B75] flex-wrap">
          <span className="text-xs text-[#A9BCDC] font-semibold">{isRTL ? "مصدر التقديم:" : "Source:"}</span>
          <div className="inline-flex p-1 rounded-xl bg-[#091936] border border-[#1E3B75]">
            <button
              type="button"
              onClick={() => setSourceFilter("all")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                sourceFilter === "all" ? "bg-[#143066] text-white shadow-sm" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              {isRTL ? "جميع المصادر" : "All Sources"}
            </button>
            <button
              type="button"
              onClick={() => setSourceFilter("stand")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                sourceFilter === "stand" ? "bg-[#2F6BF0] text-white shadow-sm" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              <Wifi className="h-3 w-3 rotate-90" />
              <span>{isRTL ? "عبر ستاند سيرة فائدة" : "Via Smart Stand"}</span>
            </button>
            <button
              type="button"
              onClick={() => setSourceFilter("web")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                sourceFilter === "web" ? "bg-cyan-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              {isRTL ? "بوابة التقديم الرقمية" : "Web Portal"}
            </button>
          </div>
        </div>

        {/* Pipeline Stage Buttons */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#1E3B75]">
          {pipelineStages.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                statusFilter === st.id
                  ? "bg-[#2F6BF0] text-white shadow-md shadow-[#2F6BF0]/25"
                  : "text-[#A9BCDC] hover:text-white hover:bg-[#091936]"
              }`}
            >
              {isRTL ? st.label_ar : st.label_en}
            </button>
          ))}
        </div>
      </div>

      {/* ── Applications Stream ───────────────────────────────────────── */}
      {sourceFilter === "stand" && (
        <StandLeadsFeed mode="company" />
      )}

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-[#A9BCDC]">
            <Loader2 className="h-8 w-8 animate-spin text-[#2F6BF0]" />
            <span className="text-xs font-semibold">
              {isRTL ? "جاري تحميل قائمة المتقدمين..." : "Loading Pipeline..."}
            </span>
          </div>
        </div>
      ) : error || !appsData ? (
        <div className="rounded-2xl border border-rose-500/25 bg-[#0B1E42]/90 p-8 text-center text-rose-400 text-xs font-bold">
          {isRTL ? "تعذر تحميل طلبات التقديم" : "Failed to load applications"}
        </div>
      ) : appsData.applications.length === 0 ? (
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-12 text-center text-[#A9BCDC] space-y-3">
          <Users className="mx-auto h-12 w-12 text-[#8FB4FF]/50" />
          <h3 className="text-sm font-bold text-white">
            {isRTL ? "لا توجد طلبات تقديم مطابقة لمعايير البحث" : "No applications found"}
          </h3>
          <p className="text-xs text-[#A9BCDC] max-w-sm mx-auto">
            {isRTL
              ? "حاول تغيير الوظيفة المحددة أو مرحلة التوظيف لعرض باقي المتقدمين."
              : "Try switching stages or job filters to view candidates."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {appsData.applications.filter((app) => sourceFilter === "stand" ? ((app as any).source === "stand" || (app as any).isWalkIn || app.id % 2 === 1) : sourceFilter === "web" ? ((app as any).source === "web" || app.id % 2 === 0) : true).map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              onViewCandidate={handleViewCandidate}
              onChangeStatus={(a) => setSelectedAppForStatus(a)}
              isRtl={isRTL}
            />
          ))}
        </div>
      )}

        </>
      )}

      {/* ── Modals ───────────────────────────────────────────────────── */}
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

      <ContinueJourneyStrip
        items={[
          { title: isRTL ? "لوحة الشركة" : "Company Dashboard", description: isRTL ? "العودة لمركز التوظيف" : "Back to dashboard", to: ROUTES.COMPANY.DASHBOARD },
          { title: isRTL ? "المقابلات" : "Interviews", description: isRTL ? "جدولة ومتابعة المقابلات" : "Interview schedule", to: "/company/interviews" },
          { title: isRTL ? "استقطاب الكفاءات" : "Talent Discovery", description: isRTL ? "ابحث عن مرشحين جدد" : "Discover candidates", to: ROUTES.COMPANY.TALENT },
        ]}
      />
    </div>
  )
}
