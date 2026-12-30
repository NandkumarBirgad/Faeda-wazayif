/**
 * features/interviews/components/StandardizedInterviewCard.tsx
 *
 * Unified card component representing a scheduled or completed personal interview.
 * Standardized across Candidate, Company, University, and Incubator roles.
 */
import { Link } from "react-router-dom"
import { useTranslation } from "@/i18n"
import type { InterviewItem } from "../types/interview.types"
import {
  Video,
  Calendar,
  Clock,
  User,
  Building2,
  GraduationCap,
  Rocket,
  CheckCircle2,
  XCircle,
  Star,
  MessageSquare,
  Sparkles,
  MapPin,
} from "lucide-react"

interface StandardizedInterviewCardProps {
  interview: InterviewItem
  userRole?: "candidate" | "company" | "university" | "admin"
  onOpenDetails: (interview: InterviewItem) => void
  onOpenFeedback?: (interview: InterviewItem) => void
  onReschedule?: (interview: InterviewItem) => void
}

export function StandardizedInterviewCard({
  interview,
  userRole = "candidate",
  onOpenDetails,
  onOpenFeedback,
  onReschedule,
}: StandardizedInterviewCardProps) {
  const { language } = useTranslation()
  const isAr = language === "ar"

  const L = (ar: string, en: string) => (isAr ? ar : en)

  const getTypeIcon = () => {
    switch (interview.interview_type) {
      case "job_technical":
        return <Video className="w-4 h-4 text-sky-400" />
      case "job_hr":
        return <User className="w-4 h-4 text-emerald-400" />
      case "coop_evaluation":
        return <GraduationCap className="w-4 h-4 text-purple-400" />
      case "incubator_pitch":
        return <Rocket className="w-4 h-4 text-amber-400" />
      default:
        return <Video className="w-4 h-4 text-sky-400" />
    }
  }

  const isPastDue = Boolean(
    interview.is_past_due ||
      (interview.status === "scheduled" &&
        interview.scheduled_at &&
        new Date(interview.scheduled_at).getTime() < Date.now())
  )

  const getStatusBadge = () => {
    if (isPastDue) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 border border-amber-500/35 text-amber-300">
          <Clock className="w-3.5 h-3.5" />
          {L("انتهى موعدها · بانتظار التقييم", "Past Due · Pending Review")}
        </span>
      )
    }
    switch (interview.status) {
      case "scheduled":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/15 border border-sky-500/30 text-sky-300">
            <Clock className="w-3.5 h-3.5 animate-pulse" />
            {isAr ? interview.status_label.ar : interview.status_label.en}
          </span>
        )
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isAr ? interview.status_label.ar : interview.status_label.en}
          </span>
        )
      case "rescheduled":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300">
            <Clock className="w-3.5 h-3.5" />
            {isAr ? interview.status_label.ar : interview.status_label.en}
          </span>
        )
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/15 border border-rose-500/30 text-rose-300">
            <XCircle className="w-3.5 h-3.5" />
            {isAr ? interview.status_label.ar : interview.status_label.en}
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-500/15 border border-slate-500/30 text-slate-300">
            {interview.status}
          </span>
        )
    }
  }

  return (
    <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#0b1626]/95 via-[#08101e]/90 to-[#040812]/95 border border-white/10 hover:border-sky-500/40 backdrop-blur-xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-sky-500/10 group">
      {/* Ambient Accent Light */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-sky-500/5 rounded-full blur-[45px] pointer-events-none group-hover:bg-sky-500/10 transition-colors" />

      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-slate-800/80 border border-white/10 shadow-sm">
            {getTypeIcon()}
          </div>
          <span className="text-xs font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-lg bg-white/5 border border-white/10 text-slate-300">
            {isAr ? interview.interview_type_label.ar : interview.interview_type_label.en}
          </span>
        </div>
        {getStatusBadge()}
      </div>

      {/* Interview Title */}
      <h3 className="text-lg font-bold text-white mb-3 group-hover:text-sky-300 transition-colors">
        {interview.title}
      </h3>

      {/* Interview Metadata Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5 text-xs text-slate-300">
        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
          <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
          <span className="font-medium">
            {interview.scheduled_date_str} • {interview.scheduled_time_str}
          </span>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
          <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            {interview.duration_minutes} {L("دقيقة", "minutes")} (AST)
          </span>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
          <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="truncate">
            {interview.company_name}
            {interview.university_name ? ` • ${interview.university_name}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
          <User className="w-4 h-4 text-purple-400 shrink-0" />
          <span className="truncate">
            {userRole === "candidate"
              ? `${interview.interviewer_name} (${interview.interviewer_title})`
              : `${interview.candidate_name}`}
          </span>
        </div>

        <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5 sm:col-span-2">
          {interview.meeting_type === "in_person" ? (
            <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <Video className="w-4 h-4 text-sky-400 shrink-0" />
          )}
          <span className="truncate font-semibold">
            {interview.meeting_type === "in_person"
              ? `${L("حضوري:", "In-Person:")} ${interview.location || L("مقر الجهة", "On-Site Office")}`
              : L("مقابلة أونلاين عبر الموقع", "Virtual Interview on Site")}
          </span>
        </div>
      </div>

      {/* Rating & Feedback Banner if completed */}
      {interview.status === "completed" && interview.rating && (
        <div className="mb-5 p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-bold text-emerald-300 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {L("تقييم المقابلة والنتيجة المعتمدة", "Interview Evaluation & Score")}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3.5 h-3.5 ${
                    star <= (interview.rating || 0)
                      ? "text-amber-400 fill-amber-400"
                      : "text-slate-600"
                  }`}
                />
              ))}
            </div>
          </div>
          {interview.feedback_notes && (
            <p className="text-xs text-slate-300 line-clamp-2 italic">
              "{interview.feedback_notes}"
            </p>
          )}
        </div>
      )}

      {/* Action Buttons Row */}
      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
        {interview.meeting_type !== "in_person" && interview.status === "scheduled" && !isPastDue && (
          <Link
            to={
              interview.meeting_link && interview.meeting_link.startsWith("/meeting/")
                ? interview.meeting_link
                : `/meeting/fae-${interview.id}`
            }
            className="flex-1 min-w-[165px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs whitespace-nowrap shadow-lg shadow-sky-500/20 transition-all hover:scale-[1.01] active:scale-95"
          >
            <Video className="w-3.5 h-3.5 shrink-0" />
            <span>{L("دخول غرفة الاجتماع", "Join Meeting")}</span>
          </Link>
        )}

        <Link
          to={
            userRole === "company"
              ? `/company/interviews/${interview.id}/report`
              : userRole === "admin"
              ? `/admin/interviews/${interview.id}/report`
              : userRole === "candidate"
              ? `/candidate/interviews/${interview.id}/report`
              : `/interviews/${interview.id}/report`
          }
          className="px-3 py-2.5 rounded-xl bg-[#2F6BF0]/15 hover:bg-[#2F6BF0]/25 border border-[#2F6BF0]/35 text-[#8FB4FF] hover:text-white text-xs font-bold whitespace-nowrap transition-colors shrink-0"
        >
          {L("محضر المقابلة", "Report")}
        </Link>

        <button
          onClick={() => onOpenDetails(interview)}
          className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-medium whitespace-nowrap transition-colors shrink-0"
        >
          {L("تفاصيل المقابلة", "Details")}
        </button>

        {userRole !== "candidate" && (interview.status === "scheduled" || isPastDue) && onOpenFeedback && (
          <button
            onClick={() => onOpenFeedback(interview)}
            className="px-3 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-bold whitespace-nowrap transition-colors inline-flex items-center gap-1.5 shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
            <span>{L("تقييم ونتيجة", "Evaluate")}</span>
          </button>
        )}

        {interview.status === "scheduled" && onReschedule && (
          <button
            onClick={() => onReschedule(interview)}
            className="px-3 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs whitespace-nowrap transition-colors shrink-0"
          >
            {L("تعديل الموعد", "Reschedule")}
          </button>
        )}
      </div>
    </div>
  )
}
