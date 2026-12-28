/**
 * features/admin/pages/AdminContentEditorPage.tsx
 *
 * Screen #75 — Content Editor (/admin/content-editor and /admin/marketing?tab=content)
 * Rebuilt to match PDF page 79 ("محرر المحتوى"):
 *   - Clean header: breadcrumb, title, subtitle, استوديو التصميم + إرسال للاعتماد
 *   - 4-step workflow stepper: ١ مسودة -> ٢ مراجعة -> ٣ موافقة -> ٤ منشور
 *   - Right 8/12: الصفحة الرئيسية • قسم البطل (editable blocks w/ live char counter + + إضافة كتلة)
 *     + قبل وبعد side-by-side preview
 *   - Left 4/12: طلب الاعتماد (التوضيح + إرسال للاعتماد), ملاحظات المراجعة, المحتوى المنشور (مباشر)
 *   - Real API wired to /api/v1/cms/blocks (GET / POST / PUT)
 *   - Demo seed strictly gated behind import.meta.env.DEV && ?demo=1
 */
import React, { useState, useEffect, useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Send, Plus, Loader2 } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import {
  CONTENT_EDITOR_DEMO_BLOCKS,
  CONTENT_EDITOR_DEMO_DIFF,
  type ContentBlockDraft,
} from "@/mocks/contentEditorDemo"
import toast from "react-hot-toast"

interface CmsBlockRow {
  id: number
  page_key: string
  section_key: string
  target_group: string
  icon_name?: string
  badge_ar?: string
  title_ar: string
  body_ar: string
  cta_text_ar: string
  cta_link?: string
  display_order?: number
  is_active: boolean
  updated_by?: string
  updated_at?: string
}

const WORKFLOW_STEPS = [
  { num: 1, label: "مسودة" },
  { num: 2, label: "مراجعة" },
  { num: 3, label: "موافقة" },
  { num: 4, label: "منشور" },
]

export const AdminContentEditorPage: React.FC = () => {
  const { isRTL } = useTranslation()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const [step, setStep] = useState<number>(1)
  const [explanation, setExplanation] = useState("")
  const [demoNotes, setDemoNotes] = useState<Array<{ id: string; text: string; time: string }>>([])
  const [blocks, setBlocks] = useState<ContentBlockDraft[]>(
    useDemoMode ? CONTENT_EDITOR_DEMO_BLOCKS : []
  )
  const [selectedRealBlockId, setSelectedRealBlockId] = useState<number | null>(null)
  const [originalSnapshot, setOriginalSnapshot] = useState<{ title: string; body: string; cta: string }>({
    title: "",
    body: "",
    cta: "",
  })

  const fmtDigits = (v: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(v) : String(v ?? "")

  const { data: cmsData, isLoading, isError } = useQuery({
    queryKey: ["admin", "cms", "blocks", "content-editor"],
    queryFn: async () => {
      const res = await apiClient.get<{ success: boolean; blocks: CmsBlockRow[] }>(
        "/api/v1/cms/blocks?include_inactive=true"
      )
      return res.data
    },
    enabled: !useDemoMode,
  })

  const { data: proposalsData } = useQuery({
    queryKey: ["admin", "cms", "proposals"],
    queryFn: async () => {
      const res = await apiClient.get<{
        success: boolean
        proposals: Array<{
          id: number
          page_key: string
          section_key: string
          title: string
          status: string
          reason: string
          review_note?: string
          proposed_by?: string
          created_at?: string
        }>
      }>("/api/v1/cms/proposals")
      return res.data
    },
    enabled: !useDemoMode,
  })

  const realProposals = proposalsData?.proposals || []

  const cmsBlocks = cmsData?.blocks || []

  const activeRealBlock = useMemo(() => {
    if (useDemoMode || cmsBlocks.length === 0) return null
    if (selectedRealBlockId) {
      const match = cmsBlocks.find((b) => b.id === selectedRealBlockId)
      if (match) return match
    }
    return cmsBlocks.find((b) => b.page_key === "home") || cmsBlocks[0]
  }, [useDemoMode, cmsBlocks, selectedRealBlockId])

  useEffect(() => {
    if (useDemoMode) {
      setBlocks(CONTENT_EDITOR_DEMO_BLOCKS)
      return
    }
    if (activeRealBlock) {
      setOriginalSnapshot({
        title: activeRealBlock.title_ar || "",
        body: activeRealBlock.body_ar || "",
        cta: activeRealBlock.cta_text_ar || "",
      })
      setBlocks([
        {
          id: "hero-title",
          tag: "العنوان",
          value: activeRealBlock.title_ar || "",
          beforeValue: activeRealBlock.title_ar || "",
        },
        {
          id: "hero-desc",
          tag: "الوصف",
          value: activeRealBlock.body_ar || "",
          beforeValue: activeRealBlock.body_ar || "",
        },
        {
          id: "hero-cta",
          tag: "الزر",
          value: activeRealBlock.cta_text_ar || "",
          beforeValue: activeRealBlock.cta_text_ar || "",
        },
      ])
    }
  }, [useDemoMode, activeRealBlock?.id])

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!activeRealBlock) return null
      const titleVal = blocks.find((b) => b.id === "hero-title")?.value ?? activeRealBlock.title_ar
      const ctaVal = blocks.find((b) => b.id === "hero-cta")?.value ?? activeRealBlock.cta_text_ar
      // Always submit as a PENDING proposal — NEVER mutates site_page_blocks directly!
      const res = await apiClient.post("/api/v1/cms/propose-or-publish", {
        page_key: activeRealBlock.page_key,
        section_key: activeRealBlock.section_key,
        target_group: activeRealBlock.target_group || "all",
        proposal_type: "edit_copy",
        publish_mode: "approval",
        title: `تعديل ${activeRealBlock.section_key} في صفحة ${activeRealBlock.page_key}`,
        old_text_ar: originalSnapshot.title,
        new_text_ar: titleVal,
        cta_text_ar: ctaVal,
        cta_link: activeRealBlock.cta_link || "",
        reason: explanation.trim() || "اقتراح تعديل نص من محرر المحتوى (بانتظار الاعتماد)",
      })
      return res.data
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "cms", "proposals"] })
      setStep(2)
      setExplanation("")
      toast.success(
        data?.message || "تم إرسال اقتراح التعديل للاعتماد دون تغيير الموقع العام."
      )
    },
    onError: () => toast.error("تعذر إرسال الاقتراح — يرجى التأكد من تسجيل الدخول كمدير"),
  })

  const handleBlockChange = (id: string, val: string) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, value: val } : b)))
  }

  const handleAddBlock = () => {
    if (!useDemoMode) {
      toast.error("إضافة كتلة جديدة معطلة في الوضع الفعلي لمنع النشر المباشر على الموقع.")
      return
    }
    setBlocks((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        tag: "كتلة",
        value: "نص إضافي قابل للتحرير",
        beforeValue: "",
      },
    ])
    toast.success("تمت إضافة كتلة في وضع العرض")
  }

  const handleSubmitForApproval = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (useDemoMode) {
      setStep(2)
      const noteText = explanation.trim() || "تم إرسال التعديلات للاعتماد (وضع العرض)."
      setDemoNotes((prev) => [
        { id: `n-${Date.now()}`, text: noteText, time: "الآن" },
        ...prev,
      ])
      setExplanation("")
      toast.success("تم إرسال الطلب للاعتماد (وضع العرض)")
      return
    }
    if (!activeRealBlock) {
      toast.error("لا توجد كتلة محتوى محددة لإنشاء اقتراح")
      return
    }
    saveMutation.mutate()
  }

  const pendingForActive = useMemo(() => {
    if (useDemoMode || !activeRealBlock) return false
    return realProposals.some(
      (p) =>
        p.page_key === activeRealBlock.page_key &&
        p.section_key === activeRealBlock.section_key &&
        p.status === "pending"
    )
  }, [useDemoMode, activeRealBlock, realProposals])

  useEffect(() => {
    if (!useDemoMode && pendingForActive) {
      setStep(2)
    }
  }, [useDemoMode, pendingForActive])

  const titleBlock = blocks.find((b) => b.id === "hero-title")
  const beforePreview = useDemoMode
    ? CONTENT_EDITOR_DEMO_DIFF.before
    : originalSnapshot.title || "لا يوجد نص سابق."
  const afterPreview = useDemoMode
    ? CONTENT_EDITOR_DEMO_DIFF.after
    : titleBlock?.value || "لا يوجد نص جديد."

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Clean Header matching PDF Page 79 ── */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
            <Link to="/admin/tasks" className="hover:text-white transition-colors">
              الأقسام
            </Link>
            <span>/</span>
            <span className="text-[#D7E3F8]">التسويق • المحتوى</span>
          </div>
          <h1 className="text-3xl sm:text-[34px] font-black text-white tracking-tight leading-tight">
            محرر المحتوى
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">
            يكتب كاتب المحتوى نصوص الموقع هنا ويرسلها للاعتماد مع التوضيح
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/admin/marketing"
            className="inline-flex items-center gap-2 rounded-xl border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
          >
            استوديو التصميم
          </Link>
          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={() => handleSubmitForApproval()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] disabled:opacity-50 transition-all cursor-pointer"
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>إرسال للاعتماد</span>
          </button>
        </div>
      </div>

      {/* ── 4-Step Approval Workflow Stepper matching PDF Page 79 ── */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 px-6 py-4">
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          {WORKFLOW_STEPS.map((s, idx) => {
            const active = step >= s.num
            return (
              <React.Fragment key={s.num}>
                <button
                  type="button"
                  onClick={() => setStep(s.num)}
                  className="flex items-center gap-2.5 shrink-0 cursor-pointer"
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                      active
                        ? "bg-[#2F6BF0] text-white shadow-[0_4px_14px_rgba(47,107,240,0.5)]"
                        : "border border-[#244482] bg-[#091936] text-[#A9BCDC]"
                    }`}
                  >
                    {fmtDigits(s.num)}
                  </span>
                  <span className={`text-xs font-bold ${active ? "text-white" : "text-[#A9BCDC]"}`}>
                    {s.label}
                  </span>
                </button>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <div className="flex-1 h-px bg-[#1E3B75] min-w-[24px]" />
                )}
              </React.Fragment>
            )
          })}
        </div>
      </div>

      {!useDemoMode && isError && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs font-semibold text-rose-200">
          تعذر تحميل كتل محتوى الموقع من الخادم. يرجى التأكد من تسجيل الدخول كمدير ثم إعادة المحاولة.
        </div>
      )}

      {/* ── Main 2-Column Grid matching PDF Page 79 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Right (Wider 8/12): Editable Blocks + Before/After */}
        <div className="lg:col-span-8 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">
                  {useDemoMode
                    ? "الصفحة الرئيسية • قسم البطل"
                    : `${activeRealBlock?.page_key === "home" ? "الصفحة الرئيسية" : activeRealBlock?.page_key || "الموقع"} • ${activeRealBlock?.section_key || "كتلة"}`}
                </h2>
              </div>

              {!useDemoMode && cmsBlocks.length > 1 && (
                <select
                  value={activeRealBlock?.id || ""}
                  onChange={(e) => setSelectedRealBlockId(Number(e.target.value))}
                  className="rounded-lg border border-[#244482] bg-[#091936] px-3 py-1.5 text-[11px] font-bold text-[#D7E3F8] focus:border-[#2F6BF0] focus:outline-none"
                >
                  {cmsBlocks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.page_key} — {b.title_ar?.slice(0, 32) || b.section_key}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {!useDemoMode && isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-7 h-7 animate-spin text-[#2F6BF0]" />
              </div>
            ) : blocks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 p-8 text-center text-xs text-[#A9BCDC]">
                لا توجد كتل محتوى مسجلة بعد. اضغط «+ إضافة كتلة» لإنشاء أول كتلة.
              </div>
            ) : (
              <div className="space-y-3">
                {blocks.map((block) => (
                  <div
                    key={block.id}
                    className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-full border border-[#244482] bg-[#0C1F44] px-3 py-0.5 text-[11px] font-bold text-[#D7E3F8]">
                        {block.tag}
                      </span>
                      <span className="text-[11px] text-[#7C95BC]">
                        {fmtDigits(block.value.length)} حرفاً
                      </span>
                    </div>
                    {block.id === "hero-desc" ? (
                      <textarea
                        rows={2}
                        value={block.value}
                        onChange={(e) => handleBlockChange(block.id, e.target.value)}
                        className="w-full rounded-lg border border-transparent bg-transparent text-xs sm:text-sm font-bold text-white leading-relaxed focus:border-[#2F6BF0]/50 focus:bg-[#0B1E42] focus:outline-none p-1.5 resize-none"
                      />
                    ) : (
                      <input
                        type="text"
                        value={block.value}
                        onChange={(e) => handleBlockChange(block.id, e.target.value)}
                        className="w-full rounded-lg border border-transparent bg-transparent text-xs sm:text-sm font-bold text-white focus:border-[#2F6BF0]/50 focus:bg-[#0B1E42] focus:outline-none p-1.5"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!useDemoMode}
                onClick={handleAddBlock}
                title={
                  !useDemoMode
                    ? "معطل في الوضع الفعلي لمنع النشر المباشر على الموقع"
                    : "إضافة كتلة"
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>إضافة كتلة</span>
              </button>
              {!useDemoMode && (
                <span className="text-[11px] text-[#A9BCDC]">
                  معطّل في الوضع الفعلي لمنع النشر المباشر على الموقع — التعديلات تُرسل كاقتراح عبر «إرسال للاعتماد» ولا تُنشر إلا بعد الموافقة.
                </span>
              )}
            </div>
          </section>

          {/* Before & After Comparison Card */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm sm:text-base font-extrabold text-white">قبل وبعد</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 p-4 space-y-2.5">
                <span className="inline-flex items-center rounded-full border border-[#244482] bg-[#0C1F44] px-3 py-0.5 text-[10px] font-bold text-[#A9BCDC]">
                  قبل
                </span>
                <p className="text-xs sm:text-sm font-bold text-[#D7E3F8] leading-relaxed">
                  {beforePreview}
                </p>
              </div>
              <div className="rounded-xl border border-[#2F6BF0]/45 bg-[#091936]/90 p-4 space-y-2.5">
                <span className="inline-flex items-center rounded-full bg-[#2F6BF0] px-3 py-0.5 text-[10px] font-bold text-white">
                  بعد
                </span>
                <p className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                  {afterPreview}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Left (Narrower 4/12): Approval Form, Review Notes, Published Status */}
        <div className="lg:col-span-4 space-y-4">
          <form
            onSubmit={handleSubmitForApproval}
            className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5"
          >
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h3 className="text-sm font-extrabold text-white">طلب الاعتماد</h3>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="content-explanation" className="block text-[11px] font-bold text-[#A9BCDC]">
                التوضيح
              </label>
              <textarea
                id="content-explanation"
                rows={4}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="سبب التعديل وما تغيّر"
                className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5 text-xs text-white placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-xs font-extrabold text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)] disabled:opacity-50 cursor-pointer transition-all"
            >
              {saveMutation.isPending ? "جاري الإرسال..." : "إرسال للاعتماد"}
            </button>
          </form>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">ملاحظات المراجعة</h3>
              </div>
              {!useDemoMode && (
                <Link
                  to="/admin/approvals"
                  className="text-[11px] font-bold text-[#8FB4FF] hover:text-white"
                >
                  الموافقات
                </Link>
              )}
            </div>
            {useDemoMode ? (
              demoNotes.length === 0 ? (
                <p className="text-xs text-[#7C95BC]">لا توجد ملاحظات بعد.</p>
              ) : (
                <ul className="space-y-2">
                  {demoNotes.map((n) => (
                    <li
                      key={n.id}
                      className="rounded-xl border border-[#1E3B75] bg-[#091936]/80 p-3 text-xs text-[#D7E3F8] space-y-1"
                    >
                      <p className="font-semibold text-white">{n.text}</p>
                      <p className="text-[10px] text-[#7C95BC]">{n.time}</p>
                    </li>
                  ))}
                </ul>
              )
            ) : realProposals.length === 0 ? (
              <p className="text-xs text-[#7C95BC]">لا توجد ملاحظات بعد.</p>
            ) : (
              <ul className="space-y-2">
                {realProposals.slice(0, 4).map((p) => (
                  <li
                    key={p.id}
                    className="rounded-xl border border-[#1E3B75] bg-[#091936]/80 p-3 text-xs text-[#D7E3F8] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white truncate">{p.title}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          p.status === "pending"
                            ? "border border-amber-400/40 bg-amber-500/15 text-amber-200"
                            : p.status === "approved"
                            ? "bg-[#2F6BF0] text-white"
                            : "border border-rose-400/40 bg-rose-500/15 text-rose-200"
                        }`}
                      >
                        {p.status === "pending"
                          ? "قيد المراجعة"
                          : p.status === "approved"
                          ? "معتمد"
                          : "مرفوض"}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A9BCDC]">{p.review_note || p.reason}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h3 className="text-sm font-extrabold text-white">المحتوى المنشور</h3>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-[#A9BCDC]">النسخة الحالية</span>
              <span className="px-3 py-1 rounded-lg bg-[#2F6BF0] text-white text-[10px] font-bold">
                مباشر
              </span>
            </div>
          </section>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط."
          : "إرسال للاعتماد ينشئ اقتراحاً معلقاً في site_content_proposals ولا يغيّر الموقع العام (site_page_blocks) إلا بعد الموافقة من صفحة الموافقات. يعتمد سير العمل الحالي العنوان والزر عند النشر."}
      </p>

      {/* ── Continue Your Journey matching PDF Page 79 ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: "إدارة • الخطط",
            description: "خطط الاشتراك",
            to: "/admin/reports?tab=plans",
          },
          {
            title: "إدارة • البريد",
            description: "بريد الإدارة",
            to: "/admin/mail",
          },
          {
            title: "إدارة • رسالة للعملاء",
            description: "رسالة رسمية للعملاء",
            to: "/admin/client-hall?tab=broadcast",
          },
        ]}
      />
    </div>
  )
}
