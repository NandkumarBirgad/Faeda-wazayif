import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  Video,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Palette,
  Code2,
  Send,
  Loader2,
  Users,
  Image,
  Zap,
  MessageSquare,
  FileText,
  Download,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { useAuthStore } from "@/store/auth.store"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { INTERVIEW_TRACKS, videoInterviewService } from "../services/video-interview.service"
import type { SpecializedTrack, VideoAssessmentResult } from "../types/video-interview.types"
import { VideoRecordingStudio } from "../components/VideoRecordingStudio"
import { SimulatedMCQSection } from "../components/SimulatedMCQSection"
import { OptionalWrittenSection } from "../components/OptionalWrittenSection"
import { AssessmentResultModal } from "../components/AssessmentResultModal"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { INTERVIEW_PREP_DEMO } from "@/mocks/interviewsDemo"
import { interviewService } from "@/features/interviews/services/interview.service"
import toast from "react-hot-toast"

export function CandidateVideoInterviewPage() {
  const { tl, isRTL, language } = useTrilingual()
  const { user } = useAuthStore()
  const isAr = language === "ar"
  const fmt = (v: string | number) => (isAr ? toArabicIndicDigits(String(v)) : String(v))
  const useDemoMode =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("demo") === "1"

  // Primary view matches PDF p.34 (#30 Interview Preparation); "practice" keeps full 4-step AI recording studio
  const [viewMode, setViewMode] = useState<"prep" | "practice">("prep")
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    members: useDemoMode,
    portfolio: useDemoMode,
    av: false,
    jd: false,
  })
  const [nextInterview, setNextInterview] = useState<any | null>(null)

  useEffect(() => {
    if (useDemoMode) return
    interviewService
      .getInterviews({})
      .then((res: any) => {
        const list = res?.interviews || []
        if (list.length > 0) setNextInterview(list[0])
      })
      .catch(() => {})
  }, [useDemoMode])

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1)
  const [selectedTrack, setSelectedTrack] = useState<SpecializedTrack>(INTERVIEW_TRACKS[0])
  const [recordedDuration, setRecordedDuration] = useState<number>(0)
  const [mcqScore, setMcqScore] = useState<number>(90)
  const [writtenAnswer, setWrittenAnswer] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [assessmentResult, setAssessmentResult] = useState<VideoAssessmentResult | null>(null)

  const handleTrackSelect = (track: SpecializedTrack) => {
    setSelectedTrack(track)
    toast.success(tl(`تم اختيار مسار: ${track.title.ar}`, `Selected track: ${track.title.en}`, `चयनित: ${track.title.en}`))
  }

  const handleNextStep = () => {
    if (currentStep === 2 && recordedDuration === 0) {
      toast.error(tl("يرجى تسجيل الإجابة المرئية (بالفيديو) للمتابعة.", "Please record your video response first.", "कृपया वीडियो रिकॉर्ड करें।"))
      return
    }
    setCurrentStep((prev) => Math.min(4, prev + 1) as any)
  }

  const handleSubmitAssessment = async () => {
    setIsSubmitting(true)
    try {
      const result = await videoInterviewService.submitAssessment({
        trackKey: selectedTrack.key,
        candidateName: user?.name || "المرشح",
        videoDurationSeconds: recordedDuration || 75,
        mcqScore,
        writtenAnswer,
        writtenQuestion: selectedTrack.writtenQuestion.prompt.ar,
      })
      setAssessmentResult(result)
      toast.success(tl("تهانينا! تم احتساب نتائج المقابلة.", "Assessment completed!", "सफलतापूर्वक पूरा हुआ!"))
    } catch {
      toast.error(tl("تعذر تسليم التقييم، يرجى المحاولة لاحقاً.", "Submission error", "त्रुटि"))
    } finally {
      setIsSubmitting(false)
    }
  }

  const readyCount = Object.values(checklist).filter(Boolean).length
  const readyPct = Math.round((readyCount / 4) * 100)
  const ArrowNext = isRTL ? ArrowLeft : ArrowRight
  const ArrowPrev = isRTL ? ArrowRight : ArrowLeft
  const agendaIcons = [Users, Image, Zap, Video, MessageSquare]

  const heroTitle = useDemoMode
    ? INTERVIEW_PREP_DEMO.title
    : nextInterview?.title || "لا توجد مقابلة قادمة مجدولة حالياً"
  const heroSub = useDemoMode
    ? INTERVIEW_PREP_DEMO.subtitle
    : nextInterview
    ? `${nextInterview.scheduled_date_str ? fmt(nextInterview.scheduled_date_str) : ""} · ${fmt(nextInterview.duration_minutes || 45)} دقيقة · عبر منصة فائدة`
    : "يمكنك استخدام قائمة الجاهزية وبنك الأسئلة ومحاكاة الفيديو للاستعداد للمقابلة القادمة."
  const roomLink = nextInterview?.meeting_link?.startsWith("/meeting/")
    ? nextInterview.meeting_link
    : nextInterview?.id
    ? `/meeting/fae-${nextInterview.id}`
    : "/meeting/demo-room"

  return (
    <div className="space-y-5 pb-12 text-start font-sans" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header matching PDF p.34 (#30) */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-bold text-[#A9BCDC]">المقابلات / التحضير</p>
          <h1 className="text-2xl sm:text-3xl font-black text-white">التحضير للمقابلة</h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">محاور الاجتماع وبنك الأسئلة وجاهزية الفريق قبل الدخول</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#1E3B75] bg-[#091936] p-1">
            <button
              type="button"
              onClick={() => setViewMode("prep")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${viewMode === "prep" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"}`}
            >
              التحضير
            </button>
            <button
              type="button"
              onClick={() => setViewMode("practice")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${viewMode === "practice" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"}`}
            >
              محاكاة الفيديو الذكية
            </button>
          </div>
          <Link
            to={nextInterview?.id ? `/candidate/interviews/${nextInterview.id}/report` : "/candidate/interviews"}
            className="rounded-xl border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-white"
          >
            محضر المقابلة
          </Link>
        </div>
      </div>

      {/* 3-Step Pill Stepper matching PDF p.34 */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="flex items-center gap-2.5 rounded-xl bg-[#0E2859] border border-[#2F6BF0]/60 px-4 py-2.5 text-xs font-bold text-white">
          <span className="w-6 h-6 rounded-full bg-[#2F6BF0] flex items-center justify-center text-[11px]">{fmt(1)}</span>
          <span>التحضير</span>
        </div>
        <Link to={roomLink} className="flex items-center gap-2.5 rounded-xl hover:bg-[#091936] px-4 py-2.5 text-xs font-bold text-[#A9BCDC] hover:text-white">
          <span className="w-6 h-6 rounded-full border border-[#244482] flex items-center justify-center text-[11px]">{fmt(2)}</span>
          <span>المقابلة</span>
        </Link>
        <Link to={nextInterview?.id ? `/candidate/interviews/${nextInterview.id}/report` : "/candidate/interviews"} className="flex items-center gap-2.5 rounded-xl hover:bg-[#091936] px-4 py-2.5 text-xs font-bold text-[#A9BCDC] hover:text-white">
          <span className="w-6 h-6 rounded-full border border-[#244482] flex items-center justify-center text-[11px]">{fmt(3)}</span>
          <span>المحضر والنتيجة</span>
        </Link>
      </div>

      {viewMode === "prep" ? (
        <>
          {/* Upcoming Interview Hero Banner */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-12 h-12 rounded-2xl bg-[#2459C7] text-white text-base font-black flex items-center justify-center shrink-0">ش</span>
              <div className="min-w-0">
                <p className="text-[10px] text-[#A9BCDC]">المقابلة القادمة</p>
                <h2 className="text-base sm:text-lg font-black text-white truncate">{heroTitle}</h2>
                <p className="text-[11px] text-[#A9BCDC]">{heroSub}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {useDemoMode && (
                <div className="flex items-center gap-3 text-center">
                  <div><p className="text-xl font-black text-white">{fmt(INTERVIEW_PREP_DEMO.countdown.days)}</p><p className="text-[10px] text-[#A9BCDC]">يوم</p></div>
                  <div><p className="text-xl font-black text-white">{fmt(INTERVIEW_PREP_DEMO.countdown.hours)}</p><p className="text-[10px] text-[#A9BCDC]">ساعة</p></div>
                  <div><p className="text-xl font-black text-white">{fmt(INTERVIEW_PREP_DEMO.countdown.minutes)}</p><p className="text-[10px] text-[#A9BCDC]">دقيقة</p></div>
                </div>
              )}
              <Link to={roomLink} className="rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-bold text-white shadow-md">
                دخول غرفة المقابلة
              </Link>
            </div>
          </section>

          {/* 2-Column Body: Agenda & Questions (8 cols Right) + Readiness, Participants & Docs (4 cols Left) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-4">
              <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                  <span>محاور المقابلة</span>
                </h3>
                <div className="space-y-2.5">
                  {INTERVIEW_PREP_DEMO.agenda.map((ag, idx) => {
                    const Icon = agendaIcons[idx] || Users
                    return (
                      <div key={ag.step} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-xl bg-[#0B1E42] border border-[#244482] flex items-center justify-center text-[#8FB4FF]"><Icon className="w-4 h-4" /></span>
                          <div>
                            <p className="text-xs font-extrabold text-white">{ag.step}. {ag.title}</p>
                            <p className="text-[11px] text-[#A9BCDC]">{ag.desc}</p>
                          </div>
                        </div>
                        <span className="rounded-lg border border-[#244482] bg-[#0B1E42] px-2.5 py-1 text-[10px] font-bold text-[#A9BCDC] shrink-0">{ag.mins}</span>
                      </div>
                    )
                  })}
                </div>
              </section>

              <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                  <span>بنك الأسئلة المقترحة</span>
                </h3>
                <div className="space-y-2.5">
                  {INTERVIEW_PREP_DEMO.questions.map((q) => (
                    <div key={q.text} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-[#0B1E42] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0">
                        <MessageSquare className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <p className="text-xs font-extrabold text-white">{q.text}</p>
                        <p className="text-[10px] text-[#A9BCDC] mt-0.5">{q.topic}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="lg:col-span-4 space-y-4">
              {/* Readiness Checklist */}
              <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                  <span>جاهزية المقابلة</span>
                </h3>
                <div className="space-y-2">
                  {[
                    { key: "members", label: "تأكيد حضور الأعضاء الثلاثة" },
                    { key: "portfolio", label: "مراجعة ملف الأعمال" },
                    { key: "av", label: "اختبار الكاميرا والميكروفون" },
                    { key: "jd", label: "قراءة وصف الوظيفة" },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5 text-xs font-bold text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(checklist[item.key])}
                        onChange={() => setChecklist((p) => ({ ...p, [item.key]: !p[item.key] }))}
                        className="accent-[#2F6BF0] w-4 h-4 rounded"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                    <div className="h-full rounded-full bg-[#2F6BF0] transition-all" style={{ width: `${readyPct}%` }} />
                  </div>
                  <p className="text-[11px] text-[#A9BCDC] font-bold">{fmt(readyPct)}٪ جاهز</p>
                </div>
              </section>

              {/* Participants */}
              <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                  <span>المشاركون</span>
                </h3>
                <div className="space-y-2">
                  {(useDemoMode
                    ? INTERVIEW_PREP_DEMO.participants
                    : [
                        { initial: (user?.name || "أ").charAt(0), name: user?.name || "أنت", role: "المرشح", status: "مؤكد" },
                        ...(nextInterview?.interviewer_name
                          ? [{ initial: String(nextInterview.interviewer_name).charAt(0), name: nextInterview.interviewer_name, role: nextInterview.interviewer_title || "لجنة التقييم", status: "" }]
                          : []),
                      ]
                  ).map((p) => (
                    <div key={`${p.name}-${p.role}`} className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">{p.initial}</span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{p.name}</p>
                          <p className="text-[10px] text-[#A9BCDC] truncate">{p.role}</p>
                        </div>
                      </div>
                      {p.status && <span className="rounded-full bg-[#2F6BF0] px-2.5 py-0.5 text-[10px] font-bold text-white shrink-0">{p.status}</span>}
                    </div>
                  ))}
                </div>
              </section>

              {/* Documents */}
              <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                  <span>مستندات المقابلة</span>
                </h3>
                {useDemoMode ? (
                  <div className="space-y-2">
                    {INTERVIEW_PREP_DEMO.documents.map((doc) => (
                      <div key={doc.name} className="flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2.5 text-xs">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-[#8FB4FF]" />
                          <div><p className="font-bold text-white">{doc.name}</p><p className="text-[10px] text-[#A9BCDC]">{doc.size}</p></div>
                        </div>
                        <Download className="w-3.5 h-3.5 text-[#8FB4FF]" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#7C95BC]">لا توجد مستندات مرفقة لهذه المقابلة بعد.</p>
                )}
              </section>
            </div>
          </div>
        </>
      ) : (
        /* Preserved 4-Step AI Video Recording Studio */
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/95 p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 1, title: "١. المسار التخصصي" },
              { id: 2, title: "٢. المقابلة بالفيديو" },
              { id: 3, title: "٣. محاكاة MCQ" },
              { id: 4, title: "٤. السؤال الكتابي" },
            ].map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setCurrentStep(step.id as any)}
                className={`rounded-xl px-3 py-2 text-xs font-bold border cursor-pointer ${currentStep === step.id ? "border-[#2F6BF0] bg-[#2F6BF0] text-white" : "border-[#1E3B75] bg-[#091936] text-[#A9BCDC]"}`}
              >
                {step.title}
              </button>
            ))}
          </div>

          {currentStep === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {INTERVIEW_TRACKS.map((track) => {
                const active = selectedTrack.key === track.key
                const Icon = track.key === "ui_ux_design" ? Palette : Code2
                return (
                  <button
                    key={track.key}
                    type="button"
                    onClick={() => handleTrackSelect(track)}
                    className={`rounded-2xl border p-5 text-start transition-all cursor-pointer space-y-2 ${active ? "border-[#2F6BF0] bg-[#0E2859]" : "border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0]/60"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-[#0B1E42] border border-[#244482] flex items-center justify-center text-[#8FB4FF]"><Icon className="w-5 h-5" /></span>
                      {active && <span className="rounded-full bg-[#2F6BF0] px-2.5 py-0.5 text-[10px] font-bold text-white flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />محدد</span>}
                    </div>
                    <h3 className="text-sm font-black text-white">{track.title.ar}</h3>
                    <p className="text-xs text-[#A9BCDC]">{track.description.ar}</p>
                  </button>
                )
              })}
            </div>
          )}

          {currentStep === 2 && (
            <VideoRecordingStudio
              questionTitle={selectedTrack.videoQuestion.title.ar}
              questionPrompt={selectedTrack.videoQuestion.prompt.ar}
              hints={selectedTrack.videoQuestion.hints}
              timeLimitSeconds={selectedTrack.videoQuestion.timeLimitSeconds}
              onRecordingComplete={(duration) => setRecordedDuration(duration)}
            />
          )}

          {currentStep === 3 && (
            <SimulatedMCQSection
              questions={selectedTrack.mcqQuestions}
              onScoreCalculated={(score) => setMcqScore(score)}
            />
          )}

          {currentStep === 4 && (
            <OptionalWrittenSection
              question={selectedTrack.writtenQuestion}
              writtenAnswer={writtenAnswer}
              onChangeAnswer={setWrittenAnswer}
            />
          )}

          <div className="flex items-center justify-between pt-4 border-t border-[#1E3B75]">
            <button type="button" disabled={currentStep === 1} onClick={() => setCurrentStep((p) => Math.max(1, p - 1) as any)} className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#091936] px-4 py-2 text-xs font-bold text-white disabled:opacity-40 cursor-pointer">
              <ArrowPrev className="w-3.5 h-3.5" /><span>السابق</span>
            </button>
            {currentStep < 4 ? (
              <button type="button" onClick={handleNextStep} className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] px-5 py-2 text-xs font-bold text-white cursor-pointer">
                <span>التالي</span><ArrowNext className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button type="button" disabled={isSubmitting} onClick={handleSubmitAssessment} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2 text-xs font-bold text-white cursor-pointer">
                {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>تسليم التقييم</span>
              </button>
            )}
          </div>
        </div>
      )}

      {assessmentResult && (
        <AssessmentResultModal result={assessmentResult} onClose={() => setAssessmentResult(null)} />
      )}

      <p className="text-[11px] text-[#A9BCDC]">
        {useDemoMode ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط." : "البيانات المباشرة من سجل مقابلاتك."}
      </p>

      <ContinueJourneyStrip
        items={[
          { title: "غرفة المقابلة", description: "غرفة الانتظار: الانضمام وفحص الكاميرا والميكروفون", to: roomLink },
          { title: "محضر المقابلة", description: "محضر المقابلة والتقييم", to: nextInterview?.id ? `/candidate/interviews/${nextInterview.id}/report` : "/candidate/interviews", accent: "sky" },
          { title: "التقديم كفريق", description: "التقديم على الوظائف كفريق واحد", to: "/candidate/opportunities", accent: "emerald" },
        ]}
      />
    </div>
  )
}
