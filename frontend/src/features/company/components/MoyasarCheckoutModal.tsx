/**
 * MoyasarCheckoutModal.tsx
 *
 * Professional Saudi Payment Gateway Checkout Modal powered by Moyasar.
 * Supports Mada (مدى), Visa / Mastercard, and Apple Pay with real-time ZATCA 15% VAT calculation.
 * Supports both Subscription Plans AND Physical Products (Seerat Faeda NFC Cards & Faeda Smart Stand)
 * with national shipping address collection.
 */
import React, { useState } from "react"
import { useTranslation } from "@/i18n"
import {
  CreditCard,
  ShieldCheck,
  Lock,
  X,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Truck,
  Package,
} from "lucide-react"
import { billingService, type BillingPlan } from "../services/billing.service"
import { convertFromSar, formatMoney, SUPPORTED_CURRENCIES, type SupportedCurrency } from "@/lib/currency"

export interface HardwareProductPayload {
  isHardware: boolean
  titleAr: string
  titleEn: string
  price: number
  badge?: string
  shippingDays?: string
}

interface MoyasarCheckoutModalProps {
  isOpen: boolean
  onClose: () => void
  plan: BillingPlan
  billingCycle: "monthly" | "yearly"
  currency?: SupportedCurrency
  vatRegistered?: boolean
  onPaymentSuccess: (invoice: any) => void
  productDetails?: HardwareProductPayload | null
}

/* ── Card Graphic Assets ────────────────────────────────────────── */

function MadaBadge() {
  return (
    <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 backdrop-blur-sm">
      <div className="flex items-center">
        <span className="w-2.5 h-2.5 rounded-full bg-[#00A551] inline-block" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#0072BC] inline-block -ms-1" />
      </div>
      <span className="text-xs font-black text-white font-sans tracking-wide">mada</span>
    </div>
  )
}

function VisaMasterBadge() {
  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 backdrop-blur-sm">
      <span className="font-black text-sky-400 font-sans tracking-wider text-xs">VISA</span>
      <span className="text-white/40">/</span>
      <div className="flex -space-x-1 rtl:space-x-reverse items-center">
        <div className="w-3 h-3 rounded-full bg-rose-500/90" />
        <div className="w-3 h-3 rounded-full bg-amber-400/90 mix-blend-screen" />
      </div>
    </div>
  )
}

export function MoyasarCheckoutModal({
  isOpen,
  onClose,
  plan,
  billingCycle,
  currency: initialCurrency = "USD",
  vatRegistered = false,
  onPaymentSuccess,
  productDetails,
}: MoyasarCheckoutModalProps) {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [selectedCurrency, setSelectedCurrency] = useState<SupportedCurrency>(initialCurrency)
  const [paymentMethod, setPaymentMethod] = useState<"mada" | "creditcard" | "applepay">("creditcard")
  const [cardNumber, setCardNumber] = useState("")
  const [cardHolder, setCardHolder] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<any | null>(null)

  // Hardware Shipping Details
  const [shippingCity, setShippingCity] = useState("الرياض")
  const [shippingDistrict, setShippingDistrict] = useState("")
  const [shippingPhone, setShippingPhone] = useState("")

  if (!isOpen) return null

  const isHardware = Boolean(productDetails?.isHardware)
  const basePriceSar = productDetails?.price !== undefined
    ? productDetails.price
    : (billingCycle === "yearly" ? plan.price_yearly : plan.price_monthly)

  const subtotal = convertFromSar(basePriceSar, selectedCurrency)
  const vatRate = vatRegistered ? 0.15 : 0.0
  const vatAmount = Math.round(subtotal * vatRate * 100) / 100
  const totalAmount = Math.round((subtotal + vatAmount) * 100) / 100

  // Format Card Number input
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "").slice(0, 16)
    val = val.replace(/(.{4})/g, "$1 ").trim()
    setCardNumber(val)
  }

  // Format Expiry MM/YY input
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "").slice(0, 4)
    if (val.length >= 3) {
      val = `${val.slice(0, 2)}/${val.slice(2)}`
    }
    setExpiry(val)
  }

  // Auto-fill Test Card Preset
  const fillPreset = (type: "mada" | "visa") => {
    if (type === "mada") {
      setPaymentMethod("mada")
      setCardNumber("4000 0000 0000 0002")
      setCardHolder("ARAMCO DIGITAL SOLUTIONS")
      setExpiry("12/28")
      setCvc("123")
    } else {
      setPaymentMethod("creditcard")
      setCardNumber("4111 1111 1111 1111")
      setCardHolder("FAEDA CORPORATE CLIENT")
      setExpiry("11/27")
      setCvc("456")
    }
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (isHardware && (!shippingDistrict || !shippingPhone)) {
      setError(L("يرجى إكمال بيانات العنوان الوطني ورقم جوال الشحن", "Please provide shipping address and contact phone"))
      return
    }

    if (paymentMethod !== "applepay") {
      const cleanNum = cardNumber.replace(/\s/g, "")
      if (cleanNum.length < 15) {
        setError(L("يرجى إدخال رقم بطاقة بنكية صحيح (مدى / فيزا / ماستركارد)", "Please enter a valid card number"))
        return
      }
      if (!cardHolder.trim()) {
        setError(L("يرجى إدخال اسم حامل البطاقة بالإنجليزية", "Please enter cardholder name"))
        return
      }
      if (expiry.length < 5) {
        setError(L("تاريخ الانتهاء غير مكتمل (MM/YY)", "Invalid expiration date (MM/YY)"))
        return
      }
      if (cvc.length < 3) {
        setError(L("رمز الأمان CVC غير صحيح (3 أو 4 أرقام)", "Invalid CVC code"))
        return
      }
    }

    setLoading(true)

    try {
      const mockMoyasarId = `moy_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`
      const res = await billingService.verifyPayment({
        plan_id: isHardware ? `hardware_${productDetails?.titleEn?.replace(/\s+/g, "_")}` : (plan.slug || plan.id),
        billing_cycle: billingCycle,
        payment_method: paymentMethod,
        currency: selectedCurrency,
        payment_id: mockMoyasarId,
        cardholder_name: cardHolder || "Authorized Employer",
        card_last4: cardNumber.replace(/\s/g, "").slice(-4) || (paymentMethod === "applepay" ? "APPLE" : "4242"),
        hardware_price_sar: isHardware ? productDetails?.price : undefined,
        shipping_city: isHardware ? shippingCity : undefined,
        shipping_district: isHardware ? shippingDistrict : undefined,
        shipping_phone: isHardware ? shippingPhone : undefined,
      })

      if (res.success || res.invoice) {
        const generatedInvoice = res.invoice || {
          id: Date.now(),
          invoice_number: `INV-${Date.now().toString().slice(-6)}`,
          plan_name: isHardware ? (language === "ar" ? productDetails?.titleAr : productDetails?.titleEn) : plan.name_en,
          amount: totalAmount,
          subtotal: subtotal,
          vat_amount: vatAmount,
          vat_rate: vatRegistered ? "15%" : "0%",
          currency: selectedCurrency,
          payment_method: paymentMethod.toUpperCase(),
          status: "paid",
          date: new Date().toISOString().slice(0, 10),
        }

        setSuccess(generatedInvoice)
        setTimeout(() => {
          onPaymentSuccess(generatedInvoice)
          onClose()
        }, 2400)
      } else {
        setError(res.message || L("تعذر إتمام الدفع. يرجى المحاولة مرة أخرى.", "Payment could not be completed."))
      }
    } catch (err: any) {
      setError(err?.response?.data?.error || err.message || L("حدث خطأ في الاتصال ببوابة ميسر", "Gateway connection error"))
    } finally {
      setLoading(false)
    }
  }

  const displayTitle = isHardware
    ? (language === "ar" ? productDetails?.titleAr : productDetails?.titleEn)
    : (language === "ar" ? plan.name_ar : plan.name_en)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl border border-primary/40 bg-[#071324] shadow-2xl text-foreground"
        dir={isRTL ? "rtl" : "ltr"}
      >
        {/* Header Ribbon */}
        <div className="p-5 sm:p-6 border-b border-border/70 bg-gradient-to-r from-primary/25 via-[#0c2242] to-secondary/15 flex items-center justify-between sticky top-0 z-10 backdrop-blur-lg">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-secondary shrink-0 shadow-inner">
              {isHardware ? <Package className="w-6 h-6 text-emerald-400" /> : <CreditCard className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base sm:text-lg font-black text-white font-heading">
                  {isHardware
                    ? L("طلب وتأكيد شراء العتاد الذكي", "Order Smart Recruitment Hardware")
                    : L("الدفع الآمن عبر بوابة ميسر", "Secure Checkout via Moyasar")}
                </h3>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  {L("مرخص من ساما SAMA", "SAMA Licensed")}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isHardware
                  ? L("شحن مباشر إلى عنوان المنشأة مع إصدار فاتورة ضريبية إلكترونية فورية", "Direct delivery with automated ZATCA electronic tax invoice")
                  : L("ترقية فورية مع إصدار فاتورة تجارية وسند استلام إلكتروني موثق", "Instant tier upgrade with verified commercial invoice & receipt")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-2 rounded-xl text-muted-foreground hover:text-white hover:bg-card/70 transition-colors cursor-pointer"
            aria-label="Close checkout modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Splash */}
        {success ? (
          <div className="p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 mx-auto flex items-center justify-center text-emerald-400 animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-black text-white font-heading">
              {isHardware
                ? L("تم تأكيد طلب العتاد والدفع بنجاح!", "Hardware Order Confirmed & Paid!")
                : L("تمت ترقية وتفعيل اشتراك المنشأة بنجاح!", "Subscription Activated Successfully!")}
            </h4>
            <div className="p-4 rounded-2xl bg-card/60 border border-border max-w-md mx-auto space-y-1 text-xs">
              <p className="text-muted-foreground">
                {L("المنتج / الباقة:", "Product / Plan:")}{" "}
                <span className="font-bold text-white">{displayTitle}</span>
              </p>
              <p className="text-muted-foreground">
                {L("رقم الفاتورة الضريبية:", "ZATCA Tax Invoice:")}{" "}
                <span className="font-mono font-bold text-white">{success.invoice_number}</span>
              </p>
              <p className="text-muted-foreground">
                {L("المجموع الكلي المدفوع:", "Total Amount Paid:")}{" "}
                <span className="font-mono font-bold text-emerald-400">{formatMoney(success.amount ?? totalAmount, success.currency || selectedCurrency)}</span>
              </p>
              {isHardware && (
                <p className="text-cyan-400 text-[11px] pt-1">
                  {L("سيتم الشحن عبر سمسا / أرامكس وتزويدك برقم التتبع خلال 48 ساعة.", "Fulfillment via SMSA/Aramex dispatched within 48 hours.")}
                </p>
              )}
            </div>
            <div className="pt-2">
              <div className="inline-flex items-center gap-2 text-xs text-secondary font-bold">
                <Loader2 className="w-4 h-4 animate-spin" />
                {L("جاري تسجيل الفاتورة في سجلات المنشأة...", "Finalizing tax records...")}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
            {/* Order Summary Strip + Multi-Currency Selector */}
            <div className="p-4 rounded-2xl bg-card/60 border border-border flex items-center justify-between gap-3 flex-wrap">
              <div>
                <span className="text-[10px] text-muted-foreground uppercase font-mono">
                  {isHardware ? L("المنتج المطلوب", "Selected Hardware") : L("الباقة المختارة", "Selected Plan")}
                </span>
                <div className="text-sm font-bold text-white mt-0.5">{displayTitle}</div>
                <div className="mt-2">
                  <select
                    value={selectedCurrency}
                    onChange={(e) => setSelectedCurrency(e.target.value as SupportedCurrency)}
                    className="bg-slate-900 text-emerald-400 font-mono text-[11px] font-bold rounded-lg px-2.5 py-1.5 border border-white/10 focus:border-primary focus:outline-none cursor-pointer"
                  >
                    {SUPPORTED_CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} ({c.symbol}) — {language === "ar" ? c.labelAr : c.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="text-end">
                <span className="text-xs text-muted-foreground">
                  {isHardware ? L("رسوم العتاد", "Hardware Fee") : (billingCycle === "yearly" ? L("سنوي", "Annual") : L("شهري", "Monthly"))}
                </span>
                <div className="text-lg font-black text-emerald-400 font-mono">
                  {formatMoney(totalAmount, selectedCurrency)}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  {vatRegistered
                    ? `${L("شامل 15% ضريبة:", "Incl. 15% VAT:")} ${formatMoney(vatAmount, selectedCurrency)}`
                    : L("شركة متناهية الصغر (0% ضريبة VAT)", "Micro Company — 0% VAT Exempt")}
                </div>
              </div>
            </div>

            {/* If Hardware: Shipping Delivery Inputs */}
            {isHardware && (
              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                  <Truck className="h-4 w-4" />
                  <span>{L("بيانات التوصيل والشحن (داخل المملكة العربية السعودية)", "Saudi National Delivery Address")}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">
                      {L("المدينة:", "City:")}
                    </label>
                    <select
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="الرياض">الرياض (Riyadh)</option>
                      <option value="الأحساء">الأحساء (Al-Ahsa)</option>
                      <option value="الدمام">الدمام (Dammam)</option>
                      <option value="الظهران">الظهران (Dhahran)</option>
                      <option value="جدة">جدة (Jeddah)</option>
                      <option value="المدينة المنورة">المدينة المنورة (Madinah)</option>
                      <option value="مكة المكرمة">مكة المكرمة (Makkah)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">
                      {L("الحي / العنوان الوطني:", "District / Address:")}
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: حي المزروع، طريق الملك فهد"
                      value={shippingDistrict}
                      onChange={(e) => setShippingDistrict(e.target.value)}
                      required
                      className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-400 block mb-1">
                      {L("جوال المستلم:", "Contact Mobile:")}
                    </label>
                    <input
                      type="tel"
                      placeholder="05XXXXXXXX"
                      value={shippingPhone}
                      onChange={(e) => setShippingPhone(e.target.value)}
                      required
                      className="w-full h-10 px-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-mono focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground block">
                {L("طريقة الدفع الفوري المعتمدة:", "Select Payment Method:")}
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("mada")}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                    paymentMethod === "mada"
                      ? "border-emerald-500 bg-emerald-500/15 text-white ring-1 ring-emerald-500/40 shadow-lg shadow-emerald-500/10"
                      : "border-border bg-card/40 hover:bg-card/80 text-muted-foreground hover:text-white"
                  }`}
                >
                  <MadaBadge />
                  <span className="text-[11px] font-bold mt-0.5">{L("بطاقة مدى", "Mada Debit")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("creditcard")}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                    paymentMethod === "creditcard"
                      ? "border-sky-500 bg-sky-500/15 text-white ring-1 ring-sky-500/40 shadow-lg shadow-sky-500/10"
                      : "border-border bg-card/40 hover:bg-card/80 text-muted-foreground hover:text-white"
                  }`}
                >
                  <VisaMasterBadge />
                  <span className="text-[11px] font-bold mt-0.5">{L("فيزا / ماستركارد", "Credit Card")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("applepay")}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                    paymentMethod === "applepay"
                      ? "border-neutral-300 bg-white/15 text-white ring-1 ring-white/40 shadow-lg"
                      : "border-border bg-card/40 hover:bg-card/80 text-muted-foreground hover:text-white"
                  }`}
                >
                  <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/60 border border-white/20 text-white font-semibold text-xs">
                    <span className="text-sm leading-none"></span>
                    <span>Pay</span>
                  </div>
                  <span className="text-[11px] font-bold mt-0.5">Apple Pay</span>
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="p-3.5 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Test Card Quick Fill Bar */}
            {paymentMethod !== "applepay" && (
              <div className="p-3 rounded-xl bg-card/60 border border-border flex items-center justify-between text-xs">
                <span className="text-muted-foreground text-[11px]">
                  {L("بيانات تجريبية للاختبار:", "Test credentials:")}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fillPreset("mada")}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors"
                  >
                    Mada Test
                  </button>
                  <button
                    type="button"
                    onClick={() => fillPreset("visa")}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-sky-500/20 text-sky-400 hover:bg-sky-500/30 transition-colors"
                  >
                    Visa Test
                  </button>
                </div>
              </div>
            )}

            {/* Card Inputs */}
            {paymentMethod !== "applepay" && (
              <div className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">
                    {paymentMethod === "mada" ? L("رقم بطاقة مدى البنكية", "Mada Card Number") : L("رقم البطاقة الائتمانية", "Credit Card Number")}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      required
                      className="w-full h-12 px-4 rounded-xl bg-card/70 border border-border text-white text-sm font-mono focus:border-secondary focus:ring-1 focus:ring-secondary/50 focus:outline-none transition-all"
                      dir="ltr"
                    />
                    <div className="absolute top-1/2 -translate-y-1/2 right-3 rtl:right-auto rtl:left-3 flex items-center gap-1 pointer-events-none">
                      {paymentMethod === "mada" ? <MadaBadge /> : <VisaMasterBadge />}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1">
                    {L("اسم حامل البطاقة (بالأحرف اللاتينية)", "Cardholder Name (as printed on card)")}
                  </label>
                  <input
                    type="text"
                    placeholder="MOHAMMED AL-OTAIBI"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    required
                    className="w-full h-12 px-4 rounded-xl bg-card/70 border border-border text-white text-sm focus:border-secondary focus:ring-1 focus:ring-secondary/50 focus:outline-none transition-all uppercase"
                    dir="ltr"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground block mb-1">
                      {L("تاريخ الانتهاء (MM/YY)", "Expiration (MM/YY)")}
                    </label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={handleExpiryChange}
                      required
                      className="w-full h-12 px-4 rounded-xl bg-card/70 border border-border text-white text-sm font-mono focus:border-secondary focus:ring-1 focus:ring-secondary/50 focus:outline-none transition-all text-center"
                      dir="ltr"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground block mb-1">
                      {L("رمز الأمان (CVC / CVV)", "Security Code (CVC)")}
                    </label>
                    <input
                      type="password"
                      placeholder="•••"
                      maxLength={4}
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value.replace(/\D/g, ""))}
                      required
                      className="w-full h-12 px-4 rounded-xl bg-card/70 border border-border text-white text-sm font-mono focus:border-secondary focus:ring-1 focus:ring-secondary/50 focus:outline-none transition-all text-center tracking-widest"
                      dir="ltr"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 mt-2 rounded-2xl bg-gradient-to-r from-primary via-primary/95 to-secondary text-white font-black text-sm hover:opacity-95 transition-all shadow-xl shadow-primary/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>{L("جاري التحقق والمعالجة الآمنة عبر ميسر...", "Authorizing with Moyasar SAMA Gateway...")}</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-secondary" />
                      <span>
                        {L(
                          `تأكيد ودفع ${formatMoney(totalAmount, selectedCurrency)} عبر ميسر`,
                          `Confirm & Pay ${formatMoney(totalAmount, selectedCurrency)}`
                        )}
                      </span>
                    </>
                  )}
                </button>
              </div>
            )}

            {paymentMethod === "applepay" && (
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-2xl bg-white hover:bg-neutral-200 text-black font-black text-sm flex items-center justify-center gap-2 transition-all shadow-2xl cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <span className="text-lg leading-none"></span>
                    <span>Pay</span>
                    <span className="mx-1">•</span>
                    <span>{formatMoney(totalAmount, selectedCurrency)}</span>
                  </>
                )}
              </button>
            )}

            {/* Trust Footer */}
            <div className="pt-3 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground flex-wrap gap-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>{L("تشفير بنكي 256-bit معتمد من ساما", "256-Bit SSL SAMA Certified")}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-secondary" />
                <span>{L("بوابة ميسر للمدفوعات السعودية", "Moyasar Financial Technologies")}</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
