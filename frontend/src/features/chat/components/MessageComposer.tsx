/**
 * features/chat/components/MessageComposer.tsx
 *
 * Interactive Message Input Composer Bar with:
 * - Purposeful professional career markers bar & collapsible smart suggestions + AI Draft
 * - Real system file picker for CV & portfolio attachments
 * - Live voice note recording simulator with timer & audio wave
 * - Auto-expanding textarea & keyboard shortcuts (Enter to send, Shift+Enter for new line)
 */
import React, { useState, useRef, useEffect } from "react"
import {
  Send,
  Loader2,
  Paperclip,
  BookmarkCheck,
  Calendar,
  Sparkles,
  Mic,
  X,
  Wand2,
  FileText,
  Briefcase,
  Handshake,
  CheckCircle2,
  Reply,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"
import { PURPOSEFUL_CHAT_REACTIONS } from "../constants/purposefulReactions"

interface MessageComposerProps {
  onSendMessage: (body: string) => Promise<void>
  disabled?: boolean
  replyingTo?: { id: number; senderName: string; body: string } | null
  onCancelReply?: () => void
  conversationContext?: {
    subject?: string
    counterpartName?: string
    lastMessageBody?: string
  }
}

const MAX_CHARS = 4000

export const MessageComposer: React.FC<MessageComposerProps> = ({
  onSendMessage,
  disabled = false,
  replyingTo,
  onCancelReply,
  conversationContext,
}) => {
  const { t, isRTL, language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [text, setText] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showQuickReplies, setShowQuickReplies] = useState(false)
  const [isRecordingVoice, setIsRecordingVoice] = useState(false)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Smart suggestions tailored for ATS & recruitment conversations (purposeful Lucide icons)
  const SMART_SUGGESTIONS = [
    {
      id: "interview",
      IconComp: Calendar,
      text: L("نعم، يسعدني تحديد موعد المقابلة يوم الخميس القادم الساعة 11:00 صباحاً.", "Yes, I would be pleased to schedule the interview next Thursday at 11:00 AM."),
    },
    {
      id: "resume",
      IconComp: FileText,
      text: L("أرفقت لكم أحدث ملف سيرة ذاتية ومحفظة الأعمال للاطلاع والمراجعة.", "I have attached my latest CV and portfolio for your review."),
    },
    {
      id: "welcome",
      IconComp: Handshake,
      text: L("مرحباً بك! يسعدني جداً التواصل ومناقشة الفرصة الوظيفية معكم.", "Welcome! I am delighted to connect and discuss this opportunity."),
    },
    {
      id: "offer",
      IconComp: Briefcase,
      text: L("نود مناقشة تفاصيل الحزمة الوظيفية والعرض المقدم.", "We would like to discuss the offer details and compensation package."),
    },
    {
      id: "review",
      IconComp: CheckCircle2,
      text: L("شكراً جزيلاً لكم، وأتطلع لاستكمال الخطوات القادمة في أقرب وقت.", "Thank you very much; looking forward to the next hiring steps."),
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

    let finalBody = trimmed
    if (replyingTo) {
      const cleanRaw = replyingTo.body.includes("\n---\n")
        ? replyingTo.body.split("\n---\n").slice(1).join(" ")
        : replyingTo.body
      const snippet = cleanRaw.replace(/\s+/g, " ").trim().slice(0, 90)
      finalBody = `↩ ${replyingTo.senderName}: ${snippet}\n---\n${trimmed}`
    }

    setIsSending(true)
    try {
      await onSendMessage(finalBody)
      setText("")
      setShowEmojiPicker(false)
      onCancelReply?.()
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

  // AI Smart Reply Drafter based on current conversation context
  const handleAiDraftReply = () => {
    const last = (conversationContext?.lastMessageBody || "").toLowerCase()
    const subj = (conversationContext?.subject || "").toLowerCase()
    const isInterview =
      last.includes("/meeting/") ||
      last.includes("مقابلة") ||
      last.includes("interview") ||
      subj.includes("interview") ||
      subj.includes("مقابلة")

    let draft = ""
    if (isInterview) {
      draft = L(
        "شكراً لتحديد موعد المقابلة! تم الاطلاع على رابط الغرفة، وسأكون متواجداً قبل الموعد بـ 5 دقائق بإذن الله.",
        "Thank you for scheduling the interview! I have noted the meeting room link and will join 5 minutes ahead of time."
      )
    } else if (subj.includes("support") || subj.includes("دعم") || last.includes("دعم")) {
      draft = L(
        "أهلاً بكم، أشكركم على سرعة الاستجابة. أرجو موافاتي بأي خطوات إضافية مطلوبة من جانبي.",
        "Thank you for your prompt support. Please let me know if any additional information is needed from my side."
      )
    } else {
      draft = L(
        "مرحباً، يسعدني التواصل معكم ومناقشة تفاصيل هذه الفرصة. أتطلع لردكم الكريم.",
        "Hello! Thank you for connecting. I would be glad to discuss the opportunity details and next steps with you."
      )
    }
    setText(draft)
    textareaRef.current?.focus()
    toast.success(L("تم تجهيز مسودة رد ذكية — يمكنك تعديلها أو إرسالها", "AI reply drafted — review or edit before sending"))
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
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const charsRemaining = MAX_CHARS - text.length
  const isNearLimit = charsRemaining < 200

  return (
    <div className="p-3 sm:p-4 bg-[#0C1F44] border-t border-[#1E3B75] shrink-0 space-y-2.5">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Expandable Smart Suggestions Drawer (collapsed by default to keep chat clean) */}
      {showQuickReplies && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
          <button
            type="button"
            onClick={handleAiDraftReply}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-extrabold whitespace-nowrap transition-all shrink-0 cursor-pointer"
            title={L("صياغة رد بالذكاء الاصطناعي حسب سياق المحادثة", "Draft context-aware AI reply")}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span>{L("صياغة رد AI", "AI Draft Reply")}</span>
          </button>
          {SMART_SUGGESTIONS.map((item) => {
            const IconComp = item.IconComp
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  handleSubmit(item.text)
                  setShowQuickReplies(false)
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-[#D7E3F8] hover:text-white text-[11px] font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer"
              >
                <IconComp className="w-3 h-3 text-[#8FB4FF] shrink-0" />
                <span className="truncate max-w-[200px]">{item.text}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* WhatsApp-Style Quoted Reply Preview Strip */}
      {replyingTo && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] border-s-4 border-s-[#2F6BF0]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#8FB4FF]">
              <Reply className="w-3 h-3 shrink-0" />
              <span className="truncate">{L(`الرد على: ${replyingTo.senderName}`, `Replying to ${replyingTo.senderName}`)}</span>
            </div>
            <p className="text-[11px] text-[#D7E3F8] truncate mt-0.5">
              {replyingTo.body.includes("\n---\n")
                ? replyingTo.body.split("\n---\n").slice(1).join(" ")
                : replyingTo.body}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancelReply}
            className="p-1 rounded-lg text-[#A9BCDC] hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Voice Recording Active Bar */}
      {isRecordingVoice ? (
        <div className="flex items-center justify-between p-3 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300">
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
              className="p-1.5 rounded-lg bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:text-white text-xs transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleSendVoiceSimulation}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-all cursor-pointer"
            >
              {L("إرسال التسجيل الصوتي", "Send Audio")}
            </button>
          </div>
        </div>
      ) : (
        /* Clean Unified Composer Box matching Reference */
        <div className="relative flex flex-col bg-[#091936] rounded-2xl border border-[#1E3B75] focus-within:border-[#2F6BF0] transition-all">
          {/* Purposeful Career Markers Strip + Smart Replies Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 px-3 py-2 border-b border-[#1E3B75]/70">
            <div className="flex flex-wrap items-center gap-1.5">
              {PURPOSEFUL_CHAT_REACTIONS.slice(0, 4).map((item) => {
                const IconComp = item.icon
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleInsertEmoji(L(item.insertTagAr, item.insertTagEn))}
                    title={L(item.labelAr, item.labelEn)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0C1F44] hover:bg-[#2F6BF0] border border-[#1E3B75] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer"
                  >
                    <IconComp className="w-3 h-3" />
                    <span>{L(item.labelAr, item.labelEn)}</span>
                  </button>
                )
              })}
              {showEmojiPicker &&
                PURPOSEFUL_CHAT_REACTIONS.slice(4).map((item) => {
                  const IconComp = item.icon
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleInsertEmoji(L(item.insertTagAr, item.insertTagEn))}
                      title={L(item.labelAr, item.labelEn)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0C1F44] hover:bg-[#2F6BF0] border border-[#1E3B75] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer"
                    >
                      <IconComp className="w-3 h-3" />
                      <span>{L(item.labelAr, item.labelEn)}</span>
                    </button>
                  )
                })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowQuickReplies(!showQuickReplies)}
                title={L("ردود سريعة وذكاء اصطناعي", "Quick Replies & AI Draft")}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                  showQuickReplies
                    ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                    : "bg-[#0C1F44] border-[#1E3B75] text-[#8FB4FF] hover:text-white"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span className="hidden sm:inline">{L("ردود ذكية", "Smart Replies")}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                title={L("المزيد من الإشارات المهنية", "More Career Markers")}
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  showEmojiPicker
                    ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                    : "bg-[#0C1F44] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                }`}
              >
                <BookmarkCheck className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-end gap-2 p-2.5">
            {/* Compact Attachment & Interview Invite Tools */}
            <div className="flex items-center gap-1 shrink-0 pb-0.5">
              <button
                type="button"
                onClick={handleTriggerFilePicker}
                title={L("إرفاق ملف / سيرة ذاتية", "Attach file or resume")}
                className="p-2 rounded-xl text-[#A9BCDC] hover:text-white hover:bg-[#0C1F44] transition-colors cursor-pointer"
              >
                <Paperclip className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() =>
                  handleSubmit(
                    L(
                      "نود تحديد موعد مقابلة عمل تقنية معك عبر المنصة. متى يناسبك هذا الأسبوع؟",
                      "We would like to invite you for a technical interview on the platform. What date works best?"
                    )
                  )
                }
                title={L("دعوة لمقابلة", "Schedule Interview Invitation")}
                className="p-2 rounded-xl text-[#A9BCDC] hover:text-white hover:bg-[#0C1F44] transition-colors cursor-pointer"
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
              className="flex-1 max-h-[140px] resize-none bg-transparent border-0 text-sm text-white placeholder-[#7C95BC] focus:outline-none focus:ring-0 px-2 py-1.5 leading-relaxed"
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
            <div className="flex items-center gap-1.5 shrink-0 pb-0.5">
              {!text.trim() && (
                <button
                  type="button"
                  onClick={() => setIsRecordingVoice(true)}
                  title={L("تسجيل رسالة صوتية", "Record Voice Note")}
                  className="p-2 rounded-xl text-[#A9BCDC] hover:text-white hover:bg-[#0C1F44] transition-colors cursor-pointer"
                >
                  <Mic className="h-4 w-4" />
                </button>
              )}

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSubmit()}
                disabled={!text.trim() || isSending || disabled}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all shrink-0 flex items-center justify-center gap-1.5 cursor-pointer ${
                  text.trim() && !isSending && !disabled
                    ? "bg-[#2F6BF0] hover:bg-[#2559D4] text-white"
                    : "bg-[#0C1F44] border border-[#1E3B75] text-[#A9BCDC]/60 cursor-not-allowed"
                }`}
                title={t("chat.composer.send")}
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Send className={`w-3.5 h-3.5 ${isRTL ? "rotate-180" : ""}`} />
                    <span>{L("إرسال", "Send")}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
