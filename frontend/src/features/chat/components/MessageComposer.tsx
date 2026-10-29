/**
 * features/chat/components/MessageComposer.tsx
 *
 * Interactive Message Input Composer Bar with:
 * - Quick response smart suggestion pills (Interview, Resume request, Welcome, Offers)
 * - Emoji picker popover & quick reactions (👍, 🤝, 👏, 🎯, 🚀, ❤️)
 * - File attachment button with ATS upload simulation
 * - Voice message simulation bar
 * - Auto-expanding textarea & keyboard shortcuts
 */
import React, { useState, useRef, useEffect } from "react"
import {
  Send,
  Loader2,
  Paperclip,
  Smile,
  Calendar,
  Sparkles,
  Mic,
  X,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"

interface MessageComposerProps {
  onSendMessage: (body: string) => Promise<void>
  disabled?: boolean
}

const MAX_CHARS = 4000

const QUICK_EMOJIS = ["👍", "🤝", "👏", "🎯", "🚀", "❤️", "💼", "✨"]

export const MessageComposer: React.FC<MessageComposerProps> = ({
  onSendMessage,
  disabled = false,
}) => {
  const { t, isRTL, language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [text, setText] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [isRecordingVoice, setIsRecordingVoice] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Smart suggestions tailored for ATS & recruitment conversations
  const SMART_SUGGESTIONS = [
    {
      id: "interview",
      icon: "🗓️",
      text: L("نود تحديد موعد لمقابلة عمل عبر المنصة", "We would like to schedule an interview with you."),
    },
    {
      id: "resume",
      icon: "📄",
      text: L("يرجى تزويدنا بالسيرة الذاتية المحدثة ومحفظة الأعمال", "Please provide your updated resume and portfolio."),
    },
    {
      id: "welcome",
      icon: "🤝",
      text: L("مرحباً بك! اطلعت على ملفك المهني ويسعدنا التواصل معك.", "Welcome! I reviewed your profile and we are thrilled to connect."),
    },
    {
      id: "offer",
      icon: "💼",
      text: L("نود مناقشة تفاصيل العرض الوظيفي والحزمة المقدمة", "We would like to discuss the job offer and package details."),
    },
    {
      id: "review",
      icon: "⚡",
      text: L("تم استلام بياناتك وسنوافيك بالرد خلال 24 ساعة", "Your details have been received; we will respond within 24h."),
    },
  ]

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        140
      )}px`
    }
  }, [text])

  // Recording timer simulation
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (isRecordingVoice) {
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1)
      }, 1000)
    } else {
      setRecordingSeconds(0)
    }
    return () => clearInterval(interval)
  }, [isRecordingVoice])

  const handleSubmit = async (overrideText?: string) => {
    const trimmed = (overrideText !== undefined ? overrideText : text).trim()
    if (!trimmed || isSending || disabled) return

    setIsSending(true)
    try {
      await onSendMessage(trimmed)
      setText("")
      setShowEmojiPicker(false)
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto"
        textareaRef.current.focus()
      }
    } finally {
      setIsSending(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleInsertEmoji = (emoji: string) => {
    setText((prev) => prev + emoji)
    textareaRef.current?.focus()
  }

  const handleSendVoiceSimulation = async () => {
    setIsRecordingVoice(false)
    toast.success(L(`تم إرسال التسجيل الصوتي (${recordingSeconds} ثانية) بنجاح!`, `Voice note (${recordingSeconds}s) sent successfully!`))
    await onSendMessage(`🎙️ [تسجيل صوتي - ${recordingSeconds} ثانية]`)
  }

  const handleAttachFile = () => {
    toast.success(L("تم فتح مستعرض الملفات لإرفاق السيرة الذاتية أو الوثائق", "File selector ready for resume or document upload"))
  }

  const charsRemaining = MAX_CHARS - text.length
  const isNearLimit = charsRemaining < 200

  return (
    <div className="p-3 sm:p-4 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 shrink-0 space-y-2.5">
      {/* ── Interactive Smart Suggestion Quick Pills ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 shrink-0 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <Sparkles className="h-3 w-3" />
          <span>{L("ردود سريعة:", "Quick Replies:")}</span>
        </span>
        {SMART_SUGGESTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSubmit(item.text)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800/80 hover:bg-emerald-500/15 border border-slate-700/80 hover:border-emerald-500/30 text-slate-300 hover:text-emerald-300 text-[11px] font-semibold whitespace-nowrap transition-all shadow-sm shrink-0 cursor-pointer hover:scale-[1.02] active:scale-95"
          >
            <span>{item.icon}</span>
            <span className="truncate max-w-[200px]">{item.text}</span>
          </button>
        ))}
      </div>

      {/* ── Voice Recording Active Bar ── */}
      {isRecordingVoice ? (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-rose-500 animate-ping" />
            <span className="text-xs font-bold font-mono">
              {L("جاري تسجيل رسالة صوتية...", "Recording Voice Note...")} (0:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsRecordingVoice(false)}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleSendVoiceSimulation}
              className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md"
            >
              {L("إرسال التسجيل", "Send Audio")}
            </button>
          </div>
        </div>
      ) : (
        /* ── Main Input Composer Box ── */
        <div className="relative flex flex-col bg-slate-950/80 rounded-2xl border border-slate-800 focus-within:border-emerald-500/50 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all shadow-inner">
          {/* Emoji Popover */}
          {showEmojiPicker && (
            <div className="flex items-center gap-1.5 p-2 bg-slate-900 border-b border-slate-800 animate-in fade-in overflow-x-auto">
              <span className="text-[10px] text-slate-400 font-bold px-1.5">
                {L("تفاعل سريع:", "Reactions:")}
              </span>
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleInsertEmoji(emoji)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-sm transition-transform hover:scale-125 cursor-pointer"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2 p-2 sm:p-2.5">
            {/* Action Tools Left */}
            <div className="flex items-center gap-1 shrink-0 pb-1">
              <button
                type="button"
                onClick={handleAttachFile}
                title={L("إرفاق ملف / سيرة ذاتية", "Attach file or resume")}
                className="p-2 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                title={L("رموز تعبيرية", "Emoji Picker")}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  showEmojiPicker
                    ? "text-emerald-400 bg-emerald-500/10"
                    : "text-slate-400 hover:text-emerald-400 hover:bg-slate-800"
                }`}
              >
                <Smile className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => handleSubmit(L("نود تحديد موعد مقابلة عمل تقنية معك. متى يناسبك هذا الأسبوع؟ 🗓️", "We would like to invite you for a technical interview. What date works best? 🗓️"))}
                title={L("دعوة لمقابلة", "Schedule Interview Invitation")}
                className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Calendar className="h-4 w-4" />
              </button>
            </div>

            {/* Textarea */}
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t("chat.composer.placeholder")}
              disabled={disabled || isSending}
              maxLength={MAX_CHARS}
              rows={1}
              className="flex-1 max-h-[140px] resize-none bg-transparent border-0 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-0 px-2 py-1.5 leading-relaxed"
            />

            {/* Character Limit Badge (if close to limit) */}
            {isNearLimit && (
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                  charsRemaining < 0
                    ? "text-rose-400 bg-rose-950/40"
                    : "text-amber-400 bg-amber-950/40"
                }`}
              >
                {charsRemaining}
              </span>
            )}

            {/* Right Tools: Voice & Send */}
            <div className="flex items-center gap-1 shrink-0 pb-1">
              {!text.trim() && (
                <button
                  type="button"
                  onClick={() => setIsRecordingVoice(true)}
                  title={L("تسجيل رسالة صوتية", "Record Voice Note")}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Mic className="h-4 w-4" />
                </button>
              )}

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={!text.trim() || isSending || disabled}
                className={`p-2.5 rounded-xl font-bold transition-all shrink-0 flex items-center justify-center cursor-pointer ${
                  text.trim() && !isSending && !disabled
                    ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950/50 hover:scale-105 active:scale-95"
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                }`}
                title={t("chat.composer.send")}
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
