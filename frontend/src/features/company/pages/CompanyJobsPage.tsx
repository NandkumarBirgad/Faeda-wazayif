import { useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { useCompanyJobs } from "../hooks/useCompanyJobs"
import { useCompanyActions } from "../hooks/useCompanyActions"
import { JobCard } from "../components/JobCard"
import { JobModal } from "../components/JobModal"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ROUTES } from "@/config/routes"
import type { CompanyJob, CreateJobPayload } from "../types/company.types"
import {
  Briefcase,
  Plus,
  Search,
  Loader2,
} from "lucide-react"

export function CompanyJobsPage() {
  const { isRTL } = useTranslation()
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<CompanyJob | null>(null)

  const { data, isLoading, error } = useCompanyJobs({
    status: statusFilter === "all" ? undefined : statusFilter,
    q: searchQuery || undefined,
  })

  const { createJobMutation, updateJobMutation, deleteJobMutation } =
    useCompanyActions()

  const handleCreateOrUpdate = async (payload: CreateJobPayload) => {
    if (editingJob) {
      await updateJobMutation.mutateAsync({ id: editingJob.id, payload })
    } else {
      await createJobMutation.mutateAsync(payload)
    }
    setIsModalOpen(false)
    setEditingJob(null)
  }

  const handleEdit = (job: CompanyJob) => {
    setEditingJob(job)
    setIsModalOpen(true)
  }

  const handleDelete = async (jobId: number) => {
    if (
      window.confirm(
        isRTL
          ? "هل أنت متأكد من حذف هذه الوظيفة وجميع طلبات التقديم المرتبطة بها؟"
          : "Are you sure you want to delete this job and associated applications?"
      )
    ) {
      await deleteJobMutation.mutateAsync(jobId)
    }
  }

  const tabs = [
    { id: "all", label_ar: "جميع الوظائف", label_en: "All Jobs" },
    { id: "approved", label_ar: "النشطة والمنشورة", label_en: "Active" },
    { id: "pending", label_ar: "قيد المراجعة", label_en: "Pending" },
    { id: "draft", label_ar: "المسودات", label_en: "Drafts" },
    { id: "closed", label_ar: "المغلقة", label_en: "Closed" },
  ]

  return (
    <div className="space-y-8" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-white sm:text-2xl flex items-center gap-2">
            <Briefcase className="h-7 w-7 text-[#8FB4FF]" />
            <span>{isRTL ? "إدارة الوظائف والفرص المعلنة" : "Jobs & Opportunities"}</span>
          </h1>
          <p className="mt-1 text-xs text-[#A9BCDC]">
            {isRTL
              ? "نشر الشواغر، متابعة الإعلانات الوظيفية، واستعراض المتقدمين لكل شاغر"
              : "Post openings, manage listings, and review candidate applicant pipelines"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/company/jobs/publish-team"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] text-white text-xs font-bold transition-all"
          >
            <span>{isRTL ? "نشر وظيفة جماعية للفرق" : "Publish Group Team Job"}</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setEditingJob(null)
              setIsModalOpen(true)
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#4A82F5] text-white text-xs font-bold shadow-lg shadow-[#2F6BF0]/30 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>{isRTL ? "نشر فرصة جديدة" : "Post Opportunity"}</span>
          </button>
        </div>
      </div>

      {/* ── Filters & Search ─────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-[#091936] border border-[#1E3B75]">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setStatusFilter(t.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                statusFilter === t.id
                  ? "bg-[#2F6BF0] text-white shadow-md shadow-[#2F6BF0]/30"
                  : "text-[#A9BCDC] hover:text-white hover:bg-[#0C1F44]"
              }`}
            >
              {isRTL ? t.label_ar : t.label_en}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute top-1/2 -translate-y-1/2 right-3 rtl:right-3 rtl:left-auto left-auto rtl:right-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isRTL ? "بحث في المسمى أو التخصص..." : "Search jobs..."}
            className="w-full pl-3 pr-9 rtl:pr-9 rtl:pl-3 py-2 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none"
          />
        </div>
      </div>

      {/* ── Jobs Grid ────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-[#A9BCDC]">
            <Loader2 className="h-8 w-8 animate-spin text-[#2F6BF0]" />
            <span className="text-xs font-semibold">
              {isRTL ? "جاري تحميل الوظائف..." : "Loading Opportunities..."}
            </span>
          </div>
        </div>
      ) : error || !data ? (
        <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 p-8 text-center text-rose-400 text-xs font-bold">
          {isRTL ? "تعذر تحميل قائمة الوظائف" : "Failed to load jobs"}
        </div>
      ) : data.jobs.length === 0 ? (
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44]/90 p-12 text-center text-[#A9BCDC] space-y-3">
          <Briefcase className="mx-auto h-12 w-12 text-[#8FB4FF]/50" />
          <h3 className="text-sm font-bold text-white">
            {isRTL ? "لا توجد وظائف مطابقة للفلتر المحدد" : "No opportunities matching filters"}
          </h3>
          <p className="text-xs text-[#A9BCDC] max-w-sm mx-auto">
            {isRTL
              ? "قم بنشر فرصة جديدة أو تغيير معايير البحث لاستعراض الوظائف السابقة."
              : "Post a new opportunity or adjust your search filters."}
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingJob(null)
              setIsModalOpen(true)
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#4A82F5] text-white text-xs font-bold shadow-md"
          >
            <Plus className="h-4 w-4" />
            <span>{isRTL ? "نشر فرصة وظيفية" : "Post Opportunity"}</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onEdit={handleEdit}
              onDelete={handleDelete}
              isRtl={isRTL}
            />
          ))}
        </div>
      )}

      {/* ── Job Modal ─────────────────────────────────────────────────── */}
      <JobModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingJob(null)
        }}
        onSubmit={handleCreateOrUpdate}
        initialJob={editingJob}
        isLoading={createJobMutation.isPending || updateJobMutation.isPending}
        isRtl={isRTL}
      />

      <ContinueJourneyStrip
        items={[
          { title: isRTL ? "لوحة الشركة" : "Company Dashboard", description: isRTL ? "ملخص التوظيف والمقابلات" : "Hiring summary", to: ROUTES.COMPANY.DASHBOARD },
          { title: isRTL ? "نشر وظيفة جماعية" : "Group Job", description: isRTL ? "وظيفة متعددة المناصب للفرق" : "Multi-role team job", to: "/company/jobs/publish-team" },
          { title: isRTL ? "طلبات التقديم" : "Applications", description: isRTL ? "إدارة المتقدمين والفرز" : "Review applicants", to: ROUTES.COMPANY.APPLICATIONS },
        ]}
      />
    </div>
  )
}
