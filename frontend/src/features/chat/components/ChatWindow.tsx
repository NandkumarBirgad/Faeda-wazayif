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
import { useConversation, useChatActions } from "../hooks/useChat"
import { ChatHeader } from "./ChatHeader"
import { MessageBubble } from "./MessageBubble"
import { MessageComposer } from "./MessageComposer"
import { MessageStreamSkeleton } from "./ChatSkeleton"
import { EmptyConversationState } from "./EmptyConversationState"
import { useTranslation } from "@/i18n"

interface ChatWindowProps {
  conversationId: number | null
  onBack?: () => void
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversationId,
  onBack,
}) => {
  const { isRTL } = useTranslation()
  const { data, isLoading } = useConversation(conversationId)
  const { sendMessage, editMessage, deleteMessage, markAsRead, toggleReaction } =
    useChatActions()
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [isTyping, setIsTyping] = useState(false)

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

  if (!conversationId) {
    return <EmptyConversationState type="select_prompt" />
  }

  if (isLoading && !conversation) {
    return (
      <div className="flex-1 flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/40">
        <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
        <MessageStreamSkeleton />
      </div>
    )
  }

  if (!conversation) {
    return <EmptyConversationState type="select_prompt" />
  }

  // Handle message sending
  const handleSendMessage = async (body: string) => {
    // Show typing indicator during the 1.6s auto-reply window
    setIsTyping(true)
    setTimeout(() => {
      setIsTyping(false)
    }, 1600)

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
              <span className="px-3.5 py-1 rounded-full text-[11px] font-medium bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shadow-xs border border-slate-300/40 dark:border-slate-700/60">
                {msgDate}
              </span>
            </div>
          )}
          <MessageBubble
            message={msg}
            onEdit={handleEditMessage}
            onDelete={handleDeleteMessage}
            onReaction={handleToggleReaction}
          />
        </React.Fragment>
      )
    })
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50/60 dark:bg-slate-900/40 overflow-hidden relative">
      {/* Header */}
      <ChatHeader conversation={conversation} onBack={onBack} />

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-1">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center p-6 bg-white/60 dark:bg-slate-800/40 rounded-2xl border border-slate-200/60 dark:border-slate-700/40 max-w-sm">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                هذه بداية المحادثة المهنية المباشرة. أرسل رسالة للبدء.
              </p>
            </div>
          </div>
        ) : (
          renderMessagesWithDates()
        )}

        {/* Counterpart Animated Typing Indicator */}
        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-400 py-2 animate-in fade-in">
            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] text-emerald-400 font-bold overflow-hidden shrink-0">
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
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-2xl rounded-bl-none shadow-md">
              <span className="text-xs font-medium text-slate-300">
                {isRTL
                  ? `${conversation.counterpart.name} يكتب الآن`
                  : `${conversation.counterpart.name} is typing`}
              </span>
              <span className="flex items-center gap-1 ms-1">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce"
                  style={{ animationDelay: "150ms" }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce"
                  style={{ animationDelay: "300ms" }}
                />
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <MessageComposer onSendMessage={handleSendMessage} />
    </div>
  )
}
