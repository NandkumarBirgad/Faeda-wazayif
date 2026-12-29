/**
 * features/chat/components/ConversationItem.tsx
 *
 * Conversation item card in the chat list with:
 * - Counterpart avatar & online presence pulse
 * - Verified recruitment badge
 * - Time and unread message counter
 * - Read receipt checkmarks on last message preview
 */
import React from "react"
import { Building2, Users, User, Check, CheckCheck, ShieldCheck } from "lucide-react"
import { useTranslation } from "@/i18n"
import { localizeCodeLabel } from "@/lib/domain-labels"
import { UnreadBadge } from "./UnreadBadge"
import type { ConversationSummary } from "../types/chat.types"

interface ConversationItemProps {
  conversation: ConversationSummary
  isActive: boolean
  onClick: () => void
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive,
  onClick,
}) => {
  const { t, isRTL, language } = useTranslation()
  const counterpart = conversation.counterpart
  const lastMsg = conversation.lastMessage

  // Format relative timestamp
  const formatTime = (dateStr?: string) => {
    if (!dateStr) return ""
    try {
      const d = new Date(dateStr)
      const now = new Date()
      const diffMs = now.getTime() - d.getTime()
      const diffMin = Math.floor(diffMs / (1000 * 60))
      const diffHours = Math.floor(diffMin / 60)
      const diffDays = Math.floor(diffHours / 24)

      if (diffMin < 2) return t("chat.time.justNow")
      if (diffMin < 60) return t("chat.time.minutesAgo", { count: diffMin })
      if (diffHours < 24) return t("chat.time.hoursAgo", { count: diffHours })
      if (diffDays === 1) return t("chat.time.yesterday")
      return d.toLocaleDateString(isRTL ? "ar-SA" : "en-US", {
        month: "short",
        day: "numeric",
      })
    } catch {
      return ""
    }
  }

  return (
    <button
      onClick={onClick}
      className={`w-full text-start px-3.5 py-3 flex items-center gap-3 transition-all hover:bg-[#091936] relative cursor-pointer ${
        isActive
          ? "bg-[#112754] border-s-[3px] border-s-[#2F6BF0]"
          : ""
      }`}
    >
      {/* Avatar with live online dot */}
      <div className="relative shrink-0">
        <div className="w-10 h-10 rounded-full bg-[#2F6BF0]/90 border border-[#5B9BF8]/40 flex items-center justify-center overflow-hidden font-bold text-white text-sm shadow-sm">
          {counterpart.avatar ? (
            <img
              src={counterpart.avatar}
              alt={counterpart.name}
              className="w-full h-full object-cover"
            />
          ) : counterpart.type === "company" ? (
            <Building2 className="w-4 h-4 text-white" />
          ) : counterpart.type === "team" ? (
            <Users className="w-4 h-4 text-white" />
          ) : counterpart.name ? (
            <span>{counterpart.name.charAt(0)}</span>
          ) : (
            <User className="w-4 h-4 text-white" />
          )}
        </div>
        {counterpart.online !== false && (
          <span className="absolute bottom-0 end-0 w-2.5 h-2.5 rounded-full bg-[#2F6BF0] ring-2 ring-[#07152E]" />
        )}
      </div>

      {/* Main Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <h4
              className={`text-sm font-bold truncate ${
                conversation.unreadCount > 0 || isActive
                  ? "text-white font-extrabold"
                  : "text-[#D7E3F8]"
              }`}
            >
              {counterpart.name}
            </h4>
            {counterpart.badge && (
              <ShieldCheck className="w-3.5 h-3.5 text-[#2F6BF0] shrink-0" />
            )}
          </div>
          <span className="text-[11px] text-[#7C95BC] shrink-0 font-mono">
            {formatTime(conversation.lastMessageAt)}
          </span>
        </div>

        {/* Latest message snippet & Unread count badge */}
        <div className="flex items-center justify-between gap-2">
          <p
            className={`text-xs truncate flex items-center gap-1 ${
              conversation.unreadCount > 0
                ? "text-white font-semibold"
                : "text-[#A9BCDC]"
            }`}
          >
            {lastMsg?.isOwn && (
              <span className="shrink-0 text-[#8FB4FF]">
                {lastMsg.isRead ? (
                  <CheckCheck className="w-3.5 h-3.5 text-[#2F6BF0]" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
              </span>
            )}
            <span className="truncate">
              {lastMsg?.isDeleted
                ? t("chat.message.deleted")
                : (lastMsg?.body || conversation.subject)
                ? localizeCodeLabel(lastMsg?.body || conversation.subject, language)
                : "بدء محادثة جديدة..."}
            </span>
          </p>

          <UnreadBadge count={conversation.unreadCount} size="sm" />
        </div>
      </div>
    </button>
  )
}
