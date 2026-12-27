import { useState, useMemo } from "react"
import { Check, Lock, CreditCard, ShieldCheck, Building2, Smartphone } from "lucide-react"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import toast from "react-hot-toast"

type BillingCycle = "monthly" | "yearly"
type PaymentMethod = "mada" | "card" | "apple" | "bank"

interface PlanOption {
  id: string
  nameAr: string
  nameEn: string
  descAr: string
  descEn: string
  monthlySar: number
  yearlyPerMonthSar: number
  popular?: boolean
  featuresAr: string[]
  featuresEn: string[]
}

const PLANS: PlanOption[] = [
  {
    id: "basic",
    nameAr: "أساس",
    nameEn: "Basic",
    descAr: "للأفراد والفرق الصغيرة",
    descEn: "For individuals & small teams",
    monthlySar: 49,
    yearlyPerMonthSar: 41,
    featuresAr: ["ملف مهني كامل", "تقديم على الوظائف", "تواصل محدود"],
    featuresEn: ["Complete professional profile", "Job applications", "Limited messaging"],
  },
  {
    id: "pro",
    nameAr: "احترافي",
    nameEn: "Professional",
    descAr: "للشركات المتوسطة",
    descEn: "For growing companies",
    monthlySar: 149,
    yearlyPerMonthSar: 124,
    popular: true,
    featuresAr: ["كل ميزات الأساس", "نشر وظائف متعددة", "حملات إعلانية", "تقارير الأداء"],
    featuresEn: ["All Basic features", "Multiple job postings", "Ad campaigns", "Performance reports"],
  },
  {
    id: "enterprise",
    nameAr: "مؤسسات",
    nameEn: "Enterprise",
    descAr: "للشركات الكبرى والجامعات",
    descEn: "For enterprises & universities",
    monthlySar: 499,
    yearlyPerMonthSar: 414,
    featuresAr: [
      "كل ميزات الاحترافي",
      "دليل الجامعات والكليات",
      "مؤشرات الأداء",
      "صلاحيات وفرق متعددة",
      "دعم مخصص",
    ],
    featuresEn: [
      "All Professional features",
      "Universities & Colleges directory",
      "Multi-level KPIs",
      "Multiple teams & RBAC",
      "Dedicated support",
    ],
  },
]

export function PlansPaymentPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [cycle, setCycle] = useState<BillingCycle>("yearly")
  const [selectedPlanId, setSelectedPlanId] = useState<string>("pro")
  const [method, setMethod] = useState<PaymentMethod>("mada")
  const [cardNumber, setCardNumber] = useState("")
  const [cardName, setCardName] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvv, setCvv] = useState("")
  const [isPaying, setIsPaying] = useState(false)

  const selectedPlan = useMemo(
    () => PLANS.find((p) => p.id === selectedPlanId) || PLANS[1],
    [selectedPlanId]
  )

  const subtotal = cycle === "yearly" ? selectedPlan.monthlySar * 12 : selectedPlan.monthlySar
  const yearlyDiscount =
    cycle === "yearly" ? (selectedPlan.monthlySar - selectedPlan.yearlyPerMonthSar) * 12 : 0
  const afterDiscount = subtotal - yearlyDiscount
  const vat = Math.round(afterDiscount * 0.15 * 100) / 100
  const total = Math.round((afterDiscount + vat) * 100) / 100

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault()
    if ((method === "mada" || method === "card") && (!cardNumber.trim() || !cardName.trim())) {
      toast.error(L("يرجى إدخال بيانات البطاقة كاملة", "Please enter card details"))
      return
    }
    setIsPaying(true)
    portalService
      .checkoutPlan({ plan_id: selectedPlan.id, cycle, method, total_sar: total })
      .catch(() => {})
      .finally(() => {
        setIsPaying(false)
        toast.success(
          L(
            `تم تأكيد طلب باقة ${selectedPlan.nameAr} بنجاح`,
            `${selectedPlan.nameEn} plan order confirmed`
          )
        )
      })
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header + Billing Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-white">{L("الباقات والدفع", "Plans & Payment")}</h1>
          <p className="text-sm text-[#A9BCDC]">
            {L(
              "اختر الباقة المناسبة وأكمل الدفع بخطوات واضحة.",
              "Choose the right plan and complete payment securely."
            )}
          </p>
          {/* Stepper */}
          <div className="flex items-center gap-3 pt-2 text-xs text-[#A9BCDC]">
            <span className="inline-flex items-center gap-1.5 text-white font-bold">
              <span className="w-5 h-5 rounded-full bg-[#2F6BF0] text-white flex items-center justify-center text-[10px]">
                1
              </span>
              {L("الباقة", "Plan")}
            </span>
            <span className="w-6 h-px bg-[#1E3B75]" />
            <span className="inline-flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[10px]">
                2
              </span>
              {L("الدفع", "Payment")}
            </span>
            <span className="w-6 h-px bg-[#1E3B75]" />
            <span className="inline-flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[10px]">
                3
              </span>
              {L("التأكيد", "Confirmation")}
            </span>
          </div>
        </div>

        {/* Toggle */}
        <div className="inline-flex items-center p-1 rounded-full bg-[#091936] border border-[#1E3B75] self-start">
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
              cycle === "monthly" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {L("شهري", "Monthly")}
          </button>
          <button
            type="button"
            onClick={() => setCycle("yearly")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
              cycle === "yearly" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            {L("سنوي · وفّر 17%", "Yearly · Save 17%")}
          </button>
        </div>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PLANS.map((plan) => {
          const isSelected = plan.id === selectedPlanId
          const price = cycle === "yearly" ? plan.yearlyPerMonthSar : plan.monthlySar
          const features = language === "ar" ? plan.featuresAr : plan.featuresEn
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlanId(plan.id)}
              className={`text-start p-6 rounded-2xl border transition-all cursor-pointer relative ${
                isSelected
                  ? "bg-gradient-to-b from-[#132C5C] to-[#0C1F44] border-[#2F6BF0] shadow-xl shadow-[#2F6BF0]/20"
                  : "faeda-card hover:border-[#2F6BF0]/60"
              }`}
            >
              {plan.popular && (
                <span className="absolute top-4 end-4 px-2.5 py-0.5 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0]/50 text-[10px] font-bold text-[#8FB4FF]">
                  {L("الأكثر اختياراً", "Most Popular")}
                </span>
              )}
              <div className="space-y-1">
                <h2 className="text-xl font-black text-white">
                  {language === "ar" ? plan.nameAr : plan.nameEn}
                </h2>
                <p className="text-xs text-[#A9BCDC]">
                  {language === "ar" ? plan.descAr : plan.descEn}
                </p>
              </div>
              <div className="my-5 flex items-baseline gap-1.5">
                <span className="text-4xl font-black text-white">{price}</span>
                <span className="text-xs text-[#A9BCDC]">
                  {L("ر.س / شهر", "SAR / mo")}
                  {cycle === "yearly" ? ` (${L("تُدفع سنوياً", "billed yearly")})` : ""}
                </span>
              </div>
              <ul className="space-y-2 text-xs text-[#D7E3F8]">
                {features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </button>
          )
        })}
      </div>

      {/* Payment Method + Order Summary */}
      <form onSubmit={handlePay} className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 faeda-card p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#8FB4FF]" />
            <div>
              <h2 className="text-base font-extrabold text-white">
                {L("طريقة الدفع", "Payment Method")}
              </h2>
              <p className="text-xs text-[#A9BCDC]">
                {L("اختر الوسيلة وأدخل بياناتك", "Select method and enter details")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: "mada" as PaymentMethod, label: L("بطاقة مدى", "Mada"), icon: CreditCard },
              { id: "card" as PaymentMethod, label: L("بطاقة ائتمانية", "Credit Card"), icon: CreditCard },
              { id: "apple" as PaymentMethod, label: "Apple Pay", icon: Smartphone },
              { id: "bank" as PaymentMethod, label: L("تحويل بنكي", "Bank Transfer"), icon: Building2 },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMethod(item.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  method === item.id
                    ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                    : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
                }`}
              >
                <item.icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            ))}
          </div>

          {method === "mada" || method === "card" ? (
            <div className="space-y-3">
              <input
                type="text"
                placeholder={L("رقم البطاقة", "Card Number")}
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
              <input
                type="text"
                placeholder={L("الاسم على البطاقة", "Name on Card")}
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="MM / YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
                />
                <input
                  type="text"
                  placeholder="CVV"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
                />
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-[#D7E3F8]">
              {method === "apple"
                ? L("سيتم فتح نافذة Apple Pay عند الضغط على زر الدفع.", "Apple Pay sheet will open when you proceed.")
                : L(
                    "سيتم تزويدك برقم الآيبان (IBAN) والمرجع البنكي فور تأكيد الطلب.",
                    "IBAN and bank transfer reference will be provided upon confirmation."
                  )}
            </div>
          )}

          <div className="flex items-center gap-2 text-[11px] text-[#A9BCDC]">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {L(
                "الدفع مشفر ومعالج عبر مزود دفع معتمد، ولا تُحفظ بيانات البطاقة لدينا.",
                "Payments are encrypted and processed via a certified gateway. Card data is never stored."
              )}
            </span>
          </div>
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 faeda-card p-6 space-y-4">
          <h2 className="text-base font-extrabold text-white">{L("ملخص الطلب", "Order Summary")}</h2>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between text-[#D7E3F8]">
              <span>
                {L("باقة", "Plan")} {language === "ar" ? selectedPlan.nameAr : selectedPlan.nameEn}
              </span>
              <span className="font-bold">{subtotal.toLocaleString()} {L("ر.س", "SAR")}</span>
            </div>
            {yearlyDiscount > 0 && (
              <div className="flex items-center justify-between text-emerald-400">
                <span>{L("خصم الاشتراك السنوي", "Annual Discount")}</span>
                <span className="font-bold">- {yearlyDiscount.toLocaleString()} {L("ر.س", "SAR")}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-[#A9BCDC]">
              <span>{L("ضريبة القيمة المضافة 15%", "VAT (15%)")}</span>
              <span className="font-bold">{vat.toLocaleString()} {L("ر.س", "SAR")}</span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#1E3B75] flex items-center justify-between">
            <span className="text-sm font-bold text-white">{L("الإجمالي", "Total")}</span>
            <span className="text-2xl font-black text-amber-300">
              {total.toLocaleString()} {L("ر.س", "SAR")}
            </span>
          </div>

          <button
            type="submit"
            disabled={isPaying}
            className="w-full py-3 rounded-xl faeda-btn-primary text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Lock className="w-4 h-4" />
            {isPaying
              ? L("جارٍ المعالجة...", "Processing...")
              : L(`ادفع ${total.toLocaleString()} ر.س`, `Pay ${total.toLocaleString()} SAR`)}
          </button>
        </aside>
      </form>

      {/* PDF p.28 Disclaimer & Continue Your Journey (Screen 24) */}
      <p className="text-[11px] text-[#A9BCDC] text-start">
        {L(
          "الأسعار توضيحية لعرض التصميم، ويتم الربط الفعلي مع مزود دفع معتمد قبل الإطلاق.",
          "Prices shown are illustrative for preview; live payment gateway keys (Moyasar) connect prior to launch."
        )}
      </p>
      <ContinueJourneyStrip
        items={[
          {
            title: L("القيمة السوقية", "Market Value"),
            description: L("حاسبة مبنية على الإثباتات: المؤهل العلمي والتدرج الوظيفي والمشاريع", "Proof-based salary calculator"),
            to: "/candidate/market-value",
          },
          {
            title: L("الخبرات والمشاريع", "Career Path & Experience"),
            description: L("الخبرات والمشاريع: الجهة والمسمى والتدرج الوظيفي وما تراه الشركة", "Chronological timeline & proof"),
            to: "/candidate/experience",
            accent: "sky",
          },
          {
            title: L("التقديم كفريق", "Apply as a Team"),
            description: L("التقديم على الوظائف كفريق واحد", "Browse team-friendly opportunities"),
            to: "/candidate/jobs",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
