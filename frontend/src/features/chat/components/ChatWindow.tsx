/**
 * features/chat/components/ChatWindow.tsx
 *
 * Active chat window containing:
 * - Counterpart verified header with Call & ATS tools
 * - Date-separated message stream with voice note players and file cards
 * - Real-time animated typing indicator
 * - Interactive message composer with smart suggestion pills
 */
import React, { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { Video, Search, X, Forward } from "lucide-react"
import { useConversation, useChatActions } from "../hooks/useChat"
import { ChatHeader } from "./ChatHeader"
import { MessageBubble } from "./MessageBubble"
import { MessageComposer } from "./MessageComposer"
import { MessageStreamSkeleton } from "./ChatSkeleton"
import { EmptyConversationState } from "./EmptyConversationState"
import { useTranslation } from "@/i18n"
import type { ChatMessage, ConversationSummary } from "../types/chat.types"
import toast from "react-hot-toast"
import faedaWhiteLogo from "@/assets/logos/faeda_white_logo.png"

interface ChatWindowProps {
  conversationId: number | null
  conversations?: ConversationSummary[]
  onBack?: () => void
  onStartNew?: () => void
  onQuickSupport?: () => void
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversationId,
  conversations = [],
  onBack,
  onStartNew,
  onQuickSupport,
}) => {
  const { isRTL, language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const { data, isLoading } = useConversation(conversationId)
  const { sendMessage, editMessage, deleteMessage, markAsRead, toggleReaction } =
    useChatActions()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [isTyping, setIsTyping] = useState(false)
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null)
  const [forwardingMsg, setForwardingMsg] = useState<ChatMessage | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [chatSearchQuery, setChatSearchQuery] = useState("")

  const conversation = data?.conversation
  const messages = data?.messages || []

  // Auto-mark conversation as read when active
  useEffect(() => {
    if (conversationId && conversation && conversation.unreadCount > 0) {
      markAsRead(conversationId)
    }
  }, [conversationId, conversation?.unreadCount, markAsRead])

  // Scroll to bottom when messages update or counterpart starts typing
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.length, isTyping])

  // Detect an embedded on-site /meeting/... link inside messages so user can join with 1 click
  // Must stay above all early returns to satisfy Rules of Hooks
  const detectedMeetingPath = React.useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = (messages[i].body || "").match(/\/meeting\/[a-zA-Z0-9_-]+/)
      if (m) return m[0]
    }
    return null
  }, [messages])

  if (!conversationId) {
    return (
      <EmptyConversationState
        type="select_prompt"
        onStartNew={onStartNew}
        onQuickSupport={onQuickSupport}
      />
    )
  }

  if (isLoading && !conversation) {
    return (
      <div className="flex-1 flex flex-col h-full bg-[#091936]">
        <div className="h-16 border-b border-[#1E3B75] bg-[#0C1F44] animate-pulse" />
        <MessageStreamSkeleton />
      </div>
    )
  }

  if (!conversation) {
    return (
      <EmptyConversationState
        type="select_prompt"
        onStartNew={onStartNew}
        onQuickSupport={onQuickSupport}
      />
    )
  }

  // Handle message sending cleanly without fake typing simulation on live DB threads
  const handleSendMessage = async (body: string) => {
    if (conversationId > 1_000_000_000_000) {
      setIsTyping(true)
      setTimeout(() => {
        setIsTyping(false)
      }, 1600)
    }

    await sendMessage({
      convId: conversationId,
      payload: { body, messageType: "text" },
    })
  }

  // Handle message edit
  const handleEditMessage = async (msgId: number, newBody: string) => {
    await editMessage({
      msgId,
      body: newBody,
      convId: conversationId,
    })
  }

  // Handle message soft-delete
  const handleDeleteMessage = async (msgId: number) => {
    await deleteMessage({
      msgId,
      convId: conversationId,
    })
  }

  // Handle emoji reaction
  const handleToggleReaction = (msgId: number, emoji: string) => {
    toggleReaction(conversationId, msgId, emoji)
  }

  const handleForwardToConversation = async (targetConvId: number) => {
    if (!forwardingMsg) return
    const raw = forwardingMsg.body || ""
    const cleanText = raw.includes("\n---\n") ? raw.split("\n---\n").slice(1).join("\n") : raw
    try {
      await sendMessage({
        convId: targetConvId,
        payload: {
          body: `${L("رسالة محوّلة:", "Forwarded:")} ${cleanText}`,
          messageType: "text",
        },
      })
      setForwardingMsg(null)
      toast.success(L("تم تحويل الرسالة بنجاح", "Message forwarded"))
    } catch {
      toast.error(L("تعذر تحويل الرسالة", "Forward failed"))
    }
  }

  // Group messages by date
  const renderMessagesWithDates = () => {
    let lastDate = ""

    return messages.map((msg) => {
      const msgDate = new Date(msg.createdAt).toLocaleDateString(
        isRTL ? "ar-SA" : "en-US",
        {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }
      )

      const showDateDivider = msgDate !== lastDate
      lastDate = msgDate

      return (
        <React.Fragment key={msg.id}>
          {showDateDivider && (
            <div className="flex items-center justify-center my-4">
              <span className="px-3.5 py-1 rounded-full text-[11px] font-bold bg-[#0C1F44] text-[#A9BCDC] border border-[#1E3B75]">
                {msgDate}
              </span>
            </div>
          )}
          <MessageBubble
            message={msg}
            searchQuery={chatSearchQuery}
            onEdit={handleEditMessage}
            onDelete={handleDeleteMessage}
            onReaction={handleToggleReaction}
            onReply={(m) => setReplyingTo(m)}
            onForward={(m) => setForwardingMsg(m)}
          />
        </React.Fragment>
      )
    })
  }

  return (
    <div className="flex-1 min-w-0 flex flex-col h-full bg-[#07152E] overflow-hidden relative">
      {/* Header */}
      <ChatHeader
        conversation={conversation}
        onBack={onBack}
        isSearchOpen={searchOpen}
        onToggleSearch={() => {
          setSearchOpen(!searchOpen)
          if (searchOpen) setChatSearchQuery("")
        }}
      />

      {/* In-Chat Search Bar */}
      {searchOpen && (
        <div className="px-4 py-2 bg-[#091936] border-b border-[#1E3B75] flex items-center gap-2">
          <Search className="w-4 h-4 text-[#8FB4FF] shrink-0" />
          <input
            type="text"
            autoFocus
            value={chatSearchQuery}
            onChange={(e) => setChatSearchQuery(e.target.value)}
            placeholder={L("ابحث داخل رسائل هذه المحادثة...", "Search inside this chat...")}
            className="flex-1 bg-transparent text-xs text-white placeholder-[#7C95BC] focus:outline-none"
          />
          {chatSearchQuery && (
            <span className="text-[11px] font-mono text-[#8FB4FF] shrink-0">
              {messages.filter((m) => m.body.toLowerCase().includes(chatSearchQuery.toLowerCase())).length}{" "}
              {L("نتيجة", "matches")}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false)
              setChatSearchQuery("")
            }}
            className="text-[#A9BCDC] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Active Meeting Link Banner (only when a /meeting/... link is detected) */}
      {detectedMeetingPath && (
        <div className="px-4 py-2 bg-[#0C1F44] border-b border-[#1E3B75] flex items-center justify-between gap-2 text-xs min-w-0">
          <span className="text-[#8FB4FF] font-bold text-[11px] truncate">
            {isRTL ? "تمت مشاركة رابط غرفة مقابلة فيديو مباشرة" : "Direct Video Interview Room Link Ready"}
          </span>
          <Link
            to={detectedMeetingPath}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-[11px] transition-all shrink-0"
          >
            <Video className="w-3.5 h-3.5" />
            <span>{isRTL ? "انضم للمقابلة" : "Join Interview Room"}</span>
          </Link>
        </div>
      )}

      {/* Message Stream with Subtle Faeda Watermark */}
      <div className="flex-1 relative overflow-hidden flex flex-col">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 flex flex-col items-center justify-center opacity-[0.045]"
        >
          <img src={faedaWhiteLogo} alt="" className="w-48 sm:w-64 h-auto object-contain" />
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-1 relative z-10">
          {messages.length === 0 ? (
            <div className="h-full min-h-[260px] flex items-center justify-center">
              <div className="text-center p-6 bg-[#0C1F44] rounded-2xl border border-[#1E3B75] max-w-sm">
                <p className="text-xs text-[#A9BCDC]">
                  هذه بداية المحادثة المهنية المباشرة. أرسل رسالة للبدء.
                </p>
              </div>
            </div>
          ) : (
            renderMessagesWithDates()
          )}

          {/* Counterpart Animated Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-[#A9BCDC] py-2 animate-in fade-in">
              <div className="w-7 h-7 rounded-full bg-[#0C1F44] border border-[#1E3B75] flex items-center justify-center text-[10px] text-[#8FB4FF] font-bold overflow-hidden shrink-0">
                {conversation.counterpart.avatar ? (
                  <img
                    src={conversation.counterpart.avatar}
                    alt={conversation.counterpart.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  conversation.counterpart.name.charAt(0)
                )}
              </div>
              <div className="flex items-center gap-1.5 bg-[#0C1F44] border border-[#1E3B75] px-3.5 py-2 rounded-2xl rounded-bl-none shadow-md">
                <span className="text-xs font-medium text-[#D7E3F8]">
                  {isRTL
                    ? `${conversation.counterpart.name} يكتب الآن`
                    : `${conversation.counterpart.name} is typing`}
                </span>
                <span className="flex items-center gap-1 ms-1">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#2F6BF0] animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#2F6BF0] animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#2F6BF0] animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Composer */}
      <MessageComposer
        onSendMessage={handleSendMessage}
        replyingTo={
          replyingTo
            ? { id: replyingTo.id, senderName: replyingTo.senderName, body: replyingTo.body }
            : null
        }
        onCancelReply={() => setReplyingTo(null)}
        conversationContext={{
          subject: conversation.subject,
          counterpartName: conversation.counterpart.name,
          lastMessageBody: messages[messages.length - 1]?.body || "",
        }}
      />

      {/* Forward Message Modal */}
      {forwardingMsg && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-[#1E3B75] bg-[#0C1F44] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#1E3B75] bg-[#091936] px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-white">
                <Forward className="w-4 h-4 text-[#8FB4FF]" />
                <span>{L("تحويل الرسالة إلى محادثة", "Forward Message")}</span>
              </div>
              <button type="button" onClick={() => setForwardingMsg(null)} className="text-[#A9BCDC] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-2 max-h-72 overflow-y-auto">
              {conversations.filter((c) => c.id !== conversationId).length === 0 ? (
                <p className="p-4 text-center text-xs text-[#A9BCDC]">
                  {L("لا توجد محادثات أخرى للتحويل إليها حالياً", "No other conversations available")}
                </p>
              ) : (
                conversations
                  .filter((c) => c.id !== conversationId)
                  .map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleForwardToConversation(c.id)}
                      className="w-full text-start p-3 rounded-xl bg-[#091936] hover:bg-[#112754] border border-[#1E3B75] hover:border-[#2F6BF0] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{c.counterpart.name}</div>
                        <div className="text-[11px] text-[#A9BCDC] truncate">{c.subject}</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-[#2F6BF0] text-white text-[11px] font-bold shrink-0">
                        {L("إرسال", "Send")}
                      </span>
                    </button>
                  ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
