import { useState } from "react"
import { Link } from "react-router-dom"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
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
  const { isRTL, tl } = useTrilingual()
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
        tl(
          "هل أنت متأكد من حذف هذه الوظيفة وجميع طلبات التقديم المرتبطة بها؟",
          "Are you sure you want to delete this job and associated applications?",
          "क्या आप वाकई इस नौकरी और इससे जुड़े सभी आवेदनों को हटाना चाहते हैं?"
        )
      )
    ) {
      await deleteJobMutation.mutateAsync(jobId)
    }
  }

  const tabs = [
    { id: "all", label: tl("جميع الوظائف", "All Jobs", "सभी नौकरियां") },
    { id: "approved", label: tl("النشطة والمنشورة", "Active", "सक्रिय") },
    { id: "pending", label: tl("قيد المراجعة", "Pending", "समीक्षाधीन") },
    { id: "draft", label: tl("المسودات", "Drafts", "ड्राफ्ट") },
    { id: "closed", label: tl("المغلقة", "Closed", "बंद") },
  ]

  return (
    <div className="space-y-8" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-white sm:text-2xl flex items-center gap-2">
            <Briefcase className="h-7 w-7 text-[#8FB4FF]" />
            <span>{tl("إدارة الوظائف والفرص المعلنة", "Jobs & Opportunities", "नौकरियां और अवसर")}</span>
          </h1>
          <p className="mt-1 text-xs text-[#A9BCDC]">
            {tl(
              "نشر الشواغر، متابعة الإعلانات الوظيفية، واستعراض المتقدمين لكل شاغر",
              "Post openings, manage listings, and review candidate applicant pipelines",
              "रिक्तियां पोस्ट करें, लिस्टिंग प्रबंधित करें और आवेदकों की समीक्षा करें"
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/company/jobs/publish-team"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] text-white text-xs font-bold transition-all"
          >
            <span>{tl("نشر وظيفة جماعية للفرق", "Publish Group Team Job", "टीम जॉब प्रकाशित करें")}</span>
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
            <span>{tl("نشر فرصة جديدة", "Post Opportunity", "नया अवसर पोस्ट करें")}</span>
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
              {t.label}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-72">
          <Search className={`absolute top-1/2 -translate-y-1/2 ${isRTL ? "right-3" : "left-3"} h-4 w-4 text-slate-500`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tl("بحث في المسمى أو التخصص...", "Search jobs...", "नौकरी या पद खोजें...")}
            className={`w-full ${isRTL ? "pl-3 pr-9" : "pr-3 pl-9"} py-2 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none`}
          />
        </div>
      </div>

      {/* ── Jobs Grid ────────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-[#A9BCDC]">
            <Loader2 className="h-8 w-8 animate-spin text-[#2F6BF0]" />
            <span className="text-xs font-semibold">
              {tl("جاري تحميل الوظائف...", "Loading Opportunities...", "अवसर लोड हो रहे हैं...")}
            </span>
          </div>
        </div>
      ) : error || !data ? (
        <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 p-8 text-center text-rose-400 text-xs font-bold">
          {tl("تعذر تحميل قائمة الوظائف", "Failed to load jobs", "नौकरियों की सूची लोड नहीं हो सकी")}
        </div>
      ) : data.jobs.length === 0 ? (
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44]/90 p-12 text-center text-[#A9BCDC] space-y-3">
          <Briefcase className="mx-auto h-12 w-12 text-[#8FB4FF]/50" />
          <h3 className="text-sm font-bold text-white">
            {tl("لا توجد وظائف مطابقة للفلتر المحدد", "No opportunities matching filters", "चयनित फ़िल्टर से मेल खाने वाली कोई नौकरी नहीं")}
          </h3>
          <p className="text-xs text-[#A9BCDC] max-w-sm mx-auto">
            {tl(
              "قم بنشر فرصة جديدة أو تغيير معايير البحث لاستعراض الوظائف السابقة.",
              "Post a new opportunity or adjust your search filters.",
              "नया अवसर पोस्ट करें या खोज फ़िल्टर बदलें।"
            )}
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
            <span>{tl("نشر فرصة وظيفية", "Post Opportunity", "नया अवसर पोस्ट करें")}</span>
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
          { title: tl("لوحة الشركة", "Company Dashboard", "कंपनी डैशबोर्ड"), description: tl("ملخص التوظيف والمقابلات", "Hiring summary", "भर्ती सारांश"), to: ROUTES.COMPANY.DASHBOARD },
          { title: tl("نشر وظيفة جماعية", "Group Job", "टीम जॉब"), description: tl("وظيفة متعددة المناصب للفرق", "Multi-role team job", "टीमों के लिए बहु-भूमिका नौकरी"), to: "/company/jobs/publish-team" },
          { title: tl("طلبات التقديم", "Applications", "आवेदन"), description: tl("إدارة المتقدمين والفرز", "Review applicants", "आवेदकों की समीक्षा करें"), to: ROUTES.COMPANY.APPLICATIONS },
        ]}
      />
    </div>
  )
}
