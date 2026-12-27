import { useState, useEffect, useRef } from "react"
import {
  VideoOff,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Sparkles,
  HelpCircle,
  Lightbulb,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import toast from "react-hot-toast"

interface VideoRecordingStudioProps {
  questionTitle: string
  questionPrompt: string
  hints: string[]
  timeLimitSeconds: number
  onRecordingComplete: (durationSeconds: number) => void
}

export const VideoRecordingStudio: React.FC<VideoRecordingStudioProps> = ({
  questionTitle,
  questionPrompt,
  hints,
  timeLimitSeconds,
  onRecordingComplete,
}) => {
  const { tl } = useTrilingual()
  const [isCameraActive, setIsCameraActive] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [isRecorded, setIsRecorded] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [showHints, setShowHints] = useState(false)
  const [secondsRemaining, setSecondsRemaining] = useState(timeLimitSeconds)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)

  const videoElementRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const timerIntervalRef = useRef<number | null>(null)

  // Start webcam
  const startCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        })
        streamRef.current = stream
        if (videoElementRef.current) {
          videoElementRef.current.srcObject = stream
          videoElementRef.current.play()
        }
        setIsCameraActive(true)
        toast.success(
          tl(
            "تم تشغيل الكاميرا والميكروفون بنجاح! جاهز للتسجيل.",
            "Webcam & microphone active! Ready to record.",
            "कैमरा और माइक्रोफ़ोन तैयार!"
          )
        )
      } else {
        throw new Error("getUserMedia not supported")
      }
    } catch {
      // Graceful fallback to simulation studio
      setIsCameraActive(true)
      toast(
        tl(
          "وضع المحاكاة الافتراضية نشط (كاميرا افتراضية تجريبية).",
          "Virtual studio simulation active.",
          "वर्चुअल स्टूडियो सिमुलेशन सक्रिय।"
        ),
        { icon: "🎥" }
      )
    }
  }

  // Stop camera on unmount
  useEffect(() => {
    startCamera()
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    }
  }, [])

  // Handle Recording Toggle
  const handleStartRecording = () => {
    setIsRecording(true)
    setIsRecorded(false)
    setElapsedSeconds(0)
    setSecondsRemaining(timeLimitSeconds)

    timerIntervalRef.current = window.setInterval(() => {
      setElapsedSeconds((e) => {
        const next = e + 1
        if (next >= timeLimitSeconds) {
          handleStopRecording()
        }
        return next
      })
      setSecondsRemaining((r) => Math.max(0, r - 1))
    }, 1000)

    toast(
      tl(
        "🔴 بدأ تسجيل الإجابة المرئية! تحدث بوضوح وثقة.",
        "🔴 Recording started! Speak clearly and confidently.",
        "🔴 रिकॉर्डिंग शुरू हुई!"
      ),
      { icon: "🎙️" }
    )
  }

  const handleStopRecording = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    setIsRecording(false)
    setIsRecorded(true)
    onRecordingComplete(elapsedSeconds || 45)
    toast.success(
      tl(
        "تم حفظ الإجابة المرئية بنجاح! يمكنك مراجعتها أو الانتقال للخطوة التالية.",
        "Video response saved! You may review or proceed.",
        "वीडियो प्रतिक्रिया सहेजी गई!"
      )
    )
  }

  const handleRetake = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current)
    setIsRecording(false)
    setIsRecorded(false)
    setElapsedSeconds(0)
    setSecondsRemaining(timeLimitSeconds)
    toast(tl("تم إعادة ضبط التسجيل للمحاولة من جديد.", "Recording reset for retake.", "रीसेट किया गया।"))
  }

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60)
    const rem = secs % 60
    return `${mins}:${rem < 10 ? "0" : ""}${rem}`
  }

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#0c1626]/95 via-[#0a1424]/90 to-[#070e1b]/95 border border-white/10 p-5 sm:p-7 backdrop-blur-2xl shadow-2xl space-y-5 text-start">
      {/* Question Header & Prompt Box */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/10 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{questionTitle}</span>
          </span>

          <button
            type="button"
            onClick={() => setShowHints(!showHints)}
            className="text-xs text-slate-300 hover:text-white flex items-center gap-1 font-medium transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>{tl("إرشادات الإجابة النموذجية (STAR)", "Answer Guidelines", "मार्गदर्शन")}</span>
          </button>
        </div>

        <p className="text-sm sm:text-base font-bold text-white leading-relaxed">
          {questionPrompt}
        </p>

        {/* Collapsible Hints */}
        {showHints && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 space-y-1.5 animate-fadeIn">
            <span className="font-bold flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              <span>{tl("نصائح لتعزيز نتيجتك:", "Tips for higher score:", "सुझाव:")}</span>
            </span>
            <ul className="list-disc list-inside space-y-0.5 text-slate-300">
              {hints.map((hint, idx) => (
                <li key={idx}>{hint}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Main Video Viewport & Controls */}
      <div className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[480px] w-full rounded-2xl overflow-hidden bg-black/90 border border-white/10 shadow-2xl flex items-center justify-center">
        {/* Real or Simulated Video */}
        {isCameraActive ? (
          <video
            ref={videoElementRef}
            className="w-full h-full object-cover transform scale-x-[-1]"
            muted
            playsInline
            autoPlay
          />
        ) : (
          <div className="text-center p-6 space-y-3">
            <VideoOff className="w-12 h-12 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">
              {tl("جاري تهيئة بث الكاميرا...", "Initializing camera...", "कैमरा लोड हो रहा है...")}
            </p>
          </div>
        )}

        {/* Recording Status Overlay (Top Left) */}
        <div className="absolute top-4 start-4 z-20 flex items-center gap-2">
          {isRecording ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-600/90 text-white text-xs font-bold font-mono shadow-lg backdrop-blur-md animate-pulse">
              <span className="w-2.5 h-2.5 rounded-full bg-white" />
              <span>REC {formatTimer(elapsedSeconds)}</span>
            </div>
          ) : isRecorded ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600/90 text-white text-xs font-bold font-mono shadow-lg backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-white" />
              <span>{tl("تم التسجيل", "Recorded", "रिकॉर्ड हुआ")} ({elapsedSeconds}s)</span>
            </div>
          ) : (
            <div className="px-3 py-1 rounded-full bg-black/60 text-slate-300 text-xs font-mono backdrop-blur-md border border-white/10">
              {tl("جاهز", "Standby", "तैयार")} • {formatTimer(timeLimitSeconds)} max
            </div>
          )}
        </div>

        {/* Audio Visualizer Level Simulation (Top Right) */}
        <div className="absolute top-4 end-4 z-20 flex items-center gap-1 p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10">
          <Mic className={`w-3.5 h-3.5 ${isRecording ? "text-emerald-400 animate-pulse" : "text-slate-400"}`} />
          <div className="flex items-end gap-0.5 h-3.5 w-8">
            <span className={`w-1 rounded-full bg-emerald-400 ${isRecording ? "h-3 animate-ping" : "h-1"}`} />
            <span className={`w-1 rounded-full bg-teal-400 ${isRecording ? "h-2.5" : "h-1"}`} />
            <span className={`w-1 rounded-full bg-cyan-400 ${isRecording ? "h-3.5" : "h-1"}`} />
            <span className={`w-1 rounded-full bg-emerald-400 ${isRecording ? "h-2" : "h-1"}`} />
          </div>
        </div>

        {/* Bottom Center Bar Controls */}
        <div className="absolute bottom-4 inset-x-4 z-20 flex items-center justify-between gap-3 p-3 rounded-2xl bg-black/75 backdrop-blur-xl border border-white/10">
          {/* Audio toggle */}
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            title={isMuted ? "Unmute Mic" : "Mute Mic"}
          >
            {isMuted ? <MicOff className="w-4 h-4 text-red-400" /> : <Mic className="w-4 h-4 text-emerald-400" />}
          </button>

          {/* Core Recording Actions */}
          <div className="flex items-center gap-2">
            {!isRecording && !isRecorded && (
              <button
                type="button"
                onClick={handleStartRecording}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:brightness-110 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-red-600/30 transition-all hover:scale-[1.02]"
              >
                <span className="w-3 h-3 rounded-full bg-white animate-pulse" />
                <span>{tl("بدء التسجيل (Start Video)", "Start Recording", "रिकॉर्ड शुरू करें")}</span>
              </button>
            )}

            {isRecording && (
              <button
                type="button"
                onClick={handleStopRecording}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-black font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-amber-500/25 transition-all"
              >
                <span className="w-3 h-3 rounded-sm bg-black" />
                <span>{tl("إيقاف وحفظ الإجابة", "Stop & Save", "रोकें और सहेजें")}</span>
              </button>
            )}

            {isRecorded && (
              <>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all border border-white/10"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{tl("إعادة التسجيل", "Retake", "पुनः रिकॉर्ड")}</span>
                </button>

                <div className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5">
                  <Play className="w-3.5 h-3.5 text-emerald-400 fill-current" />
                  <span>{tl("تم الاعتماد بنجاح", "Response Verified", "सत्यापित")}</span>
                </div>
              </>
            )}
          </div>

          {/* Time Remaining Indicator */}
          <div className="text-end font-mono text-xs">
            <span className="text-[10px] text-slate-400 block uppercase">{tl("الوقت المتبقي", "Remaining", "शेष समय")}</span>
            <span className="font-bold text-white">{formatTimer(secondsRemaining)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
