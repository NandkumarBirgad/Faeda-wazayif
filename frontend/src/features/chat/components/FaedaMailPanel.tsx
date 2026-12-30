import { useState, useEffect, useRef, useCallback } from "react"
import {
  Mail,
  Send,
  Inbox,
  FileText,
  Archive,
  Reply,
  ReplyAll,
  Forward,
  Plus,
  X,
  Paperclip,
  Star,
  Trash2,
  Search,
  RefreshCw,
  MailOpen,
  RotateCcw,
  Tag,
  CheckSquare,
  Square,
  Printer,
  Users,
} from "lucide-react"
import toast from "react-hot-toast"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { apiClient } from "@/lib/api-client"

export interface OfficialMailItem {
  id: number
  thread_id: string
  folder: "inbox" | "sent" | "drafts" | "archived" | "trash"
  category: "internal" | "clients" | "companies" | "universities"
  sender_name: string
  sender_email: string
  recipient_name: string
  recipient_email: string
  cc_emails: string
  bcc_emails: string
  subject: string
  body: string
  attachment_name?: string | null
  attachment_size?: string | null
  attachment_data?: string | null
  labels: string[]
  is_read: boolean
  is_starred: boolean
  created_at: string
}

interface DirectoryContact {
  name: string
  email: string
  type: string
}

interface MailCounts {
  inbox: number
  inbox_unread: number
  starred: number
  sent: number
  drafts: number
  archived: number
  trash: number
  all_mail: number
}

interface FaedaMailPanelProps {
  isAr?: boolean
}

type MailFolderKey = "inbox" | "starred" | "sent" | "drafts" | "archived" | "trash"

export function FaedaMailPanel(_props: FaedaMailPanelProps) {
  const { language, tl } = useTrilingual()
  const isAr = language === "ar"
  const L = tl

  const [mails, setMails] = useState<OfficialMailItem[]>([])
  const [threadsMap, setThreadsMap] = useState<Record<string, OfficialMailItem[]>>({})
  const [counts, setCounts] = useState<MailCounts>({
    inbox: 0,
    inbox_unread: 0,
    starred: 0,
    sent: 0,
    drafts: 0,
    archived: 0,
    trash: 0,
    all_mail: 0,
  })
  const [directory, setDirectory] = useState<DirectoryContact[]>([])

  const [activeFolder, setActiveFolder] = useState<MailFolderKey>("inbox")
  const [categoryFilter, setCategoryFilter] = useState<"all" | "internal" | "clients" | "universities">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [checkedIds, setCheckedIds] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Reply / Inline Reply state
  const [replyMode, setReplyMode] = useState<"reply" | "reply_all">("reply")
  const [replyText, setReplyText] = useState("")
  const [replyAttachment, setReplyAttachment] = useState<{ name: string; size: string; data?: string } | null>(null)
  const replyFileRef = useRef<HTMLInputElement>(null)

  // Gmail Compose Modal state
  const [isComposeOpen, setIsComposeOpen] = useState(false)
  const [editingDraftId, setEditingDraftId] = useState<number | null>(null)
  const [composeThreadId, setComposeThreadId] = useState<string>("")
  const [composeTo, setComposeTo] = useState("")
  const [composeToName, setComposeToName] = useState("")
  const [showCcBcc, setShowCcBcc] = useState(false)
  const [composeCc, setComposeCc] = useState("")
  const [composeBcc, setComposeBcc] = useState("")
  const [composeSubject, setComposeSubject] = useState("")
  const [composeBody, setComposeBody] = useState("")
  const [composeAttachment, setComposeAttachment] = useState<{ name: string; size: string; data?: string } | null>(null)
  const [showToSuggestions, setShowToSuggestions] = useState(false)
  const composeFileRef = useRef<HTMLInputElement>(null)

  const fetchMails = useCallback(async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      params.set("folder", activeFolder)
      if (categoryFilter !== "all") params.set("category", categoryFilter)
      if (searchQuery.trim()) params.set("q", searchQuery.trim())
      if (unreadOnly) params.set("unread", "true")

      const { data: res } = await apiClient.get<{
        success: boolean
        mails: OfficialMailItem[]
        threads: Record<string, OfficialMailItem[]>
        counts: MailCounts
        directory: DirectoryContact[]
      }>(`/api/v1/mail?${params.toString()}`)

      setMails(res.mails || [])
      setThreadsMap(res.threads || {})
      if (res.counts) setCounts(res.counts)
      if (res.directory) setDirectory(res.directory)
      setCheckedIds([])

      if (res.mails?.length > 0) {
        setSelectedId((prev) => (prev && res.mails.some((m) => m.id === prev) ? prev : res.mails[0].id))
      } else {
        setSelectedId(null)
      }
    } catch {
      toast.error(L("تعذر تحميل رسائل البريد", "Failed to load mail inbox", "मेल इनबॉक्स लोड नहीं हो सका"))
    } finally {
      setIsLoading(false)
    }
  }, [activeFolder, categoryFilter, searchQuery, unreadOnly])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMails()
    }, 150)
    return () => clearTimeout(timer)
  }, [fetchMails])

  const activeMail = mails.find((m) => m.id === selectedId) || mails[0] || null
  const activeThreadMessages = activeMail
    ? threadsMap[activeMail.thread_id] || [activeMail]
    : []

  const formatTime = (iso: string) => {
    try {
      const d = new Date(iso)
      const today = new Date()
      const isToday = d.toDateString() === today.toDateString()
      return isToday
        ? d.toLocaleTimeString(isAr ? "ar-SA" : language === "hi" ? "hi-IN" : "en-US", { hour: "2-digit", minute: "2-digit" })
        : d.toLocaleDateString(isAr ? "ar-SA" : language === "hi" ? "hi-IN" : "en-US", { month: "short", day: "numeric" })
    } catch {
      return ""
    }
  }

  const handleOpenMail = async (mail: OfficialMailItem) => {
    if (mail.folder === "drafts") {
      setEditingDraftId(mail.id)
      setComposeThreadId(mail.thread_id)
      setComposeTo(mail.recipient_email === "draft@faeda.jobs" ? "" : mail.recipient_email)
      setComposeToName(mail.recipient_name || "")
      setComposeCc(mail.cc_emails || "")
      setComposeBcc(mail.bcc_emails || "")
      setShowCcBcc(Boolean(mail.cc_emails || mail.bcc_emails))
      setComposeSubject(mail.subject === "(بدون موضوع)" ? "" : mail.subject)
      setComposeBody(mail.body)
      setComposeAttachment(
        mail.attachment_name ? { name: mail.attachment_name, size: mail.attachment_size || "FILE" } : null
      )
      setIsComposeOpen(true)
      return
    }

    setSelectedId(mail.id)
    if (!mail.is_read) {
      setMails((prev) => prev.map((m) => (m.id === mail.id ? { ...m, is_read: true } : m)))
      setCounts((prev) => ({
        ...prev,
        inbox_unread: mail.folder === "inbox" ? Math.max(0, prev.inbox_unread - 1) : prev.inbox_unread,
      }))
      apiClient.patch(`/api/v1/mail/${mail.id}`, { is_read: true }).catch(() => {})
    }
  }

  const handleToggleStar = async (mail: OfficialMailItem, e?: React.MouseEvent) => {
    e?.stopPropagation()
    const nextStar = !mail.is_starred
    setMails((prev) => prev.map((m) => (m.id === mail.id ? { ...m, is_starred: nextStar } : m)))
    try {
      await apiClient.patch(`/api/v1/mail/${mail.id}`, { is_starred: nextStar })
      fetchMails()
    } catch {
      toast.error(L("تعذر تحديث النجمة", "Failed to update star", "स्टार अपडेट नहीं हो सका"))
    }
  }

  const handleToggleRead = async (mail: OfficialMailItem) => {
    const nextRead = !mail.is_read
    try {
      await apiClient.patch(`/api/v1/mail/${mail.id}`, { is_read: nextRead })
      toast.success(nextRead ? L("تم التعيين كمقروء", "Marked as read", "पढ़ा हुआ चिह्नित") : L("تم التعيين كغير مقروء", "Marked as unread", "अपठित चिह्नित"))
      fetchMails()
    } catch {
      toast.error(L("تعذر التحديث", "Update failed", "अपडेट विफल"))
    }
  }

  const handleMoveFolder = async (mailId: number, folder: OfficialMailItem["folder"], msg: string) => {
    try {
      await apiClient.patch(`/api/v1/mail/${mailId}`, { folder })
      toast.success(msg)
      fetchMails()
    } catch {
      toast.error(L("تعذر نقل الرسالة", "Failed to move message", "संदेश स्थानांतरित नहीं हो सका"))
    }
  }

  const handleDeleteMail = async (mail: OfficialMailItem) => {
    try {
      await apiClient.delete(`/api/v1/mail/${mail.id}`)
      toast.success(
        mail.folder === "trash"
          ? L("تم حذف الرسالة نهائياً", "Deleted permanently", "स्थायी रूप से हटाया गया")
          : L("تم نقل الرسالة إلى المهملات", "Moved to Trash", "ट्रैश में भेजा गया")
      )
      fetchMails()
    } catch {
      toast.error(L("تعذر الحذف", "Delete failed", "हटाना विफल"))
    }
  }

  const handleBulkAction = async (
    action: "read" | "unread" | "star" | "unstar" | "archive" | "trash" | "restore" | "delete_forever"
  ) => {
    if (checkedIds.length === 0) return
    try {
      await apiClient.post("/api/v1/mail/bulk", { ids: checkedIds, action })
      toast.success(L(`تم تطبيق الإجراء على ${checkedIds.length} رسالة`, `Updated ${checkedIds.length} message(s)`, `${checkedIds.length} संदेश अपडेट किए गए`))
      setCheckedIds([])
      fetchMails()
    } catch {
      toast.error(L("تعذر تنفيذ الإجراء الجماعي", "Bulk action failed", "सामूहिक कार्रवाई विफल"))
    }
  }

  const toggleCheck = (id: number, e: React.MouseEvent) => {
    e.stopPropagation()
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const toggleCheckAll = () => {
    if (checkedIds.length === mails.length && mails.length > 0) {
      setCheckedIds([])
    } else {
      setCheckedIds(mails.map((m) => m.id))
    }
  }

  const readFileAttachment = (
    file: File,
    setter: (val: { name: string; size: string; data?: string }) => void
  ) => {
    const kb = Math.max(1, Math.round(file.size / 1024))
    const sizeStr = kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`
    const reader = new FileReader()
    reader.onload = () => {
      setter({
        name: file.name,
        size: sizeStr,
        data: typeof reader.result === "string" && reader.result.length < 400_000 ? reader.result : undefined,
      })
    }
    reader.readAsDataURL(file)
  }

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyText.trim() || !activeMail) return
    const toTarget =
      activeMail.folder === "sent" ? activeMail.recipient_email : activeMail.sender_email
    const ccTarget = replyMode === "reply_all" ? activeMail.cc_emails : ""
    const subj = activeMail.subject.startsWith("رد:") || activeMail.subject.startsWith("Re:")
      ? activeMail.subject
      : `${L("رد:", "Re:")} ${activeMail.subject}`

    try {
      await apiClient.post("/api/v1/mail", {
        thread_id: activeMail.thread_id,
        recipient: toTarget,
        recipient_name: activeMail.folder === "sent" ? activeMail.recipient_name : activeMail.sender_name,
        cc: ccTarget,
        subject: subj,
        body: replyText.trim(),
        category: activeMail.category,
        attachment_name: replyAttachment?.name,
        attachment_size: replyAttachment?.size,
        attachment_data: replyAttachment?.data,
      })
      setReplyText("")
      setReplyAttachment(null)
      toast.success(L("تم إرسال الرد عبر بريد فائدة", "Reply sent via Faeda Mail", "फ़ायदा मेल द्वारा उत्तर भेजा गया"))
      fetchMails()
    } catch {
      toast.error(L("تعذر إرسال الرد", "Failed to send reply", "उत्तर भेजने में विफल"))
    }
  }

  const openForwardComposer = (mail: OfficialMailItem) => {
    setEditingDraftId(null)
    setComposeThreadId(mail.thread_id)
    setComposeTo("")
    setComposeToName("")
    setComposeCc("")
    setComposeBcc("")
    setShowCcBcc(false)
    setComposeSubject(mail.subject.startsWith("Fwd:") ? mail.subject : `Fwd: ${mail.subject}`)
    setComposeBody(
      `\n\n---------- ${L("رسالة معاد توجيهها", "Forwarded message", "अग्रेषित संदेश")} ----------\n` +
        `${L("من:", "From:", "प्रेषक:")} ${mail.sender_name} <${mail.sender_email}>\n` +
        `${L("الموضوع:", "Subject:", "विषय:")} ${mail.subject}\n\n${mail.body}`
    )
    setComposeAttachment(
      mail.attachment_name ? { name: mail.attachment_name, size: mail.attachment_size || "FILE" } : null
    )
    setIsComposeOpen(true)
  }

  const openNewCompose = () => {
    setEditingDraftId(null)
    setComposeThreadId("")
    setComposeTo("")
    setComposeToName("")
    setComposeCc("")
    setComposeBcc("")
    setShowCcBcc(false)
    setComposeSubject("")
    setComposeBody("")
    setComposeAttachment(null)
    setIsComposeOpen(true)
  }

  const handleComposeSubmit = async (isDraft: boolean) => {
    if (!isDraft && (!composeTo.trim() || !composeBody.trim())) {
      toast.error(L("يرجى إدخال المستلم ونص الرسالة", "Recipient and message body are required", "प्राप्तकर्ता और संदेश आवश्यक हैं"))
      return
    }
    try {
      await apiClient.post("/api/v1/mail", {
        is_draft: isDraft,
        draft_id: editingDraftId,
        thread_id: composeThreadId || undefined,
        recipient: composeTo.trim(),
        recipient_name: composeToName.trim() || composeTo.trim(),
        cc: composeCc.trim(),
        bcc: composeBcc.trim(),
        subject: composeSubject.trim() || L("(بدون موضوع)", "(No Subject)", "(बिना विषय)"),
        body: composeBody.trim(),
        attachment_name: composeAttachment?.name,
        attachment_size: composeAttachment?.size,
        attachment_data: composeAttachment?.data,
      })
      setIsComposeOpen(false)
      setEditingDraftId(null)
      toast.success(
        isDraft
          ? L("تم حفظ الرسالة في المسودات", "Saved to Drafts", "ड्राफ्ट में सहेजा गया")
          : L("تم إرسال الرسالة البريدية بنجاح", "Email sent successfully", "ईमेल सफलतापूर्वक भेजा गया")
      )
      setActiveFolder(isDraft ? "drafts" : "sent")
      fetchMails()
    } catch {
      toast.error(L("تعذر تنفيذ العملية", "Failed to save or send mail", "मेल सहेजने या भेजने में विफल"))
    }
  }

  const handleAddLabel = async (mail: OfficialMailItem) => {
    const labelText = window.prompt(L("أدخل اسم التصنيف (مثال: عاجل، التوظيف):", "Enter label name:", "लेबल नाम दर्ज करें:"))
    if (!labelText || !labelText.trim()) return
    const nextLabels = Array.from(new Set([...(mail.labels || []), labelText.trim()]))
    try {
      await apiClient.patch(`/api/v1/mail/${mail.id}`, { labels: nextLabels })
      toast.success(L("تم إضافة التصنيف", "Label added", "लेबल जोड़ा गया"))
      fetchMails()
    } catch {
      toast.error(L("تعذر إضافة التصنيف", "Failed to add label", "लेबल जोड़ने में विफल"))
    }
  }

  const filteredDirectory = directory.filter((c) => {
    const q = composeTo.trim().toLowerCase()
    if (!q) return true
    return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
  })

  const folders: { id: MailFolderKey; label: string; icon: any; count: number; highlight?: boolean }[] = [
    { id: "inbox", label: L("الوارد", "Inbox", "इनबॉक्स"), icon: Inbox, count: counts.inbox_unread, highlight: counts.inbox_unread > 0 },
    { id: "starred", label: L("المميّز بنجمة", "Starred", "स्टारर्ड"), icon: Star, count: counts.starred },
    { id: "sent", label: L("الصادر", "Sent", "भेजे गए"), icon: Send, count: counts.sent },
    { id: "drafts", label: L("المسودات", "Drafts", "ड्राफ्ट"), icon: FileText, count: counts.drafts },
    { id: "archived", label: L("المؤرشف", "Archived", "संग्रहीत"), icon: Archive, count: counts.archived },
    { id: "trash", label: L("المهملات", "Trash", "ट्रैश"), icon: Trash2, count: counts.trash },
  ]

  return (
    <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] shadow-2xl overflow-hidden flex flex-col min-h-[640px]">
      {/* Hidden File Pickers */}
      <input
        ref={replyFileRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) readFileAttachment(f, setReplyAttachment)
          e.target.value = ""
        }}
      />
      <input
        ref={composeFileRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) readFileAttachment(f, setComposeAttachment)
          e.target.value = ""
        }}
      />

      {/* Gmail-style Top Search & Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3B75] bg-[#091936] px-4 sm:px-5 py-3.5">
        <div className="flex items-center gap-3 flex-1 min-w-[240px]">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 flex items-center justify-center text-[#8FB4FF]">
              <Mail className="w-4 h-4" />
            </div>
            <div className="hidden sm:block">
              <h2 className="text-sm font-extrabold text-white font-heading">
                {L("بريد فائدة", "Faeda Mail", "फ़ायदा मेल")}
              </h2>
              <p className="text-[10px] text-[#A9BCDC]">
                {L("تصفية، نجوم، مسودات، وردود متسلسلة", "Gmail-style threads, labels & drafts", "थ्रेड्स, लेबल और ड्राफ्ट")}
              </p>
            </div>
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#8FB4FF] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={L("ابحث في البريد: المرسل، الموضوع، أو النص...", "Search mail: sender, subject, body...", "मेल खोजें: प्रेषक, विषय या पाठ...")}
              className="w-full ps-9 pe-8 py-2 rounded-xl border border-[#1E3B75] bg-[#07152E] text-xs text-white placeholder-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#A9BCDC] hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setUnreadOnly(!unreadOnly)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              unreadOnly
                ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                : "bg-[#0C1F44] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
            }`}
          >
            {L("غير مقروء فقط", "Unread Only", "केवल अपठित")}
          </button>

          <button
            type="button"
            onClick={fetchMails}
            title={L("تحديث البريد", "Refresh", "ताज़ा करें")}
            className="p-2 rounded-xl border border-[#1E3B75] bg-[#0C1F44] text-[#8FB4FF] hover:text-white hover:border-[#2F6BF0] cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          <button
            type="button"
            onClick={openNewCompose}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white shadow-md shadow-[#2F6BF0]/25 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{L("رسالة جديدة", "Compose", "लिखें")}</span>
          </button>
        </div>
      </div>

      {/* Gmail Select-All & Bulk Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E3B75] bg-[#07152E] px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleCheckAll}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-[#0C1F44] text-xs font-bold text-[#D7E3F8] cursor-pointer"
          >
            {checkedIds.length > 0 && checkedIds.length === mails.length ? (
              <CheckSquare className="w-4 h-4 text-[#2F6BF0]" />
            ) : (
              <Square className="w-4 h-4 text-[#7C95BC]" />
            )}
            <span>{checkedIds.length > 0 ? L(`${checkedIds.length} محددة`, `${checkedIds.length} selected`, `${checkedIds.length} चयनित`) : L("تحديد الكل", "Select All", "सभी चुनें")}</span>
          </button>

          {checkedIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 ps-2 border-s border-[#1E3B75]">
              <button
                type="button"
                onClick={() => handleBulkAction("read")}
                className="px-2.5 py-1 rounded-lg bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] cursor-pointer"
              >
                {L("كمقروء", "Mark Read", "पढ़ा हुआ")}
              </button>
              <button
                type="button"
                onClick={() => handleBulkAction("unread")}
                className="px-2.5 py-1 rounded-lg bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] cursor-pointer"
              >
                {L("غير مقروء", "Unread", "अपठित")}
              </button>
              <button
                type="button"
                onClick={() => handleBulkAction("star")}
                className="px-2.5 py-1 rounded-lg bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-[11px] font-bold text-amber-300 cursor-pointer"
              >
                {L("تمييز بنجمة", "Star", "स्टार")}
              </button>
              {activeFolder !== "archived" && activeFolder !== "trash" && (
                <button
                  type="button"
                  onClick={() => handleBulkAction("archive")}
                  className="px-2.5 py-1 rounded-lg bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] cursor-pointer"
                >
                  {L("أرشفة", "Archive", "संग्रहीत")}
                </button>
              )}
              {activeFolder === "trash" ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleBulkAction("restore")}
                    className="px-2.5 py-1 rounded-lg bg-[#2F6BF0] text-[11px] font-bold text-white cursor-pointer"
                  >
                    {L("استعادة للوارد", "Restore", "पुनर्स्थापित करें")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBulkAction("delete_forever")}
                    className="px-2.5 py-1 rounded-lg bg-rose-600/20 border border-rose-500/40 text-[11px] font-bold text-rose-300 cursor-pointer"
                  >
                    {L("حذف نهائي", "Delete Forever", "स्थायी हटाएं")}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => handleBulkAction("trash")}
                  className="px-2.5 py-1 rounded-lg bg-rose-600/15 border border-rose-500/30 hover:bg-rose-600/25 text-[11px] font-bold text-rose-300 cursor-pointer"
                >
                  {L("نقل للمهملات", "Trash", "ट्रैश")}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="text-[11px] text-[#A9BCDC] font-mono tabular-nums">
          {mails.length > 0 ? L(`1-${mails.length} من ${mails.length}`, `1-${mails.length} of ${mails.length}`, `1-${mails.length} / ${mails.length}`) : "0"}
        </div>
      </div>

      {/* 3-Pane Gmail Grid (Folders | Thread List | Conversation Reader) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 flex-1">
        {/* Pane 1: Folders (2 cols) */}
        <div className="lg:col-span-2 border-b lg:border-b-0 lg:border-e border-[#1E3B75] bg-[#07152E] p-3 space-y-1.5">
          {folders.map((folder) => {
            const Icon = folder.icon
            const active = activeFolder === folder.id
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setActiveFolder(folder.id)}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  active ? "bg-[#2F6BF0] text-white shadow-md shadow-[#2F6BF0]/25" : "text-[#D7E3F8] hover:bg-[#0C1F44]"
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{folder.label}</span>
                </span>
                {folder.count > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-md tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : folder.highlight
                        ? "bg-[#2F6BF0] text-white"
                        : "bg-[#091936] text-[#8FB4FF]"
                    }`}
                  >
                    {folder.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Pane 2: Mail Thread List (4 cols) */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-e border-[#1E3B75] flex flex-col">
          {/* Category Tabs (Primary / Internal / Clients & Companies / Universities) */}
          <div className="grid grid-cols-4 gap-1 p-2.5 border-b border-[#1E3B75] bg-[#091936]">
            {[
              { id: "all" as const, label: L("الكل", "All", "सभी") },
              { id: "internal" as const, label: L("داخلي", "Internal", "आंतरिक") },
              { id: "clients" as const, label: L("شركات", "Clients", "कंपनियां") },
              { id: "universities" as const, label: L("جامعات", "Edu", "विश्वविद्यालय") },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`rounded-lg py-1.5 text-[11px] font-bold transition-colors cursor-pointer truncate px-1 ${
                  categoryFilter === tab.id
                    ? "bg-[#2F6BF0] text-white"
                    : "bg-[#0C1F44] border border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#1E3B75]/60 flex-1 overflow-y-auto max-h-[580px]">
            {mails.length === 0 ? (
              <div className="p-10 text-center space-y-2 text-xs text-[#A9BCDC]">
                <Inbox className="w-8 h-8 text-[#8FB4FF]/50 mx-auto" />
                <p>{L("لا توجد رسائل مطابقة في هذا المجلد", "No messages in this folder", "इस फ़ोल्डर में कोई संदेश नहीं")}</p>
              </div>
            ) : (
              mails.map((mail) => {
                const selected = activeMail?.id === mail.id
                const isChecked = checkedIds.includes(mail.id)
                const threadLen = (threadsMap[mail.thread_id] || []).length
                return (
                  <div
                    key={mail.id}
                    onClick={() => handleOpenMail(mail)}
                    className={`w-full text-start p-3.5 transition-colors cursor-pointer flex items-start gap-2.5 ${
                      selected
                        ? "bg-[#091936] border-s-2 border-[#2F6BF0]"
                        : !mail.is_read
                        ? "bg-[#0F244D]/75 hover:bg-[#091936]/70"
                        : "hover:bg-[#091936]/40"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2 pt-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => toggleCheck(mail.id, e)}
                        className="text-[#7C95BC] hover:text-white cursor-pointer"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-[#2F6BF0]" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleToggleStar(mail, e)}
                        className="cursor-pointer"
                        title={L("تمييز بنجمة", "Star")}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            mail.is_starred ? "fill-amber-400 text-amber-400" : "text-[#7C95BC] hover:text-amber-300"
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {!mail.is_read && <span className="w-2 h-2 rounded-full bg-[#2F6BF0] shrink-0" />}
                          <span
                            className={`text-xs truncate ${
                              !mail.is_read ? "font-extrabold text-white" : "font-semibold text-[#D7E3F8]"
                            }`}
                          >
                            {mail.folder === "sent" || mail.folder === "drafts"
                              ? `${L("إلى:", "To:")} ${mail.recipient_name}`
                              : mail.sender_name}
                          </span>
                          {threadLen > 1 && (
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#142E63] text-[#8FB4FF]">
                              {threadLen}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-[#8FB4FF] shrink-0">{formatTime(mail.created_at)}</span>
                      </div>

                      <div
                        className={`text-xs truncate mt-1 ${
                          !mail.is_read ? "font-extrabold text-white" : "font-semibold text-[#D7E3F8]"
                        }`}
                      >
                        {mail.subject}
                      </div>

                      <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="text-[11px] text-[#A9BCDC] truncate">{mail.body}</span>
                        {mail.attachment_name && <Paperclip className="w-3 h-3 text-[#8FB4FF] shrink-0" />}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Pane 3: Gmail Threaded Conversation Reader & Actions (6 cols) */}
        <div className="lg:col-span-6 p-4 sm:p-5 flex flex-col justify-between space-y-4">
          {activeMail ? (
            <>
              <div className="space-y-4">
                {/* Reader Top Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E3B75] pb-3">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 px-2 py-0.5 text-[10px] font-bold text-[#8FB4FF]">
                        {activeMail.category === "internal"
                          ? L("داخلي", "Internal", "आंतरिक")
                          : activeMail.category === "universities"
                          ? L("جهات تعليمية", "Universities", "विश्वविद्यालय")
                          : L("شركاء وعملاء", "Partners", "साझेदार")}
                      </span>
                      {(activeMail.labels || []).map((lbl) => (
                        <span
                          key={lbl}
                          className="rounded-md bg-[#091936] border border-[#1E3B75] px-2 py-0.5 text-[10px] font-bold text-[#D7E3F8]"
                        >
                          {lbl}
                        </span>
                      ))}
                      <button
                        type="button"
                        onClick={() => handleAddLabel(activeMail)}
                        className="inline-flex items-center gap-1 rounded-md border border-dashed border-[#1E3B75] hover:border-[#2F6BF0] px-2 py-0.5 text-[10px] font-bold text-[#8FB4FF] cursor-pointer"
                      >
                        <Tag className="w-3 h-3" />
                        <span>+</span>
                      </button>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-white font-heading">
                      {activeMail.subject}
                    </h3>
                  </div>

                  {/* Gmail Header Icon Toolbar */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleToggleStar(activeMail, e)}
                      title={L("نجمة", "Star")}
                      className="p-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          activeMail.is_starred ? "fill-amber-400 text-amber-400" : "text-[#A9BCDC]"
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleRead(activeMail)}
                      title={activeMail.is_read ? L("تعيين كغير مقروء", "Mark unread", "अपठित चिह्नित") : L("تعيين كمقروء", "Mark read", "पढ़ा हुआ चिह्नित")}
                      className="p-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[#A9BCDC] hover:text-white cursor-pointer"
                    >
                      <MailOpen className="w-4 h-4" />
                    </button>
                    {activeMail.folder !== "archived" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleMoveFolder(activeMail.id, "archived", L("تمت أرشفة الرسالة", "Archived", "संग्रहीत किया गया"))
                        }
                        title={L("أرشفة", "Archive", "संग्रहीत करें")}
                        className="p-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[#A9BCDC] hover:text-white cursor-pointer"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    )}
                    {activeMail.folder === "trash" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleMoveFolder(activeMail.id, "inbox", L("تمت استعادة الرسالة للوارد", "Restored to Inbox", "इनबॉक्स में पुनर्स्थापित"))
                        }
                        title={L("استعادة", "Restore", "पुनर्स्थापित करें")}
                        className="p-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[#8FB4FF] cursor-pointer"
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => window.print()}
                      title={L("طباعة", "Print", "प्रिंट")}
                      className="p-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[#A9BCDC] hover:text-white cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMail(activeMail)}
                      title={activeMail.folder === "trash" ? L("حذف نهائي", "Delete forever", "स्थायी हटाएं") : L("حذف", "Delete", "हटाएं")}
                      className="p-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-rose-500/50 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Threaded Conversation Stack */}
                <div className="space-y-3 max-h-[340px] overflow-y-auto pe-1">
                  {activeThreadMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E3B75]/70 pb-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#2F6BF0] text-white font-bold text-xs flex items-center justify-center shrink-0">
                            {msg.sender_name.charAt(0)}
                          </div>
                          <div className="min-w-0 text-xs">
                            <div className="font-bold text-white truncate">
                              {msg.sender_name}{" "}
                              <span className="font-normal text-[#8FB4FF] text-[11px]" dir="ltr">
                                &lt;{msg.sender_email}&gt;
                              </span>
                            </div>
                            <div className="text-[11px] text-[#A9BCDC] truncate">
                              {L("إلى:", "To:")} {msg.recipient_name}
                              {msg.cc_emails ? ` • CC: ${msg.cc_emails}` : ""}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] text-[#A9BCDC] shrink-0">
                          {formatTime(msg.created_at)}
                        </span>
                      </div>

                      <p className="text-sm text-[#D7E3F8] leading-relaxed whitespace-pre-line">
                        {msg.body}
                      </p>

                      {msg.attachment_name && (
                        <div className="pt-1">
                          <a
                            href={msg.attachment_data || "#"}
                            download={msg.attachment_name}
                            onClick={(e) => {
                              if (!msg.attachment_data) {
                                e.preventDefault()
                                toast.success(L(`معاينة المرفق: ${msg.attachment_name}`, `Opened ${msg.attachment_name}`))
                              }
                            }}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#8FB4FF]"
                          >
                            <Paperclip className="w-3.5 h-3.5" />
                            <span>{msg.attachment_name}</span>
                            {msg.attachment_size && (
                              <span className="text-[10px] text-[#A9BCDC] font-mono">({msg.attachment_size})</span>
                            )}
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Gmail Action Buttons: Reply / Reply All / Forward */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReplyMode("reply")}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer border ${
                      replyMode === "reply"
                        ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                        : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                    }`}
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>{L("رد", "Reply", "उत्तर दें")}</span>
                  </button>
                  {activeMail.cc_emails && (
                    <button
                      type="button"
                      onClick={() => setReplyMode("reply_all")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer border ${
                        replyMode === "reply_all"
                          ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                          : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                      }`}
                    >
                      <ReplyAll className="w-3.5 h-3.5" />
                      <span>{L("رد على الكل", "Reply All", "सभी को उत्तर दें")}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openForwardComposer(activeMail)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#D7E3F8] cursor-pointer"
                  >
                    <Forward className="w-3.5 h-3.5" />
                    <span>{L("إعادة توجيه", "Forward", "अग्रेषित करें")}</span>
                  </button>
                </div>
              </div>

              {/* Inline Gmail Reply Box */}
              <form onSubmit={handleSendReply} className="border-t border-[#1E3B75] pt-3 space-y-2">
                {replyAttachment && (
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#091936] border border-[#1E3B75] text-xs text-[#8FB4FF]">
                    <Paperclip className="w-3 h-3" />
                    <span>{replyAttachment.name}</span>
                    <button type="button" onClick={() => setReplyAttachment(null)} className="text-rose-400 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => replyFileRef.current?.click()}
                    title={L("إرفاق ملف", "Attach file", "फ़ाइल संलग्न करें")}
                    className="p-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-[#8FB4FF] hover:text-white cursor-pointer"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={
                      replyMode === "reply_all"
                        ? L("اكتب رداً للجميع (مع نسخة CC)...", "Write a Reply All message...", "सभी को उत्तर लिखें (CC सहित)...")
                        : L("اكتب رداً رسمياً سريعاً...", "Write a quick official reply...", "त्वरित आधिकारिक उत्तर लिखें...")
                    }
                    className="flex-1 rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2.5 text-xs text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{L("إرسال", "Send", "भेजें")}</span>
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-[#A9BCDC]">
              {L("اختر رسالة لعرض المحادثة البريدية الكاملة", "Select a message to view the email thread", "पूरा ईमेल थ्रेड देखने के लिए संदेश चुनें")}
            </div>
          )}
        </div>
      </div>

      {/* Gmail Compose Modal (To with Autocomplete, CC/BCC, Attachments, Save Draft & Send) */}
      {isComposeOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-2xl border border-[#1E3B75] bg-[#0C1F44] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#1E3B75] bg-[#091936] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#8FB4FF]" />
                <span className="text-sm font-extrabold text-white">
                  {editingDraftId ? L("تحرير مسودة بريد", "Edit Draft", "ड्राफ्ट संपादित करें") : L("رسالة بريد جديدة", "New Official Mail", "नया आधिकारिक मेल")}
                </span>
              </div>
              <button type="button" onClick={() => setIsComposeOpen(false)} className="text-[#A9BCDC] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              {/* To + CC/BCC toggle */}
              <div className="relative">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={composeTo}
                      onFocus={() => setShowToSuggestions(true)}
                      onChange={(e) => {
                        setComposeTo(e.target.value)
                        setComposeToName(e.target.value)
                        setShowToSuggestions(true)
                      }}
                      placeholder={L("إلى (اختر جهة أو اكتب البريد الإلكتروني)", "To (Select contact or enter email)", "प्राप्तकर्ता (संपर्क चुनें या ईमेल लिखें)")}
                      className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2.5 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCcBcc(!showCcBcc)}
                    className="px-2.5 py-2 rounded-xl border border-[#1E3B75] bg-[#091936] text-[11px] font-bold text-[#8FB4FF] hover:text-white cursor-pointer shrink-0"
                  >
                    CC / BCC
                  </button>
                </div>

                {showToSuggestions && filteredDirectory.length > 0 && (
                  <div className="mt-1.5 max-h-36 overflow-y-auto rounded-xl border border-[#1E3B75] bg-[#07152E] divide-y divide-[#1E3B75]/50 shadow-xl">
                    {filteredDirectory.slice(0, 6).map((c) => (
                      <button
                        key={c.email}
                        type="button"
                        onClick={() => {
                          setComposeTo(c.email)
                          setComposeToName(c.name)
                          setShowToSuggestions(false)
                        }}
                        className="w-full text-start px-3 py-2 flex items-center justify-between gap-2 hover:bg-[#0C1F44] text-xs cursor-pointer"
                      >
                        <span className="inline-flex items-center gap-2 font-bold text-white truncate">
                          <Users className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                          <span>{c.name}</span>
                        </span>
                        <span className="text-[11px] text-[#8FB4FF] font-mono truncate" dir="ltr">
                          {c.email}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {showCcBcc && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={composeCc}
                    onChange={(e) => setComposeCc(e.target.value)}
                    placeholder={L("نسخة (CC)", "CC emails", "CC ईमेल")}
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={composeBcc}
                    onChange={(e) => setComposeBcc(e.target.value)}
                    placeholder={L("نسخة مخفية (BCC)", "BCC emails", "BCC ईमेल")}
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                  />
                </div>
              )}

              <input
                type="text"
                value={composeSubject}
                onChange={(e) => setComposeSubject(e.target.value)}
                placeholder={L("الموضوع", "Subject", "विषय")}
                className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2.5 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              />

              <textarea
                rows={5}
                value={composeBody}
                onChange={(e) => setComposeBody(e.target.value)}
                placeholder={L("اكتب نص الرسالة الرسمية...", "Write your official message...", "अपना आधिकारिक संदेश लिखें...")}
                className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              />

              {composeAttachment && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-[#8FB4FF]">
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{composeAttachment.name}</span>
                  <span className="text-[10px] text-[#A9BCDC] font-mono">({composeAttachment.size})</span>
                  <button
                    type="button"
                    onClick={() => setComposeAttachment(null)}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1E3B75]">
                <button
                  type="button"
                  onClick={() => composeFileRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#8FB4FF] cursor-pointer"
                >
                  <Paperclip className="w-3.5 h-3.5" />
                  <span>{L("إرفاق ملف", "Attach File", "फ़ाइल संलग्न करें")}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleComposeSubmit(true)}
                    className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] cursor-pointer"
                  >
                    {L("حفظ كمسودة", "Save Draft", "ड्राफ्ट सहेजें")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleComposeSubmit(false)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{L("إرسال", "Send Mail", "मेल भेजें")}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
