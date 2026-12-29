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
import { Link } from "react-router-dom"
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
  Video,
  ArrowUpRight,
  Reply,
  Forward,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { localizeCodeLabel } from "@/lib/domain-labels"
import type { ChatMessage } from "../types/chat.types"
import toast from "react-hot-toast"
import { PURPOSEFUL_CHAT_REACTIONS, resolvePurposefulReaction } from "../constants/purposefulReactions"

interface MessageBubbleProps {
  message: ChatMessage
  searchQuery?: string
  onEdit?: (messageId: number, newBody: string) => Promise<void>
  onDelete?: (messageId: number) => Promise<void>
  onReaction?: (messageId: number, emoji: string) => void
  onReply?: (message: ChatMessage) => void
  onForward?: (message: ChatMessage) => void
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  searchQuery = "",
  onEdit,
  onDelete,
  onReaction,
  onReply,
  onForward,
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
  const meetingMatch = !isDeleted ? (message.body || "").match(/\/meeting\/[a-zA-Z0-9_-]+/) : null
  const meetingPath = meetingMatch ? meetingMatch[0] : null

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
      className={`group flex flex-col my-3 relative ${
        isOwn ? "items-end" : "items-start"
      }`}
    >
      {/* Clean Sender Header above Bubble matching Reference */}
      <span className="text-[11px] font-bold text-[#8FB4FF] mb-1 px-1">
        {isOwn ? L("أنت", "You") : message.senderName}
      </span>

      <div className={`flex items-end gap-2.5 max-w-[85%] sm:max-w-[74%] md:max-w-[66%] ${isOwn ? "flex-row-reverse" : "flex-row"}`}>
        {/* Avatar for counterpart */}
        {!isOwn && (
          <div className="w-8 h-8 rounded-full bg-[#091936] border border-[#1E3B75] shrink-0 overflow-hidden flex items-center justify-center text-xs font-bold text-[#8FB4FF]">
            {message.senderAvatar ? (
              <img
                src={message.senderAvatar}
                alt={message.senderName}
                className="w-full h-full object-cover"
              />
            ) : (
              message.senderName.charAt(0).toUpperCase()
            )}
          </div>
        )}

        {/* Bubble Container */}
        <div
          className={`relative rounded-2xl px-4 py-3 transition-all ${
            isOwn
              ? "bg-[#2F6BF0] text-white rounded-ee-sm border border-[#2F6BF0]"
              : "bg-[#0C1F44] text-white rounded-es-sm border border-[#1E3B75]"
          } ${isDeleted ? "italic opacity-70" : ""}`}
        >
          {/* Message Content or Inline Edit */}
          {isEditing ? (
            <div className="space-y-2 min-w-[240px]">
              <textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                className="w-full p-2.5 text-sm rounded-xl bg-[#091936] border border-[#1E3B75] text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
                rows={2}
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="p-1 rounded hover:bg-white/20 text-white/80 hover:text-white cursor-pointer"
                  title={t("chat.message.cancel")}
                >
                  <X className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  disabled={isSubmitting}
                  className="px-3 py-1 text-xs rounded-lg bg-white text-[#2F6BF0] font-extrabold hover:bg-[#D7E3F8] cursor-pointer"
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
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer ${
                    isOwn
                      ? "bg-white text-[#2F6BF0]"
                      : "bg-[#2F6BF0] text-white"
                  }`}
                >
                  {isPlayingAudio ? (
                    <Pause className="w-4 h-4 fill-current" />
                  ) : (
                    <Play className={`w-4 h-4 fill-current ${isRTL ? "rotate-180" : ""}`} />
                  )}
                </button>

                {/* Equalizer wave bars */}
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
                          ? "bg-[#2F6BF0]"
                          : "bg-[#1E3B75]"
                      }`}
                    />
                  ))}
                </div>

                <Volume2 className="w-4 h-4 opacity-75 shrink-0" />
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
                className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  isOwn
                    ? "bg-[#091936]/70 border-white/25 hover:bg-[#07152E]/75"
                    : "bg-[#091936] border-[#1E3B75] hover:border-[#2F6BF0]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#2F6BF0]/20 text-[#8FB4FF] flex items-center justify-center shrink-0 border border-[#2F6BF0]/30">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate max-w-[160px] sm:max-w-[200px]">
                      {fileName}
                    </p>
                    <p className="text-[10px] opacity-75">{fileSize} • PDF</p>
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
            /* ── Normal Text Body + WhatsApp Quoted Reply Block + Meeting Room Card ── */
            <div className="space-y-2.5">
              {(() => {
                const raw = message.body || ""
                const sepIdx = raw.indexOf("\n---\n")
                const hasQuote = raw.startsWith("↩ ") && sepIdx > 0
                const quoteLine = hasQuote ? raw.slice(2, sepIdx).trim() : null
                const mainText = hasQuote ? raw.slice(sepIdx + 5) : raw
                const isSearchMatch =
                  Boolean(searchQuery.trim()) &&
                  mainText.toLowerCase().includes(searchQuery.trim().toLowerCase())

                return (
                  <>
                    {quoteLine && (
                      <div
                        className={`rounded-xl px-3 py-2 text-xs border-s-4 ${
                          isOwn
                            ? "bg-[#091936]/70 border-white/80 text-white/95"
                            : "bg-[#091936] border-[#2F6BF0] text-[#D7E3F8]"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[10px] font-bold opacity-85 mb-0.5">
                          <Reply className="w-3 h-3 shrink-0" />
                          <span>{L("رد على رسالة", "Replied to")}</span>
                        </div>
                        <p className="truncate text-[11px]">{quoteLine}</p>
                      </div>
                    )}
                    <div
                      dir="auto"
                      className={`text-sm whitespace-pre-wrap break-words leading-relaxed font-sans text-start ${
                        isSearchMatch ? "ring-2 ring-amber-400/70 bg-amber-500/10 rounded-lg p-1.5" : ""
                      }`}
                    >
                      {localizeCodeLabel(mainText, language)}
                    </div>
                  </>
                )
              })()}
              {meetingPath && (
                <Link
                  to={meetingPath}
                  className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all hover:brightness-110 ${
                    isOwn
                      ? "bg-white/10 border-white/25 text-white"
                      : "bg-[#091936] border-[#2F6BF0] text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#2F6BF0] flex items-center justify-center text-white shrink-0">
                      <Video className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 text-start">
                      <div className="text-xs font-extrabold truncate">
                        {L("انضم للمقابلة", "Join On-Site Video Interview")}
                      </div>
                      <div className="text-[10px] text-[#D7E3F8] font-mono truncate">{meetingPath}</div>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-white shrink-0" />
                </Link>
              )}
            </div>
          )}

          {/* Purposeful Career Reaction Badges on Bubble */}
          {Object.keys(localReactions).length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5 pt-1.5 border-t border-white/10">
              {Object.entries(localReactions).map(([emoji, count]) => {
                const meta = resolvePurposefulReaction(emoji)
                const IconComp = meta.icon
                return (
                  <button
                    type="button"
                    key={emoji}
                    onClick={() => handleToggleReaction(emoji)}
                    title={L(meta.labelAr, meta.labelEn)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[11px] cursor-pointer transition-all"
                  >
                    <IconComp className="w-3 h-3 text-[#8FB4FF]" />
                    <span className="text-[10px] font-bold text-[#D7E3F8]">
                      {L(meta.labelAr, meta.labelEn)}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#8FB4FF]">
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          {/* Footer info: time, edited tag, read check */}
          <div
            className={`flex items-center gap-1.5 mt-1.5 text-[10px] ${
              isOwn ? "text-[#D7E3F8] justify-end" : "text-[#7C95BC] justify-end"
            }`}
          >
            {message.editedAt && !isDeleted && (
              <span className="opacity-80">({t("chat.message.edited")})</span>
            )}
            <span>{formatTime(message.createdAt)}</span>
            {isOwn && !isDeleted && (
              <span className="inline-flex items-center">
                {message.isRead ? (
                  <CheckCheck className="w-3.5 h-3.5 text-white" />
                ) : (
                  <Check className="w-3.5 h-3.5 text-[#D7E3F8]/70" />
                )}
              </span>
            )}
          </div>

          {/* Interactive Hover Actions Menu */}
          {!isDeleted && !isEditing && (
            <div
              className={`absolute -top-3.5 ${
                isOwn ? "left-2" : "right-2"
              } opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 p-1 rounded-xl bg-[#0C1F44] border border-[#1E3B75] shadow-xl z-10`}
            >
              {/* Purposeful Quick Reactions */}
              {PURPOSEFUL_CHAT_REACTIONS.slice(0, 5).map((item) => {
                const IconComp = item.icon
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleToggleReaction(item.key)}
                    title={L(item.labelAr, item.labelEn)}
                    className="p-1.5 hover:bg-[#091936] rounded-lg transition-transform hover:scale-110 cursor-pointer"
                  >
                    <IconComp className="w-3.5 h-3.5 text-[#8FB4FF]" />
                  </button>
                )
              })}

              {onReply && (
                <button
                  type="button"
                  onClick={() => onReply(message)}
                  className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white hover:bg-[#091936] transition-colors cursor-pointer"
                  title={L("رد على الرسالة", "Reply")}
                >
                  <Reply className="w-3.5 h-3.5" />
                </button>
              )}

              {onForward && (
                <button
                  type="button"
                  onClick={() => onForward(message)}
                  className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white hover:bg-[#091936] transition-colors cursor-pointer"
                  title={L("تحويل الرسالة", "Forward")}
                >
                  <Forward className="w-3.5 h-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={handleCopyMessage}
                className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white hover:bg-[#091936] transition-colors cursor-pointer"
                title={L("نسخ الرسالة", "Copy Message")}
              >
                <Copy className="w-3.5 h-3.5" />
              </button>

              {isOwn && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-[#8FB4FF] hover:bg-[#091936] transition-colors cursor-pointer"
                    title={t("chat.message.edit")}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-rose-400 hover:bg-[#091936] transition-colors cursor-pointer"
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
    </div>
  )
}
