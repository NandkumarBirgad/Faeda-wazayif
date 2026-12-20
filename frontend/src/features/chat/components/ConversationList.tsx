/**
 * features/chat/components/ConversationList.tsx
 *
 * Searchable conversation directory with category tabs, live counts,
 * clear search button, and frosted glass design.
 */
import React, { useState, useMemo } from "react"
import { Search, X, Plus } from "lucide-react"
import { useTranslation } from "@/i18n"
import { ConversationItem } from "./ConversationItem"
import { ConversationListSkeleton } from "./ChatSkeleton"
import { EmptyConversationState } from "./EmptyConversationState"
import type { ConversationSummary } from "../types/chat.types"

interface ConversationListProps {
  conversations: ConversationSummary[]
  activeId: number | null
  onSelect: (id: number) => void
  isLoading: boolean
  onStartNew?: () => void
  onQuickSupport?: () => void
}

type TabType = "all" | "applications" | "teams" | "direct"

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  activeId,
  onSelect,
  isLoading,
  onStartNew,
  onQuickSupport,
}) => {
  const { t, language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState<TabType>("all")
  const [unreadOnly, setUnreadOnly] = useState(false)

  // Filter conversations by tab, unread toggle, and search text
  const filteredConversations = useMemo(() => {
    return conversations.filter((c) => {
      if (unreadOnly && !(c.unreadCount > 0)) return false
      // Tab filter
      if (activeTab === "applications") {
        if (c.type !== "CANDIDATE_COMPANY") return false
      } else if (activeTab === "teams") {
        if (c.type !== "TEAM_INTERNAL" && c.type !== "TEAM_COMPANY") return false
      } else if (activeTab === "direct") {
        if (c.type !== "DIRECT") return false
      }

      // Search query filter
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase()
      const matchName = c.counterpart.name.toLowerCase().includes(q)
      const matchSubject = (c.subject || "").toLowerCase().includes(q)
      const matchLastMsg = (c.lastMessage?.body || "").toLowerCase().includes(q)
      return matchName || matchSubject || matchLastMsg
    })
  }, [conversations, activeTab, searchQuery, unreadOnly])

  return (
    <div className="flex flex-col h-full bg-[#07152E] border-e border-[#1E3B75]">
      {/* Search Header */}
      <div className="p-3.5 border-b border-[#1E3B75] space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[#8FB4FF] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("chat.searchPlaceholder")}
              className="w-full ps-9 pe-8 py-2 text-xs sm:text-sm font-medium rounded-xl bg-[#091936] border border-[#1E3B75] text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-[#A9BCDC] hover:text-white rounded-md cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {onStartNew && (
            <button
              type="button"
              onClick={onStartNew}
              title={L("بدء محادثة جديدة", "Start New Chat")}
              className="shrink-0 w-9 h-9 rounded-xl bg-[#091936] hover:bg-[#2F6BF0] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] hover:text-white flex items-center justify-center transition-all cursor-pointer md:hidden"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Clean 4-Column Filter Tabs */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#091936] border border-[#1E3B75] text-[11px]">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`py-1.5 px-1.5 rounded-lg font-bold transition-all text-center truncate cursor-pointer ${
              activeTab === "all"
                ? "bg-[#2F6BF0] text-white"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {t("chat.tabs.all")}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className={`py-1.5 px-1.5 rounded-lg font-bold transition-all text-center truncate cursor-pointer ${
              activeTab === "applications"
                ? "bg-[#2F6BF0] text-white"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {L("الوظائف", t("chat.tabs.applications"))}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("teams")}
            className={`py-1.5 px-1.5 rounded-lg font-bold transition-all text-center truncate cursor-pointer ${
              activeTab === "teams"
                ? "bg-[#2F6BF0] text-white"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {t("chat.tabs.teams")}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("direct")}
            className={`py-1.5 px-1.5 rounded-lg font-bold transition-all text-center truncate cursor-pointer ${
              activeTab === "direct"
                ? "bg-[#2F6BF0] text-white"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {L("مباشر", "Direct")}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setUnreadOnly(!unreadOnly)}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
              unreadOnly
                ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
            }`}
          >
            {L("غير مقروء فقط", "Unread Only")}
          </button>
          <span className="text-[10px] text-[#7C95BC] font-mono tabular-nums">
            {filteredConversations.length} {L("محادثة", "chats")}
          </span>
        </div>
      </div>

      {/* Conversations Scroll Container */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#1E3B75]/50">
        {isLoading ? (
          <ConversationListSkeleton />
        ) : filteredConversations.length === 0 ? (
          searchQuery ? (
            <EmptyConversationState type="no_results" />
          ) : (
            <EmptyConversationState
              type="no_conversations"
              onStartNew={onStartNew}
              onQuickSupport={onQuickSupport}
            />
          )
        ) : (
          filteredConversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={activeId === conv.id}
              onClick={() => onSelect(conv.id)}
            />
          ))
        )}
      </div>
    </div>
  )
}
