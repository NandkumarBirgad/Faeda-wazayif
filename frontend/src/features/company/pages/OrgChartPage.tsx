import { useState } from "react"
import { Briefcase, GitBranch, Layers, LayoutGrid, Network, Users } from "lucide-react"
import { InteractiveOrgChart } from "@/components/shared/InteractiveOrgChart"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { toArabicIndicDigits } from "@/lib/localization.utils"

type OrgModel = "hierarchical" | "flat" | "matrix" | "project"

const MODELS: Array<{ id: OrgModel; title: string; sub: string; icon: typeof Network }> = [
  { id: "hierarchical", title: "هرمي", sub: "إدارة عليا ثم أقسام ثم فرق.", icon: Network },
  { id: "flat", title: "مسطح", sub: "أدوار متقاربة بلا مستويات كثيرة.", icon: Layers },
  { id: "matrix", title: "مصفوفي", sub: "كل عضو يتبع قسماً ومشروعاً معاً.", icon: LayoutGrid },
  { id: "project", title: "حسب المشاريع", sub: "فرق مؤقتة لكل مشروع.", icon: Briefcase },
]

const DEPARTMENTS = [
  { name: "التسويق", members: 3 },
  { name: "تقنية المعلومات", members: 2 },
  { name: "الموارد البشرية", members: 2 },
  { name: "المالية والمحاسبة", members: 2 },
]

const FLAT_ROLES = ["مدير الموقع", "كاتب المحتوى", "مصمم", "مطور", "محاسب", "أخصائي توظيف"]

const WEEKLY_TASKS = [
  { dept: "التسويق", task: "تحديث نصوص الموقع", owner: "كاتب المحتوى" },
  { dept: "تقنية المعلومات", task: "مراجعة الصلاحيات", owner: "مسؤول الصلاحيات" },
  { dept: "الموارد البشرية", task: "فرز المرشحين", owner: "أخصائي توظيف" },
  { dept: "المالية", task: "اعتماد القيود", owner: "المحاسب" },
]

export function OrgChartPage() {
  const [activeModel, setActiveModel] = useState<OrgModel>("hierarchical")
  const [showInteractiveEditor, setShowInteractiveEditor] = useState(false)
  const fmt = (v: string | number) => toArabicIndicDigits(String(v))

  return (
    <div className="space-y-5 pb-12 text-start" dir="rtl">
      {/* Header matching PDF p.86 (#82) */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-white">الهيكل التنظيمي</h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">
            نماذج هيكلة متعددة لوظائف فائدة، مع المهام الأسبوعية لكل فريق.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInteractiveEditor((v) => !v)}
            className="rounded-xl border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            {showInteractiveEditor ? "العودة لنماذج الهيكلة" : "المحرر التفاعلي المتقدم"}
          </button>
          <button
            type="button"
            onClick={() => setShowInteractiveEditor(true)}
            className="rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            إضافة دور
          </button>
        </div>
      </div>

      {showInteractiveEditor ? (
        <InteractiveOrgChart
          scope="default"
          title="المحرر التفاعلي للهيكل التنظيمي"
          subtitle="اضغط على أي بطاقة لتعديل البيانات أو النقل إلى مدير آخر أو إضافة مرؤوس مباشر."
        />
      ) : (
        <>
          {/* 4 Model Switcher Cards matching PDF p.86 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {MODELS.map((m) => {
              const Icon = m.icon
              const active = activeModel === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveModel(m.id)}
                  className={`rounded-2xl border p-4 text-start space-y-1.5 transition-all cursor-pointer ${
                    active
                      ? "border-[#2F6BF0] bg-[#0E2859] shadow-[0_8px_22px_-8px_rgba(47,107,240,0.45)]"
                      : "border-[#1E3B75] bg-[#0B1E42]/95 hover:border-[#2F6BF0]/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-extrabold text-white">
                      <Icon className="w-4 h-4 text-[#8FB4FF]" />
                      <span>{m.title}</span>
                    </span>
                    {active && (
                      <span className="rounded-full bg-[#2F6BF0] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        المفعّل
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#A9BCDC]">{m.sub}</p>
                </button>
              )
            })}
          </div>

          {/* النموذج الهرمي */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-6 space-y-5">
            <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <span>النموذج الهرمي</span>
            </h2>
            <div className="flex flex-col items-center">
              <div className="rounded-xl bg-[#2F6BF0] px-8 py-3 text-sm font-black text-white shadow-lg">
                الإدارة العليا
              </div>
              <div className="w-0.5 h-6 bg-[#244482]" />
              <div className="w-full max-w-4xl border-t border-[#244482] pt-5 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                {DEPARTMENTS.map((dept) => (
                  <div key={dept.name} className="rounded-xl border border-[#244482] bg-[#091936] p-4 text-center space-y-1">
                    <p className="text-xs font-extrabold text-white">{dept.name}</p>
                    <p className="text-[11px] text-[#A9BCDC]">{fmt(dept.members)} أعضاء</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 2-Column Row: النموذج المسطح + النموذج المصفوفي */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
              <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>النموذج المسطح</span>
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {FLAT_ROLES.map((r) => (
                  <div key={r} className="rounded-xl border border-[#244482] bg-[#091936] px-3 py-3 text-center text-xs font-bold text-white">
                    {r}
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
              <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>النموذج المصفوفي</span>
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-[#A9BCDC]">
                      <th className="py-2 px-2 text-start"></th>
                      <th className="py-2 px-2 text-center font-semibold">مشروع الموقع</th>
                      <th className="py-2 px-2 text-center font-semibold">مشروع الحملات</th>
                      <th className="py-2 px-2 text-center font-semibold">مشروع التوظيف</th>
                    </tr>
                  </thead>
                  <tbody className="space-y-2">
                    {["التسويق", "تقنية المعلومات", "الموارد البشرية"].map((row) => (
                      <tr key={row}>
                        <td className="py-2 px-2 font-bold text-white whitespace-nowrap">{row}</td>
                        {[0, 1, 2].map((col) => (
                          <td key={col} className="p-1.5">
                            <div className="h-9 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[10px] text-[#8FB4FF]">
                              {activeModel === "matrix" ? <Users className="w-3.5 h-3.5" /> : ""}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* المهام الأسبوعية للأقسام */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <span>المهام الأسبوعية للأقسام</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {WEEKLY_TASKS.map((t) => (
                <div key={t.dept} className="rounded-xl border border-[#244482] bg-[#091936] p-4 space-y-1">
                  <p className="text-[11px] font-bold text-[#8FB4FF] flex items-center gap-1.5">
                    <GitBranch className="w-3 h-3" />
                    <span>{t.dept}</span>
                  </p>
                  <p className="text-xs font-extrabold text-white">{t.task}</p>
                  <p className="text-[11px] text-[#A9BCDC]">{t.owner}</p>
                </div>
              ))}
            </div>
          </section>

          <p className="text-[11px] text-[#A9BCDC]">
            البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط — استخدم «المحرر التفاعلي المتقدم» لتعديل الهيكل الفعلي.
          </p>
        </>
      )}

      <ContinueJourneyStrip
        items={[
          { title: "إدارة · الصلاحيات والموافقات", description: "الصلاحيات والموافقات", to: "/admin/approvals" },
          { title: "إدارة · التقارير", description: "التقارير التنفيذية", to: "/admin/reports", accent: "sky" },
          { title: "إدارة · لوحة التحكم", description: "لوحة التحكم: توزيع المجتمع والمؤشرات والطلبات", to: "/admin/dashboard", accent: "emerald" },
        ]}
      />
    </div>
  )
}
