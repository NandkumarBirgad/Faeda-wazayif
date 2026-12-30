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
import { useTrilingual } from "@/shared/hooks/useTrilingual"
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
  const { tl, isRTL } = useTrilingual()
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
      flash("success", tl(`تم ربط البطاقة ${res.card.crn} بنجاح`, `Card ${res.card.crn} linked successfully`, `कार्ड ${res.card.crn} सफलतापूर्वक लिंक किया गया`))
    } catch (err: any) {
      flash("error", err?.response?.data?.error || tl("تعذّر ربط البطاقة", "Could not link card", "कार्ड लिंक नहीं हो सका"))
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
      flash("success", tl(`تم إرفاق «${cv.title}» بالبطاقة`, `Attached "${cv.title}" to your card`, `"${cv.title}" कार्ड से जोड़ा गया`))
    } catch (err: any) {
      flash("error", err?.response?.data?.error || tl("اربط البطاقة أولاً", "Link your card first", "पहले अपना कार्ड लिंक करें"))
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
      flash("success", tl(`تم رفع وإرفاق الملف ${file.name}`, `Uploaded and attached ${file.name}`, `फ़ाइल ${file.name} अपलोड और संलग्न की गई`))
    } catch (err: any) {
      flash("error", err?.response?.data?.error || tl("اربط البطاقة أولاً", "Link your card first", "पहले अपना कार्ड लिंक करें"))
    } finally {
      setBusy(false)
    }
  }

  const handleActivate = async (active: boolean) => {
    setBusy(true)
    try {
      const res = await portalService.updateSmartCardSettings({ is_active: active })
      setCard(res.card)
      flash(
        "success",
        active
          ? tl("بطاقتك مفعّلة وجاهزة للاستخدام على أي ستاند", "Your card is active and ready for any smart stand", "आपका कार्ड सक्रिय और उपयोग के लिए तैयार है")
          : tl("تم إيقاف البطاقة مؤقتاً", "Card paused temporarily", "कार्ड अस्थायी रूप से रोका गया")
      )
    } catch (err: any) {
      flash("error", err?.response?.data?.error || tl("أكمل الخطوتين السابقتين أولاً", "Complete the previous steps first", "पहले पिछले चरण पूरे करें"))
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
      flash(
        "success",
        res.card.is_locked
          ? tl("تم قفل البطاقة فوراً لحماية بياناتك", "Card locked immediately to protect your data", "डेटा सुरक्षा के लिए कार्ड तुरंत लॉक किया गया")
          : tl("تم إلغاء قفل البطاقة", "Card unlocked", "कार्ड अनलॉक किया गया")
      )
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
    <div dir={isRTL ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-400">{tl("وظائف فائدة · الباحث عن عمل", "Faeda Jobs · Candidate", "फ़ायदा जॉब्स · उम्मीदवार")}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">{tl("بطاقتي", "My Smart Card", "मेरा स्मार्ट कार्ड")}</h1>
          <p className="mt-1 text-sm text-slate-400">
            {tl(
              "ثلاث خطوات فقط: اربط بطاقتك، أرفق سيرتك، ثم فعّلها. بعدها يكفي أن تضع بطاقتك في ستاند أي شركة مشتركة لتصلها سيرتك.",
              "Three simple steps: link your card, attach your CV, and activate it for instant sharing at partner stands.",
              "केवल तीन आसान चरण: कार्ड लिंक करें, CV जोड़ें और सक्रिय करें।"
            )}
          </p>
        </div>
        <Link
          to="/seerat/attach-cv"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          {tl("إرفاق السيرة من موقع سيرة فائدة", "Attach CV via Seerat Site", "सीरत साइट से CV जोड़ें")}
        </Link>
      </div>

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
          { num: 1, title: tl("اربط البطاقة", "Link Card", "कार्ड लिंक करें"), desc: tl("رقم التعريف CRN", "Card CRN number", "CRN नंबर"), done: step1Done, icon: CreditCard },
          { num: 2, title: tl("أرفق سيرتك", "Attach CV", "CV जोड़ें"), desc: tl("ملف أو من المنصة", "Upload or choose existing", "फ़ाइल या मौजूदा CV"), done: step2Done, icon: FileText },
          { num: 3, title: tl("فعّلها", "Activate", "सक्रिय करें"), desc: tl("جاهزة للاستخدام", "Ready to tap", "उपयोग के लिए तैयार"), done: step3Done, icon: Power },
        ].map((step) => (
          <div
            key={step.num}
            className={`flex items-center gap-3 rounded-2xl border p-4 transition ${
              step.done ? "border-emerald-500/40 bg-emerald-950/30" : "border-[#1E3B75] bg-[#0C1F44]"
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Step 1 */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">1</span>
                <div>
                  <h2 className="text-base font-bold text-white">{tl("اربط البطاقة", "Link Card", "कार्ड लिंक करें")}</h2>
                  <p className="text-xs text-slate-400">{tl("أدخل رقم التعريف المطبوع على بطاقتك مرة واحدة.", "Enter the CRN printed on your card once.", "कार्ड पर छपा CRN नंबर दर्ज करें।")}</p>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${step1Done ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                {step1Done ? tl("مربوطة", "Linked", "लिंक किया") : tl("مطلوب", "Required", "आवश्यक")}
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
              <button type="submit" disabled={busy} className="rounded-xl bg-[#2F6BF0] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-60 cursor-pointer">
                {tl("ربط", "Link", "लिंक करें")}
              </button>
            </form>
          </section>

          {/* Step 2 */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">2</span>
                <div>
                  <h2 className="text-base font-bold text-white">{tl("أرفق سيرتك الذاتية", "Attach Your CV", "अपना CV संलग्न करें")}</h2>
                  <p className="text-xs text-slate-400">{tl("هذه هي السيرة التي ستصل إلى الشركة عند وضع البطاقة على الستاند.", "Shared with companies when tapping your card.", "कार्ड टैप करने पर कंपनियों को यही CV मिलेगा।")}</p>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${step2Done ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                {step2Done ? tl("مرفقة", "Attached", "संलग्न") : tl("مطلوب", "Required", "आवश्यक")}
              </span>
            </div>

            <div className="mb-4 flex gap-2">
              <button type="button" onClick={() => setCvMode("platform")} className={`rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${cvMode === "platform" ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-white/5 text-slate-300"}`}>
                {tl("من سيرتي في المنصة", "From My CVs", "मेरी प्रोफ़ाइल से")}
              </button>
              <button type="button" onClick={() => setCvMode("upload")} className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${cvMode === "upload" ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-white/5 text-slate-300"}`}>
                <Upload className="h-3.5 w-3.5" />
                {tl("رفع ملف جديد", "Upload New File", "नई फ़ाइल अपलोड")}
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
                      className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-start transition cursor-pointer ${
                        selected ? "border-emerald-400/60 bg-emerald-950/30" : "border-white/10 bg-[#061329]/80 hover:border-blue-400/40"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-white">{cv.title}</p>
                        <p className="text-xs text-slate-400">{cv.subtitle}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${selected ? "bg-emerald-500/20 text-emerald-300" : "bg-white/5 text-slate-400"}`}>
                        {selected ? tl("✓ مختارة", "✓ Selected", "✓ चयनित") : cv.updated_at}
                      </span>
                    </button>
                  )
                })}
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-white/20 bg-[#061329]/60 p-8 text-center transition hover:border-blue-400/60">
                <Upload className="mb-2 h-8 w-8 text-blue-400" />
                <p className="text-sm font-bold text-white">{tl("اضغط لاختيار ملف PDF أو Word", "Click to select PDF or Word file", "PDF या Word फ़ाइल चुनें")}</p>
                <p className="mt-1 text-xs text-slate-400">{tl("الحد الأقصى 5 ميجابايت", "Max 5 MB", "अधिकतम 5 MB")}</p>
                <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => handleFileUpload(e.target.files?.[0])} />
                {card?.attached_file_name && (
                  <span className="mt-3 rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                    {tl("تم إرفاق:", "Attached:", "संलग्न:")} {card.attached_file_name}
                  </span>
                )}
              </label>
            )}
          </section>

          {/* Step 3 */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">3</span>
                <div>
                  <h2 className="text-base font-bold text-white">{tl("فعّل البطاقة", "Activate Card", "कार्ड सक्रिय करें")}</h2>
                  <p className="text-xs text-slate-400">{tl("فعّلها ثم جرّبها قبل استخدامها على ستاندات الشركات.", "Activate and test before tapping at company stands.", "उपयोग से पहले सक्रिय और परीक्षण करें।")}</p>
                </div>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${step3Done ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-700 text-slate-300"}`}>
                {card?.is_locked ? tl("مقفلة", "Locked", "लॉक") : step3Done ? tl("مفعّلة", "Active", "सक्रिय") : tl("بانتظار الخطوات", "Pending", "लंबित")}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={busy || card?.is_locked}
                onClick={() => handleActivate(!card?.is_active)}
                className={`rounded-xl px-6 py-2.5 text-sm font-bold text-white transition disabled:opacity-50 cursor-pointer ${
                  card?.is_active ? "bg-rose-600 hover:bg-rose-500" : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                {card?.is_active ? tl("إيقاف التفعيل مؤقتاً", "Pause Card", "अस्थायी रोकें") : tl("تفعيل البطاقة الآن", "Activate Now", "अभी सक्रिय करें")}
              </button>

              <Link
                to={`/seerat/card/${encodeURIComponent(card?.crn || "CRN-00048291")}`}
                className="inline-flex items-center gap-2 rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-2.5 text-xs font-bold text-blue-200 transition hover:bg-blue-500/20"
              >
                <Sparkles className="h-4 w-4" />
                {tl("اختبر بطاقتك كما تراها الشركة", "Preview as Employer", "नियोक्ता दृश्य देखें")}
              </Link>
            </div>
          </section>

          {/* Usage Activity Log */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Activity className="h-4 w-4 text-blue-400" />
              {tl("آخر استخدام", "Recent Activity", "हाल की गतिविधि")}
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
                          <span className="ms-1.5 rounded-full bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-300">×{act.count}</span>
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

        <div className="space-y-5">
          {/* Smart Card Preview */}
          <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-[#0B3A2D] via-[#061F18] to-[#04110E] p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300">{tl("سيرة فائدة · NFC", "Seerat Faeda · NFC", "सीरत फ़ायदा · NFC")}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${card?.is_locked ? "bg-rose-500/20 text-rose-300" : card?.is_active ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                {card?.is_locked ? tl("مقفلة", "Locked", "लॉक") : card?.is_active ? tl("فعّالة", "Active", "सक्रिय") : step1Done ? tl("مربوطة", "Linked", "लिंक") : tl("غير مربوطة", "Unlinked", "अनलिंक")}
              </span>
            </div>
            <p className="text-center text-sm font-bold text-white">{tl("مكانك ليس هنا فقط", "Your place is not only here", "आपका स्थान यहीं तक नहीं")}</p>
            <p className="text-center text-xs text-emerald-300">{tl("مكانك حيث ينمو طموحك", "Where your ambition grows", "जहाँ आपकी महत्वाकांक्षा बढ़ती है")}</p>
            <div className="mt-6 flex items-center justify-between text-[11px] text-emerald-200/80">
              <span className="font-mono" dir="ltr">{card?.crn || "CRN-00000000"}</span>
              <span>{card?.full_name || tl("الباحث عن عمل", "Candidate", "उम्मीदवार")}</span>
            </div>
          </div>

          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-1 text-sm font-bold text-white">{tl("ما تراه الشركة", "What Employers See", "कंपनियाँ क्या देखती हैं")}</h3>
            <p className="mb-3 text-[11px] text-slate-400">{tl("تتغيّر المعاينة بحسب سيرتك وإعدادات الخصوصية.", "Updates based on CV and privacy settings.", "CV और गोपनीयता सेटिंग्स अनुसार दिखता है।")}</p>
            <div className="rounded-xl border border-white/10 bg-[#061329]/80 p-3.5 text-xs">
              <p className="font-bold text-white">{card?.full_name || tl("الاسم الكامل", "Full Name", "पूरा नाम")}</p>
              <p className="text-slate-400">{card?.headline}</p>
              <div className="mt-3 space-y-1.5 border-t border-white/10 pt-2.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">{tl("السيرة المرفقة:", "Attached CV:", "संलग्न CV:")}</span>
                  <span className="font-semibold text-emerald-300">{card?.attached_cv_title || tl("لم تُرفق بعد", "Not attached", "संलग्न नहीं")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{tl("رقم الجوال:", "Mobile:", "मोबाइल:")}</span>
                  <span className={card?.privacy.show_phone ? "text-emerald-300" : "text-slate-500"}>
                    {card?.privacy.show_phone ? tl("ظاهر للشركة", "Visible", "दृश्यमान") : tl("مخفي", "Hidden", "छिपा हुआ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{tl("البريد الإلكتروني:", "Email:", "ईमेल:")}</span>
                  <span className={card?.privacy.show_email ? "text-emerald-300" : "text-slate-500"}>
                    {card?.privacy.show_email ? tl("ظاهر للشركة", "Visible", "दृश्यमान") : tl("مخفي", "Hidden", "छिपा हुआ")}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Eye className="h-4 w-4 text-blue-400" />
              {tl("الخصوصية", "Privacy", "गोपनीयता")}
            </h3>
            <div className="space-y-3 text-xs">
              {([
                { key: "show_phone", label: tl("رقم الجوال", "Mobile Number", "मोबाइल नंबर"), desc: tl("للشركات المشتركة فقط", "Subscribed companies only", "केवल सदस्य कंपनियों को") },
                { key: "show_email", label: tl("البريد الإلكتروني", "Email Address", "ईमेल पता"), desc: tl("يظهر عند التواصل", "Shown on contact", "संपर्क पर दिखेगा") },
                { key: "allow_pdf", label: tl("تنزيل السيرة PDF", "Allow PDF Download", "PDF डाउनलोड अनुमति"), desc: tl("للشركة التي استلمت سيرتك", "Companies that received your CV", "CV प्राप्त करने वाली कंपनियों को") },
              ] as const).map((item) => (
                <label key={item.key} className="flex cursor-pointer items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{item.label}</p>
                    <p className="text-[11px] text-slate-400">{item.desc}</p>
                  </div>
                  <button type="button" onClick={() => handlePrivacyToggle(item.key)} className={`relative h-5 w-10 shrink-0 rounded-full transition ${card?.privacy[item.key] ? "bg-[#2F6BF0]" : "bg-slate-600"}`}>
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${card?.privacy[item.key] ? "left-0.5" : "right-0.5"}`} />
                  </button>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-rose-500/20 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              {tl("فقدت البطاقة؟", "Lost Your Card?", "कार्ड खो गया?")}
            </h3>
            <p className="mb-3 text-xs text-slate-400">{tl("أوقفها فوراً حتى لا يُستخدم رقمها.", "Lock it immediately to prevent misuse.", "दुरुपयोग रोकने के लिए इसे तुरंत लॉक करें।")}</p>
            <button
              type="button"
              onClick={handleToggleLock}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition cursor-pointer ${
                card?.is_locked ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25" : "border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
              }`}
            >
              {card?.is_locked ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              {card?.is_locked ? tl("إلغاء القفل واستعادة البطاقة", "Unlock & Restore Card", "अनलॉक और पुनर्स्थापित करें") : tl("إيقاف البطاقة مؤقتاً", "Pause & Lock Card", "कार्ड अस्थायी लॉक करें")}
            </button>
          </section>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {tl("بيانات توضيحية لعرض التصميم. فقدت البطاقة؟ يمكنك إيقافها فوراً عبر التفعيل في الخطوة الثالثة.", "Illustrative sample data shown. Lost card? Lock it anytime.", "केवल उदाहरण डेटा। कार्ड खो जाने पर तुरंत लॉक करें।")}
      </p>

      <ContinueJourneyStrip
        items={[
          {
            title: tl("صفحة بطاقتي العامة", "Public Seerat Card", "सार्वजनिक सीरत कार्ड"),
            description: tl("معاينة صفحة بطاقتك كما تراها الشركات.", "Preview your public card view.", "कंपनियों को दिखने वाला सार्वजनिक कार्ड।"),
            to: `/seerat/card/${encodeURIComponent(card?.crn || "CRN-00048291")}`,
            accent: "cobalt",
          },
          {
            title: tl("إرفاق السيرة (موقع سيرة فائدة)", "Attach CV (Seerat Site)", "CV संलग्न करें (सीरत साइट)"),
            description: tl("إرفاق السيرة بالبطاقة في صفحة واحدة عبر رقم CRN.", "Attach CV using your CRN.", "CRN से एक ही पृष्ठ में CV जोड़ें।"),
            to: "/seerat/attach-cv",
            accent: "emerald",
          },
          {
            title: tl("شاشة الستاند", "Stand Kiosk Screen", "स्टैंड स्क्रीन"),
            description: tl("شاشة الانتظار والقراءة ونجاح الاستلام وحالات الخطأ.", "Tap stand kiosk simulation.", "स्टैंड टैप सिमुलेशन स्क्रीन।"),
            to: "/stand-screen/STD-0001",
            accent: "sky",
          },
        ]}
      />
    </div>
  )
}
