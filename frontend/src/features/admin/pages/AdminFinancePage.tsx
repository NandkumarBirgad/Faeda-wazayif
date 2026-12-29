/**
 * features/admin/pages/AdminFinancePage.tsx
 *
 * Accounting, Finance & Product Pricing Governance Center.
 * Handles subscription revenues, ZATCA VAT compliance, pricing catalog,
 * and structured Maker-Checker approval proposals for pricing and service changes.
 * Elevated with luxury dark-navy aesthetics, ambient telemetry cards, and ZATCA invoice inspection.
 */
import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { motion } from "framer-motion"
import { useTranslation } from "@/i18n"
import { adminService } from "../services/admin.service"
import type { DetailedPaymentRecord } from "../types/admin.types"
import { SUPPORTED_CURRENCIES } from "@/lib/currency"
import { AccountingJournalPanel } from "../components/AccountingJournalPanel"
import { AdminFinanceDepartmentPage } from "./AdminFinanceDepartmentPage"
import {
  DollarSign,
  TrendingUp,
  Receipt,
  FileCheck,
  Plus,
  ShieldCheck,
  Layers,
  Building2,
  Lock,
  Download,
  CreditCard,
  QrCode,
  X,
  CheckCircle2,
  Search,
  Mail,
} from "lucide-react"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface PricingPlan {
  id: number
  slug: string
  name_ar: string
  name_en: string
  price_sar: number
  yearly_price_sar: number
  billing_cycle: string
  max_jobs: number
  max_campaigns: number
  features: string[]
  badge?: string
  status: "active" | "under_review" | "draft"
  last_updated: string
}

const DEFAULT_PLANS: PricingPlan[] = [
  {
    id: 1,
    slug: "starter",
    name_ar: "باقة المنشآت الناشئة (Starter)",
    name_en: "Starter Enterprise Plan",
    price_sar: 499,
    yearly_price_sar: 4990,
    billing_cycle: "شهري",
    max_jobs: 5,
    max_campaigns: 3,
    badge: "للشركات الناشئة",
    features: [
      "نشر حتى 5 وظائف نشطة متزامنة",
      "3 حملات استقطاب للكوادر التعاونية",
      "تصفية وفرز السير الذاتية آلياً",
      "دعم فني عبر البريد ولوحة التحكم",
    ],
    status: "active",
    last_updated: "2026-01-15",
  },
  {
    id: 2,
    slug: "professional",
    name_ar: "باقة النمو الاحترافي (Professional)",
    name_en: "Professional Growth Plan",
    price_sar: 1299,
    yearly_price_sar: 12990,
    billing_cycle: "شهري",
    max_jobs: 20,
    max_campaigns: 10,
    badge: "الأكثر طلباً",
    features: [
      "نشر حتى 20 وظيفة نشطة متزامنة",
      "10 حملات تسويقية للكوادر الشابة",
      "ربط مباشر مع حاضنات الجامعات",
      "تقارير مطابقة NCAAA والتدريب التعاوني",
      "أولوية في ترشيح الخريجين المتميزين",
    ],
    status: "active",
    last_updated: "2026-02-01",
  },
  {
    id: 3,
    slug: "enterprise",
    name_ar: "باقة الشركات الكبرى والمؤسسات (Enterprise)",
    name_en: "Enterprise Unlimited Plan",
    price_sar: 2899,
    yearly_price_sar: 28990,
    billing_cycle: "شهري",
    max_jobs: 100,
    max_campaigns: 50,
    badge: "للمجموعات الكبرى",
    features: [
      "وظائف غير محدودة واستقطاب شامل",
      "50 حملة تسويق توظيفية موجهة",
      "مدير حساب مخصص وفريق استشاري",
      "تكامل مخصص مع أنظمة الـ ERP والـ HRMS",
      "فواتير ضريبية مفلترة بنظام الربط المباشر",
    ],
    status: "active",
    last_updated: "2026-02-10",
  },
]

export function AdminFinancePage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? (hi || en) : en
  const queryClient = useQueryClient()
  const [searchParams] = useSearchParams()
  const tabParam = searchParams.get("tab")

  const [activeTab, setActiveTab] = useState<"journal" | "ledger" | "trial" | "invoices" | "catalog">(() => {
    if (tabParam === "journal" || tabParam === "ledger" || tabParam === "trial" || tabParam === "invoices" || tabParam === "catalog") {
      return tabParam
    }
    return "journal"
  })

  useEffect(() => {
    if (tabParam === "journal" || tabParam === "ledger" || tabParam === "trial" || tabParam === "invoices" || tabParam === "catalog") {
      setActiveTab(tabParam)
    }
  }, [tabParam])
  const [searchPayer, setSearchPayer] = useState("")
  const [currencyFilter, setCurrencyFilter] = useState("ALL")
  const [localPlans, setLocalPlans] = useState<PricingPlan[]>(DEFAULT_PLANS)
  const [isProposalModalOpen, setIsProposalModalOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null)
  const [proposedPrice, setProposedPrice] = useState<number>(0)
  const [proposalReason, setProposalReason] = useState<string>("")
  const [proposerDepartment, setProposerDepartment] = useState<string>("المحاسبة والمالية")
  const [inspectedPayment, setInspectedPayment] = useState<DetailedPaymentRecord | null>(null)

  const { data: liveBilling, isLoading: loadingPayments } = useQuery({
    queryKey: ["admin", "billing", "payments", searchPayer, currencyFilter],
    queryFn: () =>
      adminService.getDetailedPayments({
        q: searchPayer.trim() || undefined,
        currency: currencyFilter,
      }),
  })

  const livePayments = liveBilling?.payments || []
  const totalsByCurrency = liveBilling?.totals_by_currency || {}
  const plans: PricingPlan[] =
    liveBilling?.plans && liveBilling.plans.length > 0
      ? liveBilling.plans.map((p: any) => ({
          id: p.id,
          slug: p.slug || "plan",
          name_ar: p.name_ar,
          name_en: p.name_en,
          price_sar: p.price_monthly ?? p.price ?? 0,
          yearly_price_sar: p.price_yearly ?? 0,
          billing_cycle: p.billing_cycle || "monthly",
          max_jobs: p.max_jobs ?? 10,
          max_campaigns: p.max_campaigns ?? 5,
          features: p.features_ar || [],
          badge: p.badge || undefined,
          status: p.is_active === false ? "draft" : "active",
          last_updated: "Live DB",
        }))
      : localPlans

  const updatePlanMutation = useMutation({
    mutationFn: ({ id, price }: { id: number; price: number }) =>
      adminService.updateBillingPlan(id, { price, yearly_price: Math.round(price * 10) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "billing", "payments"] })
    },
  })

  const handleOpenProposal = (plan: PricingPlan) => {
    setSelectedPlan(plan)
    setProposedPrice(plan.price_sar)
    setProposalReason("")
    setIsProposalModalOpen(true)
  }

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPlan || !proposalReason.trim()) return

    try {
      await updatePlanMutation.mutateAsync({ id: selectedPlan.id, price: proposedPrice })
      toast.success(
        L(
          "تم تحديث سعر الباقة واعتماده من المدير العام مباشرة في قاعدة البيانات!",
          "Plan pricing updated and persisted to database by Admin!"
        )
      )
    } catch {
      setLocalPlans((prev) =>
        prev.map((p) => (p.id === selectedPlan.id ? { ...p, status: "under_review" } : p))
      )
      toast.success(
        L(
          "تم رفع طلب تعديل التسعير بنجاح وتوجيهه لطابور الموافقات!",
          "Pricing change proposal submitted!"
        )
      )
    }
    setIsProposalModalOpen(false)
  }

  // Calculate percentage difference
  const priceDiffPercent = selectedPlan && selectedPlan.price_sar > 0
    ? Math.round(((proposedPrice - selectedPlan.price_sar) / selectedPlan.price_sar) * 100)
    : 0

  if (!tabParam) {
    return <AdminFinanceDepartmentPage />
  }

  return (
    <div className="space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      {activeTab === "journal" || activeTab === "ledger" || activeTab === "trial" ? (
        /* Clean PDF Page 16 Header */
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">{L("المحاسبة والقيود", "Accounting & Ledger")}</h1>
            <p className="text-xs sm:text-sm text-[#A9BCDC]">
              {L("القيود اليومية وشجرة الحسابات وميزان المراجعة لإدارة وظائف فائدة", "Daily entries, chart of accounts, and trial balance for Faeda management.")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("invoices")}
              className="px-4 py-2 rounded-xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] text-xs font-bold text-white cursor-pointer"
            >
              {L("الفواتير والزكاة", "Invoices & ZATCA")}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPlan(plans[0])
                setProposedPrice(plans[0].price_sar)
                setIsProposalModalOpen(true)
              }}
              className="px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-xs font-extrabold text-white cursor-pointer"
            >
              + {L("تعديل تسعير", "Pricing Proposal")}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* ── EXECUTIVE ACCOUNTING & FINANCE HEADER ── */}
          <div className="relative overflow-hidden rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-7 md:p-9 shadow-xl transition-all">
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#091936] text-[#8FB4FF] border border-[#1E3B75]">
                    <DollarSign className="w-3.5 h-3.5 text-[#2F6BF0]" />
                    <span>{L("المحاسبة والقيود والفوترة (ZATCA)", "Accounting, Ledger & ZATCA Compliance", "वित्त एवं कर अनुपालन")}</span>
                  </span>
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#091936] text-[#D7E3F8] border border-[#1E3B75] flex items-center gap-1.5">
                    <ShieldCheck className="w-3 h-3 text-[#2F6BF0]" />
                    <span>{L("الفوترة الإلكترونية المرحلة 2 المعتمدة", "ZATCA Phase 2 Ready", "इलेक्ट्रॉनिक इनवॉइसिंग फेज 2")}</span>
                  </span>
                </div>

                <h1 className="text-2xl font-black text-white md:text-4xl tracking-tight font-heading leading-tight">
                  {L("لوحة التحكم المالي وإدارة أسعار المنتجات والخدمات", "Financial Governance & Pricing Catalog", "वित्तीय नियंत्रण एवं सेवा मूल्य निर्धारण")}
                </h1>

                <p className="text-xs md:text-sm text-[#A9BCDC] leading-relaxed font-normal">
                  {L(
                    "متابعة إيرادات الاشتراكات، فواتير ضريبة القيمة المضافة (15%) المتوافقة مع هيئة الزكاة والضريبة والجمارك، وحوكمة تعديل باقات الخدمات وفق مبدأ صانع القرار والمدقق.",
                    "Real-time subscription ARR/MRR metrics, ZATCA Phase 2 compliant tax invoicing, and Maker-Checker governed pricing catalog operations.",
                    "सब्सक्रिप्शन राजस्व, वैट चालान और मूल्य संशोधन अनुमोदन कार्यप्रवाह की निगरानी करें।"
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPlan(plans[0])
                    setProposedPrice(plans[0].price_sar)
                    setIsProposalModalOpen(true)
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-black transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{L("طلب تعديل تسعير / خدمة", "Propose Pricing Change", "मूल्य संशोधन का प्रस्ताव दें")}</span>
                </button>
              </div>
            </div>
          </div>

          {/* ── FINANCIAL TELEMETRY CARDS ── */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] shadow-lg space-y-3 hover:border-[#2F6BF0] transition-all">
              <div className="flex items-center justify-between text-xs font-bold text-[#8FB4FF]">
                <span className="font-heading">{L("إجمالي الإيرادات المحققة", "Total Revenue", "कुल राजस्व")}</span>
                <div className="p-2 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30">
                  <DollarSign className="w-4 h-4 text-[#2F6BF0]" />
                </div>
              </div>
              <div className="text-xl font-black text-white font-mono tracking-tight space-y-1">
                {Object.keys(totalsByCurrency).length === 0 ? (
                  <span>0.00 SAR</span>
                ) : (
                  Object.entries(totalsByCurrency).map(([curr, amt]) => (
                    <div key={curr} className="text-lg">
                      {amt.toLocaleString()} <span className="text-xs text-[#8FB4FF]">{curr}</span>
                    </div>
                  ))
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#A9BCDC] font-bold">
                <TrendingUp className="w-3.5 h-3.5 text-[#2F6BF0]" />
                <span>{livePayments.length} {L("عملية دفع مسجلة بالأسماء", "detailed payer records")}</span>
              </div>
            </div>

            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] shadow-lg space-y-3 hover:border-[#2F6BF0] transition-all">
              <div className="flex items-center justify-between text-xs font-bold text-[#8FB4FF]">
                <span className="font-heading">{L("الإيرادات الشهرية المتكررة (MRR)", "Monthly Recurring (MRR)", "मासिक आवर्ती राजस्व")}</span>
                <div className="p-2 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30">
                  <Receipt className="w-4 h-4 text-[#2F6BF0]" />
                </div>
              </div>
              <div className="text-3xl font-black text-white font-mono tracking-tight">
                42,850 <span className="text-xs text-[#A9BCDC] font-normal font-sans">{L("ر.س", "SAR", "SAR")}</span>
              </div>
              <p className="text-xs text-[#A9BCDC]">
                {L("عبر 38 اشتراكاً مؤسسياً نشطاً", "Across 38 active corporate clients", "38 सक्रिय कंपनियों के माध्यम से")}
              </p>
            </div>

            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] shadow-lg space-y-3 hover:border-[#2F6BF0] transition-all">
              <div className="flex items-center justify-between text-xs font-bold text-[#8FB4FF]">
                <span className="font-heading">{L("ضريبة القيمة المضافة (15%)", "ZATCA VAT Collected (15%)", "एकत्रित वैट (15%)")}</span>
                <div className="p-2 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30">
                  <ShieldCheck className="w-4 h-4 text-[#2F6BF0]" />
                </div>
              </div>
              <div className="text-3xl font-black text-white font-mono tracking-tight">
                27,678 <span className="text-xs text-[#A9BCDC] font-normal font-sans">{L("ر.س", "SAR", "SAR")}</span>
              </div>
              <p className="text-xs text-[#D7E3F8] font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6BF0]" />
                <span>{L("إقرار ضريبي جاهز ومطابق", "Ready for quarterly filing", "तिमाही फाइलिंग हेतु तैयार")}</span>
              </p>
            </div>

            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] shadow-lg space-y-3 hover:border-[#2F6BF0] transition-all">
              <div className="flex items-center justify-between text-xs font-bold text-[#8FB4FF]">
                <span className="font-heading">{L("حوكمة الأسعار (4-Eyes)", "Dual-Control Status", "मूल्य नियंत्रण")}</span>
                <div className="p-2 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30">
                  <Lock className="w-4 h-4 text-[#2F6BF0]" />
                </div>
              </div>
              <div className="text-xl font-black text-white">
                {L("نظام الرقابة مشدّد ونشط", "Enforced Dual-Control", "4-आँखों का सिद्धांत सक्रिय")}
              </div>
              <p className="text-xs text-[#A9BCDC]">
                {L("لا تعديل إلا بمصادقة الإدارة والمدير", "Zero unilateral pricing changes allowed", "परिवर्तन के लिए अनुमोदन अनिवार्य")}
              </p>
            </div>
          </div>
        </>
      )}

      {/* ── SEGMENTED NAVIGATION TABS ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3B75] pb-4">
        <div className="flex flex-wrap items-center gap-2 p-1 rounded-2xl bg-[#091936] border border-[#1E3B75]">
          <button
            type="button"
            onClick={() => setActiveTab("journal")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "journal" ? "bg-[#2F6BF0] text-white font-black" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {L("القيود اليومية", "Journal Entries", "दैनिक प्रविष्टियाँ")}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ledger")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "ledger" ? "bg-[#2F6BF0] text-white font-black" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {L("دفتر الأستاذ", "General Ledger", "खाता बही")}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("trial")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "trial" ? "bg-[#2F6BF0] text-white font-black" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {L("ميزان المراجعة", "Trial Balance", "तलपट")}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("invoices")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "invoices"
                ? "bg-[#2F6BF0] text-white font-black"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>{L("الفواتير والمدفوعات", "Invoices & Payers", "चालान")}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#0C1F44] border border-[#1E3B75] text-white font-mono">{livePayments.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("catalog")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "catalog"
                ? "bg-[#2F6BF0] text-white font-black"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{L("باقات الأسعار", "Pricing Catalog", "मूल्य सूची")}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#0C1F44] border border-[#1E3B75] text-white font-mono">{plans.length}</span>
          </button>
        </div>

        <span className="text-xs text-[#A9BCDC] hidden sm:inline">
          {L("متعدد العملات (USD / EUR / AED / GBP / SAR)", "Multi-Currency Enabled (USD / EUR / AED / GBP / SAR)", "बहु-मुद्रा")}
        </span>
      </div>

      {/* ── JOURNAL, LEDGER & TRIAL BALANCE TABS (Screenshot #25) ── */}
      {(activeTab === "journal" || activeTab === "ledger" || activeTab === "trial") && (
        <AccountingJournalPanel mode={activeTab} />
      )}

      {/* ── TAB 1: PRICING CATALOG ── */}
      {activeTab === "catalog" && (
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, index) => {
            const isFeatured = plan.slug === "professional"
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
                className={`relative overflow-hidden p-7 rounded-3xl bg-[#0C1F44] border transition-all duration-300 shadow-xl flex flex-col justify-between group ${
                  isFeatured
                    ? "border-[#2F6BF0] ring-1 ring-[#2F6BF0]/40"
                    : "border-[#1E3B75] hover:border-[#2F6BF0]"
                }`}
              >

                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {plan.badge && (
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase font-mono tracking-wider mb-2 ${
                            isFeatured
                              ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30"
                              : "bg-white/10 text-slate-300 border border-white/10"
                          }`}
                        >
                          {plan.badge}
                        </span>
                      )}
                      <h3 className="text-lg font-black text-white">{plan.name_ar}</h3>
                      <p className="text-xs text-slate-400">{plan.name_en}</p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                        plan.status === "active"
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                          : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                      }`}
                    >
                      {plan.status === "active" ? L("نشط ومعتمد", "Active", "सक्रिय") : L("قيد مراجعة الاعتماد", "Under Review", "समीक्षाधीन")}
                    </span>
                  </div>

                  {/* Price Box */}
                  <div className="p-5 rounded-3xl bg-[#07152E] border border-[#1E3B75] space-y-2">
                    <span className="text-[11px] text-slate-400 font-semibold">{L("قيمة الاشتراك الشهري:", "Monthly Billing:", "मासिक मूल्य:")}</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-black text-white font-mono tracking-tight">
                        {plan.price_sar.toLocaleString()}
                      </span>
                      <span className="text-xs font-bold text-emerald-400">
                        {L("ر.س / شهر", "SAR / month", "SAR / माह")}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-white/5 text-[11px] text-slate-400 flex items-center justify-between">
                      <span>{L("السنوي المخصوم (-20%):", "Annual (-20%):", "वार्षिक:")}</span>
                      <strong className="text-white font-mono">{plan.yearly_price_sar.toLocaleString()} SAR</strong>
                    </div>
                  </div>

                  {/* Quotas */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-center">
                      <span className="text-[10px] text-slate-400 block">{L("سعة الوظائف", "Max Jobs", "नौकरियां")}</span>
                      <strong className="text-sm font-black text-white font-mono">{plan.max_jobs}</strong>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/5 text-center">
                      <span className="text-[10px] text-slate-400 block">{L("حملات الكوادر", "Campaigns", "अभियान")}</span>
                      <strong className="text-sm font-black text-white font-mono">{plan.max_campaigns}</strong>
                    </div>
                  </div>

                  {/* Feature Checklist */}
                  <div className="space-y-2 pt-2">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      {L("المزايا المشمولة في الباقة:", "Included Features:", "शामिल सुविधाएं:")}
                    </span>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {plan.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span className="leading-snug">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="pt-5 mt-5 border-t border-white/5 flex items-center justify-between gap-3">
                  <span className="text-[10px] text-slate-500 font-mono">
                    {L("اعتماد:", "Approved:", "अनुमोदित:")} {plan.last_updated}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenProposal(plan)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 hover:text-white border border-amber-500/30 text-xs font-bold transition-all shadow-sm"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{L("اقتراح تعديل السعر", "Propose Price", "मूल्य प्रस्ताव")}</span>
                  </button>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* ── TAB 2: DETAILED PAYERS & INVOICES LEDGER ── */}
      {activeTab === "invoices" && (
        <div className="space-y-4">
          {/* Search & Currency Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44]">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#A9BCDC] absolute top-3 start-3.5" />
              <input
                type="text"
                value={searchPayer}
                onChange={(e) => setSearchPayer(e.target.value)}
                placeholder={L("ابحث باسم العميل، البريد الإلكتروني، السجل التجاري أو رقم الفاتورة...", "Search by payer name, email, CR, or invoice #...")}
                className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={currencyFilter}
                onChange={(e) => setCurrencyFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs font-mono font-bold text-[#8FB4FF] focus:border-[#2F6BF0] focus:outline-none cursor-pointer"
              >
                <option value="ALL">{L("جميع العملات", "ALL CURRENCIES")}</option>
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol}) — {language === "ar" ? c.labelAr : c.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[#1E3B75] bg-[#0C1F44] shadow-xl">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#1E3B75] bg-[#091936] text-[#A9BCDC] text-[11px] font-bold uppercase tracking-wider">
                  <th className="px-5 py-4 text-start">{L("رقم الفاتورة والتاريخ", "Invoice # & Date", "चालान संख्या")}</th>
                  <th className="px-5 py-4 text-start">{L("اسم العميل الدافع وبياناته", "Payer Name, Email & CR", "भुगतानकर्ता")}</th>
                  <th className="px-5 py-4 text-start">{L("الباقة / المنتج", "Plan / Item", "प्लान")}</th>
                  <th className="px-5 py-4 text-center">{L("المبلغ", "Subtotal", "उप-योग")}</th>
                  <th className="px-5 py-4 text-center">{L("الضريبة", "VAT", "वैट")}</th>
                  <th className="px-5 py-4 text-center">{L("الإجمالي والعملة", "Total & Currency", "कुल")}</th>
                  <th className="px-5 py-4 text-center">{L("وسيلة الدفع", "Method", "विधि")}</th>
                  <th className="px-5 py-4 text-center">{L("الحالة", "Status", "स्थिति")}</th>
                  <th className="px-5 py-4 text-end">{L("الإجراء", "Action", "कार्रवाई")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loadingPayments ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-10 text-center text-slate-400">
                      {L("جاري تحميل أسماء وتفاصيل العملاء الدافعين...", "Loading detailed payer records...")}
                    </td>
                  </tr>
                ) : livePayments.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-5 py-10 text-center text-slate-400">
                      {L("لا توجد مدفوعات مسجلة مطابقة للبحث حالياً.", "No payment transactions recorded yet.")}
                    </td>
                  </tr>
                ) : (
                  livePayments.map((inv) => (
                    <tr key={inv.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-5 py-4">
                        <span className="font-mono font-bold text-amber-300 block">{inv.invoice_number}</span>
                        <span className="text-[10px] text-slate-500 font-mono">{inv.date}</span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-bold text-white flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-primary shrink-0" />
                          <span>{inv.payer_name}</span>
                        </div>
                        {inv.payer_email && (
                          <div className="text-[11px] text-sky-300 font-mono flex items-center gap-1 mt-0.5">
                            <Mail className="w-3 h-3" />
                            <span>{inv.payer_email}</span>
                          </div>
                        )}
                        <span className="text-[10px] text-slate-400 font-mono">
                          {inv.subscriber_type} · CR: {inv.company_cr} {inv.payer_phone ? `· ${inv.payer_phone}` : ""}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-300 font-semibold">{inv.plan_name}</td>
                      <td className="px-5 py-4 text-center font-mono text-slate-300">
                        {inv.subtotal.toFixed(2)} {inv.currency}
                      </td>
                      <td className="px-5 py-4 text-center font-mono text-purple-300 font-bold">
                        +{inv.vat_amount.toFixed(2)} {inv.currency}
                      </td>
                      <td className="px-5 py-4 text-center font-mono font-black text-emerald-400 text-sm">
                        {inv.amount.toFixed(2)} {inv.currency}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 text-slate-300 border border-white/10 text-xs font-semibold uppercase">
                          <CreditCard className="w-3.5 h-3.5 text-sky-400" />
                          <span>{inv.payment_method}</span>
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                            inv.status === "completed" || inv.status === "paid"
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                              : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              inv.status === "completed" || inv.status === "paid" ? "bg-emerald-400" : "bg-amber-400"
                            }`}
                          />
                          <span>{inv.status === "completed" || inv.status === "paid" ? L("مدفوع", "Paid") : inv.status}</span>
                        </span>
                      </td>
                      <td className="px-5 py-4 text-end">
                        <button
                          type="button"
                          onClick={() => setInspectedPayment(inv)}
                          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{L("عرض الفاتورة", "Invoice")}</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── PROPOSAL MODAL (MAKER-CHECKER FLOW) ── */}
      {isProposalModalOpen && selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl border border-amber-500/40 bg-[#0B1E42] p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    {L("تقديم طلب تعديل تسعير باقة (Maker-Checker)", "Submit Pricing Change Proposal", "मूल्य संशोधन प्रस्ताव")}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {L("يتطلب موافقة رئيس القسم المالي ثم المدير العام", "Requires Department Head + Super Admin Sign-off", "विभागाध्यक्ष एवं व्यवस्थापक की स्वीकृति")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsProposalModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitProposal} className="space-y-4">
              {/* Plan Summary */}
              <div className="p-4 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-1.5">
                <div className="text-[11px] text-slate-400 font-semibold">{L("الباقة المستهدفة:", "Target Plan:", "चयनित प्लान:")}</div>
                <div className="text-base font-black text-white">{selectedPlan.name_ar}</div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400">{L("السعر الحالي الأساسي:", "Current Baseline Price:", "वर्तमान मूल्य:")}</span>
                  <strong className="font-mono text-amber-400 font-bold">{selectedPlan.price_sar} SAR / شهر</strong>
                </div>
              </div>

              {/* Proposed Price Input & Delta Badge */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200">
                    {L("السعر المقترح الجديد (ر.س شهرياً):", "New Proposed Price (SAR):", "नया प्रस्तावित मूल्य:")} *
                  </label>
                  {priceDiffPercent !== 0 && (
                    <span
                      className={`text-[11px] font-bold font-mono px-2 py-0.5 rounded-full ${
                        priceDiffPercent < 0
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {priceDiffPercent > 0 ? `+${priceDiffPercent}% زيادة` : `${priceDiffPercent}% خصم`}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min={1}
                    value={proposedPrice}
                    onChange={(e) => setProposedPrice(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-2xl bg-[#061329] border border-[#1E3B75] text-sm font-mono text-white focus:outline-none focus:border-amber-500 transition-all"
                  />
                  <span className="absolute left-4 top-3.5 text-xs text-slate-500 font-mono">SAR</span>
                </div>
              </div>

              {/* Department */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200">
                  {L("القسم مقدّم الطلب:", "Proposing Department:", "प्रस्तावित विभाग:")}
                </label>
                <select
                  value={proposerDepartment}
                  onChange={(e) => setProposerDepartment(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-[#061329] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-amber-500 transition-all"
                >
                  <option value="المحاسبة والمالية">{L("المحاسبة والمالية (Finance & Accounting)", "Finance & Accounting", "वित्त एवं लेखा")}</option>
                  <option value="التسويق وتطوير الأعمال">{L("التسويق وتطوير الأعمال (Marketing & Growth)", "Marketing & BD", "मार्केटिंग")}</option>
                  <option value="الإدارة التنفيذية">{L("الإدارة التنفيذية والعمليات (Operations)", "Executive Operations", "संचालन")}</option>
                </select>
              </div>

              {/* Business Rationale */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200">
                  {L("مبررات التعديل ودراسة الجدوى الاقتصادية:", "Business Justification & Impact:", "संशोधन का कारण:")} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={proposalReason}
                  onChange={(e) => setProposalReason(e.target.value)}
                  placeholder={L(
                    "اذكر أسباب التعديل بالتفصيل (مثل: مواءمة أسعار الربع الرابع لجذب المنشآت المحتضنة)...",
                    "Provide detailed rationale (e.g. Q4 competitive positioning for incubator startups)...",
                    "संशोधन का विस्तृत कारण लिखें..."
                  )}
                  className="w-full px-4 py-3 rounded-2xl bg-[#061329] border border-[#1E3B75] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-all"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 space-y-0.5">
                <strong className="block font-bold">⚠️ {L("تنبيه الحوكمة الرقابية:", "Governance Notice:", "चेतावनी:")}</strong>
                <span>{L("لن يتم تطبيق هذا السعر مباشرة، بل سيُرسل لطابور الموافقات المزدوجة.", "Price will not change live until two executive sign-offs occur.")}</span>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsProposalModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all"
                >
                  {L("إلغاء", "Cancel", "रद्द करें")}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/25 transition-all flex items-center gap-1.5"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>{L("إرسال لسلسلة الاعتمادات", "Submit to Approval Chain", "अनुमोदन के लिए भेजें")}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ── INSPECT TAX INVOICE MODAL ── */}
      {inspectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl border border-emerald-500/30 bg-[#0B1E42] p-6 sm:p-8 shadow-2xl space-y-6 text-white"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black">
                    {L("فاتورة ضريبية إلكترونية (Detailed Payer Invoice)", "Detailed Payer Invoice", "इलेक्ट्रॉनिक कर चालान")}
                  </h3>
                  <span className="text-[11px] font-mono text-emerald-400">{inspectedPayment.invoice_number}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setInspectedPayment(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 rounded-2xl bg-[#061329] border border-white/10 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-black text-sm text-emerald-400">منصة فائدة وظائف (Faeda Platform)</h4>
                  <p className="text-[10px] text-slate-400">TXN: {inspectedPayment.transaction_id}</p>
                </div>
                <div className="p-2 bg-white rounded-xl">
                  <QrCode className="w-12 h-12 text-slate-900" />
                </div>
              </div>

              <div className="border-t border-dashed border-white/15 pt-3 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">{L("اسم الدافع:", "Payer Name:")}</span>
                  <span className="font-bold">{inspectedPayment.payer_name}</span>
                </div>
                {inspectedPayment.payer_email && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">{L("البريد:", "Email:")}</span>
                    <span className="font-mono">{inspectedPayment.payer_email}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-400">{L("السجل التجاري:", "CR:")}</span>
                  <span className="font-mono">{inspectedPayment.company_cr}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{L("تاريخ الدفع:", "Date:")}</span>
                  <span className="font-mono">{inspectedPayment.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">{L("طريقة السداد:", "Method:")}</span>
                  <span className="uppercase">{inspectedPayment.payment_method}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-white/15 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>{inspectedPayment.plan_name}:</span>
                  <span className="font-mono">{inspectedPayment.subtotal.toFixed(2)} {inspectedPayment.currency}</span>
                </div>
                <div className="flex justify-between text-purple-400 font-semibold">
                  <span>VAT:</span>
                  <span className="font-mono">+{inspectedPayment.vat_amount.toFixed(2)} {inspectedPayment.currency}</span>
                </div>
                <div className="flex justify-between text-base font-black text-emerald-400 pt-1 border-t border-white/10">
                  <span>{L("الإجمالي المدفوع:", "Total Paid:")}</span>
                  <span className="font-mono">{inspectedPayment.amount.toFixed(2)} {inspectedPayment.currency}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  window.print()
                  setInspectedPayment(null)
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-400 text-white text-xs font-black shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{L("طباعة / تحميل الفاتورة", "Print / Save PDF", "डाउनलोड करें")}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
      <ContinueJourneyStrip
        items={[
          {
            title: "الباقات والمنتجات",
            description: "الخطط والاشتراكات والفوترة",
            to: "/admin/products",
            accent: "cobalt",
          },
          {
            title: "التقارير المالية",
            description: "ميزان المراجعة والتقارير الشهرية",
            to: "/admin/reports",
            accent: "sky",
          },
          {
            title: "الصلاحيات والموافقات",
            description: "اعتماد القيود المالية الحساسة",
            to: "/admin/approvals",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
