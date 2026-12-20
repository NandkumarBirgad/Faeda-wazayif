/**
 * features/admin/components/PlansTimelinePanel.tsx
 *
 * Interactive Department Plans, Donut Progress Ring, Phases Stepper,
 * Week 1-8 Gantt Timeline & Risks Register matching Screenshot #6 ("الخطط").
 */
import { useState } from "react"
import { useTranslation } from "@/i18n"
import { Plus, Check, Circle, AlertTriangle, X } from "lucide-react"
import toast from "react-hot-toast"

interface PlanItem {
  id: number
  title: string
  dept: string
  owner: string
  weeks: number
  progress: number
  status: string
  objectives: Array<{ name: string; done: number; total: number }>
  phases: Array<{ name: string; state: "done" | "active" | "upcoming"; startWeek: number; spanWeeks: number }>
  risks: Array<{ risk: string; level: string; mitigation: string }>
}

const INITIAL_PLANS: PlanItem[] = [
  {
    id: 1,
    title: "خطة محتوى الموقع الإلكتروني",
    dept: "التسويق",
    owner: "مدير الموقع",
    weeks: 8,
    progress: 60,
    status: "قيد التنفيذ",
    objectives: [
      { name: "تحديث الصفحات الرئيسية للموقع", done: 3, total: 5 },
      { name: "إطلاق صفحة الشراكات", done: 0, total: 2 },
      { name: "نصوص لكل قسم من الأقسام", done: 2, total: 5 },
    ],
    phases: [
      { name: "التخطيط", state: "done", startWeek: 1, spanWeeks: 2 },
      { name: "التصميم", state: "active", startWeek: 2, spanWeeks: 3 },
      { name: "التطوير", state: "upcoming", startWeek: 4, spanWeeks: 2 },
      { name: "المراجعة والموافقة", state: "upcoming", startWeek: 6, spanWeeks: 2 },
      { name: "النشر", state: "upcoming", startWeek: 8, spanWeeks: 1 },
    ],
    risks: [
      { risk: "تأخر موافقة التعديلات", level: "متوسط", mitigation: "تحديد مهلة ٤٨ ساعة للموافقة" },
      { risk: "تغيير متطلبات الصفحات", level: "منخفض", mitigation: "اعتماد النصوص قبل التصميم" },
    ],
  },
  {
    id: 2,
    title: "خطة تصميم الصفحات وتوحيد الهوية",
    dept: "التسويق",
    owner: "مصممة الواجهات",
    weeks: 6,
    progress: 45,
    status: "قيد التنفيذ",
    objectives: [
      { name: "توحيد الخطوط والألوان", done: 4, total: 6 },
      { name: "لوحة تحكم المرشحين والفرق", done: 2, total: 4 },
    ],
    phases: [
      { name: "التخطيط", state: "done", startWeek: 1, spanWeeks: 1 },
      { name: "التصميم", state: "active", startWeek: 2, spanWeeks: 3 },
      { name: "المراجعة", state: "upcoming", startWeek: 5, spanWeeks: 2 },
    ],
    risks: [{ risk: "تباين أحجام الشاشات", level: "منخفض", mitigation: "اختبار الاستجابة لكل شاشة" }],
  },
  {
    id: 3,
    title: "خطة مراجعة الصلاحيات والأمان",
    dept: "تقنية المعلومات",
    owner: "مسؤول الصلاحيات",
    weeks: 4,
    progress: 10,
    status: "مبدئي",
    objectives: [{ name: "تدقيق صلاحيات الأقسام", done: 1, total: 4 }],
    phases: [
      { name: "التخطيط", state: "active", startWeek: 1, spanWeeks: 2 },
      { name: "التطبيق", state: "upcoming", startWeek: 3, spanWeeks: 2 },
    ],
    risks: [{ risk: "تعارض أدوار المشرفين", level: "عالي", mitigation: "فحص المصفوفة أسبوعياً" }],
  },
  {
    id: 4,
    title: "خطة التوظيف للربع الحالي",
    dept: "الموارد البشرية",
    owner: "أخصائي التوظيف",
    weeks: 8,
    progress: 35,
    status: "قيد التنفيذ",
    objectives: [{ name: "إغلاق شواغر التقنية", done: 2, total: 5 }],
    phases: [
      { name: "الفرز", state: "done", startWeek: 1, spanWeeks: 2 },
      { name: "المقابلات", state: "active", startWeek: 3, spanWeeks: 4 },
      { name: "العروض", state: "upcoming", startWeek: 7, spanWeeks: 2 },
    ],
    risks: [{ risk: "قلة المتقدمين المتخصصين", level: "متوسط", mitigation: "إطلاق حملات موجهة" }],
  },
]

export function PlansTimelinePanel() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [plans, setPlans] = useState<PlanItem[]>(INITIAL_PLANS)
  const [activeId, setActiveId] = useState<number>(1)
  const [subTab, setSubTab] = useState<"overview" | "phases" | "risks">("overview")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newDept, setNewDept] = useState("التسويق")

  const plan = plans.find((p) => p.id === activeId) || plans[0]

  const r = 34
  const c = 2 * Math.PI * r
  const offset = c - (plan.progress / 100) * c

  const handleTogglePhase = (idx: number) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id !== plan.id) return p
        const nextPhases = p.phases.map((ph, i) => {
          if (i !== idx) return ph
          const nextState: "done" | "active" | "upcoming" =
            ph.state === "done" ? "active" : ph.state === "active" ? "upcoming" : "done"
          return { ...ph, state: nextState }
        })
        const doneCnt = nextPhases.filter((ph) => ph.state === "done").length
        const pct = Math.round(((doneCnt + nextPhases.filter((ph) => ph.state === "active").length * 0.5) / nextPhases.length) * 100)
        return { ...p, phases: nextPhases, progress: Math.min(100, pct) }
      })
    )
    toast.success(L("تم تحديث مرحلة الخطة", "Plan phase updated"))
  }

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const created: PlanItem = {
      id: Date.now(),
      title: newTitle.trim(),
      dept: newDept,
      owner: L("الإدارة", "Admin"),
      weeks: 6,
      progress: 15,
      status: "جديد",
      objectives: [{ name: L("المرحلة التأسيسية", "Initial Milestone"), done: 1, total: 4 }],
      phases: [
        { name: L("التخطيط", "Planning"), state: "active", startWeek: 1, spanWeeks: 2 },
        { name: L("التنفيذ", "Execution"), state: "upcoming", startWeek: 3, spanWeeks: 3 },
        { name: L("الإغلاق", "Closure"), state: "upcoming", startWeek: 6, spanWeeks: 1 },
      ],
      risks: [{ risk: L("مراجعة المدة الزمنية", "Timeline alignment"), level: L("منخفض", "Low"), mitigation: L("متابعة أسبوعية", "Weekly check-in") }],
    }
    setPlans((prev) => [created, ...prev])
    setActiveId(created.id)
    setNewTitle("")
    setIsModalOpen(false)
    toast.success(L("تم إنشاء الخطة الجديدة", "New plan added"))
  }

  return (
    <div className="space-y-6" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white">{L("الخطط والجدول الزمني", "Plans & Timeline")}</h2>
          <p className="text-xs text-[#A9BCDC]">
            {L("خطط الأقسام ومراحلها وأهدافها ومخاطرها في صفحة واحدة", "Department plans, milestones, timeline, and risks")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{L("خطة جديدة", "New Plan")}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Plans Selector List */}
        <div className="lg:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2">
          <h3 className="text-xs font-extrabold text-[#8FB4FF] px-2 pb-1">{L("كل الخطط", "All Plans")}</h3>
          {plans.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveId(p.id)}
              className={`w-full text-start p-3.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer ${
                p.id === plan.id
                  ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                  : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{p.title}</p>
                <p className={`text-[10px] mt-0.5 ${p.id === plan.id ? "text-white/80" : "text-[#A9BCDC]"}`}>{p.dept}</p>
              </div>
              <span className="text-xs font-extrabold font-mono shrink-0">%{p.progress}</span>
            </button>
          ))}
        </div>

        {/* Active Plan Details */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <svg className="w-20 h-20 -rotate-90" viewBox="0 0 84 84">
                  <circle cx="42" cy="42" r={r} fill="none" stroke="#1E3B75" strokeWidth="7" />
                  <circle
                    cx="42"
                    cy="42"
                    r={r}
                    fill="none"
                    stroke="#2F6BF0"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={offset}
                  />
                </svg>
                <span className="absolute text-sm font-extrabold text-white">%{plan.progress}</span>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#8FB4FF]">
                    {plan.dept}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#2F6BF0] text-white text-[11px] font-bold">
                    {plan.status}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-white">{plan.title}</h3>
                <p className="text-xs text-[#A9BCDC] mt-0.5">
                  {L(`المسؤول: ${plan.owner} • المدة: ${plan.weeks} أسابيع`, `Owner: ${plan.owner} • Duration: ${plan.weeks} weeks`)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 bg-[#091936] p-1 rounded-xl border border-[#1E3B75]">
              {(["overview", "phases", "risks"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSubTab(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    subTab === t ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {t === "overview" ? L("نظرة عامة", "Overview") : t === "phases" ? L("المراحل والجدول", "Timeline") : L("المخاطر", "Risks")}
                </button>
              ))}
            </div>
          </div>

          {subTab === "overview" && (
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
              <h4 className="text-sm font-extrabold text-white">{L("الأهداف", "Objectives")}</h4>
              <div className="space-y-3">
                {plan.objectives.map((obj, i) => {
                  const pct = Math.round((obj.done / Math.max(obj.total, 1)) * 100)
                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">{obj.name}</span>
                        <span className="text-[#8FB4FF] font-mono">
                          {obj.done} / {obj.total}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
                        <div style={{ width: `${pct}%` }} className="h-full bg-[#2F6BF0] rounded-full transition-all" />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {subTab !== "risks" && (
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-extrabold text-white">{L("المراحل والجدول الزمني (انقر للتحديث)", "Phases & 8-Week Timeline (Click to toggle)")}</h4>
              </div>
              <div className="space-y-2.5">
                {plan.phases.map((ph, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTogglePhase(idx)}
                    className="w-full text-start grid grid-cols-1 sm:grid-cols-12 items-center gap-3 p-3 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] transition-all cursor-pointer"
                  >
                    <div className="sm:col-span-4 flex items-center gap-2.5">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 ${
                          ph.state === "done" ? "bg-[#2F6BF0]" : ph.state === "active" ? "bg-[#6899FF]" : "border border-[#1E3B75] bg-[#0C1F44]"
                        }`}
                      >
                        {ph.state === "done" ? <Check className="w-3.5 h-3.5" /> : <Circle className="w-2.5 h-2.5" />}
                      </span>
                      <span className="text-xs font-bold text-white">{ph.name}</span>
                    </div>
                    <div className="sm:col-span-8">
                      <div className="h-3 rounded-full bg-[#0C1F44] border border-[#1E3B75] relative overflow-hidden">
                        <div
                          style={{
                            width: `${Math.min(100, (ph.spanWeeks / 8) * 100)}%`,
                            marginInlineStart: `${((ph.startWeek - 1) / 8) * 100}%`,
                          }}
                          className={`h-full rounded-full ${
                            ph.state === "done" ? "bg-[#2F6BF0]" : ph.state === "active" ? "bg-[#6899FF]" : "bg-[#1E3B75]"
                          }`}
                        />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("المخاطر والمعالجة", "Risks & Mitigations")}</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="border-b border-[#1E3B75] text-[#8FB4FF]">
                    <th className="py-2 px-3">{L("الخطر", "Risk")}</th>
                    <th className="py-2 px-3">{L("المستوى", "Level")}</th>
                    <th className="py-2 px-3">{L("المعالجة", "Mitigation")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3B75]/40">
                  {plan.risks.map((rk, i) => (
                    <tr key={i}>
                      <td className="py-2.5 px-3 font-bold text-white">{rk.risk}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] font-bold">
                          {rk.level}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#D7E3F8]">{rk.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePlan}
            className="w-full max-w-md rounded-2xl bg-[#0C1F44] border border-[#1E3B75] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#1E3B75] pb-3">
              <h3 className="text-base font-extrabold text-white">{L("إضافة خطة جديدة", "Create Plan")}</h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-[#A9BCDC] hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#D7E3F8] mb-1.5">{L("عنوان الخطة", "Plan Title")}</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                placeholder={L("مثال: خطة التوسع الربع القادم", "e.g. Q2 Growth Plan")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#D7E3F8] mb-1.5">{L("القسم", "Department")}</label>
              <select
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
              >
                <option value="التسويق">التسويق</option>
                <option value="تقنية المعلومات">تقنية المعلومات</option>
                <option value="الموارد البشرية">الموارد البشرية</option>
                <option value="المالية والمحاسبة">المالية والمحاسبة</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]">
                {L("إلغاء", "Cancel")}
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer">
                {L("حفظ الخطة", "Save Plan")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
