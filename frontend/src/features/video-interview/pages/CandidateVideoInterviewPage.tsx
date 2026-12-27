import { useState } from "react"
import {
  Video,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Palette,
  Code2,
  Send,
  Loader2,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { useAuthStore } from "@/store/auth.store"
import { INTERVIEW_TRACKS, videoInterviewService } from "../services/video-interview.service"
import type { SpecializedTrack, VideoAssessmentResult } from "../types/video-interview.types"
import { VideoRecordingStudio } from "../components/VideoRecordingStudio"
import { SimulatedMCQSection } from "../components/SimulatedMCQSection"
import { OptionalWrittenSection } from "../components/OptionalWrittenSection"
import { AssessmentResultModal } from "../components/AssessmentResultModal"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import toast from "react-hot-toast"

export function CandidateVideoInterviewPage() {
  const { tl, isRTL } = useTrilingual()
  const { user } = useAuthStore()

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1)
  const [selectedTrack, setSelectedTrack] = useState<SpecializedTrack>(INTERVIEW_TRACKS[0])
  const [recordedDuration, setRecordedDuration] = useState<number>(0)
  const [mcqScore, setMcqScore] = useState<number>(90)
  const [writtenAnswer, setWrittenAnswer] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [assessmentResult, setAssessmentResult] = useState<VideoAssessmentResult | null>(null)

  const handleTrackSelect = (track: SpecializedTrack) => {
    setSelectedTrack(track)
    toast.success(
      tl(
        `تم اختيار مسار: ${track.title.ar}`,
        `Selected track: ${track.title.en}`,
        `चयनित: ${track.title.en}`
      )
    )
  }

  const handleNextStep = () => {
    if (currentStep === 2 && recordedDuration === 0) {
      toast.error(
        tl(
          "يرجى تسجيل الإجابة المرئية (بالفيديو) للمتابعة للخطوة التالية.",
          "Please record your video response before proceeding.",
          "कृपया वीडियो प्रतिक्रिया रिकॉर्ड करें।"
        )
      )
      return
    }
    setCurrentStep((prev) => Math.min(4, prev + 1) as any)
  }

  const handlePrevStep = () => {
    setCurrentStep((prev) => Math.max(1, prev - 1) as any)
  }

  const handleSubmitAssessment = async () => {
    setIsSubmitting(true)
    try {
      const result = await videoInterviewService.submitAssessment({
        trackKey: selectedTrack.key,
        candidateName: user?.name || "عمر بن خالد المنصور",
        videoDurationSeconds: recordedDuration || 75,
        mcqScore,
        writtenAnswer,
        writtenQuestion: selectedTrack.writtenQuestion.prompt.ar,
      })
      setAssessmentResult(result)
      toast.success(
        tl(
          "تهانينا! تم احتساب نتائج المقابلة الشخصية وإصدار الاعتماد الرقمي.",
          "Assessment completed and certified!",
          "सफलतापूर्वक पूरा हुआ!"
        )
      )
    } catch {
      toast.error(tl("تعذر تسليم التقييم، يرجى المحاولة لاحقاً.", "Submission error", "त्रुटि"))
    } finally {
      setIsSubmitting(false)
    }
  }

  const ArrowNext = isRTL ? ArrowLeft : ArrowRight
  const ArrowPrev = isRTL ? ArrowRight : ArrowLeft

  return (
    <div className="min-h-screen bg-[#061329] text-foreground pt-24 pb-20 relative font-sans">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl relative z-10 space-y-8">
        {/* Header Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-6 sm:p-8 shadow-xl text-start">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#091936] text-[#8FB4FF] border border-[#1E3B75]">
                  <Video className="w-3.5 h-3.5 text-[#2F6BF0]" />
                  <span>{tl("المقابلة الشخصية الاحترافية بالفيديو", "Professional Video Interview", "वीडियो साक्षात्कार")}</span>
                </span>
                <span className="text-xs text-[#A9BCDC] font-mono hidden sm:inline">
                  {tl("معايير واجهات تفاعلية غير جافة", "High Engagement Standards", "उच्च मानक")}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                {tl(
                  "استوديو المقابلة المرئية والتقييم التخصصي الذكي",
                  "Video Interview & Specialized Assessment Studio",
                  "स्मार्ट वीडियो साक्षात्कार स्टूडियो"
                )}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {tl(
                  "تقييم احترافي متكامل يجمع بين تسجيل الإجابة المرئية، محاكاة الخيارات المتعددة (MCQ)، وسؤال كتابي يعزز القيمة السوقية للمرشح لدى كبرى الشركات الوطنية.",
                  "End-to-end professional assessment combining specialized video recording, multiple-choice simulation, and optional written response to boost verified market valuation.",
                  "उम्मीदवारों के लिए पेशेवर वीडियो और बहुविकल्पीय साक्षात्कार।"
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#2F6BF0]/15 border border-[#2F6BF0]/40 text-[#8FB4FF] font-mono font-bold text-xs flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#2F6BF0]" />
                <span>+2,400 SAR/mo {tl("تعزيز القيمة", "Boost", "वृद्धि")}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Stepper Progress Bar */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3 text-start">
          {[
            { step: 1, label: tl("1. المسار التخصصي", "1. Track", "1. ट्रैक") },
            { step: 2, label: tl("2. المقابلة بالفيديو", "2. Video Question", "2. वीडियो") },
            { step: 3, label: tl("3. محاكاة الـ MCQ", "3. Multiple Choice", "3. बहुविकल्प") },
            { step: 4, label: tl("4. السؤال الكتابي", "4. Written Essay", "4. निबंध") },
          ].map((item) => {
            const isActive = currentStep === item.step
            const isDone = currentStep > item.step

            return (
              <div
                key={item.step}
                className={`p-3 rounded-2xl border transition-all ${
                  isActive
                    ? "bg-[#2F6BF0]/20 border-[#2F6BF0] shadow-md shadow-[#2F6BF0]/20"
                    : isDone
                    ? "bg-[#0C1F44] border-[#2F6BF0]/40 text-[#8FB4FF]"
                    : "bg-[#091936] border-[#1E3B75] text-[#7C95BC]"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-[#8FB4FF] shrink-0" />
                  ) : (
                    <span
                      className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                        isActive ? "bg-[#2F6BF0] text-white" : "bg-[#0C1F44] text-[#A9BCDC]"
                      }`}
                    >
                      {item.step}
                    </span>
                  )}
                  <span className={`text-xs font-bold truncate ${isActive ? "text-white" : ""}`}>
                    {item.label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Step 1: Track Selection */}
        {currentStep === 1 && (
          <div className="space-y-4 text-start">
            <h3 className="text-base sm:text-lg font-black text-white font-heading">
              {tl("اختر المسار التخصصي لاختبار المقابلة:", "Select Your Specialized Track:", "अपना ट्रैक चुनें:")}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {INTERVIEW_TRACKS.map((track) => {
                const isSelected = selectedTrack.key === track.key
                return (
                  <button
                    key={track.key}
                    type="button"
                    onClick={() => handleTrackSelect(track)}
                    className={`p-6 rounded-3xl border transition-all text-start space-y-3 group cursor-pointer ${
                      isSelected
                        ? "bg-[#112754] border-[#2F6BF0]"
                        : "bg-[#0C1F44] border-[#1E3B75] hover:border-[#2F6BF0]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="p-3 rounded-2xl bg-[#091936] border border-[#1E3B75] group-hover:scale-105 transition-transform">
                        {track.key === "ui_ux_design" ? (
                          <Palette className="w-6 h-6 text-[#8FB4FF]" />
                        ) : (
                          <Code2 className="w-6 h-6 text-[#2F6BF0]" />
                        )}
                      </div>

                      {isSelected && (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#2F6BF0] text-white flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{tl("محدد", "Selected", "चयनित")}</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                        {tl(track.title.ar, track.title.en)}
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">
                        {tl(track.description.ar, track.description.en)}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                      <span>{track.badgeText}</span>
                      <span className="text-emerald-400 font-mono font-bold">3 أسئلة تفاعلية</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 2: Video Question Studio */}
        {currentStep === 2 && (
          <VideoRecordingStudio
            questionTitle={tl(selectedTrack.videoQuestion.title.ar, selectedTrack.videoQuestion.title.en)}
            questionPrompt={tl(selectedTrack.videoQuestion.prompt.ar, selectedTrack.videoQuestion.prompt.en)}
            hints={selectedTrack.videoQuestion.hints}
            timeLimitSeconds={selectedTrack.videoQuestion.timeLimitSeconds}
            onRecordingComplete={(duration) => setRecordedDuration(duration)}
          />
        )}

        {/* Step 3: Simulated MCQs */}
        {currentStep === 3 && (
          <SimulatedMCQSection
            questions={selectedTrack.mcqQuestions}
            onScoreCalculated={(score) => setMcqScore(score)}
          />
        )}

        {/* Step 4: Optional Written Essay */}
        {currentStep === 4 && (
          <OptionalWrittenSection
            question={selectedTrack.writtenQuestion}
            writtenAnswer={writtenAnswer}
            onChangeAnswer={(val) => setWrittenAnswer(val)}
          />
        )}

        {/* Navigation Footer Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white font-bold text-xs sm:text-sm flex items-center gap-2 border border-white/10 transition-all"
            >
              <ArrowPrev className="w-4 h-4" />
              <span>{tl("الخطوة السابقة", "Previous", "पिछला")}</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="px-7 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
            >
              <span>{tl("الانتقال للخطوة التالية", "Next Step", "अगला कदम")}</span>
              <ArrowNext className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmitAssessment}
              className="px-8 py-3 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-black text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{tl("جاري احتساب التقييم واعتماد النتيجة...", "Calculating Score...", "गणना हो रही है...")}</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{tl("اعتماد المقابلة وحساب القيمة السوقية", "Finalize & Certify", "अंतिम रूप दें")}</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Assessment Result Celebration Modal */}
        {assessmentResult && (
          <AssessmentResultModal
            result={assessmentResult}
            onClose={() => setAssessmentResult(null)}
          />
        )}

        <p className="text-[11px] text-[#A9BCDC] text-start">
          {tl("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
        </p>
        <ContinueJourneyStrip
          items={[
            {
              title: tl("غرفة المقابلة", "Interview Lobby"),
              description: tl("غرفة الانتظار للانضمام وفحص الكاميرا والميكروفون", "Live pre-join meeting room"),
              to: "/meeting/demo-room",
            },
            {
              title: tl("محضر المقابلة", "Interview Report"),
              description: tl("محضر المقابلة والتقييم", "Official scorecard & outcome"),
              to: "/company/interviews",
              accent: "sky",
            },
            {
              title: tl("التقديم كفريق", "Apply as a Team"),
              description: tl("التقديم على الوظائف كفريق واحد", "Browse team-friendly jobs"),
              to: "/candidate/jobs",
              accent: "emerald",
            },
          ]}
        />
      </div>
    </div>
  )
}
