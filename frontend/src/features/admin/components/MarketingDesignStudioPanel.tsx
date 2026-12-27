/**
 * features/admin/components/MarketingDesignStudioPanel.tsx
 *
 * Interactive 4-stage Design Studio matching Screenshot #10 ("استوديو التسويق").
 * Supports clickable review pins, page switching, version selection, and live approval comments.
 */
import { useState } from "react"
import { useTranslation } from "@/i18n"
import { Check, Upload, Send, MessageSquare, Layers, FileCheck } from "lucide-react"
import toast from "react-hot-toast"

interface ReviewComment {
  id: number
  text: string
  author: string
  xPct: number
  yPct: number
}

const SITE_PAGES = [
  { key: "home", label: "الرئيسية", state: "مراجعة" },
  { key: "departments", label: "الأقسام", state: "مباشر" },
  { key: "services", label: "الخدمات", state: "مسودة" },
  { key: "partners", label: "الشراكات", state: "مسودة" },
  { key: "about", label: "من نحن", state: "مباشر" },
]

export function MarketingDesignStudioPanel() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [workflowStep, setWorkflowStep] = useState<number>(2)
  const [selectedPage, setSelectedPage] = useState("home")
  const [selectedVersion, setSelectedVersion] = useState(3)
  const [canvasMode, setCanvasMode] = useState<"board" | "comment" | "compare">("board")
  const [approvalNote, setApprovalNote] = useState("")
  const [newPinComment, setNewPinComment] = useState("")
  const [comments, setComments] = useState<ReviewComment[]>([
    { id: 1, text: "تكبير حجم العنوان الرئيسي", author: "مدير الموقع", xPct: 72, yPct: 30 },
    { id: 2, text: "توحيد ألوان بطاقة البطل", author: "مدير الموقع", xPct: 32, yPct: 48 },
    { id: 3, text: "إضافة زر ثانوي للفرق", author: "كاتب المحتوى", xPct: 55, yPct: 82 },
  ])

  const steps = [
    { num: 1, label: L("مسودة", "Draft") },
    { num: 2, label: L("مراجعة", "Review") },
    { num: 3, label: L("موافقة", "Approval") },
    { num: 4, label: L("منشور", "Published") },
  ]

  const handleSubmitApproval = (e: React.FormEvent) => {
    e.preventDefault()
    if (workflowStep < 4) setWorkflowStep(3)
    toast.success(
      L(
        `تم إرسال التصميم (${SITE_PAGES.find((p) => p.key === selectedPage)?.label}) للاعتماد!`,
        "Design submitted for final approval!"
      )
    )
    setApprovalNote("")
  }

  const handleAddComment = () => {
    if (!newPinComment.trim()) return
    const nextId = comments.length + 1
    setComments((prev) => [
      ...prev,
      {
        id: nextId,
        text: newPinComment.trim(),
        author: L("مصمم الواجهات", "Reviewer"),
        xPct: 25 + ((nextId * 17) % 55),
        yPct: 25 + ((nextId * 19) % 55),
      },
    ])
    setNewPinComment("")
    toast.success(L("تم إضافة الملاحظة على اللوحة", "Review pin added"))
  }

  return (
    <div className="space-y-6" dir={isRTL ? "rtl" : "ltr"}>
      {/* 4-Step Studio Workflow Bar */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 flex flex-wrap items-center justify-between gap-4">
        {steps.map((st, idx) => {
          const isDone = workflowStep > st.num
          const isActive = workflowStep === st.num
          return (
            <button
              key={st.num}
              type="button"
              onClick={() => setWorkflowStep(st.num)}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition-all ${
                  isDone || isActive ? "bg-[#2F6BF0] text-white" : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC]"
                }`}
              >
                {isDone ? <Check className="w-4 h-4" /> : st.num}
              </span>
              <span className={`text-xs font-bold ${isDone || isActive ? "text-white" : "text-[#A9BCDC]"}`}>
                {st.label}
              </span>
              {idx < steps.length - 1 && <span className="hidden sm:inline-block w-10 h-px bg-[#1E3B75] mx-2" />}
            </button>
          )
        })}
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Start Rail: Pages, Versions & Upload */}
        <div className="lg:col-span-4 space-y-5">
          {/* Upload Design Box */}
          <div className="rounded-2xl border border-dashed border-[#1E3B75] bg-[#0C1F44] p-6 text-center space-y-2 hover:border-[#2F6BF0] transition-all cursor-pointer"
            onClick={() => toast.success(L("تم تحديد أحدث نسخة من ملف التصميم", "Latest studio draft attached"))}
          >
            <div className="w-10 h-10 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] mx-auto">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-sm font-extrabold text-white">{L("ارفع التصميم هنا", "Upload Design Here")}</p>
            <p className="text-xs text-[#A9BCDC]">{L("صورة أو ملف تصميم أو رابط عمل", "Image, Figma link, or asset")}</p>
          </div>

          {/* Versions */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("الإصدارات", "Versions")}</span>
            </h4>
            {[3, 2, 1].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setSelectedVersion(v)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                  selectedVersion === v ? "bg-[#091936] border-[#2F6BF0]" : "border-transparent hover:bg-[#091936]"
                }`}
              >
                <div className="text-start">
                  <p className="text-xs font-bold text-white">{L("المصممة", "Designer")}</p>
                  <p className="text-[10px] text-[#A9BCDC]">
                    {v === 3 ? L("اليوم • قيد المراجعة", "Today • In Review") : v === 2 ? L("أمس • ملاحظات", "Yesterday • Feedback") : L("قبل 3 أيام", "3d ago")}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${selectedVersion === v ? "bg-[#2F6BF0] text-white" : "bg-[#091936] border border-[#1E3B75] text-[#D7E3F8]"}`}>
                  {L(`إصدار ${v}`, `v${v}`)}
                </span>
              </button>
            ))}
          </div>

          {/* Comments List */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("التعليقات والملاحظات", "Pinned Comments")}</span>
            </h4>
            <div className="space-y-2.5">
              {comments.map((cm) => (
                <div key={cm.id} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                    {cm.id}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">{cm.text}</p>
                    <p className="text-[10px] text-[#A9BCDC]">{cm.author}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newPinComment}
                onChange={(e) => setNewPinComment(e.target.value)}
                placeholder={L("أضف ملاحظة جديدة...", "Add a review comment...")}
                className="flex-1 px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
              />
              <button
                type="button"
                onClick={handleAddComment}
                className="px-3 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold cursor-pointer"
              >
                {L("إضافة", "Add")}
              </button>
            </div>
          </div>
        </div>

        {/* Right/Main Area: Interactive Canvas + Site Pages + Approval Request */}
        <div className="lg:col-span-8 space-y-5">
          {/* Canvas Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 bg-[#0C1F44] p-1 rounded-xl border border-[#1E3B75]">
              {(["board", "comment", "compare"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setCanvasMode(m)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    canvasMode === m ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {m === "board" ? L("اللوحة", "Canvas") : m === "comment" ? L("تعليق", "Annotate") : L("مقارنة الإصدارات", "Compare")}
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-[#A9BCDC]">
              {comments.length} {L("تعليقات مفتوحة", "open comments")}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Wireframe / Preview Canvas with Interactive Pins */}
            <div className="md:col-span-8 rounded-2xl border border-[#1E3B75] bg-white overflow-hidden shadow-xl">
              <div className="px-4 py-2.5 bg-[#091936] border-b border-[#1E3B75] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[11px] font-bold text-[#D7E3F8]">
                  {SITE_PAGES.find((p) => p.key === selectedPage)?.label} • {L(`الإصدار ${selectedVersion}`, `v${selectedVersion}`)}
                </span>
              </div>

              <div className="p-6 bg-[#F8FAFC] relative min-h-[290px] space-y-5">
                <div className="flex items-center justify-between">
                  <div className="w-16 h-3.5 rounded-md bg-[#12337D]" />
                  <div className="flex gap-2">
                    <div className="w-12 h-3 rounded bg-[#2F6BF0]/25" />
                    <div className="w-12 h-3 rounded bg-[#2F6BF0]" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 items-center">
                  <div className="h-32 rounded-2xl bg-gradient-to-br from-[#6D9BF8] to-[#2F6BF0]" />
                  <div className="space-y-2.5">
                    <div className="h-5 rounded-md bg-[#12337D] w-4/5" />
                    <div className="h-3.5 rounded-md bg-[#1E3B75]/40 w-full" />
                    <div className="h-8 rounded-xl bg-[#2F6BF0]/75 w-2/3 mt-3" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2">
                  {[1, 2, 3].map((box) => (
                    <div key={box} className="h-20 rounded-xl bg-[#0C1F44]" />
                  ))}
                </div>

                {/* Review Pins */}
                {comments.map((pin) => (
                  <div
                    key={pin.id}
                    style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                    title={`${pin.text} (${pin.author})`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-rose-500 text-white text-[11px] font-extrabold flex items-center justify-center shadow-lg ring-2 ring-white cursor-pointer"
                  >
                    {pin.id}
                  </div>
                ))}
              </div>
            </div>

            {/* Site Pages List */}
            <div className="md:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2">
              <h4 className="text-xs font-extrabold text-[#8FB4FF] pb-1">{L("صفحات الموقع", "Site Pages")}</h4>
              {SITE_PAGES.map((pg) => (
                <button
                  key={pg.key}
                  type="button"
                  onClick={() => setSelectedPage(pg.key)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    selectedPage === pg.key
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
                  }`}
                >
                  <span>{pg.label}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#091936]/70">{pg.state}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Approval Request Box */}
          <form onSubmit={handleSubmitApproval} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("طلب الاعتماد", "Submit for Final Approval")}</span>
            </h4>
            <textarea
              rows={2}
              value={approvalNote}
              onChange={(e) => setApprovalNote(e.target.value)}
              placeholder={L("اشرح ما غيّرته ولماذا لتسريع موافقة الإدارة...", "Describe changes for faster sign-off...")}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-[#A9BCDC]">
                {L("يُنشر التصميم على الموقع مباشرة بعد موافقة مدير الموقع.", "Publishes live upon site admin sign-off.")}
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{L("إرسال للاعتماد", "Send for Approval")}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
