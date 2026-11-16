/**
 * features/interviews/components/StandardizedInterviewHub.tsx
 *
 * Full-featured Standardized Personal Interview Hub.
 * Can be embedded directly into Candidate Dashboard, Employer ATS, University Co-op,
 * and Incubator Workspaces.
 */
import { useState, useEffect } from "react"
import { useTranslation } from "@/i18n"
import { interviewService } from "../services/interview.service"
import type {
  InterviewItem,
  InterviewStats,
  ScheduleInterviewPayload,
  SubmitFeedbackPayload,
} from "../types/interview.types"
import { StandardizedInterviewCard } from "./StandardizedInterviewCard"
import { StandardizedInterviewModal } from "./StandardizedInterviewModal"
import {
  Calendar,
  Search,
  Plus,
  RefreshCw,
  Clock,
  CheckCircle2,
  Loader2,
  TrendingUp,
} from "lucide-react"
import toast from "react-hot-toast"

interface StandardizedInterviewHubProps {
  userRole?: "candidate" | "company" | "university" | "admin"
  candidateId?: number
  companyId?: number
  universityId?: number
  allowScheduling?: boolean
}

export function StandardizedInterviewHub({
  userRole = "candidate",
  candidateId,
  companyId,
  universityId,
  allowScheduling = true,
}: StandardizedInterviewHubProps) {
  const { language } = useTranslation()
  const isAr = language === "ar"
  const L = (ar: string, en: string) => (isAr ? ar : en)

  const [interviews, setInterviews] = useState<InterviewItem[]>([])
  const [stats, setStats] = useState<InterviewStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [typeFilter, setTypeFilter] = useState<string>("all")

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<"view" | "schedule" | "feedback">("view")
  const [activeInterview, setActiveInterview] = useState<InterviewItem | null>(null)

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [resList, resStats] = await Promise.all([
        interviewService.getInterviews({
          candidate_id: candidateId,
          company_id: companyId,
          university_id: universityId,
          status: statusFilter === "all" ? undefined : statusFilter,
          type: typeFilter === "all" ? undefined : typeFilter,
          search: searchQuery.trim() || undefined,
        }),
        interviewService.getStats(),
      ])

      if (resList.success) {
        setInterviews(resList.interviews)
      }
      if (resStats.success) {
        setStats(resStats.stats)
      }
    } catch {
      toast.error(L("فشل في تحميل المقابلات الشخصية", "Failed to load interviews"))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [statusFilter, typeFilter])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    loadData()
  }

  const handleOpenDetails = (interview: InterviewItem) => {
    setActiveInterview(interview)
    setModalMode("view")
    setIsModalOpen(true)
  }

  const handleOpenFeedback = (interview: InterviewItem) => {
    setActiveInterview(interview)
    setModalMode("feedback")
    setIsModalOpen(true)
  }

  const handleOpenSchedule = () => {
    setActiveInterview(null)
    setModalMode("schedule")
    setIsModalOpen(true)
  }

  const handleScheduleSubmit = async (payload: ScheduleInterviewPayload) => {
    await interviewService.scheduleInterview(payload)
    loadData()
  }

  const handleFeedbackSubmit = async (interviewId: number, payload: SubmitFeedbackPayload) => {
    await interviewService.submitFeedback(interviewId, payload)
    loadData()
  }

  return (
    <div className="space-y-6">
      {/* ── TOP TELEMETRY STRIP ── */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-sky-500/20 backdrop-blur-xl">
            <span className="text-xs text-slate-400 block mb-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-sky-400" />
              {L("إجمالي المقابلات", "Total Interviews")}
            </span>
            <div className="text-2xl font-black text-white font-mono">{stats.total}</div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-emerald-500/20 backdrop-blur-xl">
            <span className="text-xs text-slate-400 block mb-1 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              {L("جلسات قادمة مجدولة", "Scheduled Upcoming")}
            </span>
            <div className="text-2xl font-black text-emerald-400 font-mono">
              {stats.scheduled}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-purple-500/20 backdrop-blur-xl">
            <span className="text-xs text-slate-400 block mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
              {L("جلسات منجزة ومقيمة", "Completed Sessions")}
            </span>
            <div className="text-2xl font-black text-purple-400 font-mono">
              {stats.completed}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-500/20 backdrop-blur-xl">
            <span className="text-xs text-slate-400 block mb-1 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
              {L("نسبة الإنجاز المعتمدة", "Completion Rate")}
            </span>
            <div className="text-2xl font-black text-amber-400 font-mono">
              {stats.completion_rate_percentage}%
            </div>
          </div>
        </div>
      )}

      {/* ── TOOLBAR: FILTERS, SEARCH, & SCHEDULE BUTTON ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#091322]/90 border border-white/10 backdrop-blur-xl">
        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: L("الكل", "All") },
            { id: "scheduled", label: L("مجدولة", "Scheduled") },
            { id: "completed", label: L("مكتملة", "Completed") },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === tab.id
                  ? "bg-sky-500 text-white shadow-md shadow-sky-500/20"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Type Filter Select */}
        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="all">{L("كافة أنواع المقابلات", "All Interview Types")}</option>
            <option value="job_technical">{L("مقابلات تقنية تخصصية", "Technical Interviews")}</option>
            <option value="job_hr">{L("مقابلات الموارد البشرية", "HR Interviews")}</option>
            <option value="coop_evaluation">{L("تقييم التدريب التعاوني", "Co-op Supervision")}</option>
            <option value="incubator_pitch">{L("عروض حاضنة الأعمال", "Incubator Pitches")}</option>
          </select>

          {/* Search Form */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={L("بحث في المقابلات...", "Search interviews...")}
              className="ps-8 pe-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 w-36 sm:w-48"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-1/2 -translate-y-1/2" />
          </form>

          {/* Refresh Button */}
          <button
            onClick={loadData}
            title={L("تحديث البيانات", "Refresh Data")}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          {/* Schedule Interview Button */}
          {allowScheduling && (
            <button
              onClick={handleOpenSchedule}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-sky-500/20 transition-all hover:scale-[1.02] active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{L("جدولة مقابلة جديدة", "Schedule Interview")}</span>
            </button>
          )}
        </div>
      </div>

      {/* ── INTERVIEWS LIST GRID ── */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
          <p className="text-xs">{L("جاري تحميل المقابلات الموحدة...", "Loading standardized interviews...")}</p>
        </div>
      ) : interviews.length === 0 ? (
        <div className="p-10 rounded-[2rem] bg-white/[0.02] border border-white/10 text-center space-y-3">
          <div className="p-3.5 rounded-full bg-slate-800/80 border border-white/10 w-fit mx-auto text-slate-400">
            <Calendar className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-white">
            {L("لا توجد مقابلات مجدولة مطابقة للمعايير", "No interviews found matching criteria")}
          </h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            {L(
              "يمكنك جدولة مقابلة جديدة الآن، أو مراجعة تبويب المقابلات المكتملة للحصول على سجل التقييمات السابقة.",
              "You can schedule a new interview now, or check completed interviews for historical evaluations."
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {interviews.map((intv) => (
            <StandardizedInterviewCard
              key={intv.id}
              interview={intv}
              userRole={userRole}
              onOpenDetails={handleOpenDetails}
              onOpenFeedback={handleOpenFeedback}
              onReschedule={() => {
                setActiveInterview(intv)
                setModalMode("schedule")
                setIsModalOpen(true)
              }}
            />
          ))}
        </div>
      )}

      {/* ── MODAL ── */}
      <StandardizedInterviewModal
        isOpen={isModalOpen}
        mode={modalMode}
        interview={activeInterview}
        candidateId={candidateId}
        companyId={companyId}
        universityId={universityId}
        onClose={() => setIsModalOpen(false)}
        onScheduleSubmit={handleScheduleSubmit}
        onFeedbackSubmit={handleFeedbackSubmit}
      />
    </div>
  )
}
