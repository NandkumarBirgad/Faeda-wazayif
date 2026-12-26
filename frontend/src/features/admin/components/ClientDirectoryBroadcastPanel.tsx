/**
 * features/admin/components/ClientDirectoryBroadcastPanel.tsx
 *
 * Dual Admin Client Module matching Screenshots #23 ("العملاء") & #15 ("رسالة إلى العملاء"):
 * 1. Searchable Client Directory by Category (Universities, Companies, Job Seekers) + Correspondence Log.
 * 2. 3-Step Client Broadcast Composer inside Faeda Mail.
 */
import { useState, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { Search, Send, Mail, MessageSquare, Clock, GraduationCap, Building2, Users, Paperclip, Link2, AtSign } from "lucide-react"
import toast from "react-hot-toast"

interface ClientRow {
  id: number
  name: string
  category: "universities" | "companies" | "candidates"
  categoryLabel: string
  lastDirection: "inbound" | "outbound"
  subject: string
  department: string
  logs: Array<{ direction: "inbound" | "outbound"; title: string; time: string }>
}

const SAMPLE_CLIENTS: ClientRow[] = [
  {
    id: 1,
    name: "جامعة الملك فيصل — الشراكات",
    category: "universities",
    categoryLabel: "جهة تعليمية",
    lastDirection: "inbound",
    subject: "استفسار عن خدمات الحاضنة",
    department: "التسويق",
    logs: [
      { direction: "inbound", title: "استفسار عن خدمات الحاضنة والتدريب التعاوني", time: "٨:٤٥ ص" },
      { direction: "outbound", title: "رد وإرسال ملف التعريف بالخدمات", time: "٩:١٠ ص" },
      { direction: "inbound", title: "طلب موعد للتعريف بالمنصة", time: "أمس" },
    ],
  },
  {
    id: 2,
    name: "جامعة الملك سعود — التدريب",
    category: "universities",
    categoryLabel: "جهة تعليمية",
    lastDirection: "outbound",
    subject: "عرض الشراكة الأكاديمية",
    department: "التسويق",
    logs: [
      { direction: "outbound", title: "عرض الشراكة الأكاديمية السنوية", time: "أمس" },
    ],
  },
  {
    id: 3,
    name: "شركة النخبة التقنية",
    category: "companies",
    categoryLabel: "شركة",
    lastDirection: "inbound",
    subject: "طلب عرض تعاون وتوظيف فرق",
    department: "المالية والمحاسبة",
    logs: [
      { direction: "inbound", title: "طلب عرض تعاون للربع الحالي", time: "أمس" },
    ],
  },
  {
    id: 4,
    name: "شركة المستقبل السحابية",
    category: "companies",
    categoryLabel: "شركة",
    lastDirection: "outbound",
    subject: "فاتورة اشتراك الباقة الاحترافية",
    department: "المالية والمحاسبة",
    logs: [
      { direction: "outbound", title: "إصدار فاتورة الاشتراك الضريبية", time: "الأحد" },
    ],
  },
  {
    id: 5,
    name: "سارة العتيبي",
    category: "candidates",
    categoryLabel: "باحث عن عمل",
    lastDirection: "inbound",
    subject: "تحديث السيرة والبطاقة الذكية",
    department: "الموارد البشرية",
    logs: [
      { direction: "inbound", title: "طلب مراجعة توثيق السيرة الذاتية", time: "الأحد" },
    ],
  },
]

export function ClientDirectoryBroadcastPanel({
  counts,
  mode = "directory",
}: {
  counts: { universities: number; companies: number; candidates: number }
  mode?: "directory" | "broadcast"
}) {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const navigate = useNavigate()

  const [filterCat, setFilterCat] = useState<"all" | "universities" | "companies" | "candidates">("all")
  const [search, setSearch] = useState("")
  const [selectedClientId, setSelectedClientId] = useState<number>(1)

  // Broadcast state
  const [pickUniv, setPickUniv] = useState(true)
  const [pickComp, setPickComp] = useState(true)
  const [pickCand, setPickCand] = useState(false)
  const [subject, setSubject] = useState("")
  const [template, setTemplate] = useState("standard")
  const [body, setBody] = useState("")

  const univCount = Math.max(counts.universities, 9)
  const compCount = Math.max(counts.companies, 12)
  const candCount = Math.max(counts.candidates, 6)
  const recipientTotal =
    (pickUniv ? univCount : 0) + (pickComp ? compCount : 0) + (pickCand ? candCount : 0)

  const filteredClients = useMemo(() => {
    return SAMPLE_CLIENTS.filter((c) => {
      if (filterCat !== "all" && c.category !== filterCat) return false
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return c.name.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q)
    })
  }, [filterCat, search])

  const selectedClient = SAMPLE_CLIENTS.find((c) => c.id === selectedClientId) || SAMPLE_CLIENTS[0]

  const handleSendBroadcast = (scheduleMode: "now" | "later") => {
    if (recipientTotal === 0) {
      toast.error(L("اختر فئة مستلمين واحدة على الأقل", "Select at least one recipient group"))
      return
    }
    if (!subject.trim() || !body.trim()) {
      toast.error(L("اكتب موضوع الرسالة والنص أولاً", "Enter message subject and body"))
      return
    }
    toast.success(
      scheduleMode === "now"
        ? L(`تم إرسال البريد بنجاح إلى ${recipientTotal} مستلم عبر بريد فائدة`, `Broadcast sent to ${recipientTotal} recipients`)
        : L(`تم جدولة الإرسال لـ ${recipientTotal} مستلم`, `Scheduled broadcast for ${recipientTotal} recipients`)
    )
    setSubject("")
    setBody("")
  }

  if (mode === "broadcast") {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" dir={isRTL ? "rtl" : "ltr"}>
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Recipients */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white">{L("١. المستلمون", "1. Recipients")}</h3>
            <div className="space-y-2.5">
              {[
                { key: "u", label: L("الجهات التعليمية", "Educational Institutions"), count: univCount, checked: pickUniv, toggle: () => setPickUniv(!pickUniv), icon: GraduationCap },
                { key: "c", label: L("الشركات", "Companies"), count: compCount, checked: pickComp, toggle: () => setPickComp(!pickComp), icon: Building2 },
                { key: "k", label: L("الباحثون عن عمل", "Job Seekers"), count: candCount, checked: pickCand, toggle: () => setPickCand(!pickCand), icon: Users },
              ].map((grp) => {
                const Icon = grp.icon
                return (
                  <label
                    key={grp.key}
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                      grp.checked ? "bg-[#091936] border-[#2F6BF0]" : "bg-[#091936]/60 border-[#1E3B75]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input type="checkbox" checked={grp.checked} onChange={grp.toggle} className="w-4 h-4 accent-[#2F6BF0]" />
                      <Icon className="w-4 h-4 text-[#8FB4FF]" />
                      <span className="text-xs font-bold text-white">{grp.label}</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-lg bg-[#0C1F44] border border-[#1E3B75] text-xs font-mono text-white">
                      {grp.count}
                    </span>
                  </label>
                )
              })}
            </div>
            <p className="text-xs text-[#8FB4FF] font-semibold">
              {L(`سيصل البريد إلى ${recipientTotal} مستلماً داخل المنصة.`, `Will deliver to ${recipientTotal} in-platform recipients.`)}
            </p>
          </div>

          {/* 2. Message Body */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-white">{L("٢. الرسالة", "2. Message Content")}</h3>
            <div>
              <label className="block text-xs font-bold text-[#A9BCDC] mb-1.5">{L("الموضوع", "Subject")}</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={L("موضوع الرسالة", "Message subject")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A9BCDC] mb-1.5">{L("القالب", "Template")}</label>
              <select
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
              >
                <option value="standard">{L("رسالة عادية", "Standard Message")}</option>
                <option value="invite">{L("دعوة لتحديث الملف والفرص", "Platform Opportunity Update")}</option>
                <option value="partnership">{L("عرض شراكة رسمي", "Partnership Offer")}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A9BCDC] mb-1.5">{L("نص الرسالة", "Message Body")}</label>
              <textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={L("اكتب رسالتك هنا...", "Write your message here...")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setBody((b) => b + "\n[مرفق: ملف_التعريف_فائدة.pdf]")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] cursor-pointer"
              >
                <Paperclip className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>{L("+ إرفاق ملف", "+ Attach File")}</span>
              </button>
              <button
                type="button"
                onClick={() => setBody((b) => b + "\nhttps://faeda.jobs/opportunities")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>{L("+ إدراج رابط", "+ Insert Link")}</span>
              </button>
              <button
                type="button"
                onClick={() => setBody((b) => b + " {اسم_المستلم} ")}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] cursor-pointer"
              >
                <AtSign className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>{L("+ إدراج اسم المستلم", "+ Recipient Name")}</span>
              </button>
            </div>
          </div>

          {/* 3. Dispatch */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white">{L("٣. الإرسال", "3. Dispatch")}</h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => handleSendBroadcast("now")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{L("إرسال الآن", "Send Now")}</span>
              </button>
              <button
                type="button"
                onClick={() => handleSendBroadcast("later")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] cursor-pointer"
              >
                <Clock className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>{L("جدولة", "Schedule")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <h4 className="text-sm font-extrabold text-white">{L("كيف تصل الرسالة؟", "How Delivery Works")}</h4>
            <div className="space-y-2 text-xs text-[#D7E3F8]">
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                {L("تصل إلى صندوق بريد فائدة للعميل", "Arrives in client's Faeda Mail inbox")}
              </div>
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                {L("يرد العميل مباشرة من داخل الموقع", "Client replies directly inside portal")}
              </div>
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                {L("تُحفظ نسخة تلقائياً في سجل المراسلات", "Saved automatically to Correspondence Log")}
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-2">
            <h4 className="text-sm font-extrabold text-white">{L("بين العملاء", "Between Clients")}</h4>
            <p className="text-xs text-[#A9BCDC] leading-relaxed">
              {L("يرسل العملاء والجامعات والشركات رسائلهم لبعضهم البعض من صفحة البريد دون مغادرة المنصة.", "Clients, universities, and companies exchange messages directly inside Faeda.")}
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Client Directory + Correspondence Log (Screenshot #23)
  return (
    <div className="space-y-5" dir={isRTL ? "rtl" : "ltr"}>
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all" as const, label: L(`الكل (${univCount + compCount + candCount})`, "All") },
          { id: "universities" as const, label: L(`الجهات التعليمية (${univCount})`, "Universities") },
          { id: "companies" as const, label: L(`الشركات (${compCount})`, "Companies") },
          { id: "candidates" as const, label: L(`الباحثون عن عمل (${candCount})`, "Job Seekers") },
        ].map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => setFilterCat(pill.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              filterCat === pill.id
                ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                : "bg-[#0C1F44] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start min-w-0">
        {/* Clients Directory Table (center/start in RTL matching PDF Page 14) */}
        <div className="lg:col-span-8 min-w-0 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8FB4FF] absolute top-1/2 -translate-y-1/2 start-3.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={L("ابحث عن عميل...", "Search client...")}
              className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-[#1E3B75] text-[#8FB4FF]">
                  <th className="py-3 px-3">{L("العميل", "Client")}</th>
                  <th className="py-3 px-3">{L("الفئة", "Category")}</th>
                  <th className="py-3 px-3">{L("آخر رسالة", "Last")}</th>
                  <th className="py-3 px-3">{L("الموضوع", "Topic")}</th>
                  <th className="py-3 px-3">{L("القسم", "Dept")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3B75]/40">
                {filteredClients.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedClientId(c.id)}
                    className={`cursor-pointer transition-colors ${
                      c.id === selectedClient.id ? "bg-[#112754]" : "hover:bg-[#091936]/70"
                    }`}
                  >
                    <td className="py-3.5 px-3 font-bold text-white">{c.name}</td>
                    <td className="py-3.5 px-3 text-[#A9BCDC]">{c.categoryLabel}</td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-1 rounded-lg text-[10px] font-bold ${c.lastDirection === "inbound" ? "bg-[#2F6BF0] text-white" : "bg-[#091936] border border-[#1E3B75] text-[#8FB4FF]"}`}>
                        {c.lastDirection === "inbound" ? L("← وارد", "In") : L("→ صادر", "Out")}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-[#D7E3F8]">{c.subject}</td>
                    <td className="py-3.5 px-3 text-[#8FB4FF] font-semibold">{c.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Correspondence Sidebar (left/end in RTL matching PDF Page 14) */}
        <div className="lg:col-span-4 min-w-0 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-white">{L("سجل المراسلات", "Correspondence Log")}</h3>
            <p className="text-xs text-[#8FB4FF] mt-0.5">{selectedClient.name}</p>
          </div>

          <div className="space-y-2.5">
            {selectedClient.logs.map((lg, idx) => (
              <div key={idx} className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${lg.direction === "inbound" ? "bg-[#2F6BF0] text-white" : "bg-[#0C1F44] border border-[#1E3B75] text-[#8FB4FF]"}`}>
                    {lg.direction === "inbound" ? L("وارد", "Inbound") : L("صادر", "Outbound")}
                  </span>
                  <span className="text-[10px] text-[#A9BCDC]">{lg.time}</span>
                </div>
                <p className="text-xs font-bold text-white">{lg.title}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigate("/admin/mail")}
              className="py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{L("فتح في البريد", "Open Mail")}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/chat")}
              className="py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span>{L("دردشة", "Chat")}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
