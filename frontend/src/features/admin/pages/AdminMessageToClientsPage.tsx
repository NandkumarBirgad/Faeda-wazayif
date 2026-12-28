/**
 * features/admin/pages/AdminMessageToClientsPage.tsx
 *
 * Screen #78 — Message to Clients (/admin/message-to-clients and /admin/client-hall?tab=broadcast)
 * Rebuilt to match PDF page 82 ("رسالة إلى العملاء"):
 *   - Clean header: breadcrumb, title, subtitle, حفظ مسودة + إرسال
 *   - Right 8/12: 3 numbered cards (١ • المستلمون, ٢ • الرسالة, ٣ • الإرسال)
 *   - Left 4/12: كيف تصل الرسالة؟ + بين العملاء
 *   - Real recipient counts from GET /api/v1/admin/client-hall (no fake inflation)
 *   - Safety: does NOT send real bulk emails/messages — saves drafts locally only
 *   - Demo seed strictly gated behind import.meta.env.DEV && ?demo=1
 */
import React, { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  Send,
  GraduationCap,
  Building2,
  Users,
  Plus,
  Calendar,
  Mail,
  MessageSquare,
  Shield,
  Check,
} from "lucide-react"
import { adminService } from "../services/admin.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import {
  MESSAGE_CLIENTS_DEMO_COUNTS,
  MESSAGE_TEMPLATES,
} from "@/mocks/messageToClientsDemo"
import toast from "react-hot-toast"

export const AdminMessageToClientsPage: React.FC = () => {
  const { isRTL } = useTranslation()
  const [searchParams] = useSearchParams()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const [pickUniv, setPickUniv] = useState(true)
  const [pickComp, setPickComp] = useState(true)
  const [pickCand, setPickCand] = useState(false)
  const [subject, setSubject] = useState("")
  const [template, setTemplate] = useState("standard")
  const [body, setBody] = useState("")
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [scheduleDate, setScheduleDate] = useState("")

  const fmtDigits = (v: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(v) : String(v ?? "")

  const { data: hallData } = useQuery({
    queryKey: ["admin", "client-hall", "counts"],
    queryFn: () => adminService.getClientHallAnalytics(),
    enabled: !useDemoMode,
    staleTime: 60000,
  })

  const univCount = useDemoMode
    ? MESSAGE_CLIENTS_DEMO_COUNTS.universities
    : hallData?.registrations?.universities_count ?? 0
  const compCount = useDemoMode
    ? MESSAGE_CLIENTS_DEMO_COUNTS.companies
    : hallData?.registrations?.companies_count ?? 0
  const candCount = useDemoMode
    ? MESSAGE_CLIENTS_DEMO_COUNTS.candidates
    : hallData?.registrations?.candidates_count ?? 0

  const totalRecipients =
    (pickUniv ? univCount : 0) + (pickComp ? compCount : 0) + (pickCand ? candCount : 0)

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        "faeda_client_broadcast_draft",
        JSON.stringify({ pickUniv, pickComp, pickCand, subject, template, body, savedAt: new Date().toISOString() })
      )
    } catch {
      // Ignore storage errors
    }
    toast.success("تم حفظ المسودة محلياً دون إرسال أي رسالة.")
  }

  const handleDryRunSend = (scheduled = false) => {
    if (totalRecipients === 0) {
      toast.error("يرجى اختيار فئة مستلمين واحدة على الأقل.")
      return
    }
    if (!subject.trim() || !body.trim()) {
      toast.error("يرجى كتابة موضوع الرسالة ونصها أولاً.")
      return
    }
    // Safe dry-run notice: no real bulk email/message is dispatched
    toast(
      scheduled
        ? `تم حفظ الجدولة كمسودة محلية (${fmtDigits(totalRecipients)} مستلم) — الإرسال الجماعي الفعلي غير مفعل بعد.`
        : `وضع المعاينة الآمنة: تم تجهيز الرسالة لـ ${fmtDigits(totalRecipients)} مستلم دون إرسال فعلي.`
    )
  }

  const insertToken = (snippet: string) => {
    setBody((prev) => `${prev}${prev ? " " : ""}${snippet}`)
  }

  const recipientRows = [
    {
      key: "univ",
      checked: pickUniv,
      toggle: () => setPickUniv((v) => !v),
      label: "الجهات التعليمية",
      count: univCount,
      icon: GraduationCap,
    },
    {
      key: "comp",
      checked: pickComp,
      toggle: () => setPickComp((v) => !v),
      label: "الشركات",
      count: compCount,
      icon: Building2,
    },
    {
      key: "cand",
      checked: pickCand,
      toggle: () => setPickCand((v) => !v),
      label: "الباحثون عن عمل",
      count: candCount,
      icon: Users,
    },
  ]

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Clean Header matching PDF Page 82 ── */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
            <Link to="/admin/mail" className="hover:text-white transition-colors">
              البريد
            </Link>
            <span>/</span>
            <span className="text-[#D7E3F8]">رسالة للعملاء</span>
          </div>
          <h1 className="text-3xl sm:text-[34px] font-black text-white tracking-tight leading-tight">
            رسالة إلى العملاء
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">
            أرسل من داخل الموقع إلى الجهات التعليمية والشركات والباحثين عن عمل، ويصلهم في بريد فائدة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSaveDraft}
            className="inline-flex items-center gap-2 rounded-xl border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer"
          >
            <span>حفظ مسودة</span>
          </button>
          <button
            type="button"
            disabled={!useDemoMode}
            onClick={() => handleDryRunSend(false)}
            title={!useDemoMode ? "لا يتم إرسال أي رسائل فعلية حالياً" : "إرسال"}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            <span>إرسال</span>
          </button>
        </div>
      </div>

      {/* ── Main 2-Column Grid matching PDF Page 82 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Right (Wider 8/12): 3 Numbered Composer Cards */}
        <div className="lg:col-span-8 space-y-4">
          {/* Card 1: Recipients */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                {fmtDigits(1)} • المستلمون
              </h2>
            </div>

            <div className="space-y-2.5">
              {recipientRows.map((row) => {
                const Icon = row.icon
                return (
                  <button
                    key={row.key}
                    type="button"
                    onClick={row.toggle}
                    className={`w-full flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 transition-all cursor-pointer ${
                      row.checked
                        ? "border-[#2F6BF0]/80 bg-[#0D234D]"
                        : "border-[#1E3B75] bg-[#091936]/90 hover:border-[#2F6BF0]/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          row.checked
                            ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                            : "bg-white/90 border-white/60 text-transparent"
                        }`}
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                      <Icon className="w-4 h-4 text-[#A9BCDC] shrink-0" />
                      <span className="text-xs sm:text-sm font-bold text-white">{row.label}</span>
                    </div>

                    <span className="inline-flex min-w-[36px] items-center justify-center rounded-full border border-[#244482] bg-[#0B1E42] px-3 py-0.5 text-[11px] font-bold text-[#D7E3F8]">
                      {fmtDigits(row.count.toLocaleString("en-US"))}
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="text-[11px] text-[#A9BCDC]">
              سيصل البريد إلى {fmtDigits(totalRecipients.toLocaleString("en-US"))} مستلماً.
            </p>
          </section>

          {/* Card 2: Message Composer */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                {fmtDigits(2)} • الرسالة
              </h2>
            </div>

            <div className="space-y-3.5">
              <div>
                <label htmlFor="broadcast-subject" className="block text-xs font-bold text-[#D7E3F8] mb-1.5">
                  الموضوع
                </label>
                <input
                  id="broadcast-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="موضوع الرسالة"
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2.5 text-xs text-white placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="broadcast-template" className="block text-xs font-bold text-[#D7E3F8] mb-1.5">
                  القالب
                </label>
                <select
                  id="broadcast-template"
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2.5 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                >
                  {MESSAGE_TEMPLATES.map((tpl) => (
                    <option key={tpl.value} value={tpl.value}>
                      {tpl.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="broadcast-body" className="block text-xs font-bold text-[#D7E3F8] mb-1.5">
                  نص الرسالة
                </label>
                <textarea
                  id="broadcast-body"
                  rows={6}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="اكتب رسالتك هنا"
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 text-xs text-white placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none resize-y"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => toast("ميزة إرفاق الملفات متاحة عند ربط خدمة الإرسال.")}
                  className="inline-flex items-center gap-1 rounded-full border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-1.5 text-[11px] font-bold text-[#D7E3F8] hover:text-white cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>إرفاق ملف</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertToken("https://faeda-jobs.com")}
                  className="inline-flex items-center gap-1 rounded-full border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-1.5 text-[11px] font-bold text-[#D7E3F8] hover:text-white cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>إدراج رابط</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertToken("{{اسم_المستلم}}")}
                  className="inline-flex items-center gap-1 rounded-full border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-1.5 text-[11px] font-bold text-[#D7E3F8] hover:text-white cursor-pointer transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>إدراج اسم المستلم</span>
                </button>
              </div>
            </div>
          </section>

          {/* Card 3: Send Actions */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm sm:text-base font-extrabold text-white">
                {fmtDigits(3)} • الإرسال
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!useDemoMode}
                onClick={() => handleDryRunSend(false)}
                title={!useDemoMode ? "لا يتم إرسال أي رسائل فعلية حالياً" : "إرسال الآن"}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال الآن</span>
              </button>
              <button
                type="button"
                disabled={!useDemoMode}
                onClick={() => setScheduleOpen((v) => !v)}
                title={!useDemoMode ? "الجدولة غير متاحة حالياً" : "جدولة"}
                className="inline-flex items-center gap-2 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-5 py-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Calendar className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>جدولة</span>
              </button>
            </div>

            {!useDemoMode && (
              <p className="rounded-xl border border-[#244482] bg-[#091936]/80 px-3.5 py-2.5 text-[11px] font-semibold text-[#D7E3F8]">
                لا يتم إرسال أي رسائل أو بريد إلكتروني فعلي من هذه الشاشة حالياً (خدمة الإرسال الجماعي غير متصلة بعد). يمكنك استخدام «حفظ مسودة» لحفظ المسودة محلياً.
              </p>
            )}

            {scheduleOpen && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5">
                <input
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="rounded-lg border border-[#244482] bg-[#0B1E42] px-3 py-1.5 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleDryRunSend(true)}
                  className="rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  حفظ الجدولة
                </button>
              </div>
            )}
          </section>
        </div>

        {/* Left (Narrower 4/12): How it arrives & Client-to-Client info */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h3 className="text-sm font-extrabold text-white">كيف تصل الرسالة؟</h3>
            </div>

            <ul className="space-y-3.5">
              {[
                { icon: Mail, text: "تصل إلى صندوق بريد فائدة للعميل" },
                { icon: MessageSquare, text: "يرد العميل من داخل الموقع" },
                { icon: Shield, text: "تُحفظ نسخة في سجل المراسلات" },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <li key={item.text} className="flex items-start gap-3">
                    <span className="w-8 h-8 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <p className="text-xs font-semibold text-[#D7E3F8] leading-relaxed pt-1">
                      {item.text}
                    </p>
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h3 className="text-sm font-extrabold text-white">بين العملاء</h3>
            </div>
            <p className="text-xs text-[#A9BCDC] leading-relaxed">
              يرسل العملاء رسائل بعضهم إلى بعض من صفحة «بريد فائدة» دون مغادرة الموقع.
            </p>
          </section>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط."
          : "أعداد المستلمين مباشرة من قاعدة البيانات. الإرسال الجماعي غير متصل بخدمة بريد فعلية حالياً — لا تُرسل أي رسالة حقيقية."}
      </p>

      {/* ── Continue Your Journey matching PDF Page 82 ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: "إدارة • العملاء",
            description: "العملاء وسجل المراسلات",
            to: "/admin/client-hall",
          },
          {
            title: "إدارة • الدردشة",
            description: "دردشة الإدارة",
            to: "/admin/chat",
          },
          {
            title: "إدارة • المحاسبة والقيود",
            description: "المحاسبة والقيود",
            to: "/admin/finance?tab=journal",
          },
        ]}
      />
    </div>
  )
}
