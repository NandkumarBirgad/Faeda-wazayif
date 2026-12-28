import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
  Radio,
  Plus,
  Bookmark,
  MessageSquare,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Calendar,
  Clock,
  Send,
} from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface StandItem {
  stand_id: string
  name: string
  location: string
  status: string
  last_read: string
  total_cvs: number
}

interface IncomingCv {
  id: string
  crn: string
  name: string
  headline: string
  city: string
  meta: string
  skills: string[]
  status: "new" | "saved" | "contacted"
  time: string
  stand_id: string
}

interface SubscriptionInfo {
  plan_name: string
  status: "active" | "expired"
  expires_at: string
  used_stands: number
  max_stands: number
  company_name: string
}

export function CompanyStandPage() {
  const [sub, setSub] = useState<SubscriptionInfo | null>(null)
  const [stands, setStands] = useState<StandItem[]>([])
  const [cvs, setCvs] = useState<IncomingCv[]>([])
  const [kpis, setKpis] = useState({ today: 0, this_month: 0, pending: 0, contacted: 0 })
  const [filter, setFilter] = useState<"all" | "new" | "saved" | "contacted">("all")
  const [showAddStand, setShowAddStand] = useState(false)
  const [newStandName, setNewStandName] = useState("")
  const [newStandLoc, setNewStandLoc] = useState("")
  const [notice, setNotice] = useState("")

  const loadData = () => {
    portalService
      .getCompanyStand()
      .then((res) => {
        setSub(res.subscription)
        setStands(res.stands || [])
        setCvs(res.incoming_cvs || [])
        setKpis(res.kpis || { today: 0, this_month: 0, pending: 0, contacted: 0 })
      })
      .catch(() => {})
  }

  useEffect(() => {
    loadData()
  }, [])

  const flash = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(""), 3000)
  }

  const handleSimulateTap = async () => {
    const res = await portalService.processStandTap({ mode: "auto", stand_id: stands[0]?.stand_id || "STD-0001" })
    if (res.state === "expired") {
      flash("⚠️ اشتراك الستاند منتهي — قم بتجديد الاشتراك لاستقبال السير.")
    } else {
      flash("✅ وصلت سيرة ذاتية جديدة من البطاقة عبر الستاند!")
      loadData()
    }
  }

  const handleStatusChange = async (id: string, status: "saved" | "contacted") => {
    await portalService.updateIncomingCvStatus(id, status)
    loadData()
  }

  const handleToggleSub = async () => {
    const res = await portalService.toggleCompanyStandSubscription()
    setSub(res.subscription)
    flash(res.subscription.status === "active" ? "تم تفعيل الاشتراك" : "تمت محاكاة انتهاء الاشتراك")
  }

  const handleAddStand = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newStandName.trim()) return
    await portalService.addCompanyStand({ name: newStandName.trim(), location: newStandLoc.trim() || "المقر الرئيسي" })
    setNewStandName("")
    setNewStandLoc("")
    setShowAddStand(false)
    flash("تمت إضافة الستاند الجديد بنجاح")
    loadData()
  }

  const filteredRaw = cvs.filter((c) => filter === "all" || c.status === filter)
  const dedupMap = new Map<string, IncomingCv & { repeatCount: number }>()
  for (const row of filteredRaw) {
    const key = row.name.trim() || row.crn
    const existing = dedupMap.get(key)
    if (existing) {
      existing.repeatCount += 1
    } else {
      dedupMap.set(key, { ...row, repeatCount: 1 })
    }
  }
  const filtered = Array.from(dedupMap.values())

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-400">وظائف فائدة · الشركات</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">ستاند فائدة</h1>
          <p className="mt-1 text-sm text-slate-400">
            تستقبل سير الباحثين عن عمل مباشرة في صفحة شركتك، بمجرد وضع بطاقتهم في الستاند.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSimulateTap}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500"
          >
            <Radio className="h-4 w-4" />
            محاكاة وصول سيرة
          </button>
          <Link
            to={`/stand-screen/${stands[0]?.stand_id || "STD-0001"}`}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/20"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            شاشة الستاند (Kiosk)
          </Link>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-blue-400/30 bg-blue-500/10 px-4 py-3 text-xs font-semibold text-blue-100">
          {notice}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "وصلت اليوم", value: kpis.today, sub: "سيرة عبر الستاند", icon: Sparkles, color: "text-blue-400" },
          { label: "هذا الشهر", value: kpis.this_month, sub: "سيرة مستلمة", icon: Calendar, color: "text-emerald-400" },
          { label: "بانتظار المراجعة", value: kpis.pending, sub: "لم تُراجع بعد", icon: Clock, color: "text-amber-400" },
          { label: "تم التواصل", value: kpis.contacted, sub: "مع مرشحين", icon: Send, color: "text-sky-400" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400">{k.label}</p>
              <k.icon className={`h-4 w-4 ${k.color}`} />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">{k.value}</p>
            <p className="text-[11px] text-slate-400">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Right: Incoming CVs */}
        <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-white">السير الواصلة من الستاند</h2>
              <p className="text-xs text-slate-400">تظهر السيرة هنا فور وضع الباحث بطاقته في الستاند.</p>
            </div>
            <div className="flex gap-1 rounded-xl bg-[#061329] p-1 text-xs">
              {([
                { key: "all", label: "الكل" },
                { key: "new", label: "جديدة" },
                { key: "saved", label: "محفوظة" },
                { key: "contacted", label: "تم التواصل" },
              ] as const).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setFilter(t.key)}
                  className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                    filter === t.key ? "bg-[#2F6BF0] text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map((cv) => (
              <div
                key={cv.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#061329]/80 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600/20 text-base font-bold text-blue-300">
                    {cv.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/seerat/card/${encodeURIComponent(cv.crn)}`}
                        className="text-sm font-bold text-white hover:text-emerald-300"
                      >
                        {cv.name}
                      </Link>
                      {cv.repeatCount > 1 && (
                        <span className="rounded-full bg-[#132B59] border border-[#244482] px-2 py-0.5 text-[10px] font-bold text-[#8FB4FF]">
                          ×{cv.repeatCount} زيارات
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          cv.status === "new"
                            ? "bg-blue-500/20 text-blue-300"
                            : cv.status === "saved"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-sky-500/20 text-sky-300"
                        }`}
                      >
                        {cv.status === "new" ? "جديدة" : cv.status === "saved" ? "محفوظة" : "تم التواصل"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{cv.headline}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {cv.city} · {cv.meta} · <span className="font-mono text-slate-500">{cv.stand_id}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {cv.skills.map((s) => (
                        <span key={s} className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-slate-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-[11px] text-slate-400">{cv.time}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(cv.id, "saved")}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-white/10"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                      حفظ
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStatusChange(cv.id, "contacted")}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#2F6BF0] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-blue-500"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      تواصل
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Left Column: Subscription & Stands */}
        <div className="space-y-5">
          {/* Subscription Status */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">اشتراك الستاند</h3>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                  sub?.status === "active"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-rose-500/20 text-rose-300"
                }`}
              >
                {sub?.status === "active" ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                {sub?.status === "active" ? "مشترك" : "منتهي"}
              </span>
            </div>
            <div className="space-y-2 rounded-xl bg-[#061329]/80 p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">الباقة</span>
                <span className="font-bold text-white">{sub?.plan_name || "احترافي · سنوي"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ينتهي في</span>
                <span className="font-semibold text-white">{sub?.expires_at || "24 ديسمبر 2027"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">الستاندات المفعّلة</span>
                <span className="font-semibold text-emerald-300">
                  {stands.length} من {sub?.max_stands || 3}
                </span>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Link
                to="/plans"
                className="flex-1 rounded-xl bg-[#2F6BF0] py-2 text-center text-xs font-bold text-white hover:bg-blue-500"
              >
                ترقية الباقة
              </Link>
              <button
                type="button"
                onClick={handleToggleSub}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-[11px] text-slate-300 hover:bg-white/10"
              >
                {sub?.status === "active" ? "محاكاة الانتهاء" : "تفعيل"}
              </button>
            </div>
          </section>

          {/* Company Stands */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">ستاندات الشركة</h3>
              <button
                type="button"
                onClick={() => setShowAddStand(!showAddStand)}
                className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-2.5 py-1 text-[11px] font-bold text-blue-300 hover:bg-white/10"
              >
                <Plus className="h-3.5 w-3.5" />
                إضافة
              </button>
            </div>

            {showAddStand && (
              <form onSubmit={handleAddStand} className="mb-3 space-y-2 rounded-xl border border-blue-500/30 bg-[#061329] p-3">
                <input
                  type="text"
                  value={newStandName}
                  onChange={(e) => setNewStandName(e.target.value)}
                  placeholder="اسم الستاند (مثال: ستاند الرياض)"
                  className="w-full rounded-lg border border-white/15 bg-[#0A1D3D] px-3 py-1.5 text-xs text-white outline-none"
                />
                <input
                  type="text"
                  value={newStandLoc}
                  onChange={(e) => setNewStandLoc(e.target.value)}
                  placeholder="الموقع"
                  className="w-full rounded-lg border border-white/15 bg-[#0A1D3D] px-3 py-1.5 text-xs text-white outline-none"
                />
                <button type="submit" className="w-full rounded-lg bg-[#2F6BF0] py-1.5 text-xs font-bold text-white">
                  حفظ الستاند
                </button>
              </form>
            )}

            <div className="space-y-2.5">
              {stands.map((s) => (
                <div key={s.stand_id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#061329]/80 p-3 text-xs">
                  <div>
                    <p className="font-bold text-white">{s.name}</p>
                    <p className="text-[11px] text-slate-400">
                      <span className="font-mono text-blue-300">{s.stand_id}</span> · {s.last_read}
                    </p>
                  </div>
                  <Link
                    to={`/stand-screen/${s.stand_id}`}
                    className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                  >
                    يعمل
                  </Link>
                </div>
              ))}
            </div>
          </section>

          {/* How it works */}
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
            <h3 className="mb-3 text-sm font-bold text-white">كيف تصلك السير</h3>
            <ol className="space-y-2.5 text-xs text-slate-300">
              <li>1. الباحث يضع بطاقته في ستاند شركتك.</li>
              <li>2. وظائف فائدة يتعرّف عليها عبر رقم التعريف CRN.</li>
              <li>3. تظهر سيرته في هذه الصفحة خلال ثوانٍ.</li>
            </ol>
          </section>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        بيانات توضيحية لعرض التصميم، والربط الفعلي بين الستاند والصفحة في برمجة الموقع.
      </p>

      <ContinueJourneyStrip
        items={[
          {
            title: "إرفاق السيرة (موقع سيرة فائدة)",
            description: "صفحة واحدة لإرفاق السيرة بالبطاقة عبر رقم CRN.",
            to: "/seerat/attach-cv",
            accent: "emerald",
          },
          {
            title: "شاشة الستاند",
            description: "شاشة الانتظار والقراءة ونجاح الاستلام وحالات الخطأ.",
            to: `/stand-screen/${stands[0]?.stand_id || "STD-0001"}`,
            accent: "sky",
          },
          {
            title: "بطاقتي (منظور الباحث)",
            description: "تصفح تجربة الباحث في ربط البطاقة وإعدادات الخصوصية.",
            to: "/candidate/my-card",
            accent: "cobalt",
          },
        ]}
      />
    </div>
  )
}
