/**
 * features/interviews/components/StandardizedInterviewHub.tsx
 *
 * Full-featured Standardized Personal Interview Hub.
 * Can be embedded directly into Candidate Dashboard, Employer ATS, University Co-op,
 * and Incubator Workspaces.
 */
import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { apiClient } from "@/lib/api-client"
import { interviewService } from "../services/interview.service"
import type {
  InterviewItem,
  InterviewStats,
  ScheduleInterviewPayload,
  SubmitFeedbackPayload,
} from "../types/interview.types"
import { StandardizedInterviewCard } from "./StandardizedInterviewCard"
import { StandardizedInterviewModal } from "./StandardizedInterviewModal"
import { InterviewThreeStageStudio } from "./InterviewThreeStageStudio"
import {
  Calendar,
  Search,
  Plus,
  RefreshCw,
  Loader2,
  Video,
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
  const navigate = useNavigate()
  const isAr = language === "ar"
  const L = (ar: string, en: string) => (isAr ? ar : en)

  const handleStartInstantMeeting = async () => {
    try {
      const { data } = await apiClient.post("/api/v1/meetings/instant", {
        title: L("اجتماع مباشر عبر المنصة", "Instant On-Site Meeting"),
      })
      if (data?.meeting_link) {
        navigate(data.meeting_link)
      }
    } catch {
      navigate(`/meeting/meet-${Date.now().toString(36)}`)
    }
  }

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
      {/* ── 3-STAGE INTEGRATED INTERVIEW WORKFLOW wired to live interviews & WebRTC ── */}
      <InterviewThreeStageStudio
        onStartLiveMeeting={handleStartInstantMeeting}
        onEnterRoom={(roomSlug) => navigate(`/meeting/${roomSlug}`)}
        onFilterStatus={(st) => setStatusFilter(st)}
        stats={stats}
        featuredInterview={interviews[0] || null}
        isAr={isAr}
      />

      {/* ── TOOLBAR: FILTERS, SEARCH, & SCHEDULE BUTTON ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#0C1F44] border border-[#1E3B75]">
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
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                statusFilter === tab.id
                  ? "bg-[#2F6BF0] text-white"
                  : "bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Type Filter Select */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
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
              className="ps-8 pe-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white placeholder-[#A9BCDC] focus:outline-none focus:border-[#2F6BF0] w-36 sm:w-48"
            />
            <Search className="w-3.5 h-3.5 text-[#A9BCDC] absolute start-2.5 top-1/2 -translate-y-1/2" />
          </form>

          {/* Refresh Button */}
          <button
            onClick={loadData}
            title={L("تحديث البيانات", "Refresh Data")}
            className="p-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0] transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          {/* Instant On-Site Meeting Button */}
          <button
            type="button"
            onClick={handleStartInstantMeeting}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs transition-all cursor-pointer"
          >
            <Video className="w-3.5 h-3.5" />
            <span>{L("بدء اجتماع مباشر بالموقع", "Start On-Site Meeting")}</span>
          </button>

          {/* Schedule Interview Button */}
          {allowScheduling && (
            <button
              onClick={handleOpenSchedule}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#091936] hover:bg-[#112A5A] border border-[#2F6BF0] text-white font-bold text-xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#8FB4FF]" />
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
