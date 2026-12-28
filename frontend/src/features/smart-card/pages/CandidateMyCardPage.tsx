import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  CreditCard,
  FileText,
  Power,
  CheckCircle2,
  Upload,
  Eye,
  Lock,
  Unlock,
  ShieldAlert,
  ExternalLink,
  Activity,
  Sparkles,
} from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface PlatformCv {
  id: string
  title: string
  subtitle: string
  updated_at: string
}

interface SmartCardState {
  crn: string
  is_linked: boolean
  attached_cv_id: string
  attached_cv_title: string
  attached_file_name: string
  full_name: string
  headline: string
  email: string
  phone: string
  is_active: boolean
  is_locked: boolean
  privacy: {
    show_phone: boolean
    show_email: boolean
    allow_pdf: boolean
  }
  activity_log: Array<{ id: string; entity: string; action: string; location: string; time: string }>
}

export function CandidateMyCardPage() {
  const [card, setCard] = useState<SmartCardState | null>(null)
  const [cvs, setCvs] = useState<PlatformCv[]>([])
  const [crnInput, setCrnInput] = useState("CRN-00048291")
  const [cvMode, setCvMode] = useState<"platform" | "upload">("platform")
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    portalService
      .getMySmartCard()
      .then((res) => {
        if (res?.card) {
          setCard(res.card)
          if (res.card.crn) setCrnInput(res.card.crn)
        }
        if (res?.platform_cvs) setCvs(res.platform_cvs)
      })
      .catch(() => {})
  }, [])

  const flash = (type: "success" | "error", text: string) => {
    setNotice({ type, text })
    setTimeout(() => setNotice(null), 3500)
  }

  const handleLinkCard = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await portalService.linkSmartCard(crnInput)
      setCard(res.card)
      flash("success", `تم ربط البطاقة ${res.card.crn} بنجاح`)
    } catch (err: any) {
      flash("error", err?.response?.data?.error || "تعذّر ربط البطاقة")
    } finally {
      setBusy(false)
    }
  }

  const handleSelectCv = async (cv: PlatformCv) => {
    setBusy(true)
    try {
      const res = await portalService.attachCvToCard({
        crn: card?.crn || crnInput,
        cv_id: cv.id,
        cv_title: cv.title,
        cv_source: "platform",
      })
      setCard(res.card)
      flash("success", `تم إرفاق «${cv.title}» بالبطاقة`)
    } catch (err: any) {
      flash("error", err?.response?.data?.error || "اربط البطاقة أولاً")
    } finally {
      setBusy(false)
    }
  }

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const res = await portalService.attachCvToCard({
        crn: card?.crn || crnInput,
        cv_title: file.name,
        file_name: file.name,
        cv_source: "upload",
      })
      setCard(res.card)
      flash("success", `تم رفع وإرفاق الملف ${file.name}`)
    } catch (err: any) {
      flash("error", err?.response?.data?.error || "اربط البطاقة أولاً")
    } finally {
      setBusy(false)
    }
  }

  const handleActivate = async (active: boolean) => {
    setBusy(true)
    try {
      const res = await portalService.updateSmartCardSettings({ is_active: active })
      setCard(res.card)
      flash("success", active ? "بطاقتك مفعّلة وجاهزة للاستخدام على أي ستاند" : "تم إيقاف البطاقة مؤقتاً")
    } catch (err: any) {
      flash("error", err?.response?.data?.error || "أكمل الخطوتين السابقتين أولاً")
    } finally {
      setBusy(false)
    }
  }

  const handleToggleLock = async () => {
    if (!card) return
    setBusy(true)
    try {
      const res = await portalService.updateSmartCardSettings({ is_locked: !card.is_locked })
      setCard(res.card)
      flash("success", res.card.is_locked ? "تم قفل البطاقة فوراً لحماية بياناتك" : "تم إلغاء قفل البطاقة")
    } finally {
      setBusy(false)
    }
  }

  const handlePrivacyToggle = async (key: "show_phone" | "show_email" | "allow_pdf") => {
    if (!card) return
    const next = { ...card.privacy, [key]: !card.privacy[key] }
    setCard({ ...card, privacy: next })
    await portalService.updateSmartCardSettings({ privacy: next }).catch(() => {})
  }

  const step1Done = Boolean(card?.is_linked)
  const step2Done = Boolean(card?.attached_cv_id)
  const step3Done = Boolean(card?.is_active && !card?.is_locked)

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-400">وظائف فائدة · الباحث عن عمل</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">بطاقتي</h1>
          <p className="mt-1 text-sm text-slate-400">
            ثلاث خطوات فقط: اربط بطاقتك، أرفق سيرتك، ثم فعّلها. بعدها يكفي أن تضع بطاقتك في ستاند أي شركة مشتركة لتصلها سيرتك.
          </p>
        </div>
        <Link
          to="/seerat/attach-cv"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          إرفاق السيرة من موقع سيرة فائدة
        </Link>
      </div>

      {/* Notice */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/30 bg-rose-500/10 text-rose-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* 3-Step Horizontal Bar */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {[
          { num: 1, title: "اربط البطاقة", desc: "رقم التعريف CRN", done: step1Done, icon: CreditCard },
          { num: 2, title: "أرفق سيرتك", desc: "ملف أو من المنصة", done: step2Done, icon: FileText },
          { num: 3, title: "فعّلها", desc: "جاهزة للاستخدام", done: step3Done, icon: Power },
        ].map((step) => (
          <div
            key={step.num}
            className={`flex items-center gap-3 rounded-2xl border p-4 transition ${
              step.done
                ? "border-emerald-500/40 bg-emerald-950/30"
                : "border-[#1E3B75] bg-[#0C1F44]"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                step.done ? "bg-emerald-500 text-white" : "bg-blue-600/30 text-blue-300"
              }`}
            >
              {step.done ? <CheckCircle2 className="h-5 w-5" /> : step.num}
            </div>
            <div>
              <p className="text-sm font-bold text-white">{step.title}</p>
              <p className="text-xs text-slate-400">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Right: 3 Interactive Step Cards */}
        <div className="space-y-5 lg:col-span-2">
          {/* Step 1: Link CRN */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">1</span>
                <div>
                  <h2 className="text-base font-bold text-white">اربط البطاقة</h2>
                  <p className="text-xs text-slate-400">أدخل رقم التعريف المطبوع على بطاقتك مرة واحدة.</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  step1Done ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {step1Done ? "مربوطة" : "مطلوب"}
              </span>
            </div>

            <form onSubmit={handleLinkCard} className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={crnInput}
                onChange={(e) => setCrnInput(e.target.value)}
                placeholder="CRN-00000000"
                dir="ltr"
                className="flex-1 rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 font-mono text-sm text-white outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={busy}
                className="rounded-xl bg-[#2F6BF0] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-60"
              >
                ربط
              </button>
            </form>
          </section>

          {/* Step 2: Attach CV */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">2</span>
                <div>
                  <h2 className="text-base font-bold text-white">أرفق سيرتك الذاتية</h2>
                  <p className="text-xs text-slate-400">هذه هي السيرة التي ستصل إلى الشركة عند وضع البطاقة على الستاند.</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  step2Done ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {step2Done ? "مرفقة" : "مطلوب"}
              </span>
            </div>

            <div className="mb-4 flex gap-2">
              <button
                type="button"
                onClick={() => setCvMode("platform")}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  cvMode === "platform" ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-white/5 text-slate-300"
                }`}
              >
                من سيرتي في المنصة
              </button>
              <button
                type="button"
                onClick={() => setCvMode("upload")}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  cvMode === "upload" ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-white/5 text-slate-300"
                }`}
              >
                <Upload className="h-3.5 w-3.5" />
                رفع ملف جديد
              </button>
            </div>

            {cvMode === "platform" ? (
              <div className="space-y-2.5">
                {cvs.map((cv) => {
                  const selected = card?.attached_cv_id === cv.id
                  return (
                    <button
                      key={cv.id}
                      type="button"
                      onClick={() => handleSelectCv(cv)}
                      className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-right transition ${
                        selected
                          ? "border-emerald-400/60 bg-emerald-950/30"
                          : "border-white/10 bg-[#061329]/80 hover:border-blue-400/40"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{cv.title}</p>
                        <p className="text-xs text-slate-400">{cv.subtitle}</p>
                      </div>
                      <div className="text-left">
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${selected ? "bg-emerald-500/20 text-emerald-300" : "bg-white/5 text-slate-400"}`}>
                          {selected ? "✓ مختارة" : cv.updated_at}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/20 bg-[#061329]/60 p-8 text-center transition hover:border-blue-400/60">
                <Upload className="mb-2 h-8 w-8 text-blue-400" />
                <p className="text-sm font-bold text-white">اضغط لاختيار ملف PDF أو Word</p>
                <p className="mt-1 text-xs text-slate-400">الحد الأقصى 5 ميجابايت</p>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
                {card?.attached_file_name && (
                  <span className="mt-3 rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                    تم إرفاق: {card.attached_file_name}
                  </span>
                )}
              </label>
            )}
          </section>

          {/* Step 3: Activate */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">3</span>
                <div>
                  <h2 className="text-base font-bold text-white">فعّل البطاقة</h2>
                  <p className="text-xs text-slate-400">فعّلها ثم جرّبها قبل استخدامها على ستاندات الشركات.</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  step3Done ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-700 text-slate-300"
                }`}
              >
                {card?.is_locked ? "مقفلة" : step3Done ? "مفعّلة" : "بانتظار الخطوات"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={busy || card?.is_locked}
                onClick={() => handleActivate(!card?.is_active)}
                className={`rounded-xl px-6 py-2.5 text-sm font-bold text-white transition disabled:opacity-50 ${
                  card?.is_active ? "bg-rose-600 hover:bg-rose-500" : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                {card?.is_active ? "إيقاف التفعيل مؤقتاً" : "تفعيل البطاقة الآن"}
              </button>

              <Link
                to={`/seerat/card/${encodeURIComponent(card?.crn || "CRN-00048291")}`}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-2.5 text-xs font-bold text-blue-200 transition hover:bg-blue-500/20"
              >
                <Sparkles className="h-4 w-4" />
                اختبر بطاقتك كما تراها الشركة
              </Link>
            </div>
          </section>

          {/* Usage Activity Log */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Activity className="h-4 w-4 text-blue-400" />
              آخر استخدام
            </h3>
            <div className="space-y-2.5">
              {(() => {
                const map = new Map<string, (NonNullable<typeof card>["activity_log"])[number] & { count: number }>()
                for (const act of card?.activity_log || []) {
                  const key = `${act.entity.trim()}|${act.location.trim()}|${act.action.trim()}`
                  const existing = map.get(key)
                  if (existing) existing.count += 1
                  else map.set(key, { ...act, count: 1 })
                }
                return Array.from(map.values()).map((act) => (
                  <div key={act.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-[#061329]/80 px-4 py-3 text-xs">
                    <div>
                      <p className="font-bold text-white">
                        {act.entity}
                        {act.count > 1 && (
                          <span className="ms-1.5 rounded-full bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-300">
                            ×{act.count}
                          </span>
                        )}
                      </p>
                      <p className="text-slate-400">{act.location} · {act.action}</p>
                    </div>
                    <span className="text-slate-400">{act.time}</span>
                  </div>
                ))
              })()}
            </div>
          </section>
        </div>

        {/* Left Column: Visual Card + Preview + Privacy + Lost Card */}
        <div className="space-y-5">
          {/* Smart Card Preview */}
          <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-[#0B3A2D] via-[#061F18] to-[#04110E] p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300">سيرة فائدة · NFC</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  card?.is_locked
                    ? "bg-rose-500/20 text-rose-300"
                    : card?.is_active
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                }`}
              >
                {card?.is_locked ? "مقفلة" : card?.is_active ? "فعّالة" : step1Done ? "مربوطة" : "غير مربوطة"}
              </span>
            </div>
            <p className="text-center text-sm font-bold text-white">مكانك ليس هنا فقط</p>
            <p className="text-center text-xs text-emerald-300">مكانك حيث ينمو طموحك</p>
            <div className="mt-6 flex items-center justify-between text-[11px] text-emerald-200/80">
              <span className="font-mono" dir="ltr">{card?.crn || "CRN-00000000"}</span>
              <span>{card?.full_name || "الباحث عن عمل"}</span>
            </div>
          </div>

          {/* What company sees */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-1 text-sm font-bold text-white">ما تراه الشركة</h3>
            <p className="mb-3 text-[11px] text-slate-400">تتغيّر المعاينة بحسب سيرتك وإعدادات الخصوصية.</p>
            <div className="rounded-xl border border-white/10 bg-[#061329]/80 p-3.5 text-xs">
              <p className="font-bold text-white">{card?.full_name || "الاسم الكامل"}</p>
              <p className="text-slate-400">{card?.headline}</p>
              <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">السيرة المرفقة:</span>
                  <span className="font-semibold text-emerald-300">{card?.attached_cv_title || "لم تُرفق بعد"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">رقم الجوال:</span>
                  <span className={card?.privacy.show_phone ? "text-emerald-300" : "text-slate-500"}>
                    {card?.privacy.show_phone ? "ظاهر للشركة" : "مخفي"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">البريد الإلكتروني:</span>
                  <span className={card?.privacy.show_email ? "text-emerald-300" : "text-slate-500"}>
                    {card?.privacy.show_email ? "ظاهر للشركة" : "مخفي"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Privacy */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Eye className="h-4 w-4 text-blue-400" />
              الخصوصية
            </h3>
            <div className="space-y-3 text-xs">
              {([
                { key: "show_phone", label: "رقم الجوال", desc: "للشركات المشتركة فقط" },
                { key: "show_email", label: "البريد الإلكتروني", desc: "يظهر عند التواصل" },
                { key: "allow_pdf", label: "تنزيل السيرة PDF", desc: "للشركة التي استلمت سيرتك" },
              ] as const).map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{item.label}</p>
                    <p className="text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePrivacyToggle(item.key)}
                    className={`relative h-5 w-10 shrink-0 rounded-full transition ${
                      card?.privacy[item.key] ? "bg-[#2F6BF0]" : "bg-slate-600"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${
                        card?.privacy[item.key] ? "left-0.5" : "right-0.5"
                      }`}
                    />
                  </button>
                </label>
              ))}
            </div>
          </section>

          {/* Lost Card */}
          <section className="rounded-2xl border border-rose-500/20 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              فقدت البطاقة؟
            </h3>
            <p className="mb-3 text-xs text-slate-400">أوقفها فوراً حتى لا يُستخدم رقمها.</p>
            <button
              type="button"
              onClick={handleToggleLock}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition ${
                card?.is_locked
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
              }`}
            >
              {card?.is_locked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              {card?.is_locked ? "إلغاء القفل واستعادة البطاقة" : "إيقاف البطاقة مؤقتاً"}
            </button>
          </section>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        بيانات توضيحية لعرض التصميم. فقدت البطاقة؟ يمكنك إيقافها فوراً عبر التفعيل في الخطوة الثالثة.
      </p>

      <ContinueJourneyStrip
        items={[
          {
            title: "ستاند فائدة (الشركات)",
            description: "معاينة لوحة الشركات واشتراك الستاندات والسير الواصلة.",
            to: "/company/stand",
            accent: "cobalt",
          },
          {
            title: "إرفاق السيرة (موقع سيرة فائدة)",
            description: "إرفاق السيرة بالبطاقة في صفحة واحدة عبر رقم CRN.",
            to: "/seerat/attach-cv",
            accent: "emerald",
          },
          {
            title: "شاشة الستاند",
            description: "شاشة الانتظار والقراءة ونجاح الاستلام وحالات الخطأ.",
            to: "/stand-screen/STD-0001",
            accent: "sky",
          },
        ]}
      />
    </div>
  )
}
