/**
 * features/admin/pages/AdminCardsPage.tsx
 *
 * Seerat Faeda NFC Cards & Desktop Smart Stand Management Hub.
 * Phase 2 Capabilities:
 * 1. View Card & Stand Inventory telemetries
 * 2. Bind newly printed physical NFC card UIDs to candidate accounts
 * 3. Track physical stand deployments across company receptions & university incubators
 * 4. Shipping & Logistics Automation (SMSA Express, Aramex, SPL Saudi Post)
 */
import { useState } from "react"
import { useTranslation } from "@/i18n"
import {
  Wifi,
  CreditCard,
  Plus,
  CheckCircle2,
  Search,
  ExternalLink,
  Laptop,
  Truck,
  X,
  Package,
  MapPin,
  Clock,
} from "lucide-react"
import toast from "react-hot-toast"
import { Link } from "react-router-dom"

interface IssuedCard {
  id: number
  card_uid: string
  candidate_id: number
  candidate_name: string
  candidate_email: string
  candidate_headline: string
  card_type: "candidate_standard" | "recruiter_corporate" | "vip_gold"
  status: "active" | "unassigned" | "suspended"
  total_taps: number
  last_tapped_at: string
  issued_at: string
}

interface DeployedStand {
  id: number
  stand_id: string
  company_name: string
  location: string
  active_job_title: string
  status: "online" | "standby" | "offline"
  total_walkin_cvs: number
  last_sync: string
}

interface HardwareShipment {
  id: number
  tracking_number: string
  courier: "SMSA Express" | "Aramex" | "SPL (Saudi Post)"
  recipient_name: string
  recipient_phone: string
  destination_city: string
  items_summary: string
  status: "in_transit" | "out_for_delivery" | "delivered" | "processing"
  dispatched_at: string
}

const DEFAULT_CARDS: IssuedCard[] = [
  {
    id: 1,
    card_uid: "SF-NFC-9821",
    candidate_id: 101,
    candidate_name: "م. أحمد بن محمد الغامدي",
    candidate_email: "ahmed.ghamdi@faeda.demo",
    candidate_headline: "مهندس نظم سحابية وحلول أمنية معتمدة",
    card_type: "candidate_standard",
    status: "active",
    total_taps: 48,
    last_tapped_at: "2026-10-27 16:30",
    issued_at: "2026-01-15",
  },
  {
    id: 2,
    card_uid: "SF-NFC-8832",
    candidate_id: 102,
    candidate_name: "نورة بنت عبد الرحمن العبد القادر",
    candidate_email: "noura.kfu@faeda.demo",
    candidate_headline: "أخصائية تجارة رقمية وسلاسل إمداد زراعي",
    card_type: "candidate_standard",
    status: "active",
    total_taps: 32,
    last_tapped_at: "2026-10-26 11:20",
    issued_at: "2026-02-01",
  },
  {
    id: 3,
    card_uid: "SF-REC-0012",
    candidate_id: 103,
    candidate_name: "فهد بن عبد الله العتيبي (مسؤول استقطاب)",
    candidate_email: "hr@aramco-digital.sa",
    candidate_headline: "مدير استقطاب الكفاءات | شركة أرامكو الرقمية",
    card_type: "recruiter_corporate",
    status: "active",
    total_taps: 142,
    last_tapped_at: "2026-10-28 09:45",
    issued_at: "2026-02-10",
  },
  {
    id: 4,
    card_uid: "SF-NFC-1044",
    candidate_id: 0,
    candidate_name: "غير مربوط (مخزون جاهز)",
    candidate_email: "-",
    candidate_headline: "بطاقة فيزيائية مطبوعة جاهزة للربط بمترشح",
    card_type: "candidate_standard",
    status: "unassigned",
    total_taps: 0,
    last_tapped_at: "-",
    issued_at: "2026-10-20",
  },
]

const DEFAULT_STANDS: DeployedStand[] = [
  {
    id: 1,
    stand_id: "SF-ALAHSA-01",
    company_name: "شركة أرامكو الرقمية (Aramco Digital)",
    location: "الأحساء - واحة الابتكار التقني / الجناح الرئيسي",
    active_job_title: "Cloud Security Solutions Engineer",
    status: "online",
    total_walkin_cvs: 29,
    last_sync: "منذ دقيقتين",
  },
  {
    id: 2,
    stand_id: "SF-KFU-INCUBATOR",
    company_name: "حاضنة منشآت - جامعة الملك فيصل",
    location: "الهفوف - بهو مركز ريادة الأعمال",
    active_job_title: "فرص التدريب التعاوني والمشاريع الريادية",
    status: "online",
    total_walkin_cvs: 54,
    last_sync: "منذ 8 دقائق",
  },
  {
    id: 3,
    stand_id: "SF-HECTARE-01",
    company_name: "شركة هكتار للتقنية الزراعية (Hectare)",
    location: "المبرز - مجمع واحة التقنية",
    active_job_title: "Fullstack IoT Platform Developer",
    status: "standby",
    total_walkin_cvs: 14,
    last_sync: "منذ 40 دقيقة",
  },
]

const DEFAULT_SHIPMENTS: HardwareShipment[] = [
  {
    id: 1,
    tracking_number: "SMSA-928472910-KSA",
    courier: "SMSA Express",
    recipient_name: "شركة أرامكو الرقمية - قسم الموارد البشرية",
    recipient_phone: "+966 50 123 4567",
    destination_city: "الأحساء (Al-Ahsa)",
    items_summary: "ستاند سيرة فائدة المكتبي الذكي + 5 بطاقات NFC مخصصة",
    status: "delivered",
    dispatched_at: "2026-10-25",
  },
  {
    id: 2,
    tracking_number: "ARMX-77291048-SA",
    courier: "Aramex",
    recipient_name: "م. أحمد بن محمد الغامدي",
    recipient_phone: "+966 55 987 6543",
    destination_city: "الرياض (Riyadh)",
    items_summary: "بطاقة سيرة فائدة الذكية (NFC Seerat Card)",
    status: "out_for_delivery",
    dispatched_at: "2026-10-27",
  },
  {
    id: 3,
    tracking_number: "SPL-55829104-EXP",
    courier: "SPL (Saudi Post)",
    recipient_name: "حاضنة منشآت - جامعة الملك فيصل",
    recipient_phone: "+966 54 321 0987",
    destination_city: "الهفوف (Al-Hofuf)",
    items_summary: "ستاند سيرة فائدة المكتبي الذكي (Acrylic Desk Stand)",
    status: "in_transit",
    dispatched_at: "2026-10-28",
  },
]

export function AdminCardsPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? (hi || en) : en

  const [activeTab, setActiveTab] = useState<"cards" | "stands" | "shipments">("cards")
  const [cards, setCards] = useState<IssuedCard[]>(DEFAULT_CARDS)
  const [stands] = useState<DeployedStand[]>(DEFAULT_STANDS)
  const [shipments] = useState<HardwareShipment[]>(DEFAULT_SHIPMENTS)
  const [searchQuery, setSearchQuery] = useState("")

  // Bind Card Modal state
  const [isBindModalOpen, setIsBindModalOpen] = useState(false)
  const [cardUidInput, setCardUidInput] = useState("")
  const [candidateNameInput, setCandidateNameInput] = useState("")
  const [candidateEmailInput, setCandidateEmailInput] = useState("")
  const [cardTypeInput, setCardTypeInput] = useState<IssuedCard["card_type"]>("candidate_standard")

  const handleBindCard = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cardUidInput || !candidateNameInput) {
      toast.error(L("يرجى إدخال معرف البطاقة واسم المرشح", "Please enter Card UID and Candidate Name"))
      return
    }

    const newCard: IssuedCard = {
      id: Date.now(),
      card_uid: cardUidInput.toUpperCase().trim(),
      candidate_id: 105,
      candidate_name: candidateNameInput.trim(),
      candidate_email: candidateEmailInput.trim() || "candidate@faeda.demo",
      candidate_headline: "كفاءة مهنية معتمدة من منصة فائدة",
      card_type: cardTypeInput,
      status: "active",
      total_taps: 1,
      last_tapped_at: "الآن",
      issued_at: new Date().toISOString().slice(0, 10),
    }

    setCards([newCard, ...cards])
    setIsBindModalOpen(false)
    setCardUidInput("")
    setCandidateNameInput("")
    setCandidateEmailInput("")
    toast.success(
      L(
        `تم ربط وتفعيل بطاقة سيرة فائدة (${newCard.card_uid}) بنجاح!`,
        `Card ${newCard.card_uid} bound and activated successfully!`
      )
    )
  }

  const filteredCards = cards.filter(
    (c) =>
      c.card_uid.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.candidate_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.candidate_email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Page Header ────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Wifi className="w-5 h-5 text-emerald-400 rotate-90" />
              {L("إدارة وتعيين بطاقات سيرة فائدة والستاند الذكي", "NFC Card Issuance & Stand Mapping Center")}
            </h1>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              Hardware Engine & Logistics
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {L(
              "مركز التحكم بإصدار البطاقات الذكية، وربط معرّفات NFC بحسابات المرشحين، وتتبع شحنات الأجهزة اللوجستية.",
              "Bind freshly printed physical NFC cards to verified candidates, track smart stands, and oversee courier shipments."
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsBindModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{L("ربط بطاقة فيزيائية جديدة (Bind Card)", "Bind New Physical Card")}</span>
        </button>
      </div>

      {/* ── Metric Telemetry Cards ──────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{L("إجمالي البطاقات المصدرة", "Total Cards Issued")}</span>
            <CreditCard className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">{cards.length + 1420}</div>
          <span className="text-[10px] text-emerald-400 mt-0.5 block">+18 هذا الأسبوع</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{L("البطاقات النشطة والمفعلة", "Active Bound Cards")}</span>
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-300 font-mono">
            {cards.filter((c) => c.status === "active").length + 1380}
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 block">مربوطة بملفات ATS معتمدة</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{L("الستاندات المكتبية المنتشرة", "Active Smart Stands")}</span>
            <Laptop className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300 font-mono">{stands.length + 21}</div>
          <span className="text-[10px] text-emerald-400 mt-0.5 block">في حاضنات وشركات المملكة</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>{L("الشحنات اللوجستية للعتاد", "Hardware Shipments")}</span>
            <Truck className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-300 font-mono">{shipments.length + 84}</div>
          <span className="text-[10px] text-purple-400 mt-0.5 block">عبر سمسا، أرامكس وسبل</span>
        </div>
      </div>

      {/* ── Sub Navigation Tabs ─────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("cards")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "cards"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>{L("بطاقات سيرة فائدة المربوطة", "Bound NFC Cards")}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">{cards.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("stands")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "stands"
                ? "bg-cyan-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>{L("الستاندات المكتبية المنتشرة", "Deployed Desk Stands")}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">{stands.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("shipments")}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === "shipments"
                ? "bg-purple-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>{L("الشحن واللوجستيات (سمسا / أرامكس / سبل)", "Shipments & Couriers")}</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20">{shipments.length}</span>
          </button>
        </div>

        {activeTab === "cards" && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 right-3 rtl:right-3 rtl:left-auto text-slate-500" />
            <input
              type="text"
              placeholder={L("بحث بالمعرف أو الاسم أو البريد...", "Search UID, name or email...")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pr-9 pl-4 rtl:pr-9 rtl:pl-4 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:border-emerald-500 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* ── Content View ────────────────────────────────────────────── */}
      {activeTab === "cards" ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 font-mono uppercase border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4 text-start">{L("معرف البطاقة (UID)", "Card UID")}</th>
                  <th className="py-3.5 px-4 text-start">{L("حامل البطاقة المرتبط", "Bound Candidate")}</th>
                  <th className="py-3.5 px-4 text-start">{L("نوع البطاقة", "Type")}</th>
                  <th className="py-3.5 px-4 text-center">{L("مرات التمرير", "Taps")}</th>
                  <th className="py-3.5 px-4 text-center">{L("الحالة", "Status")}</th>
                  <th className="py-3.5 px-4 text-end">{L("معاينة الرابط", "Action")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredCards.map((card) => (
                  <tr key={card.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400 flex items-center gap-2">
                      <Wifi className="w-3.5 h-3.5 rotate-90 shrink-0" />
                      <span>{card.card_uid}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{card.candidate_name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{card.candidate_email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10px] font-mono">
                        {card.card_type === "recruiter_corporate" ? "مسؤول توظيف (HR)" : "مرشح سيرة فائدة"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold text-white">
                      {card.total_taps}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          card.status === "active"
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                            : "bg-slate-800 border-slate-700 text-slate-400"
                        }`}
                      >
                        {card.status === "active" ? L("مفعلة ونشطة", "Active") : L("غير مربوطة", "Unassigned")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-end">
                      <Link
                        to={`/card/${card.card_uid}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition-all"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{L("فحص الرابط", "Inspect")}</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === "stands" ? (
        /* Stands View */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {stands.map((stand) => (
            <div
              key={stand.id}
              className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-4 hover:border-cyan-500/40 transition-all shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-cyan-400 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4" />
                  <span>{stand.stand_id}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{stand.status.toUpperCase()}</span>
                </span>
              </div>

              <div>
                <h4 className="text-sm font-bold text-white">{stand.company_name}</h4>
                <p className="text-[11px] text-slate-400 mt-1">{stand.location}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs space-y-1">
                <div className="text-slate-400 text-[10px]">{L("الوظيفة النشطة لاستقبال السير:", "Active Vacancy:")}</div>
                <div className="font-semibold text-white truncate">{stand.active_job_title}</div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800 text-slate-400">
                <span>{L("الطلبات المستلمة:", "Walk-in CVs:")} <strong className="text-cyan-300 font-mono">{stand.total_walkin_cvs}</strong></span>
                <Link
                  to={`/stand/${stand.stand_id}`}
                  target="_blank"
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-bold"
                >
                  <span>{L("معاينة", "Preview")}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Shipments & Couriers View (SMSA / Aramex / SPL) */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {shipments.map((shipment) => (
              <div
                key={shipment.id}
                className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3.5 shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
                      <Package className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white block">{shipment.courier}</span>
                      <span className="text-[10px] font-mono text-purple-300">{shipment.tracking_number}</span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      shipment.status === "delivered"
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : shipment.status === "out_for_delivery"
                        ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"
                        : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                    }`}
                  >
                    {shipment.status === "delivered"
                      ? L("تم التوصيل", "Delivered")
                      : shipment.status === "out_for_delivery"
                      ? L("خرج للتوصيل", "Out for Delivery")
                      : L("قيد الشحن", "In Transit")}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="font-semibold text-white">{shipment.recipient_name}</div>
                  <div className="text-slate-400 flex items-center gap-1.5 text-[11px]">
                    <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
                    <span>{shipment.destination_city}</span>
                    <span>·</span>
                    <span>{shipment.recipient_phone}</span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-300 flex items-center gap-2">
                  <span className="text-slate-500 font-medium">{L("المحتوى:", "Items:")}</span>
                  <span className="font-semibold text-emerald-300 truncate">{shipment.items_summary}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{shipment.dispatched_at}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toast.success(
                        L(
                          `جاري تحديث بيانات الشحنة من خادم ${shipment.courier}...`,
                          `Tracking synced with ${shipment.courier}...`
                        )
                      )
                    }
                    className="text-purple-400 hover:text-purple-300 font-bold transition-colors cursor-pointer"
                  >
                    {L("تحديث التتبع", "Track Shipment")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Bind Card Modal ─────────────────────────────────────────── */}
      {isBindModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Wifi className="w-5 h-5 rotate-90" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {L("ربط وتفعيل بطاقة فيزيائية جديدة", "Bind New Physical NFC Card")}
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    {L("تخصيص البطاقة المطبوعة لحساب كفاءة محددة", "Assign printed UID to candidate profile")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsBindModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBindCard} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1 font-mono">
                  {L("معرف البطاقة المطبوع (NFC UID):", "Printed Card UID:")}
                </label>
                <input
                  type="text"
                  placeholder="SF-NFC-XXXX"
                  value={cardUidInput}
                  onChange={(e) => setCardUidInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-mono focus:border-emerald-500 focus:outline-none uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  {L("اسم المرشح الكامل:", "Candidate Full Name:")}
                </label>
                <input
                  type="text"
                  placeholder="مثال: م. عبد العزيز بن فهد"
                  value={candidateNameInput}
                  onChange={(e) => setCandidateNameInput(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  {L("البريد الإلكتروني للمرشح:", "Candidate Email:")}
                </label>
                <input
                  type="email"
                  placeholder="candidate@faeda.sa"
                  value={candidateEmailInput}
                  onChange={(e) => setCandidateEmailInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1">
                  {L("فئة البطاقة:", "Card Category:")}
                </label>
                <select
                  value={cardTypeInput}
                  onChange={(e) => setCardTypeInput(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-emerald-500 focus:outline-none"
                >
                  <option value="candidate_standard">بطاقة سيرة فائدة القياسية (Candidate Standard)</option>
                  <option value="vip_gold">بطاقة الكفاءات المميزة (VIP Gold Candidate)</option>
                  <option value="recruiter_corporate">بطاقة مسؤولي التوظيف والشركات (Corporate HR)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg transition-all mt-2 cursor-pointer"
              >
                {L("تأكيد الربط والتفعيل الفوري", "Confirm Binding & Activate Card")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
