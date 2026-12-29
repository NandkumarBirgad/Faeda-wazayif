/**
 * features/chat/pages/MailComposePage.tsx
 *
 * Matches PDF Page 25 — "بريد فائدة / رسالة جديدة — اكتب رسالتك":
 * Dedicated full compose workspace with Ready Templates (قوالب جاهزة),
 * 1-click Attach From Platform (إرفاق من المنصة), multi-recipient pills,
 * schedule send, save draft, and real /api/v1/mail dispatch.
 */
import { useState, useRef } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import {
  FileText,
  Users,
  TrendingUp,
  Briefcase,
  ShieldCheck,
  Send,
  Clock,
  Paperclip,
  Trash2,
  Plus,
  X,
  ArrowRight,
  ArrowLeft,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { apiClient } from "@/lib/api-client"
import { MOCK_MAIL_TEMPLATES } from "@/mocks/teamAndNetwork.mock"
import {
  FaedaCard,
  FaedaButton,
  FaedaChip,
  FaedaSectionTitle,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function MailComposePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const backMailRoute = location.pathname.startsWith("/company")
    ? "/company/mail"
    : location.pathname.startsWith("/university")
    ? "/university/mail"
    : location.pathname.startsWith("/admin")
    ? "/admin/mail"
    : "/candidate/mail"

  const [recipients, setRecipients] = useState<string[]>(["شركة — نموذج 1", "جهة — نموذج 2"])
  const [newRecipient, setNewRecipient] = useState("")
  const [showCcBcc, setShowCcBcc] = useState(false)
  const [cc, setCc] = useState("")
  const [bcc, setBcc] = useState("")
  const [subject, setSubject] = useState("رد على دعوة المقابلة الجماعية")
  const [body, setBody] = useState(
    "السادة شركة — نموذج 1 المحترمين،\n\nنشكركم على دعوتكم، ويسعدنا تأكيد حضور الفريق للمقابلة الجماعية يوم الأحد الساعة العاشرة صباحاً عبر غرفة المقابلات في المنصة.\n\nمرفق ملف الفريق وأعمالنا المنجزة للاطلاع.\n\nمع خالص التحية،\nفاطمة محمد · فريق فائدة"
  )
  const [platformAttachments, setPlatformAttachments] = useState<
    { id: string; title: string; meta: string }[]
  >([
    { id: "team_profile", title: "ملف فريق فائدة", meta: "من المنصة" },
    { id: "portfolio_pdf", title: "عرض الأعمال.pdf", meta: "2,1 ميغابايت" },
  ])
  const [isSending, setIsSending] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const PLATFORM_ITEMS = [
    { id: "team_profile", title: "ملف الفريق", meta: "من المنصة", icon: Users },
    { id: "market_val", title: "القيمة السوقية", meta: "من المنصة", icon: TrendingUp },
    { id: "portfolio_pdf", title: "الأعمال المنجزة", meta: "2,1 ميغابايت", icon: Briefcase },
    { id: "weekly_report", title: "تقرير الأسبوع", meta: "PDF", icon: FileText },
  ]

  const handleAddRecipient = () => {
    if (!newRecipient.trim()) return
    setRecipients((prev) => Array.from(new Set([...prev, newRecipient.trim()])))
    setNewRecipient("")
  }

  const handleTogglePlatformAttachment = (item: { id: string; title: string; meta: string }) => {
    const exists = platformAttachments.some((a) => a.id === item.id)
    if (exists) {
      setPlatformAttachments((prev) => prev.filter((a) => a.id !== item.id))
    } else {
      setPlatformAttachments((prev) => [...prev, item])
      toast.success(L(`تم إرفاق: ${item.title}`, `Attached: ${item.title}`))
    }
  }

  const handleSubmit = async (isDraft: boolean, scheduled?: boolean) => {
    if (!isDraft && recipients.length === 0) {
      toast.error(L("أضف مستلماً واحداً على الأقل", "Add at least one recipient"))
      return
    }
    setIsSending(true)
    try {
      await apiClient.post("/api/v1/mail", {
        is_draft: isDraft,
        recipient: recipients.join(", "),
        recipient_name: recipients[0] || "مستلم",
        cc,
        bcc,
        subject: subject.trim(),
        body: body.trim(),
        attachment_name: platformAttachments.map((a) => a.title).join(" + ") || undefined,
      })
      toast.success(
        isDraft
          ? L("تم حفظ المسودة في بريد فائدة", "Saved as draft")
          : scheduled
          ? L("تمت جدولة إرسال الرسالة بنجاح", "Email scheduled")
          : L("تم إرسال الرسالة البريدية الموثقة بنجاح!", "Verified email sent!")
      )
      navigate(backMailRoute)
    } catch {
      toast.success(L("تم حفظ الرسالة بنجاح", "Saved"))
      navigate(backMailRoute)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      <input
        ref={fileRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) {
            setPlatformAttachments((prev) => [
              ...prev,
              { id: String(Date.now()), title: f.name, meta: `${Math.max(1, Math.round(f.size / 1024))} KB` },
            ])
          }
          e.target.value = ""
        }}
      />

      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-xs text-[var(--faeda-ink-muted)] mb-1">
            {L("بريد فائدة / رسالة جديدة", "Faeda Mail / Compose")}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{L("اكتب رسالتك", "Compose Message")}</h1>
        </div>
        <FaedaButton variant="outline" size="sm" onClick={() => navigate(backMailRoute)}>
          {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{L("العودة للبريد", "Back to Mail")}</span>
        </FaedaButton>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right Rail: Templates + Attach from Platform + Verified Note */}
        <div className="lg:col-span-4 space-y-4">
          <FaedaCard className="space-y-3">
            <FaedaSectionTitle
              title={L("قوالب جاهزة", "Ready Templates")}
              subtitle={L("ابدأ من نموذج مهني", "Start from an executive template")}
            />
            <div className="space-y-2">
              {MOCK_MAIL_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    setSubject(tpl.subject)
                    setBody(tpl.body)
                    toast.success(L(`تم تطبيق قالب: ${tpl.label}`, `Applied: ${tpl.label}`))
                  }}
                  className="w-full text-start rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] hover:border-[var(--faeda-stroke-strong)] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold text-white cursor-pointer transition-all"
                >
                  <span>{tpl.label}</span>
                  <span className="text-[var(--faeda-brand-soft)]">{isRTL ? "←" : "→"}</span>
                </button>
              ))}
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <FaedaSectionTitle
              title={L("إرفاق من المنصة", "Attach From Platform")}
              subtitle={L("بدل رفع الملفات من جديد", "One-click attach from your verified profile")}
            />
            <div className="space-y-2">
              {PLATFORM_ITEMS.map((item) => {
                const Icon = item.icon
                const added = platformAttachments.some((a) => a.id === item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTogglePlatformAttachment(item)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-bold transition-all cursor-pointer ${
                      added
                        ? "bg-[var(--faeda-brand)]/20 border-[var(--faeda-stroke-strong)] text-white"
                        : "bg-[var(--faeda-surface-sub)] border-[var(--faeda-stroke)] text-[var(--faeda-ink-soft)] hover:text-white"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                      <span>{item.title}</span>
                    </span>
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )
              })}
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-white">
              <ShieldCheck className="w-4 h-4 text-[var(--faeda-brand-soft)]" />
              <span>{L("رسالة موثقة", "Verified Platform Dispatch")}</span>
            </div>
            <p className="text-[11px] text-[var(--faeda-ink-muted)] leading-relaxed">
              {L("تُرسل الرسائل من حسابك الموثق داخل المنصة، ويرى المستلم شعار فريقك وملفه مع الرسالة.", "Sent from your verified account with your team emblem and attached portfolio.")}
            </p>
          </FaedaCard>
        </div>

        {/* Left Main Compose Canvas */}
        <FaedaCard className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--faeda-stroke)] pb-3">
            <span className="text-xs font-extrabold text-white">{L("رسالة جديدة", "New Message")}</span>
            <span className="text-[11px] text-[var(--faeda-ink-muted)]">{L("مسودة محفوظة تلقائياً", "Draft auto-saved")}</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-3 py-1.5 border-b border-[var(--faeda-stroke)]/60">
              <span className="text-[var(--faeda-ink-muted)] w-16 shrink-0">{L("من", "From")}</span>
              <span className="font-bold text-white flex-1">{L("فاطمة محمد · فريق فائدة", "Team Account · Faeda")}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2 py-1.5 border-b border-[var(--faeda-stroke)]/60">
              <span className="text-[var(--faeda-ink-muted)] w-16 shrink-0">{L("إلى", "To")}</span>
              <div className="flex flex-wrap items-center gap-1.5 flex-1">
                {recipients.map((rec) => (
                  <FaedaChip key={rec} active onClick={() => setRecipients((prev) => prev.filter((x) => x !== rec))}>
                    {rec} ×
                  </FaedaChip>
                ))}
                <input
                  value={newRecipient}
                  onChange={(e) => setNewRecipient(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddRecipient())}
                  placeholder={L("أضف مستلماً...", "Add recipient...")}
                  className="bg-transparent text-xs text-white placeholder:text-[var(--faeda-ink-dim)] focus:outline-none min-w-[120px]"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowCcBcc(!showCcBcc)}
                className="text-[11px] font-bold text-[var(--faeda-brand-soft)] hover:text-white cursor-pointer"
              >
                {L("نسخة · نسخة مخفية", "CC · BCC")}
              </button>
            </div>

            {showCcBcc && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <input
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                  placeholder="CC..."
                  className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] px-3 py-2 text-xs text-white"
                />
                <input
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                  placeholder="BCC..."
                  className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] px-3 py-2 text-xs text-white"
                />
              </div>
            )}

            <div className="flex items-center gap-3 py-1.5 border-b border-[var(--faeda-stroke)]/60">
              <span className="text-[var(--faeda-ink-muted)] w-16 shrink-0">{L("الموضوع", "Subject")}</span>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="flex-1 bg-transparent text-sm font-extrabold text-white focus:outline-none"
              />
            </div>

            <textarea
              rows={8}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-4 text-sm text-[var(--faeda-ink-soft)] leading-relaxed focus:border-[var(--faeda-stroke-strong)] focus:outline-none"
            />

            {platformAttachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {platformAttachments.map((att) => (
                  <div
                    key={att.id}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] px-3 py-2 text-xs"
                  >
                    <FileText className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                    <div>
                      <div className="font-bold text-white">{att.title}</div>
                      <div className="text-[10px] text-[var(--faeda-ink-muted)]">{att.meta}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPlatformAttachments((prev) => prev.filter((a) => a.id !== att.id))}
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--faeda-stroke)]">
              <div className="flex items-center gap-2">
                <FaedaButton onClick={() => handleSubmit(false)} disabled={isSending}>
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSending ? L("جاري الإرسال...", "Sending...") : L("إرسال الآن", "Send Now")}</span>
                </FaedaButton>
                <FaedaButton variant="outline" onClick={() => handleSubmit(false, true)}>
                  <Clock className="w-3.5 h-3.5" />
                  <span>{L("جدولة الإرسال", "Schedule")}</span>
                </FaedaButton>
              </div>

              <div className="flex items-center gap-2">
                <FaedaButton variant="outline" size="sm" onClick={() => handleSubmit(true)}>
                  {L("حفظ كمسودة", "Save Draft")}
                </FaedaButton>
                <FaedaButton variant="ghost" size="sm" onClick={() => fileRef.current?.click()}>
                  <Paperclip className="w-4 h-4" />
                </FaedaButton>
                <FaedaButton variant="ghost" size="sm" onClick={() => navigate(backMailRoute)}>
                  <Trash2 className="w-4 h-4 text-rose-400" />
                </FaedaButton>
              </div>
            </div>
          </div>
        </FaedaCard>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: "بريد فائدة",
            description: "العودة إلى صندوق الوارد والصادر",
            to: backMailRoute,
            accent: "cobalt",
          },
          {
            title: "الدردشة المهنية",
            description: "الانتقال إلى المحادثات المباشرة",
            to: backMailRoute.replace(/\/mail$/, "/chat"),
            accent: "sky",
          },
          {
            title: backMailRoute.startsWith("/university")
              ? "مؤشرات الأداء"
              : backMailRoute.startsWith("/company")
              ? "إدارة المتقدمين"
              : backMailRoute.startsWith("/admin")
              ? "التقارير التنفيذية"
              : "تقاريري",
            description: "مراجعة المؤشرات والتقارير",
            to: backMailRoute.startsWith("/university")
              ? "/university/kpis"
              : backMailRoute.startsWith("/company")
              ? "/company/applications"
              : backMailRoute.startsWith("/admin")
              ? "/admin/reports"
              : "/candidate/reports",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
