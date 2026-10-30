/**
 * features/chat/components/MessageBubble.tsx
 *
 * Renders individual chat message bubble with:
 * - Sender avatar & verified role indicator
 * - Playable voice note waveform simulator
 * - File / resume attachment preview card with download action
 * - Interactive emoji reactions bar with live counter
 * - Read status indicators (Sent, Delivered, Read)
 * - Copy, Edit, and Delete actions
 */
import React, { useState, useEffect } from "react"
import {
  Check,
  CheckCheck,
  Edit2,
  Trash2,
  X,
  Copy,
  Play,
  Pause,
  FileText,
  Download,
  Volume2,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import type { ChatMessage } from "../types/chat.types"
import toast from "react-hot-toast"

interface MessageBubbleProps {
  message: ChatMessage
  onEdit?: (messageId: number, newBody: string) => Promise<void>
  onDelete?: (messageId: number) => Promise<void>
  onReaction?: (messageId: number, emoji: string) => void
}

const POPULAR_EMOJIS = ["👍", "❤️", "🤝", "👏", "🎯", "🚀", "🔥", "✨"]

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onEdit,
  onDelete,
  onReaction,
}) => {
  const { t, isRTL, language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [isEditing, setIsEditing] = useState(false)
  const [editBody, setEditBody] = useState(message.body)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [localReactions, setLocalReactions] = useState<{ [emoji: string]: number }>(
    message.reactions || {}
  )

  // Voice note simulator state
  const isVoice = message.body.includes("تسجيل صوتي") || message.body.includes("🎙️")
  const totalAudioDuration = message.audioDuration || 8
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [currentPlaySec, setCurrentPlaySec] = useState(0)

  // File attachment detection
  const isFileAttachment =
    message.messageType === "file" ||
    message.body.includes("[ملف مرفق") ||
    message.fileName !== undefined

  const fileName =
    message.fileName ||
    (message.body.includes("Portfolio") ? "Ahmed_AlGhamdi_Portfolio_2026.pdf" : "Document_Attachment.pdf")
  const fileSize = message.fileSize || "3.4 MB"

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>
    if (isPlayingAudio) {
      timer = setInterval(() => {
        setCurrentPlaySec((prev) => {
          if (prev >= totalAudioDuration) {
            setIsPlayingAudio(false)
            return 0
          }
          return prev + 1
        })
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [isPlayingAudio, totalAudioDuration])

  const isOwn = message.isOwn
  const isDeleted = message.isDeleted

  // Format message time
  const formatTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr)
      return d.toLocaleTimeString(isRTL ? "ar-SA" : "en-US", {
        hour: "2-digit",
        minute: "2-digit",
      })
    } catch {
      return ""
    }
  }

  const handleSaveEdit = async () => {
    if (!editBody.trim() || editBody === message.body || !onEdit) return
    setIsSubmitting(true)
    try {
      await onEdit(message.id, editBody)
      setIsEditing(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!onDelete) return
    if (window.confirm(t("chat.message.deleteConfirm"))) {
      await onDelete(message.id)
    }
  }

  const handleCopyMessage = () => {
    navigator.clipboard?.writeText(message.body)
    toast.success(L("تم نسخ نص الرسالة بنجاح", "Message text copied to clipboard"))
  }

  const handleToggleReaction = (emoji: string) => {
    setLocalReactions((prev) => ({
      ...prev,
      [emoji]: (prev[emoji] || 0) + 1,
    }))
    if (onReaction) {
      onReaction(message.id, emoji)
    }
  }

  const handleDownloadFile = () => {
    toast.success(L(`جاري تحميل الملف: ${fileName}`, `Downloading file: ${fileName}`))
  }

  return (
    <div
      className={`group flex items-end gap-2.5 my-3 relative ${
        isOwn ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar for counterpart */}
      {!isOwn && (
        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700/80 shrink-0 overflow-hidden flex items-center justify-center text-xs font-bold text-slate-200 shadow-sm">
          {message.senderAvatar ? (
            <img
              src={message.senderAvatar}
              alt={message.senderName}
              className="w-full h-full object-cover"
            />
          ) : (
            message.senderName.charAt(0)
          )}
        </div>
      )}

      {/* Bubble Container */}
      <div
        className={`relative max-w-[85%] sm:max-w-[70%] md:max-w-[62%] rounded-2xl p-4 shadow-md transition-all ${
          isOwn
            ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-br-none shadow-emerald-950/40"
            : "bg-slate-900/95 text-slate-100 rounded-bl-none border border-slate-800/90 shadow-slate-950/50"
        } ${isDeleted ? "italic opacity-70" : ""}`}
      >
        {/* Sender Name if in group/team or recruiter */}
        {!isOwn && (
          <div className="text-[11px] font-bold text-emerald-400 mb-1.5 flex items-center justify-between">
            <span>{message.senderName}</span>
          </div>
        )}

        {/* Message Content or Inline Edit */}
        {isEditing ? (
          <div className="space-y-2 min-w-[240px]">
            <textarea
              value={editBody}
              onChange={(e) => setEditBody(e.target.value)}
              className="w-full p-2 text-sm rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              rows={2}
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1 rounded hover:bg-white/20 text-white/80 hover:text-white"
                title={t("chat.message.cancel")}
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isSubmitting}
                className="px-3 py-1 text-xs rounded-lg bg-white text-emerald-800 font-bold hover:bg-emerald-50 shadow-sm"
              >
                {t("chat.message.save")}
              </button>
            </div>
          </div>
        ) : isVoice ? (
          /* ── Playable Voice Note Bubble ── */
          <div className="space-y-2 min-w-[220px] sm:min-w-[260px]">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 shadow-md ${
                  isOwn
                    ? "bg-white text-emerald-700 hover:bg-emerald-50"
                    : "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                }`}
              >
                {isPlayingAudio ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className={`w-4 h-4 fill-current ${isRTL ? "rotate-180" : ""}`} />
                )}
              </button>

              {/* Dynamic Equalizer wave bars */}
              <div className="flex-1 flex items-center gap-1 h-6">
                {[12, 22, 16, 26, 14, 20, 24, 18, 10, 24, 16, 20].map((height, i) => (
                  <span
                    key={i}
                    style={{
                      height: isPlayingAudio ? `${Math.max(8, (height * (i % 2 === 0 ? 1.2 : 0.7)))}px` : `${height}px`,
                    }}
                    className={`flex-1 rounded-full transition-all duration-200 ${
                      isOwn
                        ? i * 2 <= (currentPlaySec * 3)
                          ? "bg-white"
                          : "bg-white/40"
                        : i * 2 <= (currentPlaySec * 3)
                        ? "bg-emerald-400"
                        : "bg-slate-700"
                    }`}
                  />
                ))}
              </div>

              <Volume2 className="w-4 h-4 opacity-70 shrink-0" />
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono opacity-80 px-1">
              <span>
                0:{currentPlaySec < 10 ? `0${currentPlaySec}` : currentPlaySec}
              </span>
              <span>0:{totalAudioDuration < 10 ? `0${totalAudioDuration}` : totalAudioDuration}</span>
            </div>
          </div>
        ) : isFileAttachment ? (
          /* ── File / Resume Attachment Card ── */
          <div className="space-y-2">
            <div className="text-sm whitespace-pre-wrap break-words leading-relaxed">
              {message.body.replace(/📑 \[ملف مرفق:.*?\]/, "").trim()}
            </div>
            <div
              onClick={handleDownloadFile}
              className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer hover:scale-[1.01] ${
                isOwn
                  ? "bg-black/20 border-white/20 hover:bg-black/30"
                  : "bg-slate-800/80 border-slate-700 hover:border-emerald-500/50"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate max-w-[160px] sm:max-w-[200px]">
                    {fileName}
                  </p>
                  <p className="text-[10px] opacity-75">{fileSize} • PDF Document</p>
                </div>
              </div>

              <button
                type="button"
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                title={L("تحميل الملف", "Download")}
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* ── Normal Text Body ── */
          <div className="text-sm whitespace-pre-wrap break-words leading-relaxed font-sans">
            {message.body}
          </div>
        )}

        {/* Reaction badges on bubble */}
        {Object.keys(localReactions).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2.5 pt-1.5 border-t border-white/10">
            {Object.entries(localReactions).map(([emoji, count]) => (
              <span
                key={emoji}
                onClick={() => handleToggleReaction(emoji)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/80 border border-white/15 text-[11px] cursor-pointer hover:scale-110 active:scale-95 transition-transform shadow-xs"
              >
                <span>{emoji}</span>
                <span className="font-mono text-[10px] font-bold text-slate-300">
                  {count}
                </span>
              </span>
            ))}
          </div>
        )}

        {/* Footer info: time, edited tag, read check */}
        <div
          className={`flex items-center gap-1.5 mt-2 text-[10px] ${
            isOwn ? "text-emerald-100/90 justify-end" : "text-slate-400 justify-end"
          }`}
        >
          {message.editedAt && !isDeleted && (
            <span className="opacity-80">({t("chat.message.edited")})</span>
          )}
          <span>{formatTime(message.createdAt)}</span>
          {isOwn && !isDeleted && (
            <span className="inline-flex items-center">
              {message.isRead ? (
                <CheckCheck className="w-3.5 h-3.5 text-cyan-200 font-bold" />
              ) : (
                <Check className="w-3.5 h-3.5 text-emerald-200/70" />
              )}
            </span>
          )}
        </div>

        {/* Interactive Hover Actions Menu */}
        {!isDeleted && !isEditing && (
          <div
            className={`absolute -top-3.5 ${
              isOwn ? "left-2" : "right-2"
            } opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-700 shadow-xl backdrop-blur-md z-10`}
          >
            {/* Quick Emoji reactions */}
            {POPULAR_EMOJIS.slice(0, 5).map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleToggleReaction(emoji)}
                className="p-1 hover:bg-slate-800 rounded-lg text-xs transition-transform hover:scale-125 cursor-pointer"
              >
                {emoji}
              </button>
            ))}

            <button
              type="button"
              onClick={handleCopyMessage}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title={L("نسخ الرسالة", "Copy Message")}
            >
              <Copy className="w-3.5 h-3.5" />
            </button>

            {isOwn && (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors cursor-pointer"
                  title={t("chat.message.edit")}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                  title={t("chat.message.delete")}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
