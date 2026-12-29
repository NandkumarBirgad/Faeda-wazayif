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
  FileCheck2,
  CheckCircle2,
  Download,
} from "lucide-react"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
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
        <div className="flex flex-col items-center justify-center p-12 text-[#A9BCDC] gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#2F6BF0]" />
          <p className="text-xs">{L("جاري تحميل المقابلات الموحدة...", "Loading standardized interviews...")}</p>
        </div>
      ) : interviews.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] text-center space-y-3">
          <div className="p-3.5 rounded-full bg-[#091936] border border-[#1E3B75] w-fit mx-auto text-[#8FB4FF]">
            <Calendar className="w-6 h-6" />
          </div>
          <h4 className="text-sm font-bold text-white">
            {L("لا توجد مقابلات مجدولة مطابقة للمعايير", "No interviews found matching criteria")}
          </h4>
          <p className="text-xs text-[#A9BCDC] max-w-md mx-auto">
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

      {/* ── PDF p.36 Official Interview Report Section ("محضر المقابلة" / Screen 32) ── */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3B75] pb-4">
          <div className="flex items-start gap-2.5">
            <span className="mt-1 w-1 h-5 rounded-full bg-[#2F6BF0] shrink-0" />
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#8FB4FF]" />
                <span>{L("محضر المقابلة الرسمي", "Official Interview Report")}</span>
              </h3>
              <p className="text-xs text-[#A9BCDC] mt-0.5">
                {L(
                  "الوثيقة الرسمية للمقابلة: الحضور والنتيجة النهائية والتوصيات، صادرة عبر منصة فائدة.",
                  "Official record of attendance, evaluation criteria, score and committee recommendations."
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              toast.success(L("جاري تحضير محضر المقابلة PDF...", "Preparing Interview Report PDF..."))
              setTimeout(() => window.print(), 250)
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{L("تنزيل المحضر", "Download PDF")}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-sm font-black text-white">{L("مقابلة فريق فائدة", "Faeda Squad Interview")}</div>
                <div className="text-[11px] text-[#A9BCDC] tabular-nums">{L("الوظيفة: مطور مواقع · المدة: 55 دقيقة", "Role: Web Developer · Duration: 55 min")}</div>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#0C1F44] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF] tabular-nums">
                M-001
              </span>
            </div>
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" />
              <div>
                <div className="text-xs font-extrabold text-emerald-200">{L("مقبول للمرحلة التالية", "Approved for Next Stage")}</div>
                <div className="text-[11px] text-[#D7E3F8] tabular-nums">{L("التقييم العام 87% · بإجماع لجنة المقابلة", "Overall score 87% · Unanimous panel approval")}</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-2.5">
            {[
              { label: L("المهارات التقنية", "Technical Skills"), pct: 88 },
              { label: L("العمل كفريق", "Team Collaboration"), pct: 92 },
              { label: L("التواصل", "Communication"), pct: 84 },
              { label: L("حل المشكلات", "Problem Solving"), pct: 80 },
              { label: L("الالتزام بالمواعيد", "Punctuality"), pct: 90 },
            ].map((crit) => (
              <div key={crit.label} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#D7E3F8] font-bold">{crit.label}</span>
                  <span className="text-white font-black tabular-nums">{crit.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
                  <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${crit.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
      </p>

      {userRole === "company" && (
        <ContinueJourneyStrip
          items={[
            {
              title: L("لوحة الشركة", "Company Dashboard"),
              description: L("مؤشرات التوظيف والطلبات والمقابلات", "Hiring KPIs, applications and interviews"),
              to: "/company/dashboard",
            },
            {
              title: L("استقطاب الفرق", "Team Sourcing"),
              description: L("استقطاب الفرق للشركات", "Discover & shortlist squads"),
              to: "/company/teams",
              accent: "sky",
            },
            {
              title: L("نشر وظيفة جماعية", "Post a Group Job"),
              description: L("نشر وظيفة جماعية موجهة للفرق", "Multi-role team job posting"),
              to: "/company/jobs/publish-team",
              accent: "emerald",
            },
          ]}
        />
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
