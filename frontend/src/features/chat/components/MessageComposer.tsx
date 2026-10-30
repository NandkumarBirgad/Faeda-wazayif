/**
 * features/chat/components/MessageComposer.tsx
 *
 * Interactive Message Input Composer Bar with:
 * - Quick response smart suggestion pills (Interview, Resume request, Welcome, Offers)
 * - Real system file picker for CV & portfolio attachments
 * - Live voice note recording simulator with timer & audio wave
 * - Emoji picker popover & quick reactions (👍, 🤝, 👏, 🎯, 🚀, ❤️, 🔥, ✨)
 * - Auto-expanding textarea & keyboard shortcuts (Enter to send, Shift+Enter for new line)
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
const QUICK_EMOJIS = ["👍", "🤝", "👏", "🎯", "🚀", "❤️", "💼", "✨", "🔥", "💯"]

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
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Smart suggestions tailored for ATS & recruitment conversations
  const SMART_SUGGESTIONS = [
    {
      id: "interview",
      icon: "🗓️",
      text: L("نعم، يسعدني تحديد موعد المقابلة يوم الخميس القادم الساعة 11:00 صباحاً 🗓️", "Yes, I would be pleased to schedule the interview next Thursday at 11:00 AM 🗓️"),
    },
    {
      id: "resume",
      icon: "📄",
      text: L("أرفقت لكم أحدث ملف سيرة ذاتية ومحفظة الأعمال للاطلاع والمراجعة 📄", "I have attached my latest CV and portfolio for your review 📄"),
    },
    {
      id: "welcome",
      icon: "🤝",
      text: L("مرحباً بك! يسعدني جداً التواصل ومناقشة الفرصة الوظيفية معكم.", "Welcome! I am delighted to connect and discuss this opportunity."),
    },
    {
      id: "offer",
      icon: "💼",
      text: L("نود مناقشة تفاصيل الحزمة الوظيفية والعرض المقدم", "We would like to discuss the offer details and compensation package."),
    },
    {
      id: "review",
      icon: "⚡",
      text: L("شكراً جزيلاً لكم، وأتطلع لمعرفة الخطوات القادمة في أقرب وقت 🚀", "Thank you very much; looking forward to the next steps soon 🚀"),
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
    const duration = recordingSeconds || 8
    setIsRecordingVoice(false)
    toast.success(
      L(
        `تم إرسال التسجيل الصوتي (${duration} ثانية) بنجاح!`,
        `Voice note (${duration}s) sent successfully!`
      )
    )
    await onSendMessage(`🎙️ [تسجيل صوتي - ${duration} ثوانٍ]`)
  }

  const handleTriggerFilePicker = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const sizeMb = (file.size / (1024 * 1024)).toFixed(1)
    toast.success(L(`تم إرفاق: ${file.name} (${sizeMb} MB)`, `Attached: ${file.name} (${sizeMb} MB)`))
    await onSendMessage(`📑 [ملف مرفق: ${file.name} - ${sizeMb} MB]`)
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const charsRemaining = MAX_CHARS - text.length
  const isNearLimit = charsRemaining < 200

  return (
    <div className="p-3 sm:p-4 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800 shrink-0 space-y-2.5">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* ── Interactive Smart Suggestion Quick Pills ── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1 shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30">
          <Sparkles className="h-3 w-3" />
          <span>{L("ردود ذكية:", "Quick Replies:")}</span>
        </span>
        {SMART_SUGGESTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSubmit(item.text)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-800/80 hover:bg-emerald-500/20 border border-slate-700/80 hover:border-emerald-500/40 text-slate-200 hover:text-emerald-300 text-[11px] font-semibold whitespace-nowrap transition-all shadow-sm shrink-0 cursor-pointer hover:scale-[1.02] active:scale-95"
          >
            <span>{item.icon}</span>
            <span className="truncate max-w-[220px]">{item.text}</span>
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
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleSendVoiceSimulation}
              className="px-3.5 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-all active:scale-95"
            >
              {L("إرسال التسجيل الصوتي", "Send Audio")}
            </button>
          </div>
        </div>
      ) : (
        /* ── Main Input Composer Box ── */
        <div className="relative flex flex-col bg-slate-950/90 rounded-2xl border border-slate-800 focus-within:border-emerald-500/50 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all shadow-inner">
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
                onClick={handleTriggerFilePicker}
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
                onClick={() =>
                  handleSubmit(
                    L(
                      "نود تحديد موعد مقابلة عمل تقنية معك عبر المنصة. متى يناسبك هذا الأسبوع؟ 🗓️",
                      "We would like to invite you for a technical interview. What date works best? 🗓️"
                    )
                  )
                }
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
                    ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-950/50 hover:scale-105 active:scale-95"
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
