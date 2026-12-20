import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  Eye,
  Pencil,
  ShieldCheck,
  X,
  Send,
  CheckCircle2,
  ArrowRight,
  LayoutDashboard,
  Lock,
} from "lucide-react"
import { useSitePreviewStore } from "@/store/sitePreview.store"
import { apiClient } from "@/lib/api-client"
import { ROUTES } from "@/config/routes"
import toast from "react-hot-toast"

const PREVIEW_PAGES = [
  { to: "/", label: "الرئيسية" },
  { to: "/posts", label: "الشبكة المهنية" },
  { to: "/universities", label: "الجامعات" },
  { to: "/companies", label: "الشركات" },
  { to: "/jobs", label: "الوظائف" },
  { to: "/about", label: "من نحن" },
]

export function LiveSitePreviewOverlay() {
  const location = useLocation()
  const navigate = useNavigate()
  const {
    isPreviewMode,
    viewAsVisitor,
    previewContext,
    activeEditTarget,
    setPreviewMode,
    setViewAsVisitor,
    openEditTarget,
    loadOverrides,
    loadPreviewContext,
  } = useSitePreviewStore()

  const [newTextAr, setNewTextAr] = useState("")
  const [newTextEn, setNewTextEn] = useState("")
  const [ctaLink, setCtaLink] = useState("")
  const [reason, setReason] = useState("")
  const [submitting, setSubmitting] = useState(false)

  // Always load live CMS overrides for visitors AND admins
  useEffect(() => {
    loadOverrides()
    loadPreviewContext()
  }, [loadOverrides, loadPreviewContext])

  // Activate preview mode cleanly if URL has ?preview=cms and user is an authorized admin/dept
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get("preview") === "cms") {
      loadPreviewContext(true).then((ctx) => {
        if (ctx.authorized && ctx.can_preview) {
          setPreviewMode(true)
        } else {
          toast.error("وضع المعاينة والتعديل مخصص للإدارة والأقسام المصرح لها فقط.")
        }
      })
    }
  }, [location.search, loadPreviewContext, setPreviewMode])

  // Sync drawer inputs when user clicks an editable element on the page
  useEffect(() => {
    if (activeEditTarget) {
      setNewTextAr(activeEditTarget.currentAr || "")
      setNewTextEn(activeEditTarget.currentEn || "")
      setCtaLink(activeEditTarget.ctaLink || "")
      setReason("")
    }
  }, [activeEditTarget])

  const handleSubmit = async (publishMode: "auto" | "approval") => {
    if (!activeEditTarget || !newTextAr.trim()) {
      toast.error("أدخل النص الجديد قبل الحفظ")
      return
    }
    setSubmitting(true)
    try {
      const res = await apiClient.post<{
        success: boolean
        published_immediately: boolean
        message: string
      }>("/api/v1/cms/propose-or-publish", {
        page_key: activeEditTarget.pageKey,
        section_key: activeEditTarget.sectionKey,
        title: `تعديل "${activeEditTarget.label}" في صفحة ${activeEditTarget.pageKey}`,
        old_text_ar: activeEditTarget.currentAr,
        new_text_ar: newTextAr.trim(),
        old_text_en: activeEditTarget.currentEn || "",
        new_text_en: newTextEn.trim() || activeEditTarget.currentEn || "",
        cta_link: ctaLink.trim(),
        reason: reason.trim() || "تحديث محتوى الصفحة من المعاينة المباشرة",
        publish_mode: publishMode,
      })
      if (res.data?.success) {
        if (res.data.published_immediately) {
          await loadOverrides(true)
          toast.success("تم نشر التعديل مباشرة على الموقع!")
        } else {
          toast.success("تم إرسال التعديل للاعتماد (قبل / بعد) في صفحة الصلاحيات والموافقات!")
        }
        openEditTarget(null)
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "ليس لديك صلاحية تعديل محتوى الموقع")
    } finally {
      setSubmitting(false)
    }
  }

  if (!isPreviewMode || !previewContext.authorized) return null

  return (
    <>
      {/* ── Top Floating Admin / Department Preview Toolbar ── */}
      <div
        className="sticky top-[68px] z-40 w-full border-b border-[#2F6BF0]/60 bg-[#0A1D42]/95 backdrop-blur-xl px-3 sm:px-6 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
        dir="rtl"
      >
        <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2F6BF0] text-white font-extrabold">
              <Eye className="w-3.5 h-3.5" />
              <span>معاينة الإدارة: {previewContext.role_label || "الإدارة"} ({previewContext.admin_name})</span>
            </span>

            {previewContext.can_propose_edit ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] font-bold text-[11px]">
                <Pencil className="w-3 h-3" />
                <span>
                  {previewContext.can_publish_direct
                    ? "اضغط على أي قسم للتعديل والنشر المباشر"
                    : "اضغط على أي قسم للتعديل وإرسال للاعتماد"}
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-[11px]">
                <Lock className="w-3 h-3" />
                <span>وضع قراءة فقط · قسمك لا يملك صلاحية تعديل المحتوى</span>
              </span>
            )}
          </div>

          {/* Page Jump Pills */}
          <div className="flex flex-wrap items-center gap-1">
            {PREVIEW_PAGES.map((pg) => {
              const active = location.pathname === pg.to
              return (
                <Link
                  key={pg.to}
                  to={pg.to}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                    active
                      ? "bg-white text-[#061329]"
                      : "bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
                  }`}
                >
                  {pg.label}
                </Link>
              )
            })}
          </div>

          {/* Preview Actions */}
          <div className="flex items-center gap-2">
            {previewContext.can_propose_edit && (
              <button
                type="button"
                onClick={() => setViewAsVisitor(!viewAsVisitor)}
                className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer transition-all ${
                  viewAsVisitor
                    ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                    : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
                }`}
              >
                {viewAsVisitor ? "إعادة تفعيل علامات التعديل" : "معاينة كزائر"}
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate(ROUTES.ADMIN.APPROVALS)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#8FB4FF] font-bold cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>الموافقات</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(ROUTES.ADMIN.MARKETING)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-white font-bold cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span>لوحة الإدارة</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreviewMode(false)
                if (location.search.includes("preview=cms")) {
                  navigate(location.pathname, { replace: true })
                }
              }}
              className="p-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
              title="إغلاق وضع المعاينة"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Click-to-Edit Content Modal ("محرر المحتوى المباشر") ── */}
      {activeEditTarget && (
        <div
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => openEditTarget(null)}
          dir="rtl"
        >
          <div
            className="w-full max-w-xl rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-6 shadow-2xl space-y-4 text-start"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1E3B75] pb-3">
              <div>
                <div className="text-[11px] font-bold text-[#8FB4FF]">
                  صفحة: {activeEditTarget.pageKey} · القسم: {activeEditTarget.sectionKey}
                </div>
                <h3 className="text-lg font-black text-white mt-0.5">تعديل مباشر: {activeEditTarget.label}</h3>
              </div>
              <button
                type="button"
                onClick={() => openEditTarget(null)}
                className="p-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Before vs After Diff Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-3 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded bg-slate-700/60 text-slate-300 text-[10px] font-bold">قبل (المنشور حالياً)</span>
                <p className="text-[#A9BCDC] leading-relaxed">{activeEditTarget.currentAr}</p>
              </div>
              <div className="rounded-2xl border border-[#2F6BF0]/50 bg-[#102652] p-3 space-y-1">
                <span className="inline-block px-2 py-0.5 rounded bg-[#2F6BF0] text-white text-[10px] font-bold">بعد (التعديل المقترح)</span>
                <p className="text-white font-bold leading-relaxed">{newTextAr || "—"}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#D7E3F8] mb-1">النص الجديد (بالعربية) *</label>
                <textarea
                  rows={3}
                  value={newTextAr}
                  onChange={(e) => setNewTextAr(e.target.value)}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] p-3 text-white focus:border-[#2F6BF0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#D7E3F8] mb-1">النص باللغة الإنجليزية (اختياري)</label>
                <input
                  type="text"
                  value={newTextEn}
                  onChange={(e) => setNewTextEn(e.target.value)}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-white focus:border-[#2F6BF0] focus:outline-none"
                />
              </div>

              {activeEditTarget.ctaLink !== undefined && (
                <div>
                  <label className="block font-bold text-[#D7E3F8] mb-1">الرابط المستهدف (اختياري)</label>
                  <input
                    type="text"
                    value={ctaLink}
                    onChange={(e) => setCtaLink(e.target.value)}
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-white font-mono focus:border-[#2F6BF0] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-[#D7E3F8] mb-1">سبب التعديل / التوضيح للمراجعة</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="مثال: تحديث رسالة الصفحة لتوضيح مزايا الشبكة المهنية..."
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-white focus:border-[#2F6BF0] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#1E3B75]">
              {previewContext.can_publish_direct ? (
                <>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit("approval")}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>إرسال للاعتماد (Maker-Checker)</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSubmit("auto")}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-xs font-extrabold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{submitting ? "جاري النشر..." : "نشر مباشر على الموقع"}</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmit("approval")}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-xs font-extrabold text-white cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>{submitting ? "جاري الإرسال..." : "إرسال للاعتماد والموافقة"}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
