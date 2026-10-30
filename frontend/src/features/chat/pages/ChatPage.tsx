/**
 * features/chat/pages/ChatPage.tsx
 *
 * Professional Chat workspace supporting Candidate, Company, and Team communication.
 * Responsive two-pane master-detail view with deep link orchestration,
 * auto-selection of active conversation on desktop, and executive status chips.
 */
import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { MessageSquare, ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react"
import { useTranslation } from "@/i18n"
import { useConversations, useChatActions } from "../hooks/useChat"
import { ConversationList } from "../components/ConversationList"
import { ChatWindow } from "../components/ChatWindow"
import type { ConversationType } from "../types/chat.types"

export function ChatPage() {
  const { t, isRTL, language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: conversations = [], isLoading } = useConversations()
  const { createConversation } = useChatActions()

  const [activeConvId, setActiveConvId] = useState<number | null>(null)
  const [isMobileWindowOpen, setIsMobileWindowOpen] = useState(false)

  // Handle URL query parameters for deep linking
  useEffect(() => {
    const convIdParam = searchParams.get("conversationId")
    if (convIdParam && Number(convIdParam) > 0) {
      setActiveConvId(Number(convIdParam))
      setIsMobileWindowOpen(true)
      return
    }

    // Auto-select first conversation on larger screens if none selected
    if (!activeConvId && conversations.length > 0 && window.innerWidth >= 768) {
      setActiveConvId(conversations[0].id)
    }

    // Handle "new conversation" deep link trigger
    const isNew = searchParams.get("new")
    const targetType = searchParams.get("type") as ConversationType | null
    const targetId = searchParams.get("targetId")
    const contextType = searchParams.get("contextType") || "direct"
    const contextId = searchParams.get("contextId") || ""
    const subject = searchParams.get("subject") || ""

    if (isNew === "true" && targetType && targetId) {
      createConversation({
        type: targetType,
        targetId: Number(targetId),
        contextType,
        contextId,
        subject,
      }).then((res) => {
        if (res?.conversation?.id) {
          setActiveConvId(res.conversation.id)
          setIsMobileWindowOpen(true)
          setSearchParams({ conversationId: String(res.conversation.id) })
        }
      })
    }
  }, [searchParams, conversations, activeConvId, createConversation, setSearchParams])

  // Select conversation
  const handleSelectConversation = (id: number) => {
    setActiveConvId(id)
    setIsMobileWindowOpen(true)
    setSearchParams({ conversationId: String(id) })
  }

  // Back to list on mobile
  const handleMobileBack = () => {
    setIsMobileWindowOpen(false)
    setSearchParams({})
  }

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-600 flex items-center justify-center text-white shadow-lg shadow-emerald-600/25">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {t("chat.title")}
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="w-3 h-3" />
                <span>{L("نظام المحادثة المباشر", "Real-Time ATS")}</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {t("chat.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>{L("4 محادثات نشطة", "4 Active Threads")}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>{isRTL ? "مراسلات مشفرة وآمنة" : "Encrypted & Secure Messages"}</span>
          </div>
        </div>
      </div>

      {/* Main Split-Pane Shell */}
      <div className="bg-white dark:bg-slate-900/95 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-950/10 overflow-hidden flex h-[calc(100vh-215px)] min-h-[540px]">
        {/* Left Pane: Conversation List */}
        <div
          className={`w-full md:w-80 lg:w-[380px] shrink-0 h-full ${
            isMobileWindowOpen ? "hidden md:block" : "block"
          }`}
        >
          <ConversationList
            conversations={conversations}
            activeId={activeConvId}
            onSelect={handleSelectConversation}
            isLoading={isLoading}
          />
        </div>

        {/* Right Pane: Active Chat Window */}
        <div
          className={`flex-1 h-full ${
            !isMobileWindowOpen ? "hidden md:flex" : "flex"
          }`}
        >
          <ChatWindow
            conversationId={activeConvId}
            onBack={handleMobileBack}
          />
        </div>
      </div>
    </div>
  )
}
