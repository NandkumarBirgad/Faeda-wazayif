/**
 * CandidateApplicationDetailPage.tsx — Detailed view of a submitted application with real timeline and snapshot.
 */
import { useParams, Link } from "react-router-dom"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { useCandidateApplicationDetail } from "../hooks/useCandidateApplicationDetail"
import { ApplicationStatusTimeline } from "../components/applications/ApplicationStatusTimeline"
import { candidateService } from "../services/candidate.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import {
  Building2,
  Clock,
  Briefcase,
  AlertCircle,
  User,
  GraduationCap,
  ShieldCheck,
  Download,
  MessageSquare,
} from "lucide-react"

export function CandidateApplicationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { isRTL } = useTranslation()

  const { application, isLoading, isError } = useCandidateApplicationDetail(id)

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12 animate-pulse" dir={isRTL ? "rtl" : "ltr"}>
        <div className="h-44 rounded-2xl bg-[#0B1E42]/80 border border-[#1E3B75]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 h-80 rounded-2xl bg-[#0B1E42]/70 border border-[#1E3B75]" />
          <div className="lg:col-span-5 h-80 rounded-2xl bg-[#0B1E42]/70 border border-[#1E3B75]" />
        </div>
      </div>
    )
  }

  if (isError || !application) {
    return (
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-12 text-center space-y-4" dir={isRTL ? "rtl" : "ltr"}>
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-white font-heading">
          {isRTL ? "طلب التقديم غير موجود" : "Application Not Found"}
        </h2>
        <p className="text-xs text-[#A9BCDC] max-w-sm mx-auto">
          {isRTL ? "لم يتم العثور على تفاصيل هذا الطلب أو ليس لديك صلاحية الوصول إليه." : "Could not find application details or unauthorized."}
        </p>
        <Link
          to={ROUTES.CANDIDATE.APPLICATIONS}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2F6BF0] text-white text-xs font-bold hover:bg-[#2559D4] transition-colors"
        >
          {isRTL ? "العودة لقائمة الطلبات" : "Back to Applications"}
        </Link>
      </div>
    )
  }

  const companyLogo = candidateService.getImageUrl(application.company.logoUrl || undefined)
  const snapshot = application.candidateSnapshot

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* Breadcrumb row */}
      <div className="flex items-center gap-2 text-xs text-[#A9BCDC]">
        <Link to={ROUTES.CANDIDATE.ROOT} className="hover:text-white transition-colors">
          {isRTL ? "لوحة التحكم" : "Dashboard"}
        </Link>
        <span>/</span>
        <Link to={ROUTES.CANDIDATE.APPLICATIONS} className="hover:text-white transition-colors">
          {isRTL ? "طلبات التقديم" : "Applications"}
        </Link>
        <span>/</span>
        <span className="text-[#D7E3F8] font-medium truncate max-w-xs">
          {application.job?.title || `طلب #${application.id}`}
        </span>
      </div>

      {/* Hero Header Card */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-6 min-w-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] font-bold overflow-hidden shrink-0 shadow-lg">
              {companyLogo ? (
                <img
                  src={companyLogo}
                  alt={application.company.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-8 h-8 text-[#8FB4FF]" />
              )}
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-semibold text-[#D7E3F8]">
                  {application.company.name}
                </span>
                {application.company.isVerified && (
                  <ShieldCheck className="w-4 h-4 text-[#8FB4FF] shrink-0" />
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
                {application.job?.title || (isRTL ? "وظيفة شاغرة" : "Job Application")}
              </h1>

              <div className="flex items-center gap-3 text-xs text-[#A9BCDC] pt-1">
                {application.appliedAt && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {isRTL ? "تاريخ التقديم:" : "Applied:"}{" "}
                      {new Date(application.appliedAt).toLocaleDateString(isRTL ? "ar-SA" : "en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto flex-wrap">
            {application.company?.id && (
              <Link
                to={`${ROUTES.CANDIDATE.CHAT}?new=true&type=CANDIDATE_COMPANY&targetId=${application.company.id}&contextType=job_application&contextId=${application.id}&subject=${encodeURIComponent(application.job?.title || 'طلب توظيف')}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold shadow-lg shadow-[#2F6BF0]/25 transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{isRTL ? "مراسلة المنشأة" : "Contact Employer"}</span>
              </Link>
            )}
            {application.job?.id && (
              <Link
                to={ROUTES.CANDIDATE.JOB_DETAIL(application.job.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#091936] hover:border-[#2F6BF0] text-[#D7E3F8] text-xs font-semibold border border-[#1E3B75] transition-colors"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>{isRTL ? "عرض الإعلان" : "View Job Post"}</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Content Grid: Left Timeline + Right Candidate Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7-Cols: Real Status Progression Timeline */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 sm:p-7 shadow-xl space-y-6">
            <h2 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              {isRTL ? "مراحل طلب التوظيف" : "Application Status Timeline"}
            </h2>

            <ApplicationStatusTimeline timeline={application.timeline} />

            {/* Recruiter Note if any */}
            {application.note && (
              <div className="p-4 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-1">
                <span className="text-xs font-bold text-[#D7E3F8] block">
                  {isRTL ? "ملاحظة مسؤول التوظيف:" : "Recruiter Note:"}
                </span>
                <p className="text-xs text-[#A9BCDC] leading-relaxed">{application.note}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right 5-Cols: Candidate Profile Snapshot at Submission */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 sm:p-7 shadow-xl space-y-4">
            <h2 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              {isRTL ? "ملف المرشح وقت التقديم" : "Submitted Candidate Snapshot"}
            </h2>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-[#D7E3F8] py-1 border-b border-[#1E3B75]">
                <span className="text-[#A9BCDC] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#8FB4FF]" />
                  <span>{isRTL ? "الاسم:" : "Name:"}</span>
                </span>
                <span className="font-semibold text-white">{snapshot?.name}</span>
              </div>

              <div className="flex items-center justify-between text-[#D7E3F8] py-1 border-b border-[#1E3B75]">
                <span className="text-[#A9BCDC] flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isRTL ? "المؤهل العلمي:" : "Education:"}</span>
                </span>
                <span className="font-semibold text-[#D7E3F8]">{snapshot?.education || "—"}</span>
              </div>

              {/* Snapshot Skills */}
              {snapshot?.skills && snapshot.skills.length > 0 && (
                <div className="space-y-2 pt-1">
                  <span className="text-[#A9BCDC] block">{isRTL ? "المهارات المرفقة:" : "Attached Skills:"}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {snapshot.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-[#091936] text-[#D7E3F8] border border-[#1E3B75]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* CV File */}
              {snapshot?.cvFile && (
                <div className="pt-3">
                  <a
                    href={candidateService.getCVDownloadUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-[#D7E3F8] text-xs font-semibold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[#8FB4FF]" />
                    <span>{isRTL ? "تحميل السيرة الذاتية (CV)" : "Download Attached CV"}</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: isRTL ? "طلبات التقديم" : "Applications", description: isRTL ? "العودة لقائمة الطلبات" : "Back to applications", to: ROUTES.CANDIDATE.APPLICATIONS },
          { title: isRTL ? "المقابلات" : "Interviews", description: isRTL ? "متابعة مقابلاتك القادمة" : "Upcoming interviews", to: ROUTES.CANDIDATE.INTERVIEWS },
          { title: isRTL ? "الدردشة" : "Chat", description: isRTL ? "تواصل مع المنشأة" : "Message the employer", to: ROUTES.CANDIDATE.CHAT },
        ]}
      />
    </div>
  )
}
