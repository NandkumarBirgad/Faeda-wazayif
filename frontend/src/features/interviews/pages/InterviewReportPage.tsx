import { useEffect, useState } from "react"
import { Link, useLocation, useParams } from "react-router-dom"
import {
  CheckCircle2,
  Download,
  Loader2,
  Send,
  ShieldCheck,
  Zap,
} from "lucide-react"
import toast from "react-hot-toast"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { interviewService } from "../services/interview.service"
import type { InterviewItem } from "../types/interview.types"
import { INTERVIEW_REPORT_DEMO } from "@/mocks/interviewsDemo"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function InterviewReportPage() {
  const { id } = useParams<{ id: string }>()
  const { pathname } = useLocation()
  const isCompanyRoute = pathname.startsWith("/company")
  const { language, isRTL } = useTranslation()
  const isAr = language === "ar"
  const fmt = (v: string | number) => (isAr ? toArabicIndicDigits(String(v)) : String(v))
  const useDemoMode =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("demo") === "1"

  const [interview, setInterview] = useState<InterviewItem | null>(null)
  const [isLoading, setIsLoading] = useState(!useDemoMode)
  const [errorText, setErrorText] = useState<string | null>(null)

  useEffect(() => {
    if (useDemoMode) {
      setIsLoading(false)
      return
    }
    if (!id || id === "demo") {
      setIsLoading(false)
      return
    }
    let mounted = true
    interviewService
      .getInterviewById(Number(id))
      .then((res: any) => {
        if (!mounted) return
        if (res?.interview) setInterview(res.interview)
        else setErrorText("لم يتم العثور على محضر لهذه المقابلة.")
      })
      .catch(() => {
        if (mounted) setErrorText("تعذر تحميل محضر المقابلة. تحقق من صلاحية الدخول أو رقم المقابلة.")
      })
      .finally(() => {
        if (mounted) setIsLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [id, useDemoMode])

  const isCompanyView = typeof window !== "undefined" && window.location.pathname.startsWith("/company/")
  const reportTitle = useDemoMode
    ? INTERVIEW_REPORT_DEMO.title
    : interview?.title || `محضر مقابلة رقم ${fmt(id || "—")}`
  const reportSub = useDemoMode
    ? INTERVIEW_REPORT_DEMO.subtitle
    : interview
    ? `${interview.job_title ? `الوظيفة: ${interview.job_title} · ` : ""}المدة: ${fmt(interview.duration_minutes || 45)} دقيقة · ${interview.scheduled_date_str ? fmt(interview.scheduled_date_str) : ""}`
    : "الوثيقة الرسمية للمقابلة: الحضور والنتيجة والتوصيات."

  const criteria = useDemoMode
    ? INTERVIEW_REPORT_DEMO.criteria
    : interview?.rating
    ? [
        { label: "التقييم العام المسجل", pct: Math.min(100, Math.round(Number(interview.rating) * 20)) },
      ]
    : []

  const attendees = useDemoMode
    ? INTERVIEW_REPORT_DEMO.attendees
    : interview
    ? [
        { initial: (interview.candidate_name || "م").charAt(0), name: interview.candidate_name || "المرشح", role: "المرشح" },
        { initial: (interview.interviewer_name || "ل").charAt(0), name: interview.interviewer_name || "لجنة التقييم", role: interview.interviewer_title || "ممثل الجهة" },
      ]
    : []

  const handleShare = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(window.location.href)
    toast.success("تم نسخ رابط المحضر للمشاركة.")
  }

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header matching PDF p.36 (#32) */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-[#A9BCDC]">
            <Link to={isCompanyView ? "/company/interviews" : "/candidate/interviews"} className="hover:text-white">المقابلات</Link>
            <span> / محضر المقابلة</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-white">محضر المقابلة</h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">
            الوثيقة الرسمية للمقابلة: الحضور والنتيجة النهائية والتوصيات، صادرة عبر منصة فائدة.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تنزيل المحضر</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>مشاركة مع الفريق</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[#2F6BF0]" /></div>
      ) : errorText && !useDemoMode ? (
        <div className="rounded-2xl border border-rose-500/35 bg-rose-500/10 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-white">{errorText}</p>
          <Link to={isCompanyView ? "/company/interviews" : "/candidate/interviews"} className="inline-block rounded-xl bg-[#2F6BF0] px-4 py-2 text-xs font-bold text-white mt-2">
            العودة للمقابلات
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Right Main Report Column (8/12) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Hero Outcome Banner */}
            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-[#2459C7] text-white text-base font-black flex items-center justify-center shrink-0">ف</span>
                  <div className="min-w-0">
                    <h2 className="text-base font-extrabold text-white truncate">{reportTitle}</h2>
                    <p className="text-[11px] text-[#A9BCDC] truncate">{reportSub}</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#2F6BF0] px-3 py-1 text-[10px] font-bold text-white shrink-0">
                  رقم المحضر: {useDemoMode ? INTERVIEW_REPORT_DEMO.refCode : `M-${fmt(id || "—")}`}
                </span>
              </div>

              <div className="rounded-2xl border border-[#244482] bg-[#091936] p-5 flex items-center justify-center gap-3 text-center">
                <CheckCircle2 className="w-7 h-7 text-[#8FB4FF]" />
                <div>
                  <p className="text-[10px] text-[#A9BCDC]">النتيجة النهائية</p>
                  <p className="text-xl font-black text-white">
                    {useDemoMode
                      ? INTERVIEW_REPORT_DEMO.decision
                      : interview?.status === "completed"
                      ? "مكتملة ومقيّمة"
                      : (interview as any)?.is_past_due
                      ? "انتهى موعدها · بانتظار اعتماد النتيجة"
                      : "بانتظار إجراء المقابلة واعتماد التقييم"}
                  </p>
                  <p className="text-[11px] text-[#A9BCDC] mt-0.5">
                    {useDemoMode
                      ? INTERVIEW_REPORT_DEMO.decisionSummary
                      : interview?.rating
                      ? `التقييم المسجل: ${fmt(interview.rating)} / ${fmt(5)}`
                      : "لم تُسجّل درجات التقييم بعد."}
                  </p>
                </div>
              </div>
            </section>

            {/* Evaluation Criteria */}
            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>معايير التقييم</span>
              </h3>
              {criteria.length === 0 ? (
                <p className="text-xs text-[#7C95BC]">لم تُسجّل معايير تقييم لهذه المقابلة في قاعدة البيانات بعد.</p>
              ) : (
                <div className="space-y-3">
                  {criteria.map((c) => (
                    <div key={c.label} className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{c.label}</span>
                        <span className="text-[#8FB4FF] font-extrabold tabular-nums">{fmt(c.pct)}٪</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                        <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${c.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recommendations */}
            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>التوصيات</span>
              </h3>
              {useDemoMode ? (
                <div className="space-y-2">
                  {INTERVIEW_REPORT_DEMO.recommendations.map((rec) => (
                    <div key={rec} className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2.5 text-xs font-bold text-white">
                      <Zap className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#D7E3F8] leading-relaxed">
                  {interview?.feedback_notes || "لا توجد توصيات مسجلة بعد."}
                </p>
              )}
            </section>

            {/* Interview Flow / Agenda */}
            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>سير المقابلة</span>
              </h3>
              <div className="space-y-2">
                {INTERVIEW_REPORT_DEMO.agenda.map((ag) => (
                  <div key={ag.label} className="flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2.5 text-xs">
                    <span className="font-bold text-white">• {ag.label}</span>
                    <span className="rounded-lg border border-[#244482] bg-[#0B1E42] px-2.5 py-0.5 text-[10px] font-bold text-[#A9BCDC]">{ag.mins}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Left Sidebar (4/12): Attendees + Committee Notes + Verification */}
          <div className="lg:col-span-4 space-y-4">
            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>الحضور</span>
              </h3>
              {attendees.length === 0 ? (
                <p className="text-xs text-[#7C95BC]">لا يوجد سجل حضور.</p>
              ) : (
                <div className="space-y-2">
                  {attendees.map((a) => (
                    <div key={`${a.name}-${a.role}`} className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5">
                      <span className="w-8 h-8 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">{a.initial}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{a.name}</p>
                        <p className="text-[10px] text-[#A9BCDC] truncate">{a.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>ملاحظات اللجنة</span>
              </h3>
              <p className="text-xs text-[#D7E3F8] leading-relaxed">
                {useDemoMode
                  ? INTERVIEW_REPORT_DEMO.committeeNote
                  : interview?.feedback_notes || "لا توجد ملاحظات مسجلة من اللجنة بعد."}
              </p>
            </section>

            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-2.5">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>التوثيق</span>
              </h3>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#244482] bg-[#091936] px-3 py-1.5 text-[11px] font-bold text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>صدر عبر منصة وظائف فائدة</span>
              </div>
              <p className="text-[10px] text-[#A9BCDC]">يحفظ المحضر في ملف الفريق وملف الشركة.</p>
            </section>
          </div>
        </div>
      )}

      <p className="text-[11px] text-[#A9BCDC]">
        {useDemoMode ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط." : "البيانات مباشرة من سجل المقابلة في قاعدة البيانات."}
      </p>

      <ContinueJourneyStrip
        items={
          isCompanyRoute
            ? [
                { title: "لوحة الشركة", description: "مؤشرات التوظيف والطلبات والمقابلات", to: "/company/dashboard" },
                { title: "استقطاب الفرق", description: "استقطاب الفرق للشركات", to: "/company/teams", accent: "sky" },
                { title: "نشر وظيفة جماعية", description: "نشر وظيفة جماعية موجهة للفرق", to: "/company/jobs/publish-team", accent: "emerald" },
              ]
            : [
                { title: "التقديم كفريق", description: "التقديم على الوظائف كفريق واحد", to: "/candidate/jobs" },
                { title: "فرق العمل", description: "إدارة فريقك وأعضائه ومهامه", to: "/candidate/teams", accent: "sky" },
                { title: "لوحة الباحث", description: "العودة إلى لوحة الباحث عن عمل", to: "/candidate/dashboard", accent: "emerald" },
              ]
        }
      />
    </div>
  )
}
