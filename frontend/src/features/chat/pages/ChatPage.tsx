/**
 * features/chat/pages/ChatPage.tsx
 *
 * Faeda Executive Career & Customer Support Messaging Workspace.
 * Structured LinkedIn-style workflow (thread context, verified roles, directory compose)
 * paired with Faeda's navy/sapphire visual identity across Candidate, Company, and Admin portals.
 */
import { useState, useEffect, useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import {
  MessageSquare,
  Plus,
  Search,
  X,
  Building2,
  User,
  Headphones,
  Send,
} from "lucide-react"
import { Mail as MailIcon, MessageSquare as ChatModeIcon } from "lucide-react"
import { useTranslation } from "@/i18n"
import { useAuthStore } from "@/store/auth.store"
import { useConversations, useChatActions } from "../hooks/useChat"
import { chatService } from "../services/chat.service"
import { ConversationList } from "../components/ConversationList"
import { ChatWindow } from "../components/ChatWindow"
import { FaedaMailPanel } from "../components/FaedaMailPanel"
import type { ChatContact, ConversationType } from "../types/chat.types"
import toast from "react-hot-toast"

export function ChatPage() {
  const { t, language } = useTranslation()
  const { user } = useAuthStore()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const [searchParams, setSearchParams] = useSearchParams()
  const [workspaceMode, setWorkspaceMode] = useState<"chat" | "mail">(
    searchParams.get("mode") === "mail" ? "mail" : "chat"
  )

  useEffect(() => {
    setWorkspaceMode(searchParams.get("mode") === "mail" ? "mail" : "chat")
  }, [searchParams])
  const { data: conversations = [], isLoading, refetch } = useConversations()
  const { createConversation } = useChatActions()

  const [activeConvId, setActiveConvId] = useState<number | null>(null)
  const [isMobileWindowOpen, setIsMobileWindowOpen] = useState(false)

  // Structured New Message / Contact Directory Modal
  const [showNewModal, setShowNewModal] = useState(false)
  const [contactSearch, setContactSearch] = useState("")
  const [contacts, setContacts] = useState<ChatContact[]>([])
  const [isLoadingContacts, setIsLoadingContacts] = useState(false)
  const [selectedContact, setSelectedContact] = useState<ChatContact | null>(null)
  const [newSubject, setNewSubject] = useState("")
  const [initialMessage, setInitialMessage] = useState("")
  const [isStartingChat, setIsStartingChat] = useState(false)

  const totalUnread = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [conversations]
  )

  // Handle URL query parameters for deep linking
  useEffect(() => {
    const convIdParam = searchParams.get("conversationId")
    if (convIdParam && Number(convIdParam) > 0) {
      setActiveConvId(Number(convIdParam))
      setIsMobileWindowOpen(true)
      return
    }

    if (!activeConvId && conversations.length > 0 && window.innerWidth >= 768) {
      setActiveConvId(conversations[0].id)
    }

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

  // Load contacts directory when modal opens or query changes
  useEffect(() => {
    if (!showNewModal) return
    let mounted = true
    setIsLoadingContacts(true)
    const timer = setTimeout(() => {
      chatService
        .getContacts(contactSearch.trim(), "all")
        .then((list) => {
          if (mounted) setContacts(list)
        })
        .finally(() => {
          if (mounted) setIsLoadingContacts(false)
        })
    }, 200)
    return () => {
      mounted = false
      clearTimeout(timer)
    }
  }, [showNewModal, contactSearch])

  const handleSelectConversation = (id: number) => {
    setActiveConvId(id)
    setIsMobileWindowOpen(true)
    setSearchParams({ conversationId: String(id) })
  }

  const handleMobileBack = () => {
    setIsMobileWindowOpen(false)
    setSearchParams({})
  }

  // One-click Faeda Admin / Customer Support Chat
  const handleQuickAdminSupport = async () => {
    setIsStartingChat(true)
    try {
      const res = await createConversation({
        type: "DIRECT",
        targetId: 1,
        targetType: "admin",
        contextType: "support",
        subject: L("دعم العملاء والاستفسارات المباشرة", "Faeda Customer & Admin Support"),
      })
      if (res?.conversation?.id) {
        await refetch()
        setActiveConvId(res.conversation.id)
        setIsMobileWindowOpen(true)
        setSearchParams({ conversationId: String(res.conversation.id) })
      }
    } catch {
      toast.error(L("تعذر فتح محادثة الدعم", "Could not open support chat"))
    } finally {
      setIsStartingChat(false)
    }
  }

  const handleStartDirectConversation = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedContact) {
      toast.error(L("اختر جهة التواصل أولاً", "Please select a contact first"))
      return
    }
    setIsStartingChat(true)
    try {
      const res = await createConversation({
        type: selectedContact.convType || "DIRECT",
        targetId: selectedContact.id,
        targetType: selectedContact.type,
        subject:
          newSubject.trim() ||
          L(`تواصل مهني — ${selectedContact.name}`, `Career Thread — ${selectedContact.name}`),
        contextType: selectedContact.type === "admin" || user?.role === "admin" ? "support" : "direct",
        initialMessage: initialMessage.trim() || undefined,
      })
      if (res?.conversation?.id) {
        await refetch()
        setActiveConvId(res.conversation.id)
        setIsMobileWindowOpen(true)
        setSearchParams({ conversationId: String(res.conversation.id) })
        setShowNewModal(false)
        setSelectedContact(null)
        setNewSubject("")
        setInitialMessage("")
        toast.success(L("تم فتح المحادثة بنجاح", "Conversation ready"))
      }
    } catch {
      toast.error(L("تعذر بدء المحادثة", "Could not start conversation"))
    } finally {
      setIsStartingChat(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Clean Executive Header matching Reference */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {L("الدردشة", t("chat.title"), "चैट")}
            </h1>
            {totalUnread > 0 && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#2F6BF0] text-white text-[11px] font-bold tabular-nums">
                {L(`${totalUnread} غير مقروءة`, `${totalUnread} Unread`)}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#A9BCDC] mt-0.5">
            {L(
              "تواصل مباشر داخل الفرق ومع الشركات والمرشحين وخدمة العملاء",
              "Direct messaging across teams, companies, candidates, and support"
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
          {/* Chat / Faeda Mail Switcher (for Candidate & Company; Admin has separate /admin/mail & /admin/chat sections) */}
          {user?.role !== "admin" && (
            <div className="flex items-center rounded-xl border border-[#1E3B75] bg-[#091936] p-1">
              <button
                type="button"
                onClick={() => setWorkspaceMode("chat")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  workspaceMode === "chat"
                    ? "bg-[#2F6BF0] text-white"
                    : "text-[#A9BCDC] hover:text-white"
                }`}
              >
                <ChatModeIcon className="w-3.5 h-3.5" />
                <span>{L("الدردشة", "Chat", "चैट")}</span>
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode("mail")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  workspaceMode === "mail"
                    ? "bg-[#2F6BF0] text-white"
                    : "text-[#A9BCDC] hover:text-white"
                }`}
              >
                <MailIcon className="w-3.5 h-3.5" />
                <span>{L("بريد فائدة", "Faeda Mail", "मेल")}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{L("محادثة جديدة", "New Message", "नया संदेश")}</span>
          </button>
        </div>
      </div>

      {workspaceMode === "mail" ? (
        <FaedaMailPanel isAr={language === "ar"} />
      ) : (
        <>
          {/* Main Split-Pane Shell */}
          <div className="bg-[#0C1F44] rounded-2xl border border-[#1E3B75] shadow-2xl overflow-hidden flex h-[calc(100vh-185px)] min-h-[540px]">
        <div
          className={`w-full md:w-[310px] lg:w-[335px] shrink-0 h-full ${
            isMobileWindowOpen ? "hidden md:block" : "block"
          }`}
        >
          <ConversationList
            conversations={conversations}
            activeId={activeConvId}
            onSelect={handleSelectConversation}
            isLoading={isLoading}
            onStartNew={() => setShowNewModal(true)}
            onQuickSupport={user?.role !== "admin" ? handleQuickAdminSupport : undefined}
          />
        </div>

        <div
          className={`flex-1 min-w-0 h-full ${
            !isMobileWindowOpen ? "hidden md:flex" : "flex"
          }`}
        >
          <ChatWindow
            conversationId={activeConvId}
            conversations={conversations}
            onBack={handleMobileBack}
            onStartNew={() => setShowNewModal(true)}
            onQuickSupport={user?.role !== "admin" ? handleQuickAdminSupport : undefined}
          />
        </div>

        {/* PDF Page 7 — Third End Pane (Team Members & Shared PDF Files) for Candidate/Company/Team */}
        {user?.role !== "admin" && (
          <aside className="hidden xl:flex w-64 shrink-0 flex-col border-s border-[#1E3B75] bg-[#07152E] p-4 space-y-5 overflow-y-auto">
            <div className="space-y-3">
              <h3 className="faeda-section-title text-xs font-extrabold text-white">
                {L("أعضاء الفريق", "Team Members")}
              </h3>
              <div className="space-y-2.5 text-xs">
                {[
                  { name: "فاطمة محمد", role: L("مطورة مواقع", "Web Developer"), ch: "ف" },
                  { name: L("[اسم العضو]", "Member"), role: L("مطور خلفية", "Backend Dev"), ch: "ع" },
                ].map((m, i) => (
                  <div key={i} className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#2F6BF0] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                      {m.ch}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-white truncate">{m.name}</div>
                      <div className="text-[10px] text-[#A9BCDC] truncate">{m.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#1E3B75]">
              <h3 className="faeda-section-title text-xs font-extrabold text-white">
                {L("الملفات", "Shared Files")}
              </h3>
              <button
                type="button"
                onClick={() => toast.success(L("تم فتح ملف أعمال الفريق PDF", "Opened Team Portfolio PDF"))}
                className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2.5 flex items-center justify-between gap-2 text-xs cursor-pointer"
              >
                <span className="font-bold text-[#D7E3F8] truncate">{L("ملف أعمال الفريق", "Team Portfolio")}</span>
                <span className="px-2 py-0.5 rounded bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[10px] font-mono font-bold text-[#8FB4FF]">
                  PDF
                </span>
              </button>
            </div>
          </aside>
        )}
      </div>
        </>
      )}

      {/* Structured Contact Picker & New Career Conversation Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#0C1F44] border border-[#1E3B75] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#07152E] border-b border-[#1E3B75] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 flex items-center justify-center text-[#8FB4FF]">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {L("بدء محادثة مهنية جديدة", "Start Structured Conversation", "नया संवाद शुरू करें")}
                  </h3>
                  <p className="text-[11px] text-[#A9BCDC]">
                    {L(
                      "اختر العميل، الشركة، أو فريق الدعم وحدد موضوع المحادثة",
                      "Select a candidate, company, or support desk with a clear topic"
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1.5 rounded-xl text-[#A9BCDC] hover:text-white hover:bg-[#091936] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleStartDirectConversation} className="p-5 space-y-4">
              {/* Search Contact */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#A9BCDC] absolute start-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder={L("ابحث بالاسم أو البريد أو التخصص...", "Search by name, email, or field...")}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
                />
              </div>

              {/* Contacts Directory List */}
              <div className="max-h-52 overflow-y-auto rounded-2xl border border-[#1E3B75] bg-[#07152E] divide-y divide-[#1E3B75]/60">
                {isLoadingContacts ? (
                  <div className="p-5 text-center text-xs text-[#A9BCDC]">
                    {L("جاري تحميل قائمة الجهات...", "Loading directory...")}
                  </div>
                ) : contacts.length === 0 ? (
                  <div className="p-5 text-center text-xs text-[#A9BCDC]">
                    {L("لا توجد جهات مطابقة حالياً", "No matching contacts found")}
                  </div>
                ) : (
                  contacts.map((c) => {
                    const isPicked = selectedContact?.id === c.id && selectedContact?.type === c.type
                    return (
                      <button
                        key={`${c.type}-${c.id}`}
                        type="button"
                        onClick={() => setSelectedContact(c)}
                        className={`w-full text-start p-3 flex items-center gap-3 transition-colors cursor-pointer ${
                          isPicked ? "bg-[#112754] border-s-4 border-[#2F6BF0]" : "hover:bg-[#091936]"
                        }`}
                      >
                        <div className="w-9 h-9 rounded-full bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] shrink-0 overflow-hidden">
                          {c.avatar ? (
                            <img src={c.avatar} alt={c.name} className="w-full h-full object-cover" />
                          ) : c.type === "admin" ? (
                            <Headphones className="w-4 h-4" />
                          ) : c.type === "company" ? (
                            <Building2 className="w-4 h-4" />
                          ) : (
                            <User className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-white truncate">{c.name}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] shrink-0">
                              {c.badge}
                            </span>
                          </div>
                          <p className="text-xs text-[#A9BCDC] truncate">{c.subtitle}</p>
                        </div>
                      </button>
                    )
                  })
                )}
              </div>

              {/* Structured Subject */}
              <div>
                <label className="block text-xs font-bold text-[#D7E3F8] mb-1.5">
                  {L("موضوع المحادثة (اختياري)", "Conversation Topic (Optional)")}
                </label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder={L("مثال: متابعة المقابلة / دعم فني / استفسار وظيفي", "e.g. Interview Follow-up / Support Inquiry")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
                />
              </div>

              {/* Opening Message */}
              <div>
                <label className="block text-xs font-bold text-[#D7E3F8] mb-1.5">
                  {L("الرسالة الافتتاحية", "Opening Message")}
                </label>
                <textarea
                  rows={3}
                  value={initialMessage}
                  onChange={(e) => setInitialMessage(e.target.value)}
                  placeholder={L("اكتب رسالتك المهنية هنا...", "Write your message here...")}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] cursor-pointer"
                >
                  {L("إلغاء", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={!selectedContact || isStartingChat}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isStartingChat ? L("جاري الفتح...", "Opening...") : L("بدء المحادثة", "Start Thread")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
