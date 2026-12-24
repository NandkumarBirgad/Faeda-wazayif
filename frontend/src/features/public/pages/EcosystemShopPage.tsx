import { useState, useMemo, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ShoppingBag, Plus, Minus, CreditCard, Sparkles, Check, Trash2 } from "lucide-react"
import { motion, AnimatePresence } from "motion/react"
import { FaedaBrandMark, type FaedaSiteBrand } from "@/components/shared/FaedaBrandMark"
import { portalService } from "@/shared/services/portal.service"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"

interface ShopProduct {
  id: string
  site: FaedaSiteBrand
  nameAr: string
  nameEn: string
  descAr: string
  descEn: string
  priceSar: number
  oldPriceSar?: number
  badgeAr: string
  badgeEn: string
}

const SHOP_PRODUCTS: ShopProduct[] = [
  // Seerat Faeda Products (Emerald accent)
  {
    id: "seerat-nfc",
    site: "seerat",
    nameAr: "بطاقة سيرة فائدة الذكية (NFC)",
    nameEn: "Seerat Faeda Smart NFC Card",
    descAr: "شارك سيرتك الذاتية الموثقة بلمسة واحدة على أي جوال.",
    descEn: "Share your verified resume with a single tap on any phone.",
    priceSar: 149,
    oldPriceSar: 199,
    badgeAr: "الأكثر مبيعاً",
    badgeEn: "Best Seller",
  },
  {
    id: "seerat-stand",
    site: "seerat",
    nameAr: "ستاند فائدة الذكي للمكاتب والمعارض",
    nameEn: "Faeda Smart Desk Stand",
    descAr: "مثالي للشركات والجامعات لاستقبال السير الذاتية والابتكارات عبر NFC و QR.",
    descEn: "Ideal for booths & receptions to collect resumes via NFC & QR.",
    priceSar: 299,
    oldPriceSar: 360,
    badgeAr: "للشركات",
    badgeEn: "For Companies",
  },
  {
    id: "seerat-bundle",
    site: "seerat",
    nameAr: "الباقة الهجينة (بطاقة + ستاند)",
    nameEn: "Hybrid Bundle (Card + Stand)",
    descAr: "حل متكامل للهوية المهنية الرقمية مع شحن مجاني.",
    descEn: "Complete smart identity pack with free shipping.",
    priceSar: 399,
    oldPriceSar: 499,
    badgeAr: "وفّر ١٠٠ ر.س",
    badgeEn: "Save 100 SAR",
  },
  // Wazaif / Faeda Jobs Products (Cobalt accent)
  {
    id: "wazayif-team-boost",
    site: "wazayif",
    nameAr: "تعزيز ظهور الفريق (٣٠ يوماً)",
    nameEn: "Team Spotlight Boost (30 days)",
    descAr: "اعرض فريقك في أعلى نتائج استقطاب الشركات داخل وظائف فائدة.",
    descEn: "Feature your team at the top of employer searches on Faeda Jobs.",
    priceSar: 199,
    badgeAr: "للفرق",
    badgeEn: "For Teams",
  },
  {
    id: "wazayif-hiring-pack",
    site: "wazayif",
    nameAr: "حزمة توظيف جماعية (٥ إعلانات)",
    nameEn: "Group Hiring Pack (5 postings)",
    descAr: "انشر ٥ وظائف جماعية مع مطابقة ذكية وتقييم القيمة السوقية.",
    descEn: "Post 5 group jobs with AI matching and market value benchmarks.",
    priceSar: 499,
    badgeAr: "للشركات",
    badgeEn: "Companies",
  },
  // Digital Incubator Products (Sky accent)
  {
    id: "inc-showcase",
    site: "incubator",
    nameAr: "إبراز ابتكار جامعي للمستثمرين",
    nameEn: "University Innovation Showcase",
    descAr: "عرض رسمي للابتكار داخل دليل الجامعات وتنبيه الشركات الشريكة.",
    descEn: "Feature a campus innovation directly to partner companies & investors.",
    priceSar: 349,
    badgeAr: "حاضنة",
    badgeEn: "Incubator",
  },
]

const SITE_ACCENTS: Record<
  FaedaSiteBrand,
  {
    btn: string
    border: string
    badge: string
    glow: string
    labelAr: string
    labelEn: string
  }
> = {
  wazayif: {
    btn: "bg-[#2F6BF0] hover:bg-[#3B7BF6] text-white",
    border: "border-[#2F6BF0]",
    badge: "bg-[#2F6BF0]/20 border-[#2F6BF0]/40 text-[#8FB4FF]",
    glow: "shadow-[0_0_50px_rgba(47,107,240,0.28)]",
    labelAr: "وظائف فائدة",
    labelEn: "Faeda Jobs",
  },
  seerat: {
    btn: "bg-emerald-600 hover:bg-emerald-500 text-white",
    border: "border-emerald-500",
    badge: "bg-emerald-500/20 border-emerald-400/40 text-emerald-300",
    glow: "shadow-[0_0_50px_rgba(16,185,129,0.28)]",
    labelAr: "سيرة فائدة",
    labelEn: "Seerat Faeda",
  },
  incubator: {
    btn: "bg-sky-500 hover:bg-sky-400 text-white",
    border: "border-sky-400",
    badge: "bg-sky-500/20 border-sky-400/40 text-sky-300",
    glow: "shadow-[0_0_50px_rgba(56,189,248,0.28)]",
    labelAr: "حاضنة فائدة",
    labelEn: "Digital Incubator",
  },
}

export function EcosystemShopPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [activeSite, setActiveSite] = useState<FaedaSiteBrand>("seerat")
  const [cart, setCart] = useState<Record<string, number>>({ "seerat-nfc": 1 })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [products, setProducts] = useState<ShopProduct[]>(SHOP_PRODUCTS)

  useEffect(() => {
    portalService
      .getProducts({ active_only: true })
      .then((live) => {
        if (Array.isArray(live) && live.length > 0) {
          setProducts(
            live.map((p) => ({
              id: p.id,
              site: p.site,
              nameAr: p.name_ar,
              nameEn: p.name_en,
              descAr: p.desc_ar,
              descEn: p.desc_en,
              priceSar: p.price_sar,
              oldPriceSar: p.old_price_sar ?? undefined,
              badgeAr: p.badge_ar,
              badgeEn: p.badge_en,
            }))
          )
        }
      })
      .catch(() => {})
  }, [])

  const accent = SITE_ACCENTS[activeSite]
  const visibleProducts = useMemo(
    () => products.filter((p) => p.site === activeSite),
    [products, activeSite]
  )

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({
          product: products.find((p) => p.id === id)!,
          qty,
        }))
        .filter((x) => Boolean(x.product)),
    [cart, products]
  )

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.priceSar * item.qty, 0)
  const vat = Math.round(subtotal * 0.15 * 100) / 100
  const total = Math.round((subtotal + vat) * 100) / 100

  const addToCart = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }))
    toast.success(L("تمت الإضافة إلى السلة", "Added to cart"))
  }

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta
      if (next <= 0) {
        const copy = { ...prev }
        delete copy[id]
        return copy
      }
      return { ...prev, [id]: next }
    })
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8" dir={isRTL ? "rtl" : "ltr"}>
      {/* Unified Header with Dynamic Brand Logo & Colors */}
      <div className={`faeda-card p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 transition-all ${accent.border} ${accent.glow}`}>
        <div className="space-y-3 text-center md:text-start">
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${accent.badge}`}>
            <Sparkles className="w-3.5 h-3.5" />
            {L("متجر منظومة فائدة الموحد", "Unified Faeda Ecosystem Shop")}
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white">
            {L("تسوق منتجات", "Shop")}{" "}
            <span>{language === "ar" ? accent.labelAr : accent.labelEn}</span>
          </h1>
          <p className="text-sm text-[#A9BCDC] max-w-xl">
            {L(
              "لوحة تحكم موحدة وإدارة طلبات واحدة، مع شعار وهوية ولون كل موقع على حدة.",
              "One unified control panel and checkout — each site with its own logo and signature color."
            )}
          </p>

          {/* Site Switcher Pills */}
          <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
            {(["seerat", "wazayif", "incubator"] as FaedaSiteBrand[]).map((s) => {
              const cfg = SITE_ACCENTS[s]
              const selected = activeSite === s
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setActiveSite(s)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                    selected
                      ? `${cfg.btn} ${cfg.border} shadow-lg`
                      : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:text-white"
                  }`}
                >
                  {language === "ar" ? cfg.labelAr : cfg.labelEn}
                </button>
              )
            })}
          </div>
        </div>

        {/* Dynamic Site Brand Card */}
        <motion.div
          key={activeSite}
          initial={{ scale: 0.92, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="shrink-0"
        >
          <FaedaBrandMark site={activeSite} />
        </motion.div>
      </div>

      {/* Main Grid: Products + Cart Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSite}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-5"
            >
              {visibleProducts.map((product) => (
                <div key={product.id} className="faeda-card p-6 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${accent.badge}`}>
                        {language === "ar" ? product.badgeAr : product.badgeEn}
                      </span>
                      <ShoppingBag className="w-4 h-4 text-[#A9BCDC]" />
                    </div>
                    <h2 className="text-base font-black text-white">
                      {language === "ar" ? product.nameAr : product.nameEn}
                    </h2>
                    <p className="text-xs text-[#A9BCDC] leading-relaxed">
                      {language === "ar" ? product.descAr : product.descEn}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#1E3B75] flex items-center justify-between gap-3">
                    <div>
                      <div className="text-2xl font-black text-white">
                        {product.priceSar} <span className="text-xs text-[#A9BCDC]">{L("ر.س", "SAR")}</span>
                      </div>
                      {product.oldPriceSar && (
                        <div className="text-[11px] text-[#7C95BC] line-through">
                          {product.oldPriceSar} {L("ر.س", "SAR")}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(product.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all ${accent.btn}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {L("أضف للسلة", "Add")}
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Cart Summary */}
        <aside className="lg:col-span-4 faeda-card p-6 space-y-5 sticky top-20">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#8FB4FF]" />
              {L("سلة الطلب", "Order Cart")}
            </h2>
            <span className="text-xs font-bold text-[#A9BCDC]">
              {cartItems.reduce((s, i) => s + i.qty, 0)} {L("منتجات", "items")}
            </span>
          </div>

          {cartItems.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#7C95BC] bg-[#091936] rounded-xl border border-[#1E3B75]">
              {L("السلة فارغة — اختر منتجاً للبدء.", "Your cart is empty.")}
            </div>
          ) : (
            <div className="space-y-3">
              {cartItems.map(({ product, qty }) => (
                <div
                  key={product.id}
                  className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-white truncate">
                      {language === "ar" ? product.nameAr : product.nameEn}
                    </div>
                    <div className="text-[11px] text-[#A9BCDC]">
                      {product.priceSar * qty} {L("ر.س", "SAR")}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, -1)}
                      className="w-6 h-6 rounded-md bg-[#0C1F44] border border-[#1E3B75] flex items-center justify-center text-white cursor-pointer"
                    >
                      {qty === 1 ? <Trash2 className="w-3 h-3 text-rose-300" /> : <Minus className="w-3 h-3" />}
                    </button>
                    <span className="w-5 text-center font-bold text-white">{qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(product.id, 1)}
                      className="w-6 h-6 rounded-md bg-[#0C1F44] border border-[#1E3B75] flex items-center justify-center text-white cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#1E3B75] space-y-2 text-xs">
            <div className="flex justify-between text-[#A9BCDC]">
              <span>{L("المجموع الفرعي", "Subtotal")}</span>
              <span className="font-bold text-white">{subtotal.toLocaleString()} {L("ر.س", "SAR")}</span>
            </div>
            <div className="flex justify-between text-[#A9BCDC]">
              <span>{L("ضريبة القيمة المضافة ١٥٪", "VAT (15%)")}</span>
              <span className="font-bold text-white">{vat.toLocaleString()} {L("ر.س", "SAR")}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#1E3B75] text-sm font-black text-white">
              <span>{L("الإجمالي", "Total")}</span>
              <span className="text-amber-300">{total.toLocaleString()} {L("ر.س", "SAR")}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cartItems.length === 0 || isSubmitting}
            onClick={() => {
              setIsSubmitting(true)
              portalService
                .createShopOrder({
                  site: activeSite,
                  items: cartItems.map((i) => ({ id: i.product.id, qty: i.qty, price_sar: i.product.priceSar })),
                  subtotal_sar: subtotal,
                  vat_sar: vat,
                  total_sar: total,
                })
                .catch(() => {})
                .finally(() => {
                  setIsSubmitting(false)
                  toast.success(L("تم حفظ الطلب — جارٍ الانتقال للدفع", "Order saved — redirecting to checkout"))
                  navigate("/plans")
                })
            }}
            className={`w-full py-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 ${accent.btn}`}
          >
            <CreditCard className="w-4 h-4" />
            {isSubmitting ? L("جارٍ حفظ الطلب...", "Saving order...") : L("إتمام الطلب والدفع", "Proceed to Checkout")}
          </button>

          <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 justify-center">
            <Check className="w-3.5 h-3.5" />
            {L("يدار بالكامل من لوحة الإدارة الموحدة", "Managed from the unified Admin Panel")}
          </div>
        </aside>
      </div>
    </div>
  )
}
