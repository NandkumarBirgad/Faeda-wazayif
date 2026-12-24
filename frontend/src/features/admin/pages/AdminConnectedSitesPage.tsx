import { useState, useEffect } from "react"
import { Globe, Plus, Trash2, ExternalLink, Save, CheckCircle2, Loader2 } from "lucide-react"
import { FaedaBrandMark, type FaedaSiteBrand } from "@/components/shared/FaedaBrandMark"
import { portalService } from "@/shared/services/portal.service"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"

interface ConnectedSite {
  id: string
  brand_key: FaedaSiteBrand
  name_ar: string
  name_en: string
  url: string
  is_active: boolean
}

export function AdminConnectedSitesPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [sites, setSites] = useState<ConnectedSite[]>([])
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [newSite, setNewSite] = useState({
    brand_key: "seerat" as FaedaSiteBrand,
    name_ar: "",
    name_en: "",
    url: "https://",
  })

  const loadSites = () => {
    setLoading(true)
    portalService
      .getConnectedSites()
      .then((data) => setSites(data))
      .catch(() => toast.error(L("تعذر تحميل المواقع المرتبطة", "Failed to load connected sites")))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadSites()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSite.name_ar.trim() && !newSite.name_en.trim()) {
      toast.error(L("يرجى إدخال اسم الموقع", "Please enter site name"))
      return
    }
    try {
      const res = await portalService.createConnectedSite({ ...newSite, is_active: true })
      if (res?.sites) setSites(res.sites)
      setNewSite({ brand_key: "seerat", name_ar: "", name_en: "", url: "https://" })
      toast.success(L("تم إضافة الموقع وربطه بالمنصة", "Site added and linked"))
    } catch (err: any) {
      toast.error(err?.response?.data?.error || L("تعذر إضافة الموقع", "Failed to add site"))
    }
  }

  const handleSave = async (site: ConnectedSite) => {
    setSavingId(site.id)
    try {
      const res = await portalService.updateConnectedSite(site.id, {
        name_ar: site.name_ar,
        name_en: site.name_en,
        url: site.url,
        brand_key: site.brand_key,
        is_active: site.is_active,
      })
      if (res?.sites) setSites(res.sites)
      toast.success(L("تم حفظ الرابط والاسم بنجاح", "Site name & link saved"))
    } catch (err: any) {
      toast.error(err?.response?.data?.error || L("تعذر حفظ التعديلات", "Failed to save changes"))
    } finally {
      setSavingId(null)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await portalService.deleteConnectedSite(id)
      if (res?.sites) setSites(res.sites)
      toast.success(L("تم حذف الموقع", "Site removed"))
    } catch {
      toast.error(L("تعذر حذف الموقع", "Failed to delete site"))
    }
  }

  const updateLocal = (id: string, patch: Partial<ConnectedSite>) => {
    setSites((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2F6BF0]/15 border border-[#2F6BF0]/40 text-xs font-bold text-[#8FB4FF] mb-2">
          <Globe className="w-3.5 h-3.5" />
          {L("الربط بين مواقع منظومة فائدة", "Cross-Site Ecosystem Linking")}
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          {L("إدارة المواقع المرتبطة", "Connected Sites Manager")}
        </h1>
        <p className="text-sm text-[#A9BCDC] mt-1">
          {L(
            "تحكم في رابط كل موقع والاسم الظاهر للعميل في القائمة العليا والمبدّل.",
            "Control each linked site's live URL and display name shown to users in the navigation."
          )}
        </p>
      </div>

      {/* Add New Site Form */}
      <form onSubmit={handleCreate} className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">
          {L("إضافة موقع مرتبط جديد", "Add Connected Site")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder={L("الاسم بالعربية", "Arabic Name")}
            value={newSite.name_ar}
            onChange={(e) => setNewSite({ ...newSite, name_ar: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
          />
          <input
            type="text"
            placeholder={L("الاسم بالإنجليزية", "English Name")}
            value={newSite.name_en}
            onChange={(e) => setNewSite({ ...newSite, name_en: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
          />
          <input
            type="text"
            placeholder="https://example.com"
            value={newSite.url}
            onChange={(e) => setNewSite({ ...newSite, url: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
          />
          <select
            value={newSite.brand_key}
            onChange={(e) => setNewSite({ ...newSite, brand_key: e.target.value as FaedaSiteBrand })}
            className="px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
          >
            <option value="wazayif">{L("وظائف فائدة (أزرق)", "Wazaif (Cobalt)")}</option>
            <option value="seerat">{L("سيرة فائدة (أخضر)", "Seerat (Emerald)")}</option>
            <option value="incubator">{L("الحاضنة الرقمية (سماوي)", "Incubator (Sky)")}</option>
          </select>
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl faeda-btn-primary text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {L("إضافة الموقع", "Add Site")}
        </button>
      </form>

      {/* Existing Connected Sites List */}
      {loading ? (
        <div className="faeda-card p-10 flex items-center justify-center gap-2 text-sm text-[#A9BCDC]">
          <Loader2 className="w-4 h-4 animate-spin" />
          {L("جارٍ التحميل...", "Loading sites...")}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {sites.map((site) => (
            <div key={site.id} className="faeda-card p-5 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4 shrink-0">
                  <FaedaBrandMark compact site={site.brand_key} />
                  <div>
                    <div className="text-sm font-black text-white">
                      {language === "ar" ? site.name_ar : site.name_en}
                    </div>
                    <a
                      href={site.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#8FB4FF] hover:underline inline-flex items-center gap-1"
                    >
                      {site.url}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateLocal(site.id, { is_active: !site.is_active })}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border inline-flex items-center gap-1 cursor-pointer ${
                      site.is_active
                        ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                        : "bg-slate-800 border-white/15 text-slate-400"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {site.is_active ? L("ظاهر للعملاء", "Visible") : L("مخفي", "Hidden")}
                  </button>
                  <button
                    type="button"
                    disabled={savingId === site.id}
                    onClick={() => handleSave(site)}
                    className="px-4 py-1.5 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingId === site.id ? L("حفظ...", "Saving...") : L("حفظ", "Save")}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(site.id)}
                    className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                    title={L("حذف", "Delete")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-3 border-t border-[#1E3B75]/60">
                <div>
                  <label className="block text-[10px] font-bold text-[#7C95BC] mb-1">
                    {L("الاسم الظاهر (عربي)", "Display Name (AR)")}
                  </label>
                  <input
                    type="text"
                    value={site.name_ar}
                    onChange={(e) => updateLocal(site.id, { name_ar: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#7C95BC] mb-1">
                    {L("الاسم الظاهر (إنجليزي)", "Display Name (EN)")}
                  </label>
                  <input
                    type="text"
                    value={site.name_en}
                    onChange={(e) => updateLocal(site.id, { name_en: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#7C95BC] mb-1">
                    {L("رابط الموقع (URL)", "Site URL")}
                  </label>
                  <input
                    type="text"
                    value={site.url}
                    onChange={(e) => updateLocal(site.id, { url: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#7C95BC] mb-1">
                    {L("الهوية واللون", "Brand Theme")}
                  </label>
                  <select
                    value={site.brand_key}
                    onChange={(e) => updateLocal(site.id, { brand_key: e.target.value as FaedaSiteBrand })}
                    className="w-full px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white"
                  >
                    <option value="wazayif">{L("وظائف فائدة (أزرق)", "Wazaif (Cobalt)")}</option>
                    <option value="seerat">{L("سيرة فائدة (أخضر)", "Seerat (Emerald)")}</option>
                    <option value="incubator">{L("الحاضنة الرقمية (سماوي)", "Incubator (Sky)")}</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
