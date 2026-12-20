/**
 * features/interviews/components/StandardizedInterviewModal.tsx
 *
 * Universal modal supporting:
 * - Details inspection & launching virtual room
 * - Scheduling a new personal interview
 * - Submitting evaluation feedback & scoring
 */
import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { apiClient } from "@/lib/api-client"
import type {
  InterviewItem,
  InterviewType,
  ScheduleInterviewPayload,
  SubmitFeedbackPayload,
} from "../types/interview.types"
import {
  X,
  Calendar,
  Clock,
  Video,
  Star,
  CheckCircle2,
  Building2,
  User,
  FileText,
  Loader2,
  MapPin,
} from "lucide-react"
import toast from "react-hot-toast"

interface StandardizedInterviewModalProps {
  isOpen: boolean
  mode: "view" | "schedule" | "feedback"
  interview?: InterviewItem | null
  candidateId?: number
  candidateName?: string
  companyId?: number
  universityId?: number
  jobId?: number
  onClose: () => void
  onScheduled?: (newInterview: InterviewItem) => void
  onFeedbackSubmitted?: (updatedInterview: InterviewItem) => void
  onScheduleSubmit?: (payload: ScheduleInterviewPayload) => Promise<void>
  onFeedbackSubmit?: (interviewId: number, payload: SubmitFeedbackPayload) => Promise<void>
}

export function StandardizedInterviewModal({
  isOpen,
  mode,
  interview,
  candidateId,
  candidateName,
  companyId,
  jobId,
  onClose,
  onScheduleSubmit,
  onFeedbackSubmit,
}: StandardizedInterviewModalProps) {
  const { language } = useTranslation()
  const isAr = language === "ar"
  const L = (ar: string, en: string) => (isAr ? ar : en)

  // Scheduling Form State
  const [title, setTitle] = useState(
    interview?.title || (candidateName ? `مقابلة تقنية مع ${candidateName}` : "مقابلة تقنية تخصصية")
  )
  const [interviewType, setInterviewType] = useState<InterviewType>(
    interview?.interview_type || "job_technical"
  )
  const [scheduledDate, setScheduledDate] = useState(
    new Date().toISOString().slice(0, 10)
  )
  const [scheduledTime, setScheduledTime] = useState("11:00")
  const [durationMinutes, setDurationMinutes] = useState(45)
  const [meetingType, setMeetingType] = useState<"in_person" | "virtual">(
    interview?.meeting_type || "virtual"
  )
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | undefined>(
    candidateId || interview?.candidate_id || undefined
  )
  const [candidateSearch, setCandidateSearch] = useState("")
  const [candidateOptions, setCandidateOptions] = useState<
    Array<{ id: number; name: string; email: string; specialty: string }>
  >([])
  const [locationAddress, setLocationAddress] = useState(
    interview?.location || "الرياض - طريق الملك فهد، مقر الشركة، قاعة المقابلات (A)"
  )
  const [interviewerName, setInterviewerName] = useState("")
  const [interviewerTitle, setInterviewerTitle] = useState("")
  const [notes, setNotes] = useState("")

  // Feedback Form State
  const [rating, setRating] = useState<number>(interview?.rating || 5)
  const [feedbackNotes, setFeedbackNotes] = useState(interview?.feedback_notes || "")

  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen || mode !== "schedule" || candidateId) return
    let active = true
    const timer = setTimeout(async () => {
      try {
        const { data } = await apiClient.get("/api/v1/interviews/candidates-lookup", {
          params: candidateSearch.trim() ? { q: candidateSearch.trim() } : {},
        })
        if (active && data?.candidates) {
          setCandidateOptions(data.candidates)
          if (!selectedCandidateId && data.candidates.length > 0) {
            setSelectedCandidateId(data.candidates[0].id)
          }
        }
      } catch {
        // Ignore lookup failures
      }
    }, 150)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [isOpen, mode, candidateId, candidateSearch, selectedCandidateId])

  if (!isOpen) return null

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error(L("يرجى إدخال عنوان المقابلة", "Please enter interview title"))
      return
    }

    try {
      setIsSubmitting(true)
      const scheduledAt = `${scheduledDate} ${scheduledTime}:00`
      const payload: ScheduleInterviewPayload = {
        title,
        interview_type: interviewType,
        candidate_id: candidateId || selectedCandidateId || interview?.candidate_id || undefined,
        company_id: companyId || interview?.company_id || undefined,
        job_id: jobId || interview?.job_id || undefined,
        scheduled_at: scheduledAt,
        duration_minutes: durationMinutes,
        meeting_type: meetingType,
        location: meetingType === "in_person" ? locationAddress : "منصة فائدة - غرفة الاجتماعات المباشرة بالموقع",
        interviewer_name: interviewerName || undefined,
        interviewer_title: interviewerTitle || undefined,
        candidate_notes: notes || undefined,
      }

      if (onScheduleSubmit) {
        await onScheduleSubmit(payload)
      }
      toast.success(L("تم جدولة المقابلة بنجاح!", "Interview scheduled successfully!"))
      onClose()
    } catch {
      toast.error(L("فشل في جدولة المقابلة", "Failed to schedule interview"))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!interview) return

    try {
      setIsSubmitting(true)
      const payload: SubmitFeedbackPayload = {
        rating,
        feedback_notes: feedbackNotes,
        status: "completed",
      }

      if (onFeedbackSubmit) {
        await onFeedbackSubmit(interview.id, payload)
      }
      toast.success(L("تم تسجيل التقييم والنتيجة بنجاح!", "Feedback submitted successfully!"))
      onClose()
    } catch {
      toast.error(L("فشل في تسجيل التقييم", "Failed to submit feedback"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] bg-gradient-to-b from-[#0c182c] via-[#081220] to-[#040914] border border-white/15 p-6 sm:p-8 text-white shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* ── MODE: VIEW DETAILS ── */}
        {mode === "view" && interview && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-sky-500/15 border border-sky-500/30">
                <Video className="w-6 h-6 text-sky-400" />
              </div>
              <div>
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                  {isAr ? interview.interview_type_label.ar : interview.interview_type_label.en}
                </span>
                <h2 className="text-xl font-bold text-white">{interview.title}</h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <span className="block text-slate-400">{L("التاريخ والوقت", "Date & Time")}</span>
                  <span className="font-bold text-white">
                    {interview.scheduled_date_str} • {interview.scheduled_time_str}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <span className="block text-slate-400">{L("المدة", "Duration")}</span>
                  <span className="font-bold text-white">
                    {interview.duration_minutes} {L("دقيقة (توقيت مكة)", "minutes (AST)")}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center gap-2.5">
                <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="block text-slate-400">{L("الجهة المنظمة", "Host Entity")}</span>
                  <span className="font-bold text-white truncate">{interview.company_name}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center gap-2.5">
                <User className="w-4 h-4 text-purple-400 shrink-0" />
                <div>
                  <span className="block text-slate-400">{L("المُقيّم / المحاور", "Interviewer")}</span>
                  <span className="font-bold text-white truncate">
                    {interview.interviewer_name} ({interview.interviewer_title})
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center gap-2.5 sm:col-span-2">
                {interview.meeting_type === "in_person" ? (
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <Video className="w-4 h-4 text-sky-400 shrink-0" />
                )}
                <div>
                  <span className="block text-slate-400">
                    {interview.meeting_type === "in_person"
                      ? L("موقع المقابلة الحضورية", "In-Person Interview Venue")
                      : L("صيغة المقابلة", "Interview Mode")}
                  </span>
                  <span className="font-bold text-white">
                    {interview.meeting_type === "in_person"
                      ? `${L("حضوري:", "In-Person:")} ${interview.location || L("مقر الشركة", "Company Office")}`
                      : L("مقابلة فيديو عبر الموقع", "On-Site Live Video Interview")}
                  </span>
                </div>
              </div>
            </div>

            {/* Preparation Notes */}
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-400" />
                {L("ملاحظات الجلسة والإرشادات المهنية", "Session Guidance & Notes")}
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                {interview.candidate_notes ||
                  L(
                    "يُرجى التأكد من استقرار اتصال الإنترنت، وتجهيز سابقة الأعمال والمشاريع البرمجية قبل موعد المقابلة بـ 5 دقائق.",
                    "Please ensure stable connectivity and have your projects and portfolio ready 5 minutes prior to the session."
                  )}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
              {interview.meeting_type !== "in_person" && (
                <Link
                  to={
                    interview.meeting_link && interview.meeting_link.startsWith("/meeting/")
                      ? interview.meeting_link
                      : `/meeting/fae-${interview.id}`
                  }
                  onClick={onClose}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm shadow-xl shadow-sky-500/25 transition-all"
                >
                  <Video className="w-4 h-4" />
                  <span>{L("دخول غرفة الاجتماع بالموقع الآن", "Join On-Site Meeting Room")}</span>
                </Link>
              )}
              <button
                onClick={onClose}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors"
              >
                {L("إغلاق", "Close")}
              </button>
            </div>
          </div>
        )}

        {/* ── MODE: SCHEDULE INTERVIEW ── */}
        {mode === "schedule" && (
          <form onSubmit={handleSchedule} className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-sky-500/15 border border-sky-500/30">
                <Calendar className="w-6 h-6 text-sky-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {L("جدولة مقابلة شخصية موحدة", "Schedule Standardized Interview")}
                </h2>
                <p className="text-xs text-slate-400">
                  {candidateName
                    ? `${L("تحديد موعد جلسة تقييم مع المرشح:", "Interview session with:")} ${candidateName}`
                    : L("تنسيق موعد جلسة تقييم مهنية مباشرة", "Coordinate verified candidate assessment session")}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {!candidateId && (
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-white">
                      {L("اختيار الطالب / المرشح للمقابلة *", "Select Student / Candidate *")}
                    </label>
                    <span className="text-[10px] text-emerald-300 font-semibold">
                      {L("يصل إشعار ورسالة للطالب تلقائياً", "Auto-notifies Student 🔔")}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                    placeholder={L("ابحث بالاسم أو البريد الإلكتروني...", "Search student by name or email...")}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                  <select
                    value={selectedCandidateId ?? ""}
                    onChange={(e) => setSelectedCandidateId(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-sky-500"
                  >
                    <option value="">{L("-- اختر الطالب --", "-- Select Candidate --")}</option>
                    {candidateOptions.map((cand) => (
                      <option key={cand.id} value={cand.id}>
                        {cand.name} ({cand.email}){cand.specialty ? ` — ${cand.specialty}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {L("عنوان المقابلة", "Interview Title")}
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-sky-500 focus:outline-none text-white text-sm"
                  placeholder={L("مثال: مقابلة فنية أولى - مطور برمجيات", "e.g. Technical Interview - Software Developer")}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("نوع المقابلة", "Interview Type")}
                  </label>
                  <select
                    value={interviewType}
                    onChange={(e) => setInterviewType(e.target.value as InterviewType)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 focus:border-sky-500 text-white text-sm"
                  >
                    <option value="job_technical">{L("مقابلة تقنية تخصصية", "Technical Assessment")}</option>
                    <option value="job_hr">{L("مقابلة موارد بشرية", "HR Screening")}</option>
                    <option value="coop_evaluation">{L("تقييم تدريب تعاوني", "Co-op Supervision")}</option>
                    <option value="incubator_pitch">{L("عرض لحاضنة الأعمال", "Incubator Pitch")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("المدة الزمنية (بالدقائق)", "Duration (Minutes)")}
                  </label>
                  <input
                    type="number"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    min={15}
                    max={120}
                    step={15}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-sky-500 text-white text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("التاريخ المجدول", "Date")}
                  </label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-sky-500 text-white text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("الوقت المحدد", "Time (AST)")}
                  </label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-sky-500 text-white text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("اسم المُقيّم / المحاور", "Interviewer Name")}
                  </label>
                  <input
                    type="text"
                    value={interviewerName}
                    onChange={(e) => setInterviewerName(e.target.value)}
                    placeholder={L("مثال: م. طارق العلي", "e.g. Eng. Tariq Al-Ali")}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-sky-500 text-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("المنصب الوظيفي للمُقيّم", "Interviewer Title")}
                  </label>
                  <input
                    type="text"
                    value={interviewerTitle}
                    onChange={(e) => setInterviewerTitle(e.target.value)}
                    placeholder={L("مثال: كبير مهندسي الحلول", "e.g. Lead Solutions Architect")}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-sky-500 text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {L("طريقة إجراء المقابلة", "Interview Format")}
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMeetingType("in_person")}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      meetingType === "in_person"
                        ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                        : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    <MapPin className="w-4 h-4" />
                    <span>{L("مقابلة حضورية (في المقر)", "In-Person (On-Site)")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMeetingType("virtual")}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      meetingType === "virtual"
                        ? "bg-sky-500/20 border-sky-500/50 text-sky-300"
                        : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>{L("مقابلة فيديو عبر الموقع", "Virtual / Video Room")}</span>
                  </button>
                </div>
              </div>

              {meetingType === "in_person" ? (
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("عنوان وموقع المقابلة الحضورية", "Physical Venue & Room Address")}
                  </label>
                  <input
                    type="text"
                    value={locationAddress}
                    onChange={(e) => setLocationAddress(e.target.value)}
                    required
                    placeholder={L("المدينة، الحي، اسم المبنى، رقم القاعة...", "City, District, Building, Room #...")}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-amber-500/30 focus:border-amber-400 text-white text-sm"
                  />
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/25 flex items-start gap-3">
                  <Video className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold text-white">
                      {L("غرفة اجتماع مستقلة داخل الموقع تلقائياً", "Auto-Generated On-Site Meeting Room")}
                    </p>
                    <p className="text-slate-300 mt-0.5 leading-relaxed">
                      {L(
                        "يتم إنشاء غرفة فيديو ومحادثة مباشرة داخل المنصة (/meeting/...) بدون الحاجة إلى Google Meet أو أي رابط خارجي.",
                        "An independent live video & chat room (/meeting/...) is created directly on our website — no Google Meet or external links required."
                      )}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {L("ملاحظات مسبقة للمرشح", "Pre-session Candidate Notes")}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder={L("مثال: يرجى استعراض مشروع التخرج والنماذج السابقة...", "Notes for candidate preparation...")}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-sky-500 text-white text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-white/10">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm shadow-xl shadow-sky-500/25 disabled:opacity-50 transition-all"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>{L("تأكيد وحفظ موعد المقابلة", "Confirm & Schedule Interview")}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors"
              >
                {L("إلغاء", "Cancel")}
              </button>
            </div>
          </form>
        )}

        {/* ── MODE: SUBMIT FEEDBACK ── */}
        {mode === "feedback" && interview && (
          <form onSubmit={handleFeedback} className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30">
                <Star className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">
                  {L("تقييم المقابلة الشخصية وإصدار النتيجة", "Submit Interview Evaluation")}
                </h2>
                <p className="text-xs text-slate-400">
                  {interview.candidate_name} • {interview.title}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">
                  {L("التقييم العام (من 1 إلى 5 نجوم)", "Overall Rating (1 to 5 Stars)")}
                </label>
                <div className="flex items-center gap-2 p-3 rounded-2xl bg-white/5 border border-white/10 w-fit">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-600 hover:text-amber-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ms-2 text-sm font-bold text-amber-400 font-mono">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {L("ملاحظات التقييم والقرار المهني", "Evaluation Notes & Hiring Recommendation")}
                </label>
                <textarea
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  rows={4}
                  required
                  placeholder={L("سجل نقاط القوة، مجالات التحسين، والتوصية النهائية...", "Record candidate strengths, technical depth, and final recommendation...")}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-emerald-500 text-white text-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-white/10">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-500/25 disabled:opacity-50 transition-all"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>{L("اعتماد النتيجة وإكمال المقابلة", "Save Evaluation & Complete")}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors"
              >
                {L("إلغاء", "Cancel")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
