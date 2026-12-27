/**
 * features/candidate/pages/CandidateInterviewsPage.tsx
 *
 * Dedicated Candidate Scheduled Interviews Hub.
 * Lists upcoming, in-progress, and completed interviews with one-click Join Room links
 * into the platform's independent /meeting/:roomId WebRTC room.
 */
import { useEffect } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { StandardizedInterviewHub } from "@/features/interviews/components/StandardizedInterviewHub"
import { ShieldCheck, MessageSquare, Sparkles, ArrowLeft, ArrowRight } from "lucide-react"

export function CandidateInterviewsPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  return (
    <div className="space-y-6 pb-16">
      {/* Interviews Hub matching the exact Screenshot Studio */}
      <StandardizedInterviewHub userRole="candidate" allowScheduling={false} />

      {/* Quick In-Platform Shortcuts Footer */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] px-5 py-4 text-xs">
        <div className="flex items-center gap-2 text-[#A9BCDC]">
          <ShieldCheck className="w-4 h-4 text-[#8FB4FF]" />
          <span>
            {L(
              "غرف فيديو وصوت مباشرة عبر WebRTC مع فحص مسبق للكاميرا والميكروفون",
              "Direct 2-way WebRTC rooms with pre-join Green Room mic & camera check"
            )}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={ROUTES.CANDIDATE.CHAT}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] font-bold text-white transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#8FB4FF]" />
            <span>{L("رسائل المقابلات", "Interview Chat", "साक्षात्कार चैट")}</span>
          </Link>
          <Link
            to={ROUTES.CANDIDATE.VIDEO_INTERVIEW}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] font-bold text-white transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{L("التدريب بالذكاء الاصطناعي", "AI Practice Studio", "AI अभ्यास स्टूडियो")}</span>
            {isRTL ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
          </Link>
        </div>
      </div>

      {/* Continue Your Journey (PDF p.33 / Screen 29) */}
      <ContinueJourneyStrip
        items={[
          {
            title: L("التحضير للمقابلة", "Interview Preparation"),
            description: L("التحضير للمقابلة: الأسئلة والمحاكاة", "Practice & prep studio"),
            to: ROUTES.CANDIDATE.VIDEO_INTERVIEW,
          },
          {
            title: L("غرفة المقابلة", "Interview Lobby"),
            description: L("غرفة الانتظار للانضمام وفحص الكاميرا والميكروفون", "Live pre-join meeting room"),
            to: "/meeting/demo-room",
            accent: "sky",
          },
          {
            title: L("التقديم كفريق", "Apply as a Team"),
            description: L("التقديم على الوظائف كفريق واحد", "Team-friendly jobs hub"),
            to: ROUTES.CANDIDATE.JOBS,
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
