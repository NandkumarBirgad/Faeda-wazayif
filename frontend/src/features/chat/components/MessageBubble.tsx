/**
 * features/chat/components/MessageBubble.tsx
 *
 * Renders individual chat message bubble with sender avatar, read status,
 * interactive emoji reaction bar, copy action, and edit & delete options.
 */
import React, { useState } from "react"
import { Check, CheckCheck, Edit2, Trash2, X, Copy } from "lucide-react"
import { useTranslation } from "@/i18n"
import type { ChatMessage } from "../types/chat.types"
import toast from "react-hot-toast"

interface MessageBubbleProps {
  message: ChatMessage
  onEdit?: (messageId: number, newBody: string) => Promise<void>
  onDelete?: (messageId: number) => Promise<void>
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onEdit,
  onDelete,
}) => {
  const { t, isRTL, language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [isEditing, setIsEditing] = useState(false)
  const [editBody, setEditBody] = useState(message.body)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [reactions, setReactions] = useState<{ [emoji: string]: number }>({})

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
    setReactions((prev) => ({
      ...prev,
      [emoji]: (prev[emoji] || 0) + 1,
    }))
  }

  return (
    <div
      className={`group flex items-end gap-2.5 my-3 relative ${
        isOwn ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar for counterpart */}
      {!isOwn && (
        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 shrink-0 overflow-hidden flex items-center justify-center text-xs font-bold text-slate-300 shadow-sm">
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
        className={`relative max-w-[85%] sm:max-w-[70%] md:max-w-[60%] rounded-2xl p-4 shadow-md transition-all ${
          isOwn
            ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-br-none shadow-emerald-950/40"
            : "bg-slate-900/95 text-slate-100 rounded-bl-none border border-slate-800 shadow-slate-950/50"
        } ${isDeleted ? "italic opacity-70" : ""}`}
      >
        {/* Sender Name if in group/team */}
        {!isOwn && (
          <div className="text-[11px] font-bold text-emerald-400 mb-1 flex items-center justify-between">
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
        ) : (
          <div className="text-sm whitespace-pre-wrap break-words leading-relaxed font-sans">
            {message.body}
          </div>
        )}

        {/* Reaction badges on bubble */}
        {Object.keys(reactions).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2 pt-1 border-t border-white/10">
            {Object.entries(reactions).map(([emoji, count]) => (
              <span
                key={emoji}
                onClick={() => handleToggleReaction(emoji)}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-950/80 border border-white/15 text-[11px] cursor-pointer hover:scale-110 transition-transform shadow-xs"
              >
                <span>{emoji}</span>
                <span className="font-mono text-[9px] font-bold text-slate-300">{count}</span>
              </span>
            ))}
          </div>
        )}

        {/* Footer info: time, edited tag, read check */}
        <div
          className={`flex items-center gap-1.5 mt-2 text-[10px] ${
            isOwn ? "text-emerald-100 justify-end" : "text-slate-400 justify-end"
          }`}
        >
          {message.editedAt && !isDeleted && (
            <span className="opacity-80">({t("chat.message.edited")})</span>
          )}
          <span>{formatTime(message.createdAt)}</span>
          {isOwn && !isDeleted && (
            <span className="inline-flex items-center">
              {message.isRead ? (
                <CheckCheck className="w-3.5 h-3.5 text-emerald-200" />
              ) : (
                <Check className="w-3.5 h-3.5 text-emerald-200/70" />
              )}
            </span>
          )}
        </div>

        {/* Interactive Hover Actions Menu */}
        {!isDeleted && !isEditing && (
          <div
            className={`absolute -top-3 ${
              isOwn ? "left-2" : "right-2"
            } opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 p-1 rounded-xl bg-slate-900 border border-slate-700 shadow-lg backdrop-blur-md z-10`}
          >
            {/* Quick Emoji reactions */}
            {["👍", "❤️", "🤝", "👏"].map((emoji) => (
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
              <Copy className="w-3 h-3" />
            </button>

            {isOwn && (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors cursor-pointer"
                  title={t("chat.message.edit")}
                >
                  <Edit2 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                  title={t("chat.message.delete")}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
