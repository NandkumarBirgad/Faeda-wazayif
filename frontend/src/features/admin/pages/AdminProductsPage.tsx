import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { Package, Plus, Trash2, Save, CheckCircle2, Loader2, ExternalLink } from "lucide-react"
import { FaedaBrandMark, type FaedaSiteBrand } from "@/components/shared/FaedaBrandMark"
import { portalService } from "@/shared/services/portal.service"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface PortalProduct {
  id: string
  site: FaedaSiteBrand
  name_ar: string
  name_en: string
  desc_ar: string
  desc_en: string
  price_sar: number
  old_price_sar: number | null
  badge_ar: string
  badge_en: string
  is_active: boolean
}

export function AdminProductsPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [products, setProducts] = useState<PortalProduct[]>([])
  const [siteFilter, setSiteFilter] = useState<"all" | FaedaSiteBrand>("all")
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [newProd, setNewProd] = useState({
    site: "seerat" as FaedaSiteBrand,
    name_ar: "",
    name_en: "",
    desc_ar: "",
    desc_en: "",
    price_sar: "",
    old_price_sar: "",
    badge_ar: "جديد",
    badge_en: "New",
  })

  useEffect(() => {
    portalService
      .getProducts()
      .then((data) => setProducts(data))
      .catch(() => toast.error(L("تعذر تحميل المنتجات", "Failed to load products")))
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProd.name_ar.trim() && !newProd.name_en.trim()) {
      toast.error(L("يرجى إدخال اسم المنتج", "Please enter product name"))
      return
    }
    try {
      const res = await portalService.createProduct({
        ...newProd,
        price_sar: Number(newProd.price_sar),
        old_price_sar: newProd.old_price_sar ? Number(newProd.old_price_sar) : null,
        is_active: true,
      })
      if (res?.products) setProducts(res.products)
      setNewProd({
        site: "seerat",
        name_ar: "",
        name_en: "",
        desc_ar: "",
        desc_en: "",
        price_sar: "",
        old_price_sar: "",
        badge_ar: "جديد",
        badge_en: "New",
      })
      toast.success(L("تم إضافة المنتج ويظهر الآن مباشرة في المتجر", "Product added and live on /shop"))
    } catch (err: any) {
      toast.error(err?.response?.data?.error || L("تعذر إضافة المنتج", "Failed to add product"))
    }
  }

  const handleSave = async (prod: PortalProduct) => {
    setSavingId(prod.id)
    try {
      const res = await portalService.updateProduct(prod.id, { ...prod })
      if (res?.products) setProducts(res.products)
      toast.success(L("تم حفظ تعديلات المنتج", "Product saved"))
    } catch (err: any) {
      toast.error(err?.response?.data?.error || L("تعذر حفظ التعديلات", "Failed to save"))
    } finally {
      setSavingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await portalService.deleteProduct(id)
      if (res?.products) setProducts(res.products)
      toast.success(L("تم حذف المنتج", "Product deleted"))
    } catch {
      toast.error(L("تعذر حذف المنتج", "Failed to delete"))
    }
  }

  const patchLocal = (id: string, patch: Partial<PortalProduct>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  const visible = siteFilter === "all" ? products : products.filter((p) => p.site === siteFilter)

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-300 mb-2">
            <Package className="w-3.5 h-3.5" />
            {L("إدارة منتجات منظومة فائدة الموحدة", "Unified Products Catalog")}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {L("إدارة المنتجات والمتجر", "Products Manager")}
          </h1>
          <p className="text-sm text-[#A9BCDC] mt-1">
            {L(
              "أضف أو عدّل منتجات سيرة فائدة ووظائف فائدة والحاضنة — وتظهر مباشرة في /shop.",
              "Add or edit Seerat, Wazaif & Incubator products — synced live to /shop."
            )}
          </p>
        </div>
        <Link
          to="/shop"
          className="px-4 py-2.5 rounded-xl faeda-btn-primary text-xs font-extrabold inline-flex items-center gap-1.5 self-start"
        >
          <span>{L("عرض المتجر المباشر", "View Live Shop")}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Add New Product Form */}
      <form onSubmit={handleCreate} className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">
          {L("إضافة منتج جديد", "Add New Product")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder={L("اسم المنتج (عربي)", "Name (AR)")}
            value={newProd.name_ar}
            onChange={(e) => setNewProd({ ...newProd, name_ar: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
          />
          <input
            type="text"
            placeholder={L("اسم المنتج (إنجليزي)", "Name (EN)")}
            value={newProd.name_en}
            onChange={(e) => setNewProd({ ...newProd, name_en: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
          />
          <input
            type="number"
            required
            placeholder={L("السعر (ر.س)", "Price (SAR)")}
            value={newProd.price_sar}
            onChange={(e) => setNewProd({ ...newProd, price_sar: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
          />
          <select
            value={newProd.site}
            onChange={(e) => setNewProd({ ...newProd, site: e.target.value as FaedaSiteBrand })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
          >
            <option value="seerat">{L("سيرة فائدة", "Seerat Faeda")}</option>
            <option value="wazayif">{L("وظائف فائدة", "Faeda Jobs")}</option>
            <option value="incubator">{L("حاضنة فائدة", "Digital Incubator")}</option>
          </select>
          <input
            type="text"
            placeholder={L("وصف مختصر (عربي)", "Description (AR)")}
            value={newProd.desc_ar}
            onChange={(e) => setNewProd({ ...newProd, desc_ar: e.target.value })}
            className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
          />
          <input
            type="number"
            placeholder={L("السعر القديم (اختياري)", "Old Price (optional)")}
            value={newProd.old_price_sar}
            onChange={(e) => setNewProd({ ...newProd, old_price_sar: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
          />
          <input
            type="text"
            placeholder={L("شارة (مثال: الأكثر مبيعاً)", "Badge (e.g. Best Seller)")}
            value={newProd.badge_ar}
            onChange={(e) => setNewProd({ ...newProd, badge_ar: e.target.value, badge_en: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl faeda-btn-primary text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {L("إضافة المنتج", "Add Product")}
        </button>
      </form>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "all" as const, label: L("الكل", "All") },
          { id: "seerat" as const, label: L("سيرة فائدة", "Seerat Faeda") },
          { id: "wazayif" as const, label: L("وظائف فائدة", "Faeda Jobs") },
          { id: "incubator" as const, label: L("الحاضنة الرقمية", "Incubator") },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSiteFilter(t.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
              siteFilter === t.id
                ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Products List */}
      {loading ? (
        <div className="faeda-card p-10 flex items-center justify-center gap-2 text-sm text-[#A9BCDC]">
          <Loader2 className="w-4 h-4 animate-spin" />
          {L("جارٍ تحميل المنتجات...", "Loading products...")}
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((prod) => (
            <div key={prod.id} className="faeda-card p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <FaedaBrandMark compact site={prod.site} />
                  <div>
                    <div className="text-sm font-black text-white">
                      {language === "ar" ? prod.name_ar : prod.name_en}
                    </div>
                    <div className="text-xs text-[#8FB4FF] font-bold">
                      {prod.price_sar} {L("ر.س", "SAR")}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => patchLocal(prod.id, { is_active: !prod.is_active })}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer ${
                      prod.is_active
                        ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                        : "bg-slate-800 border-white/15 text-slate-400"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {prod.is_active ? L("ظاهر", "Live") : L("مخفي", "Hidden")}
                  </button>
                  <button
                    type="button"
                    disabled={savingId === prod.id}
                    onClick={() => handleSave(prod)}
                    className="px-4 py-1.5 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingId === prod.id ? L("حفظ...", "Saving...") : L("حفظ", "Save")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(prod.id)}
                    className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-3 border-t border-[#1E3B75]/60">
                <input
                  type="text"
                  value={prod.name_ar}
                  onChange={(e) => patchLocal(prod.id, { name_ar: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
                  placeholder="Name AR"
                />
                <input
                  type="text"
                  value={prod.name_en}
                  onChange={(e) => patchLocal(prod.id, { name_en: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
                  placeholder="Name EN"
                />
                <input
                  type="number"
                  value={prod.price_sar}
                  onChange={(e) => patchLocal(prod.id, { price_sar: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
                  placeholder="Price SAR"
                />
                <select
                  value={prod.site}
                  onChange={(e) => patchLocal(prod.id, { site: e.target.value as FaedaSiteBrand })}
                  className="px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
                >
                  <option value="seerat">{L("سيرة فائدة", "Seerat Faeda")}</option>
                  <option value="wazayif">{L("وظائف فائدة", "Faeda Jobs")}</option>
                  <option value="incubator">{L("الحاضنة", "Incubator")}</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
      <ContinueJourneyStrip
        items={[
          {
            title: "المالية والمحاسبة",
            description: "القيود والفواتير ومتابعة الإيرادات",
            to: "/admin/finance",
            accent: "cobalt",
          },
          {
            title: "استوديو التسويق",
            description: "تحرير محتوى الحملات والصفحات",
            to: "/admin/marketing",
            accent: "sky",
          },
          {
            title: "الباقات العامة",
            description: "معاينة صفحة الباقات والدفع للعميل",
            to: "/plans",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
