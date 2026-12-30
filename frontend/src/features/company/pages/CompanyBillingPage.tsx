/**
 * features/company/pages/CompanyBillingPage.tsx
 *
 * Company Subscription & Billing Management.
 * Fully integrated with Moyasar Payment Gateway (Saudi Mada, Credit Cards, Apple Pay)
 * and ZATCA VAT-compliant Electronic Tax Invoicing.
 * Includes Hardware & Standard Pricing Products:
 * - Seerat Faeda NFC Cards
 * - Faeda Smart Desk Stand
 * - Hybrid Corporate Bundle
 */
import { useState, useEffect } from "react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import {
  CreditCard,
  CheckCircle2,
  Zap,
  Star,
  Crown,
  Calendar,
  ArrowUpRight,
  ShieldCheck,
  Loader2,
  ExternalLink,
  Lock,
  RefreshCw,
  Sparkles,
  Package,
  Wifi,
  Truck,
  Laptop,
  ShoppingBag,
} from "lucide-react"
import {
  billingService,
  type BillingPlan,
  type CompanySubscription,
  type InvoiceItem,
} from "../services/billing.service"
import { MoyasarCheckoutModal, type HardwareProductPayload } from "../components/MoyasarCheckoutModal"
import { TaxInvoiceModal } from "../components/TaxInvoiceModal"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ROUTES } from "@/config/routes"
import { SUPPORTED_CURRENCIES, convertFromSar, formatMoney, getCountryMarket, type SupportedCurrency } from "@/lib/currency"
import { useAuthStore } from "@/store/auth.store"

const DEFAULT_PLANS: BillingPlan[] = [
  {
    id: 1,
    slug: "starter",
    name_ar: "الباقة الأساسية",
    name_en: "Starter Plan",
    price_monthly: 199,
    price_yearly: 1990,
    currency: "SAR",
    billing_cycle: "monthly",
    max_jobs: 5,
    max_teams: 3,
    max_campaigns: 3,
    badge: null,
    features_ar: [
      "5 وظائف نشطة معلنة",
      "50 متقدم / شهرياً مع فحص السير",
      "3 حملات استقطاب كفاءات",
      "محادثات مباشرة مع المرشحين",
      "تقارير التوظيف الأساسية",
      "دعم فني عبر البريد"
    ],
    features_en: [
      "5 Active Job Postings",
      "50 Applications / month with ATS parsing",
      "3 Talent Discovery Campaigns",
      "Direct In-App Candidate Messaging",
      "Basic Recruitment Analytics",
      "Standard Email Support"
    ],
    sort_order: 1
  },
  {
    id: 2,
    slug: "professional",
    name_ar: "الباقة الاحترافية",
    name_en: "Professional Plan",
    price_monthly: 499,
    price_yearly: 4990,
    currency: "SAR",
    billing_cycle: "monthly",
    max_jobs: 25,
    max_teams: 10,
    max_campaigns: 20,
    badge: "POPULAR",
    features_ar: [
      "25 وظيفة نشطة معلنة",
      "500 متقدم / شهرياً مع مطابقة الذكاء الاصطناعي",
      "20 حملة توظيف متقدمة",
      "اكتشاف الكفاءات واستقطاب الفرق الجاهزة",
      "تقييم القيمة السوقية للمرشحين",
      "تحليلات توظيف متقدمة ومؤشرات أداء",
      "دعم أولوية مخصص على مدار الساعة"
    ],
    features_en: [
      "25 Active Job Postings",
      "500 Applications / month with AI matching",
      "20 Advanced Talent Campaigns",
      "Talent Pool & Ready-made Teams Discovery",
      "AI Candidate Market Value Scoring",
      "Advanced Hiring Pipeline & KPIs",
      "24/7 Priority Support"
    ],
    sort_order: 2
  },
  {
    id: 3,
    slug: "enterprise",
    name_ar: "باقة المؤسسات الكبرى",
    name_en: "Enterprise Elite",
    price_monthly: 0,
    price_yearly: 0,
    currency: "SAR",
    billing_cycle: "monthly",
    max_jobs: 9999,
    max_teams: 9999,
    max_campaigns: 9999,
    badge: "CUSTOM",
    features_ar: [
      "وظائف معلنة غير محدودة",
      "طلبات وتطبيقات غير محدودة",
      "حملات استقطاب وتوظيف غير محدودة",
      "تكامل كامل مع أنظمة المنشأة عبر API",
      "مدير حساب تقني مخصص",
      "اتفاقية مستوى خدمة (SLA) مضمونة 99.9%",
      "تقارير مخصصة وفواتير ضريبية مجدولة"
    ],
    features_en: [
      "Unlimited Active Job Postings",
      "Unlimited Candidate Applications",
      "Unlimited Talent Campaigns",
      "Full Corporate ATS API Integration",
      "Dedicated Enterprise Account Manager",
      "Guaranteed 99.9% Enterprise SLA",
      "Custom ZATCA-compliant Consolidated Invoicing"
    ],
    sort_order: 3
  }
]

const PLAN_FEATURE_HI: Record<string, string> = {
  "5 Active Job Postings": "5 सक्रिय नौकरी पोस्ट",
  "50 Applications / month with ATS parsing": "50 आवेदन / माह (ATS पार्सिंग सहित)",
  "3 Talent Discovery Campaigns": "3 प्रतिभा खोज अभियान",
  "Direct In-App Candidate Messaging": "उम्मीदवारों के साथ सीधा इन-ऐप संदेश",
  "Basic Recruitment Analytics": "बुनियादी भर्ती विश्लेषण",
  "Standard Email Support": "मानक ईमेल सहायता",
  "25 Active Job Postings": "25 सक्रिय नौकरी पोस्ट",
  "500 Applications / month with AI matching": "500 आवेदन / माह (AI मैचिंग सहित)",
  "20 Advanced Talent Campaigns": "20 उन्नत प्रतिभा अभियान",
  "Talent Pool & Ready-made Teams Discovery": "प्रतिभा पूल और तैयार टीमों की खोज",
  "AI Candidate Market Value Scoring": "AI उम्मीदवार बाज़ार मूल्य स्कोरिंग",
  "Advanced Hiring Pipeline & KPIs": "उन्नत भर्ती पाइपलाइन और KPI",
  "24/7 Priority Support": "24/7 प्राथमिकता सहायता",
  "Unlimited Active Job Postings": "असीमित सक्रिय नौकरी पोस्ट",
  "Unlimited Candidate Applications": "असीमित उम्मीदवार आवेदन",
  "Unlimited Talent Campaigns": "असीमित प्रतिभा अभियान",
  "Full Corporate ATS API Integration": "पूर्ण कॉर्पोरेट ATS API एकीकरण",
  "Dedicated Enterprise Account Manager": "समर्पित एंटरप्राइज खाता प्रबंधक",
  "Guaranteed 99.9% Enterprise SLA": "99.9% गारंटीकृत एंटरप्राइज SLA",
  "Custom ZATCA-compliant Consolidated Invoicing": "कस्टम ZATCA-अनुपालक समेकित बिलिंग",
  "Verified Talent Profile Badge": "सत्यापित प्रतिभा प्रोफ़ाइल बैज",
  "Unlimited Job & Co-op Applications": "असीमित नौकरी और सहकारी आवेदन",
  "AI CV Parsing & ATS Optimization Score": "AI रिज्यूमे पार्सिंग और ATS स्कोर",
  "Live Market Salary & Skills Competitiveness": "लाइव बाज़ार वेतन और कौशल स्कोर",
  "Top Priority Recruiter Search Visibility": "रिक्रूटर खोज में शीर्ष प्राथमिकता",
  "AI Mock Technical Interview Simulator": "AI मॉक तकनीकी साक्षात्कार सिमुलेटर",
}

const HARDWARE_PRODUCTS: HardwareProductPayload[] = [
  {
    isHardware: true,
    titleAr: "ستاند فائدة المكتبي الذكي (Faeda Smart Stand)",
    titleEn: "Faeda Smart Desk Stand",
    price: 299,
    badge: "الأكثر طلباً للشركات",
    shippingDays: "2-3 أيام عمل",
  },
  {
    isHardware: true,
    titleAr: "حزمة بطاقات سيرة فائدة الذكية (25 بطاقة للشركات)",
    titleEn: "Seerat Faeda NFC Cards (25-Pack for Recruiters)",
    price: 499,
    badge: "لمسؤولي الاستقطاب",
    shippingDays: "2-4 أيام عمل",
  },
  {
    isHardware: true,
    titleAr: "الباقة الهجينة الشاملة (اشتراك سحابي + ستاند + 5 بطاقات)",
    titleEn: "Hybrid Corporate Bundle (ATS + Desk Stand + 5 Cards)",
    price: 799,
    badge: "الحل المتكامل الأكثر كفاءة",
    shippingDays: "شحن مجاني فوري",
  },
]

/* ── Stat Card ─────────────────────────────────────────────────────── */
function UsageBar({
  label,
  used,
  max,
  color,
}: {
  label: string
  used: number
  max: number
  color: string
}) {
  const pct = max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-bold text-foreground font-mono">
          {used}/{max >= 999 ? "∞" : max}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-[#0B1E42]/90 overflow-hidden border border-[#1E3B75]/50">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="text-[10px] text-muted-foreground font-mono">
        {pct}% {pct >= 80 ? "⚠️" : ""}
      </div>
    </div>
  )
}

export function CompanyBillingPage() {
  const { language, isRTL, tl } = useTrilingual()
  const L = tl
  const authUser = useAuthStore((s) => s.user)
  const initialCurr = (authUser?.market_currency as SupportedCurrency) || getCountryMarket(authUser?.country).currency || "USD"

  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly")
  const [selectedCurrency, setSelectedCurrency] = useState<SupportedCurrency>(initialCurr)
  const [plans, setPlans] = useState<BillingPlan[]>(DEFAULT_PLANS)
  const [subscription, setSubscription] = useState<CompanySubscription | null>(null)
  const [invoices, setInvoices] = useState<InvoiceItem[]>([])
  const [loading, setLoading] = useState(false)

  // Modals state
  const [checkoutPlan, setCheckoutPlan] = useState<BillingPlan | null>(null)
  const [checkoutHardwareProduct, setCheckoutHardwareProduct] = useState<HardwareProductPayload | null>(null)
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null)
  const [upgradeSuccess, setUpgradeSuccess] = useState<string | null>(null)

  // Fetch initial billing data
  const loadBillingData = async () => {
    setLoading(true)
    try {
      const [fetchedPlans, subData, fetchedInvoices] = await Promise.all([
        billingService.getPlans().catch(() => DEFAULT_PLANS),
        billingService.getCurrentSubscription().catch(() => null),
        billingService.getInvoices().catch(() => []),
      ])

      if (fetchedPlans && fetchedPlans.length > 0) {
        setPlans(fetchedPlans)
      }
      if (subData?.subscription) {
        setSubscription(subData.subscription)
      }
      setInvoices(fetchedInvoices || [])
    } catch (err) {
      console.error("Failed to load billing data:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBillingData()
  }, [])

  const handleUpgradeClick = (plan: BillingPlan) => {
    if (plan.slug === "enterprise") {
      window.open(
        "mailto:sales@faeda.jobs?subject=Faeda Enterprise ATS Plan Inquiry&body=Hello Faeda Sales Team, we are interested in upgrading to the Enterprise Tier.",
        "_blank"
      )
      return
    }
    setCheckoutHardwareProduct(null)
    setCheckoutPlan(plan)
  }

  const handleOrderHardware = (prod: HardwareProductPayload) => {
    setCheckoutHardwareProduct(prod)
    setCheckoutPlan(plans[0] || DEFAULT_PLANS[0])
  }

  const handlePaymentSuccess = (invoice: InvoiceItem) => {
    setUpgradeSuccess(invoice?.plan_name || checkoutHardwareProduct?.titleEn || checkoutPlan?.name_en || "Plan")
    setSelectedInvoice(null)
    loadBillingData()
    setTimeout(() => setUpgradeSuccess(null), 8000)
  }

  // Active plan details
  const activePlanSlug = subscription?.plan?.slug || "professional"
  const activePlan = plans.find((p) => p.slug === activePlanSlug) || plans[1] || plans[0] || DEFAULT_PLANS[1]

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold text-white font-heading flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-secondary" />
              {L("الاشتراك والفوترة وبوابة الدفع", "Subscription & Moyasar Billing", "सदस्यता और बिलिंग")}
            </h1>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary/20 border border-primary/30 text-secondary flex items-center gap-1">
              <Lock className="w-3 h-3" /> Moyasar Gateway
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {L(
              "تحكم في باقة اشتراك منشأتك، وسجل الفواتير الضريبية المعتمدة (ZATCA)، ومدفوعات مدى وApple Pay.",
              "Manage corporate tier subscriptions, ZATCA tax invoices, and Mada / Apple Pay payments.",
              "कॉर्पोरेट प्लान, ZATCA कर इनवॉइस और Mada / Apple Pay भुगतान प्रबंधित करें।"
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={loadBillingData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1E42]/90 hover:bg-[#0B1E42] text-muted-foreground hover:text-white border border-[#1E3B75] text-xs font-bold transition-all shadow-sm cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          {L("تحديث البيانات", "Refresh", "ताज़ा करें")}
        </button>
      </div>

      {/* Saudi Compliance & Payment Trust Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-[#091936]/90 border border-[#1E3B75]/80 flex items-center gap-3 shadow-sm hover:border-primary/40 transition-all">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white font-heading truncate">{L("مرخص من ساما SAMA", "SAMA Licensed", "SAMA लाइसेंस प्राप्त")}</p>
            <p className="text-[10px] text-muted-foreground truncate">{L("بوابة ميسر للمدفوعات", "Moyasar Payments", "Moyasar भुगतान गेटवे")}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#091936]/90 border border-[#1E3B75]/80 flex items-center gap-3 shadow-sm hover:border-primary/40 transition-all">
          <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white font-heading truncate">{L("فوترة زاتكا ZATCA", "ZATCA Invoicing", "ZATCA ई-इनवॉइसिंग")}</p>
            <p className="text-[10px] text-muted-foreground truncate">{L("فواتير ضريبية 15% معتمدة", "15% VAT Compliant", "15% VAT अनुपालन")}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#091936]/90 border border-[#1E3B75]/80 flex items-center gap-3 shadow-sm hover:border-primary/40 transition-all">
          <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-secondary shrink-0">
            <CreditCard className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white font-heading truncate">{L("مدى و Apple Pay", "Mada & Apple Pay", "Mada और Apple Pay")}</p>
            <p className="text-[10px] text-muted-foreground truncate">{L("دفع فوري بالريال السعودي", "Instant SAR Settlement", "तुरंत SAR निपटान")}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#091936]/90 border border-[#1E3B75]/80 flex items-center gap-3 shadow-sm hover:border-primary/40 transition-all">
          <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white font-heading truncate">{L("تشفير فائق PCI-DSS", "PCI-DSS Level 1", "PCI-DSS सुरक्षा")}</p>
            <p className="text-[10px] text-muted-foreground truncate">{L("حماية مصرفية للمعلومات", "Bank-grade Security", "बैंक-स्तरीय सुरक्षा")}</p>
          </div>
        </div>
      </div>

      {upgradeSuccess && (
        <div className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              {L(
                `تمت المعالجة وتأكيد الطلب بنجاح عبر بوابة ميسر! تم إصدار الفاتورة الضريبية.`,
                `Successfully processed order for ${upgradeSuccess} via Moyasar Gateway! Tax invoice generated.`,
                `Moyasar द्वारा ${upgradeSuccess} का भुगतान सफल! कर इनवॉइस जारी किया गया।`
              )}
            </span>
          </div>
        </div>
      )}

      {/* Current Plan Card */}
      {loading && !activePlan ? (
        <div className="p-8 rounded-2xl border border-[#1E3B75] bg-[#091936]/80 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="rounded-2xl border border-primary/30 bg-gradient-to-r from-primary/15 via-card/80 to-accent/5 backdrop-blur-md p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-secondary">
                <Star className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-black text-white font-heading">
                    {language === "ar" ? activePlan?.name_ar : activePlan?.name_en}
                  </span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> {L("نشط ومفعل", "Active Tier", "सक्रिय प्लान")}
                  </span>
                </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                  <span className="font-mono font-bold text-white">
                    {formatMoney(
                      convertFromSar(
                        billing === "yearly"
                          ? Math.round((activePlan?.price_yearly || 0) / 12)
                          : (activePlan?.price_monthly || 0),
                        selectedCurrency
                      ),
                      selectedCurrency
                    )}
                  </span>{" "}
                  / {L("شهر", "month", "माह")} · {L("التجديد في:", "Renewal on:", "नवीनीकरण:")}{" "}
                  <span className="font-mono text-foreground font-bold">
                    {subscription?.end_date?.slice(0, 10) || "2026-11-14"}
                  </span>{" "}
                  ({subscription?.days_remaining || 30} {L("يوم متبقي", "days left", "दिन शेष")})
                </p>
              </div>
            </div>

            {/* Saudi Payments Badges */}
            <div className="flex items-center gap-2 bg-[#0B1E42]/90 border border-[#1E3B75] px-3 py-1.5 rounded-xl text-[11px] text-muted-foreground">
              <span>مدى Mada</span>
              <span>•</span>
              <span>Apple Pay</span>
              <span>•</span>
              <span>Visa / MC</span>
            </div>
          </div>

          {/* Usage Metrics */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5 pt-4 border-t border-[#1E3B75]/50">
            <UsageBar
              label={L("الوظائف النشطة المعلنة", "Active Job Ads", "सक्रिय नौकरी विज्ञापन")}
              used={subscription?.usage?.active_jobs ?? 12}
              max={activePlan?.max_jobs || 25}
              color="bg-primary"
            />
            <UsageBar
              label={L("حملات استقطاب الكفاءات", "Talent Campaigns", "प्रतिभा अभियान")}
              used={subscription?.usage?.campaigns ?? 8}
              max={activePlan?.max_campaigns || 20}
              color="bg-secondary"
            />
            <UsageBar
              label={L("طلبات التوظيف هذا الشهر", "Monthly Applications", "मासिक आवेदन")}
              used={subscription?.usage?.monthly_applications ?? 234}
              max={subscription?.usage?.max_applications || 500}
              color="bg-accent"
            />
          </div>
        </div>
      )}

      {/* Billing Cycle & Multi-Currency Toggle */}
      <div className="flex items-center justify-center gap-4 flex-wrap pt-2">
        <div className="inline-flex items-center gap-1 rounded-2xl bg-[#0B1E42]/90 border border-[#1E3B75] p-1.5 shadow-md">
          {(["monthly", "yearly"] as const).map((cycle) => (
            <button
              key={cycle}
              type="button"
              onClick={() => setBilling(cycle)}
              className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                billing === cycle
                  ? "bg-primary text-white shadow-lg shadow-primary/20"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              {cycle === "monthly" ? (
                L("اشتراك شهري", "Monthly Billing", "मासिक बिलिंग")
              ) : (
                <span className="flex items-center gap-2">
                  <span>{L("اشتراك سنوي", "Annual Billing", "वार्षिक बिलिंग")}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-black border border-emerald-500/30">
                    {L("وفر 17%", "Save 17%", "17% बचत")}
                  </span>
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 rounded-2xl bg-[#0B1E42]/90 border border-[#1E3B75] px-3 py-1.5 shadow-md">
          <span className="text-[11px] font-bold text-muted-foreground">{L("العملة:", "Currency:", "मुद्रा:")}</span>
          <select
            value={selectedCurrency}
            onChange={(e) => setSelectedCurrency(e.target.value as SupportedCurrency)}
            className="bg-[#091936] text-emerald-400 font-mono text-xs font-black rounded-xl px-3 py-2 border border-white/10 focus:border-emerald-500 focus:outline-none cursor-pointer"
          >
            {SUPPORTED_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol}) — {language === "ar" ? c.labelAr : c.labelEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => {
          const isCurrent = (subscription?.plan?.slug || "professional") === p.slug
          const price = billing === "yearly" ? Math.round(p.price_yearly / 12) : p.price_monthly
          const features =
            language === "ar"
              ? p.features_ar
              : language === "hi"
                ? p.features_en.map((f) => PLAN_FEATURE_HI[f] || f)
                : p.features_en
          const Icon = p.slug === "starter" ? Zap : p.slug === "enterprise" ? Crown : Star

          return (
            <div
              key={p.id}
              className={`relative rounded-3xl border backdrop-blur-xl p-6 flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${
                isCurrent
                  ? "border-emerald-500/50 bg-gradient-to-b from-card/90 via-emerald-950/20 to-card/80 shadow-xl shadow-emerald-500/10 ring-1 ring-emerald-500/30"
                  : p.slug === "professional"
                  ? "border-secondary/60 bg-gradient-to-b from-card/95 via-primary/15 to-card/80 shadow-2xl shadow-primary/20 ring-1 ring-secondary/40"
                  : "border-[#1E3B75]/80 bg-[#0B1E42]/90 hover:border-primary/40 hover:bg-[#0B1E42]/90"
              }`}
            >
              {p.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span
                    className={`text-[10px] font-black px-4 py-1 rounded-full border shadow-lg uppercase tracking-wider ${
                      isCurrent
                        ? "bg-emerald-500 text-slate-950 border-emerald-400 font-bold"
                        : p.slug === "professional"
                        ? "bg-gradient-to-r from-primary to-secondary text-white border-secondary/60 shadow-primary/40"
                        : "bg-amber-500/20 border-amber-500/40 text-amber-300"
                    }`}
                  >
                    {p.badge}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-3.5 mb-5">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center border shadow-sm ${
                    p.slug === "starter"
                      ? "text-sky-400 bg-sky-500/10 border-sky-500/20"
                      : p.slug === "enterprise"
                      ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
                      : "text-secondary bg-primary/20 border-primary/30"
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-base font-black text-white font-heading">
                    {language === "ar" ? p.name_ar : p.name_en}
                  </p>
                  {isCurrent && (
                    <p className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {L("باقتك المفعلة حالياً", "Current Active Plan", "वर्तमान सक्रिय प्लान")}
                    </p>
                  )}
                </div>
              </div>

              {p.price_monthly === 0 ? (
                <div className="mb-6">
                  <span className="text-2xl font-black text-white font-heading">
                    {L("تسعير مخصص", "Custom Pricing", "कस्टम मूल्य")}
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">
                    {L("حلول مؤسسية للشركات الكبرى والجهات الحكومية", "Tailored ATS for large enterprises", "बड़े उद्यमों के लिए अनुकूलित ATS")}
                  </p>
                </div>
              ) : (
                <div className="mb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-white font-mono tracking-tight">
                      {convertFromSar(price, selectedCurrency)}
                    </span>
                    <span className="text-xs text-muted-foreground font-bold">
                      {selectedCurrency} / {L("شهر", "mo", "माह")}
                    </span>
                  </div>
                  {billing === "yearly" && (
                    <p className="text-[11px] text-emerald-400 mt-1 font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {L(
                        `يُدفع ${formatMoney(convertFromSar(p.price_yearly, selectedCurrency), selectedCurrency)} سنوياً`,
                        `Billed annually at ${formatMoney(convertFromSar(p.price_yearly, selectedCurrency), selectedCurrency)}`,
                        `वार्षिक शुल्क: ${formatMoney(convertFromSar(p.price_yearly, selectedCurrency), selectedCurrency)}`
                      )}
                    </p>
                  )}
                </div>
              )}

              <ul className="space-y-2.5 mb-6 flex-1 border-t border-[#1E3B75]/50 pt-4">
                {features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <button
                  disabled
                  className="w-full py-3 rounded-2xl text-xs font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 cursor-default flex items-center justify-center gap-2 shadow-inner"
                >
                  <ShieldCheck className="w-4 h-4" />
                  {L("باقتك الحالية النشطة", "Current Active Plan", "वर्तमान सक्रिय प्लान")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleUpgradeClick(p)}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-black transition-all shadow-md group cursor-pointer ${
                    p.slug === "professional"
                      ? "bg-gradient-to-r from-primary via-primary/90 to-secondary text-white hover:opacity-95 shadow-primary/30"
                      : "bg-[#0B1E42] hover:bg-[#0B1E42]/95 text-white border border-[#1E3B75] hover:border-primary/40"
                  }`}
                >
                  <ArrowUpRight className="w-4 h-4 text-secondary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  <span>
                    {p.slug === "enterprise"
                      ? L("تواصل مع المبيعات", "Contact Sales", "बिक्री से संपर्क करें")
                      : L("ترقية ودفع فوري عبر ميسر", "Upgrade via Moyasar", "Moyasar द्वारा अपग्रेड करें")}
                  </span>
                </button>
              )}
            </div>
          )
        })}
      </div>

      {/* ── Hardware & Standard Pricing Products (Seerat Faeda Stand & NFC Cards) ── */}
      <div className="rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-[#0B1E36] via-card/90 to-slate-950 p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-[#1E3B75]/70">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white font-heading">
                  {L("عتاد وأجهزة التوظيف الذكية (سيرة فائدة والستاند المكتبي)", "Smart Hardware & Desk Stand Catalog", "स्मार्ट हार्डवेयर और डेस्क स्टैंड")}
                </h2>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                  NFC + QR Hub
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {L(
                  "اربط مقرات الاستقبال وأجنحة المعارض المهنية وحاضنات الجامعات بنظام التوظيف الآلي مباشرة.",
                  "Equip company receptions, exhibition booths, and university incubators with verified hardware.",
                  "रिसेप्शन, करियर मेले और विश्वविद्यालय इनक्यूबेटर को स्वचालित भर्ती प्रणाली से जोड़ें।"
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
            <Truck className="w-4 h-4" />
            <span>{L("شحن وتوصيل لكافة مناطق المملكة", "Nationwide Saudi Delivery (SMSA/Aramex)", "सऊदी अरब भर में डिलीवरी")}</span>
          </div>
        </div>

        {/* 3 Hardware Product Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 1. The Smart Stand */}
          <div className="rounded-2xl border border-cyan-500/40 bg-[#0B1E42]/90 p-6 flex flex-col justify-between hover:border-cyan-400 transition-all shadow-md">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Laptop className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {L("الأكثر طلباً", "POPULAR", "लोकप्रिय")}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">
                  {L("ستاند فائدة المكتبي الذكي", "Faeda Smart Desk Stand", "फ़ायदा स्मार्ट डेस्क स्टैंड")}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {L(
                    "ستاند أكريليك ثلاثي الأبعاد فاخر بهوية حاضنة فائدة، مجهز بشريحة اتصال NFC ورمز QR لاستقبال المتقدمين حضورياً.",
                    "Branded 3D acrylic desk stand with embedded NFC & dynamic QR hub for walk-in candidate ingestion.",
                    "वॉक-इन उम्मीदवारों के लिए NFC और QR चिप से लैस ब्रांडेड 3D एक्रिलिक डेस्क स्टैंड।"
                  )}
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white font-mono">299</span>
                  <span className="text-xs text-muted-foreground font-bold">SAR</span>
                  <span className="text-[11px] text-muted-foreground">({L("شراء لمرة واحدة", "one-time", "एक बार")})</span>
                </div>
                <p className="text-[10px] text-emerald-400 mt-1 font-semibold">
                  {L("مجاني مع باقة المؤسسات الكبرى (Enterprise)", "Complimentary with Enterprise Tier", "एंटरप्राइज़ प्लान के साथ निःशुल्क")}
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-300 border-t border-[#1E3B75]/50 pt-3">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>{L("ربط فوري عبر /stand/:stand_id", "Instant /stand URL routing", "तत्काल /stand URL रूटिंग")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>{L("إيداع تلقائي في لوحة الـ ATS", "Automatic ATS pipeline intake", "स्वचालित ATS पाइपलाइन प्रविष्टि")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span>{L("شحن وتوصيل خلال 2-3 أيام عمل", "Delivered in 2-3 business days", "2-3 कार्य दिवसों में डिलीवरी")}</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleOrderHardware(HARDWARE_PRODUCTS[0])}
              className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{L("طلب الستاند الذكي (299 ر.س)", "Order Desk Stand (299 SAR)", "डेस्क स्टैंड ऑर्डर करें (299 SAR)")}</span>
            </button>
          </div>

          {/* 2. Recruiter NFC Cards 25-Pack */}
          <div className="rounded-2xl border border-emerald-500/40 bg-[#0B1E42]/90 p-6 flex flex-col justify-between hover:border-emerald-400 transition-all shadow-md">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Wifi className="h-5 w-5 rotate-90" />
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {L("حزمة فرق التوظيف", "HR PACK", "HR पैक")}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">
                  {L("حزمة بطاقات سيرة فائدة (25 بطاقة)", "Seerat Faeda NFC Cards (25-Pack)", "सीरत फ़ायदा NFC कार्ड (25-पैक)")}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {L(
                    "25 بطاقة ذكية مطبوعة ببيانات المنشأة مع شريحة NFC، مخصصة لمسؤولي الموارد البشرية وممثلي المعارض المهنية.",
                    "Pack of 25 corporate smart cards with NFC & dynamic QR, perfect for recruiter networking and talent exchange.",
                    "भर्ती और करियर मेलों के लिए NFC व QR वाले 25 कॉर्पोरेट स्मार्ट कार्ड।"
                  )}
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white font-mono">499</span>
                  <span className="text-xs text-muted-foreground font-bold">SAR</span>
                  <span className="text-[11px] text-muted-foreground">({L("شامل 25 بطاقة", "25 cards pack", "25 कार्ड पैक")})</span>
                </div>
                <p className="text-[10px] text-emerald-400 mt-1 font-semibold">
                  {L("أو 129 ر.س للبطاقة الفردية للباحثين", "Or 129 SAR individual candidate card", "या व्यक्तिगत कार्ड के लिए 129 SAR")}
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-300 border-t border-[#1E3B75]/50 pt-3">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{L("طباعة حرارية فاخرة مقاومة للماء", "Premium durable thermal print", "जलरोधी प्रीमियम थर्मल प्रिंट")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{L("ربط فوري مع محفظة المنشأة", "Instant link to corporate talent hub", "कंपनी टैलेंट हब से तत्काल लिंक")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{L("شحن سريع عبر سمسا / أرامكس", "Fast Saudi postal dispatch", "SMSA / Aramex से तेज़ डिलीवरी")}</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleOrderHardware(HARDWARE_PRODUCTS[1])}
              className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>{L("طلب حزمة 25 بطاقة (499 ر.س)", "Order 25-Pack Cards (499 SAR)", "25-पैक कार्ड ऑर्डर करें (499 SAR)")}</span>
            </button>
          </div>

          {/* 3. Hybrid Corporate Bundle */}
          <div className="rounded-2xl border border-secondary/50 bg-gradient-to-b from-card/90 to-primary/20 p-6 flex flex-col justify-between hover:border-secondary transition-all shadow-xl ring-1 ring-secondary/30">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-secondary">
                  <Crown className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-gradient-to-r from-primary to-secondary text-white shadow-sm uppercase">
                  {L("الباقة الهجينة الشاملة", "HYBRID ALL-IN-ONE", "हाइब्रिड बंडल")}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">
                  {L("الباقة الهجينة (عتاد + اشتراك ATS)", "Hybrid Corporate Bundle", "हाइब्रिड कॉर्पोरेट बंडल")}
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {L(
                    "اشتراك نظام التوظيف الاحترافي بالكامل، مع 1 ستاند مكتبي ذكي و5 بطاقات سيرة فائدة ذكية لمسؤولي الاستقطاب.",
                    "Full Professional ATS software subscription + 1 Desk Stand + 5 Recruiter NFC Cards included.",
                    "पूर्ण प्रोफेशनल ATS सब्सक्रिप्शन + 1 डेस्क स्टैंड + 5 NFC कार्ड शामिल।"
                  )}
                </p>
              </div>

              <div className="pt-2">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-black text-white font-mono">799</span>
                  <span className="text-xs text-muted-foreground font-bold">SAR / mo</span>
                </div>
                <p className="text-[10px] text-emerald-400 mt-1 font-semibold">
                  {L("أو 7,490 ر.س سنوياً مع الشحن المجاني", "Or 7,490 SAR annually with free shipping", "या निःशुल्क शिपिंग के साथ 7,490 SAR वार्षिक")}
                </p>
              </div>

              <ul className="space-y-2 text-xs text-slate-300 border-t border-[#1E3B75]/50 pt-3">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-secondary shrink-0" />
                  <span>{L("نشر حتى 25 وظيفة نشطة متزامنة", "25 active job ads + AI ranking", "25 सक्रिय नौकरी विज्ञापन + एआई रैंकिंग")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-secondary shrink-0" />
                  <span>{L("1 ستاند مكتبي ذكي مجاني للمقر", "1 Desk Stand Unit included", "1 स्मार्ट डेस्क स्टैंड शामिल")}</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5 text-secondary shrink-0" />
                  <span>{L("5 بطاقات ذكية لمسؤولي التوظيف", "5 Recruiter NFC Cards included", "5 रिक्रूटर NFC कार्ड शामिल")}</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleOrderHardware(HARDWARE_PRODUCTS[2])}
              className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-primary to-secondary hover:opacity-95 text-white font-black text-xs shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{L("ترقية للباقة الهجينة الشاملة", "Select Hybrid Bundle", "हाइब्रिड बंडल चुनें")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Payment History & Tax Invoices */}
      <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 backdrop-blur-md overflow-hidden shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E3B75] bg-[#091936]/80 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center text-primary">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white font-heading">
                {L("سجل المدفوعات والفواتير الضريبية", "Payment History & ZATCA Tax Invoices", "भुगतान इतिहास और कर इनवॉइस")}
              </h2>
              <p className="text-[11px] text-muted-foreground">
                {L(
                  "فواتيرك الضريبية الإلكترونية المعتمدة الصادرة عبر بوابة ميسر",
                  "Approved electronic invoices issued via Moyasar Payment Gateway",
                  "Moyasar भुगतान गेटवे द्वारा जारी स्वीकृत ई-इनवॉइस"
                )}
              </p>
            </div>
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            {invoices.length} {L("فواتير مسجلة", "Invoices", "इनवॉइस")}
          </span>
        </div>

        <div className="divide-y divide-border">
          {invoices.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              {L("لا توجد فواتير سابقة مسجلة لمنشأتك حتى الآن.", "No previous invoices recorded for this company.", "इस कंपनी के लिए अभी तक कोई पिछला इनवॉइस दर्ज नहीं है।")}
            </div>
          ) : (
            invoices.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between px-6 py-4 hover:bg-[#091936]/60 transition-colors flex-wrap gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#0B1E42]/90 border border-[#1E3B75] flex items-center justify-center text-muted-foreground">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-mono font-bold text-foreground">
                        {inv.invoice_number}
                      </p>
                      <span className="text-[10px] text-muted-foreground bg-[#0B1E42]/90 px-2 py-0.5 rounded border border-[#1E3B75]">
                        {inv.payment_method_label || L("مدى / بطاقة", "Mada / Card", "Mada / कार्ड")}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 font-mono">
                      {inv.date} · {inv.plan_name} · VAT: {inv.vat_amount?.toFixed(2)} {inv.currency || "USD"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right rtl:text-left">
                    <span className="text-sm font-black text-white font-mono">
                      {inv.amount.toFixed(2)} {inv.currency || "USD"}
                    </span>
                    <p className="text-[10px] text-muted-foreground">
                      {inv.vat_amount && inv.vat_amount > 0
                        ? L("شامل ضريبة 15%", "Incl. 15% VAT", "15% VAT सहित")
                        : L("معفى من الضريبة (0% VAT)", "0% VAT (Micro Company)", "0% VAT (छूट प्राप्त)")}
                    </p>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                      inv.status === "completed" || inv.status === "paid"
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                        : "text-amber-400 bg-amber-500/10 border-amber-500/20"
                    }`}
                  >
                    {inv.status === "completed" || inv.status === "paid"
                      ? L("مدفوع معتمد", "Paid", "भुगतान पूर्ण")
                      : L("بانتظار", "Pending", "लंबित")}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedInvoice(inv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 text-secondary border border-primary/20 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{L("عرض الفاتورة", "Tax Invoice", "कर इनवॉइस")}</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Moyasar Checkout Modal */}
      {checkoutPlan && (
        <MoyasarCheckoutModal
          isOpen={Boolean(checkoutPlan)}
          onClose={() => {
            setCheckoutPlan(null)
            setCheckoutHardwareProduct(null)
          }}
          plan={checkoutPlan}
          billingCycle={billing}
          currency={selectedCurrency}
          vatRegistered={false}
          onPaymentSuccess={handlePaymentSuccess}
          productDetails={checkoutHardwareProduct}
        />
      )}

      {/* ZATCA Tax Invoice Modal */}
      {selectedInvoice && (
        <TaxInvoiceModal
          isOpen={Boolean(selectedInvoice)}
          onClose={() => setSelectedInvoice(null)}
          invoice={selectedInvoice}
        />
      )}

      <ContinueJourneyStrip
        items={[
          { title: L("لوحة الشركة", "Company Dashboard", "कंपनी डैशबोर्ड"), description: L("ملخص التوظيف والعمليات", "Hiring summary", "भर्ती सारांश"), to: ROUTES.COMPANY.DASHBOARD },
          { title: L("الباقات والدفع", "Plans & Payment", "प्लान और भुगतान"), description: L("مقارنة الباقات والأسعار", "Compare plans", "प्लान की तुलना करें"), to: "/plans" },
          { title: L("إعدادات المنشأة", "Settings", "सेटिंग्स"), description: L("تفضيلات الحساب والأمان", "Preferences & security", "प्राथमिकताएं और सुरक्षा"), to: ROUTES.COMPANY.SETTINGS },
        ]}
      />
    </div>
  )
}
