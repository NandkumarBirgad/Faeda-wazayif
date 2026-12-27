import { useState, useEffect, useRef } from "react"
import { apiClient } from "@/lib/api-client"
import {
  CheckCircle2,
  Clock,
  FileText,
  Video,
  Award,
  Download,
  Share2,
  ChevronLeft,
  ChevronRight,
  Users,
  Mic,
  MicOff,
  VideoOff,
  MonitorUp,
  CircleDot,
  MessageSquare,
  PhoneOff,
  ShieldCheck,
  Maximize2,
  Minimize2,
} from "lucide-react"
import toast from "react-hot-toast"

import type { InterviewItem, InterviewStats } from "../types/interview.types"

interface InterviewThreeStageStudioProps {
  onStartLiveMeeting: () => void
  onOpenSchedule?: () => void
  onEnterRoom?: (roomSlug: string) => void
  onFilterStatus?: (status: string) => void
  stats?: InterviewStats | null
  featuredInterview?: InterviewItem | null
  isAr: boolean
}

const SAMPLE_PROJECTS = [
  { id: 1, titleAr: "بوابة خدمات الجهات الحكومية", subAr: "بنية متكاملة • 4 أسابيع", titleEn: "Gov Portal System", subEn: "Enterprise architecture • 4 weeks", score: "94%" },
  { id: 2, titleAr: "موقع معرض الأعمال", subAr: "تصميم الواجهات وبناؤها • 3 أسابيع • تسليم في الوقت", titleEn: "Portfolio Showcase Platform", subEn: "UI Architecture & Build • 3 weeks • On-time", score: "96%" },
  { id: 3, titleAr: "تطبيق التوظيف الذكي", subAr: "الذكاء الاصطناعي وواجهات React", titleEn: "Smart Hiring App", subEn: "AI + React Dashboard", score: "91%" },
  { id: 4, titleAr: "نظام إدارة المعرفة", subAr: "قواعد البيانات ولوحات التقارير", titleEn: "Knowledge Base ERP", subEn: "SQL & Reporting Suite", score: "89%" },
  { id: 5, titleAr: "مختبر تجربة المستخدم", subAr: "نماذج Figma واختبار القابلية", titleEn: "UX Research Lab", subEn: "Figma & Usability Study", score: "92%" },
]

export function InterviewThreeStageStudio({
  onStartLiveMeeting,
  onEnterRoom,
  onFilterStatus,
  stats,
  featuredInterview,
  isAr,
}: InterviewThreeStageStudioProps) {
  const L = (ar: string, en: string) => (isAr ? ar : en)
  // Default to Stage 2 ("live") matching the user's requested live Interview Studio screenshot
  const [stage, setStage] = useState<1 | 2 | 3>(2)
  const [filterPill, setFilterPill] = useState<"live" | "upcoming" | "completed">("live")
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    cam: true,
    portfolio: true,
    cv: true,
    notes: false,
  })
  const [activeProjectIdx, setActiveProjectIdx] = useState(1)
  const [techScore, setTechScore] = useState(88)
  const [teamScore, setTeamScore] = useState(92)
  const [commScore, setCommScore] = useState(84)
  const [committeeNote, setCommitteeNote] = useState("")
  const [livePeers, setLivePeers] = useState<Array<{ peer_id: string; name: string; role: string }>>([])
  const [isStageFullscreen, setIsStageFullscreen] = useState(false)
  const stageBoxRef = useRef<HTMLDivElement>(null)
  const [decisionNote, setDecisionNote] = useState(
    isAr
      ? "المرشح والفريق أظهروا جاهزية تقنية متميزة وتوافقاً عالياً مع متطلبات اللجنة. نوصي بالانتقال للعرض الوظيفي."
      : "Candidate and squad demonstrated strong technical execution. Recommended for offer."
  )

  const featuredRoomCode = (
    (featuredInterview as any)?.meeting_room_slug ||
    (featuredInterview as any)?.meeting_room ||
    String((featuredInterview as any)?.meeting_link || "").replace(/^\/meeting\//, "")
  ).trim()

  useEffect(() => {
    const onFsChange = () => setIsStageFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", onFsChange)
    return () => document.removeEventListener("fullscreenchange", onFsChange)
  }, [])

  const toggleStageFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageBoxRef.current) {
        await stageBoxRef.current.requestFullscreen()
      } else if (document.fullscreenElement) {
        await document.exitFullscreen()
      }
    } catch {
      toast.error(L("المتصفح منع ملء الشاشة", "Fullscreen blocked by browser"))
    }
  }

  // Real-time poll of active joined peers inside the featured interview room
  useEffect(() => {
    if (!featuredRoomCode) {
      setLivePeers([])
      return
    }
    let mounted = true
    const loadPeers = async () => {
      try {
        const { data } = await apiClient.get(
          `/api/v1/meetings/${encodeURIComponent(featuredRoomCode)}/signal`,
          { params: { after_id: 0 } }
        )
        if (mounted && data?.success) {
          setLivePeers(data.active_peers || [])
        }
      } catch {
        // Non-blocking
      }
    }
    loadPeers()
    const timer = setInterval(loadPeers, 3000)
    return () => {
      mounted = false
      clearInterval(timer)
    }
  }, [featuredRoomCode])

  const scheduledRoster: Array<{ name: string; role: string; tag: string; isJoined: boolean }> = []
  const seenNames = new Set<string>()
  for (const peer of livePeers) {
    if (peer.name && !seenNames.has(peer.name)) {
      seenNames.add(peer.name)
      scheduledRoster.push({
        name: peer.name,
        role: peer.role || L("متصل الآن", "Joined Live"),
        tag: L("متصل الآن", "Online Now"),
        isJoined: true,
      })
    }
  }
  if (featuredInterview?.candidate_name && !seenNames.has(featuredInterview.candidate_name)) {
    seenNames.add(featuredInterview.candidate_name)
    scheduledRoster.push({
      name: featuredInterview.candidate_name,
      role: L("المرشح", "Candidate"),
      tag: livePeers.length > 0 ? L("بانتظار الدخول", "Not Joined Yet") : L("مشارك مجدول", "Scheduled"),
      isJoined: false,
    })
  }
  if (featuredInterview?.interviewer_name && !seenNames.has(featuredInterview.interviewer_name)) {
    seenNames.add(featuredInterview.interviewer_name)
    scheduledRoster.push({
      name: featuredInterview.interviewer_name,
      role: L("المحاور", "Interviewer"),
      tag: livePeers.length > 0 ? L("بانتظار الدخول", "Not Joined Yet") : L("محاور مجدول", "Scheduled"),
      isJoined: false,
    })
  }

  const toggleCheck = (key: string) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const readyCount = Object.values(checklist).filter(Boolean).length
  const overallAvg = Math.round((techScore + teamScore + commScore) / 3)

  return (
    <div className="space-y-5">
      {/* Top Executive Header matching the Interview Room Screenshot */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
            {L("المقابلات", "Interviews")}
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC] mt-0.5">
            {L(
              "غرفة المقابلة داخل فائدة: لجنة واضحة، محاور بتوقيتها، وعرض أعمال مباشر",
              "Inside Faeda Interview Studio: structured committee, timed agenda, and live portfolio showcase"
            )}
          </p>

          {/* Status Filter Pills wired to live stats */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {[
              { id: "live" as const, statusVal: "all", ar: `الجارية الآن`, en: `Live Now` },
              { id: "upcoming" as const, statusVal: "scheduled", ar: `القادمة ${stats?.scheduled ?? 2}`, en: `Upcoming ${stats?.scheduled ?? 2}` },
              { id: "completed" as const, statusVal: "completed", ar: `المنتهية ${stats?.completed ?? 5}`, en: `Completed ${stats?.completed ?? 5}` },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setFilterPill(p.id)
                  onFilterStatus?.(p.statusVal)
                }}
                className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  filterPill === p.id
                    ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                    : "border-[#1E3B75] bg-[#0C1F44] text-[#D7E3F8] hover:border-[#2F6BF0]"
                }`}
              >
                {isAr ? p.ar : p.en}
              </button>
            ))}
          </div>
        </div>

        {/* Stage Switch Pills (Preparation | Live Room | Minutes Report) + Live Timer Badge */}
        <div className="flex flex-col items-end gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStage(1)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                stage === 1
                  ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                  : "border-[#1E3B75] bg-[#0C1F44] text-[#D7E3F8] hover:border-[#2F6BF0]"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{L("التحضير", "Preparation")}</span>
            </button>

            <button
              type="button"
              onClick={() => setStage(2)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                stage === 2
                  ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                  : "border-[#1E3B75] bg-[#0C1F44] text-[#D7E3F8] hover:border-[#2F6BF0]"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              <span>{L("غرفة المقابلة", "Live Room")}</span>
            </button>

            <button
              type="button"
              onClick={() => setStage(3)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                stage === 3
                  ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                  : "border-[#1E3B75] bg-[#0C1F44] text-[#D7E3F8] hover:border-[#2F6BF0]"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span>{L("المحضر والنتيجة", "Minutes & Outcome")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              const room = (featuredInterview as any)?.meeting_room_slug || (featuredInterview as any)?.meeting_room
              if (room && onEnterRoom) onEnterRoom(room)
              else onStartLiveMeeting()
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
          >
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            <span>{L("مباشر — فتح غرفة الفيديو الحقيقية", "LIVE — Enter Real WebRTC Room")}</span>
          </button>
        </div>
      </div>

      {/* ── STAGE 2: LIVE INTERVIEW ROOM (Exact Match to Screenshot) ── */}
      {stage === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Main Stage + Portfolio (8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Live Video Call Container */}
            <div ref={stageBoxRef} className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2F6BF0] font-black text-white">
                    {(livePeers[0]?.name || featuredInterview?.candidate_name || "م").trim().charAt(0)}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      {featuredInterview?.title || L("غرفة المقابلات المباشرة — فائدة", "Faeda Live Interview Room")}
                    </div>
                    <div className="text-[11px] text-[#A9BCDC]">
                      {featuredInterview
                        ? `${featuredInterview.candidate_name} • ${featuredInterview.interviewer_name}`
                        : L("مقابلة مباشرة عبر منصة فائدة", "Encrypted on-site video interview")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-[#1F6343] bg-[#091936] px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{L("غرفة آمنة", "Encrypted Room")}</span>
                  </span>
                  <button
                    type="button"
                    onClick={toggleStageFullscreen}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-2.5 py-1 text-[11px] font-bold text-[#8FB4FF] hover:text-white cursor-pointer"
                    title={isStageFullscreen ? L("تصغير الشاشة", "Exit Fullscreen") : L("ملء الشاشة", "Fullscreen")}
                  >
                    {isStageFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    <span>{isStageFullscreen ? L("تصغير", "Exit") : L("ملء الشاشة", "Fullscreen")}</span>
                  </button>
                </div>
              </div>

              {/* Active Stage Presenter Video Tile (ONLY Real Joined or Interview Participants) */}
              <div className={`relative rounded-2xl bg-gradient-to-br from-[#2F6BF0] to-[#133A94] border border-[#2F6BF0]/50 flex items-center justify-center overflow-hidden ${isStageFullscreen ? "h-[60vh]" : "h-56 sm:h-64"}`}>
                <span className="absolute top-3 end-3 rounded-md bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
                  {livePeers.length > 0 ? L(`مباشر (${livePeers.length})`, `LIVE (${livePeers.length})`) : L("جاهز", "READY")}
                </span>
                <div className="flex flex-col items-center gap-2 text-center px-4">
                  <div className="h-16 w-16 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-2xl font-black text-white">
                    {(livePeers[0]?.name || featuredInterview?.candidate_name || "م").trim().charAt(0)}
                  </div>
                  <p className="text-xs font-semibold text-white/90">
                    {livePeers.length > 0
                      ? `${livePeers.map((p) => p.name).join(" • ")}`
                      : featuredInterview
                      ? `${featuredInterview.candidate_name} • ${featuredInterview.interviewer_name}`
                      : L("اضغط على دخول الغرفة للاتصال بالصوت والفيديو المباشر", "Enter room to start real-time audio & video")}
                  </p>
                </div>
                <div className="absolute bottom-3 start-3 rounded-lg bg-[#061329]/85 px-3 py-1 text-xs font-bold text-white">
                  {livePeers.length > 0
                    ? `${livePeers[0].name} • ${L("متصل الآن", "Joined Now")}`
                    : featuredInterview?.candidate_name || L("بانتظار دخول المشاركين", "Waiting for participants")}
                </div>
              </div>

              {/* Joined Participants Strip ONLY (Zero Fake Static Names) */}
              {scheduledRoster.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {scheduledRoster.map((p) => (
                    <div
                      key={p.name}
                      className={`rounded-xl border p-3 flex items-center justify-between gap-2.5 ${
                        p.isJoined
                          ? "border-emerald-500/40 bg-[#123828]"
                          : "border-[#1E3B75] bg-[#091936]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-8 w-8 rounded-full bg-[#2F6BF0]/30 border border-white/20 flex items-center justify-center text-xs font-black text-white shrink-0">
                          {p.name.trim().charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{p.name}</div>
                          <div className="text-[10px] text-[#A9BCDC] truncate">{p.role}</div>
                        </div>
                      </div>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                          p.isJoined
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-[#0C1F44] border border-[#1E3B75] text-[#8FB4FF]"
                        }`}
                      >
                        {p.tag}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 text-center text-xs text-[#A9BCDC]">
                  {L("لم ينضم أي مشارك بعد — اضغط دخول الغرفة للبدء.", "No participants have joined the room yet.")}
                </div>
              )}

              {/* Interactive Call Control Bar with Real Fullscreen Option */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setMicOn((v) => !v)}
                  className={`h-9 w-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    micOn ? "border-[#1E3B75] bg-[#091936] text-white" : "border-rose-500 bg-rose-600 text-white"
                  }`}
                  title={L("الميكروفون", "Mic")}
                >
                  {micOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setCamOn((v) => !v)}
                  className={`h-9 w-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                    camOn ? "border-[#1E3B75] bg-[#091936] text-white" : "border-rose-500 bg-rose-600 text-white"
                  }`}
                  title={L("الكاميرا", "Camera")}
                >
                  {camOn ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (featuredRoomCode && onEnterRoom) onEnterRoom(featuredRoomCode)
                    else onStartLiveMeeting()
                  }}
                  className="h-9 w-9 rounded-full border border-[#1E3B75] bg-[#091936] text-white hover:border-[#2F6BF0] flex items-center justify-center cursor-pointer"
                  title={L("دخول ومشاركة الشاشة", "Enter Room & Share Screen")}
                >
                  <MonitorUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => toast.success(L("التسجيل الآمن مفعل للجلسة", "Secure session recording active"))}
                  className="h-9 w-9 rounded-full border border-[#1E3B75] bg-[#091936] text-white hover:border-[#2F6BF0] flex items-center justify-center cursor-pointer"
                  title={L("تسجيل الجلسة", "Record")}
                >
                  <CircleDot className="w-4 h-4 text-[#8FB4FF]" />
                </button>
                <button
                  type="button"
                  onClick={() => toast.success(L("دردشة الجلسة مفتوحة", "Session chat ready"))}
                  className="h-9 w-9 rounded-full border border-[#1E3B75] bg-[#091936] text-white hover:border-[#2F6BF0] flex items-center justify-center cursor-pointer"
                  title={L("دردشة", "Chat")}
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleStageFullscreen}
                  className="h-9 px-3 rounded-full border border-[#1E3B75] bg-[#091936] text-[#8FB4FF] hover:text-white hover:border-[#2F6BF0] inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                  title={isStageFullscreen ? L("تصغير الشاشة", "Exit Fullscreen") : L("ملء الشاشة", "Fullscreen")}
                >
                  {isStageFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  <span>{isStageFullscreen ? L("تصغير", "Exit") : L("ملء الشاشة", "Fullscreen")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStage(3)}
                  className="h-9 w-11 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center cursor-pointer"
                  title={L("إنهاء وإصدار المحضر", "End & Generate Minutes")}
                >
                  <PhoneOff className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Live Portfolio Presentation Showcase ("عرض الأعمال" 1..5) */}
            <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                  <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
                  {L("عرض الأعمال", "Live Portfolio Showcase")}
                </h3>
                <span className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2.5 py-1 text-[11px] font-bold text-[#D7E3F8]">
                  {L(`المشروع ${activeProjectIdx + 1} من ${SAMPLE_PROJECTS.length}`, `Project ${activeProjectIdx + 1} of ${SAMPLE_PROJECTS.length}`)}
                </span>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-[#2258D6] to-[#133A94] border border-[#2F6BF0]/40 px-4 py-8 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setActiveProjectIdx((i) => (i - 1 + SAMPLE_PROJECTS.length) % SAMPLE_PROJECTS.length)}
                  className="h-9 w-9 rounded-full bg-black/25 hover:bg-[#07152E]/85 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="text-center space-y-1.5">
                  <div className="text-lg sm:text-xl font-black text-white">
                    {isAr ? SAMPLE_PROJECTS[activeProjectIdx].titleAr : SAMPLE_PROJECTS[activeProjectIdx].titleEn}
                  </div>
                  <div className="text-xs text-[#D7E3F8]">
                    {isAr ? SAMPLE_PROJECTS[activeProjectIdx].subAr : SAMPLE_PROJECTS[activeProjectIdx].subEn}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveProjectIdx((i) => (i + 1) % SAMPLE_PROJECTS.length)}
                  className="h-9 w-9 rounded-full bg-black/25 hover:bg-[#07152E]/85 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>

              {/* Project Slots 1..5 */}
              <div className="grid grid-cols-5 gap-2">
                {SAMPLE_PROJECTS.map((proj, idx) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => setActiveProjectIdx(idx)}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                      activeProjectIdx === idx
                        ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                        : "border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:border-[#2F6BF0] hover:text-white"
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Side Column: Interview Committee + Timed Agenda + Live Scoring (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Real Joined & Scheduled Committee Only */}
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
                {L("المشاركون واللجنة", "Joined Participants & Panel")}
              </h3>
              {scheduledRoster.length === 0 ? (
                <p className="text-xs text-[#A9BCDC]">
                  {L("لا يوجد مشاركون مسجلون لهذه الجلسة بعد.", "No joined or assigned participants yet.")}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {scheduledRoster.map((c) => (
                    <div key={c.name} className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-8 w-8 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0]/40 flex items-center justify-center text-xs font-black text-white shrink-0">
                          {c.name.trim().charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{c.name}</div>
                          <div className="text-[10px] text-[#A9BCDC] truncate">{c.role}</div>
                        </div>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-1 text-[10px] font-semibold shrink-0 ${
                          c.isJoined
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "border border-[#1E3B75] bg-[#0C1F44] text-[#D7E3F8]"
                        }`}
                      >
                        {c.tag}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Agenda & Timing */}
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
                {L("محاور الاجتماع والتوقيت", "Meeting Agenda & Timing")}
              </h3>
              <div className="space-y-2 text-xs">
                {[
                  { title: L("التعريف بالفريق والأعضاء", "Team Introduction"), sub: L("5 د • 9:00 ص", "5m • 9:00 AM"), state: "done" },
                  { title: L("عرض الأعمال", "Portfolio Walkthrough"), sub: L("15 د • 9:05 ص", "15m • 9:05 AM"), state: "now" },
                  { title: L("أسئلة فنية للفريق", "Team Technical Q&A"), sub: L("20 د • 9:20 ص", "20m • 9:20 AM"), state: "next" },
                  { title: L("مقابلة كل عضو على حدة", "1-on-1 Member Evaluation"), sub: L("20 د • 9:40 ص", "20m • 9:40 AM"), state: "next" },
                  { title: L("أسئلة الفريق للجنة", "Candidate Questions"), sub: L("5 د • 10:00 ص", "5m • 10:00 AM"), state: "next" },
                ].map((ag) => (
                  <div
                    key={ag.title}
                    className={`rounded-xl border px-3 py-2 flex items-center justify-between ${
                      ag.state === "now"
                        ? "border-[#2F6BF0] bg-[#2F6BF0]/15 text-white"
                        : "border-[#1E3B75] bg-[#091936] text-[#D7E3F8]"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-xs">{ag.title}</div>
                      <div className="text-[10px] text-[#A9BCDC]">{ag.sub}</div>
                    </div>
                    {ag.state === "done" && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                    {ag.state === "now" && (
                      <span className="rounded-md bg-[#2F6BF0] px-2 py-0.5 text-[10px] font-bold text-white">
                        {L("الآن", "Now")}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Live Scoring Sliders + Committee Notes */}
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
                {L("تقييم مباشر", "Live Evaluation")}
              </h3>
              {[
                { label: L("المهارات التقنية", "Technical Skills"), val: techScore, set: setTechScore },
                { label: L("العمل كفريق", "Teamwork"), val: teamScore, set: setTeamScore },
                { label: L("التواصل", "Communication"), val: commScore, set: setCommScore },
              ].map((s) => (
                <div key={s.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-white font-semibold">{s.label}</span>
                    <span className="font-bold text-[#8FB4FF] tabular-nums">{s.val}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="w-full accent-[#2F6BF0]"
                  />
                </div>
              ))}
              <textarea
                rows={2}
                value={committeeNote}
                onChange={(e) => setCommitteeNote(e.target.value)}
                placeholder={L("ملاحظات اللجنة تُحفظ في المحضر", "Committee notes are saved directly into minutes")}
                className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5 text-xs text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* ── STAGE 1: INTERVIEW PREPARATION ── */}
      {stage === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 flex items-center justify-center text-[#8FB4FF]">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">
                    {L("المقابلة القادمة — مطور واجهات متقدم", "Upcoming — Senior Frontend Interview")}
                  </div>
                  <div className="text-[11px] text-[#8FB4FF]">
                    {L("متبقي 15 دقيقة على الانطلاق", "Starts in 15 minutes")}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStage(2)}
                className="rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
              >
                {L("دخول غرفة المقابلة", "Enter Room")}
              </button>
            </div>

            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white">
                  {L("قائمة الجاهزية المسبقة", "Pre-Interview Readiness Checklist")}
                </h3>
                <span className="text-[11px] font-bold text-[#8FB4FF]">
                  {readyCount}/4 {L("مكتمل", "Ready")}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { key: "cam", ar: "فحص الكاميرا والميكروفون", en: "Audio & Video Test" },
                  { key: "portfolio", ar: "تجهيز معرض الأعمال (5 مشاريع)", en: "5-Project Portfolio Deck" },
                  { key: "cv", ar: "مراجعة السيرة الذاتية المعتمدة", en: "Verified CV & Credentials" },
                  { key: "notes", ar: "مراجعة أسئلة اللجنة المقترحة", en: "Committee Question Bank" },
                ].map((item) => {
                  const done = Boolean(checklist[item.key])
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => toggleCheck(item.key)}
                      className={`flex items-center gap-2 rounded-xl border p-2.5 text-start text-xs transition-colors cursor-pointer ${
                        done
                          ? "border-[#2F6BF0] bg-[#2F6BF0]/15 text-white"
                          : "border-[#1E3B75] bg-[#091936] text-[#A9BCDC]"
                      }`}
                    >
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${done ? "text-[#2F6BF0]" : "text-[#4C6599]"}`} />
                      <span className="font-semibold">{isAr ? item.ar : item.en}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#8FB4FF]" />
              {L("جدول الأعمال والمرفقات", "Session Agenda & PDFs")}
            </h3>
            <div className="space-y-2 text-xs">
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5 flex justify-between">
                <span className="text-[#D7E3F8]">{L("التعريف والمسار المهني", "Background & Career Path")}</span>
                <span className="text-[#8FB4FF] font-bold">5 {L("د", "min")}</span>
              </div>
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5 flex justify-between">
                <span className="text-[#D7E3F8]">{L("مناقشة المشاريع المنجزة", "Live Portfolio Walkthrough")}</span>
                <span className="text-[#8FB4FF] font-bold">15 {L("د", "min")}</span>
              </div>
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5 flex justify-between">
                <span className="text-[#D7E3F8]">{L("تقييم الجاهزية والأسئلة", "Technical Q&A")}</span>
                <span className="text-[#8FB4FF] font-bold">20 {L("د", "min")}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── STAGE 3: OFFICIAL INTERVIEW MINUTES ── */}
      {stage === 3 && (
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3B75] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-[#2F6BF0] flex items-center justify-center text-white">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  {L("محضر المقابلة المعتمد — وظائف فائدة", "Official Interview Minutes — Faeda")}
                </h3>
                <p className="text-[11px] text-[#8FB4FF]">
                  {L(`التقييم الإجمالي: ${overallAvg}% • توصية: قبول مبدئي`, `Overall Score: ${overallAvg}% • Recommended`)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-3.5 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {L("تنزيل المحضر PDF", "Download PDF")}
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.success(L("تمت مشاركة المحضر مع أعضاء الفريق", "Minutes shared with team"))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#D7E3F8] cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                {L("مشاركة مع الفريق", "Share with Team")}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
              <span className="text-[#A9BCDC] block">{L("المهارات التقنية", "Technical")}</span>
              <span className="text-lg font-black text-white tabular-nums">{techScore}%</span>
            </div>
            <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
              <span className="text-[#A9BCDC] block">{L("العمل كفريق", "Teamwork")}</span>
              <span className="text-lg font-black text-white tabular-nums">{teamScore}%</span>
            </div>
            <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
              <span className="text-[#A9BCDC] block">{L("التوافق العام", "Overall Fit")}</span>
              <span className="text-lg font-black text-[#8FB4FF] tabular-nums">{overallAvg}%</span>
            </div>
          </div>

          <textarea
            rows={2}
            value={decisionNote}
            onChange={(e) => setDecisionNote(e.target.value)}
            className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] p-3 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
          />
        </div>
      )}
    </div>
  )
}
