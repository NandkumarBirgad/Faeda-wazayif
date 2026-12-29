/**
 * features/admin/components/AdminHrKanbanPanel.tsx
 *
 * Screen #73 — HR Department Recruitment Kanban (PDF p.77).
 * Added alongside Org Chart Models & RBAC on /admin/employees without removing existing features.
 * Sample hiring/leave cards are clearly labeled as demo preview unless live HR tables exist.
 */
import { Briefcase, UserPlus, Calendar, Users, FileCheck2 } from "lucide-react"
import { toArabicIndicDigits } from "@/lib/localization.utils"

interface Props {
  isRTL: boolean
  staffCount: number
  openJobsCount?: number
  useDemoMode?: boolean
}

const DEMO_COLUMNS = [
  {
    key: "new",
    title: "جديد",
    count: "٢",
    items: [
      { tag: "وظيفة التصميم", priority: "متوسطة", title: "مرشح — مصمم تجربة مستخدم", desc: "طلب وارد من الموقع.", owner: "أخصائي توظيف · اليوم" },
      { tag: "مطور مواقع", priority: "عالية", title: "فريق مطورين", desc: "تقدّم كفريق من ٣ أعضاء.", owner: "أخصائي توظيف · اليوم" },
    ],
  },
  {
    key: "screen",
    title: "فرز",
    count: "١",
    items: [
      { tag: "كتابة المحتوى", priority: "متوسطة", title: "مرشح — كاتب محتوى", desc: "مراجعة ملف الأعمال.", owner: "أخصائي توظيف · غداً" },
    ],
  },
  {
    key: "interview",
    title: "مقابلة",
    count: "١",
    items: [
      { tag: "التقنية", priority: "عالية", title: "مرشح — مطور خلفية", desc: "مقابلة فنية مجدولة.", owner: "أخصائي توظيف · خلال ٣ أيام" },
    ],
  },
  {
    key: "offer",
    title: "عرض",
    count: "١",
    items: [
      { tag: "التصميم", priority: "منخفضة", title: "مرشح — مصمم واجهات", desc: "إرسال عرض العمل.", owner: "أخصائي توظيف · هذا الأسبوع" },
    ],
  },
]

const DEMO_LEAVES = [
  { initial: "م", role: "موظف — التسويق", detail: "٣ أيام · بداية الأسبوع القادم" },
  { initial: "م", role: "موظف — تقنية المعلومات", detail: "يومان" },
]

export function AdminHrKanbanPanel({ isRTL, staffCount, openJobsCount, useDemoMode = false }: Props) {
  const fmt = (v: string | number) => (isRTL ? toArabicIndicDigits(v) : String(v))

  const kpis = [
    { label: "وظائف مفتوحة", value: useDemoMode ? "٣" : openJobsCount !== undefined ? fmt(openJobsCount) : "—", sub: "قيد التوظيف", icon: Briefcase },
    { label: "مرشحون جدد", value: useDemoMode ? "١٢" : "—", sub: useDemoMode ? "هذا الأسبوع" : "لا يوجد تتبع مباشر بعد", icon: UserPlus },
    { label: "طلبات إجازة", value: useDemoMode ? "٢" : "—", sub: useDemoMode ? "بانتظار القرار" : "لا يوجد سجل إجازات بعد", icon: Calendar },
    { label: "الموظفون", value: useDemoMode ? "٩" : fmt(staffCount), sub: "حسابات الإدارة", icon: Users },
  ]

  return (
    <div className="space-y-5 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* 4 KPI Cards (PDF p.77) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.label} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-4 flex items-center justify-between gap-2.5">
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] text-[#A9BCDC] font-medium truncate">{kpi.label}</p>
                <p className="text-2xl font-black text-white leading-none">{kpi.value}</p>
                <p className="text-[10px] text-[#7C95BC] truncate">{kpi.sub}</p>
              </div>
              <div className="w-9 h-9 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
          )
        })}
      </div>

      {!useDemoMode && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200 font-semibold">
          معاينة هيكل مسار التوظيف (PDF ص.77): طلبات الإجازة وبطاقات الفرز أدناه أمثلة تصميمية فقط حتى ربط جداول الموارد البشرية الداخلية.
        </div>
      )}

      {/* Main Grid: 4-Stage Kanban + Leave Requests & Employee Files */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Kanban Columns (8/12) */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {DEMO_COLUMNS.map((col) => (
            <section key={col.key} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-white">{col.title}</h3>
                <span className="px-2 py-0.5 rounded-full bg-[#2F6BF0] text-white text-[10px] font-bold">
                  {col.count}
                </span>
              </div>
              <div className="space-y-2.5">
                {col.items.map((item) => (
                  <div key={item.title} className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="px-2 py-0.5 rounded bg-[#0B1E42] border border-[#1E3B75] text-[10px] text-[#8FB4FF] font-semibold">
                        {item.tag}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.priority === "عالية" ? "bg-[#2F6BF0] text-white" : "bg-[#132C5E] text-[#D7E3F8]"
                      }`}>
                        {item.priority}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-white leading-snug">{item.title}</p>
                    <p className="text-[11px] text-[#A9BCDC]">{item.desc}</p>
                    <p className="text-[10px] text-[#7C95BC] border-t border-[#1E3B75]/60 pt-1.5">{item.owner}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Side Column: Leave Requests + Employee Files Completion (4/12) */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-4 space-y-3">
            <h3 className="text-sm font-extrabold text-white">طلبات الإجازة</h3>
            <div className="space-y-2.5">
              {DEMO_LEAVES.map((lv) => (
                <div key={lv.role} className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                      {lv.initial}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{lv.role}</p>
                      <p className="text-[10px] text-[#A9BCDC] truncate">{lv.detail}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled
                    title="يتطلب ربط جدول طلبات الإجازة"
                    className="rounded-lg border border-[#244482] bg-[#0B1E42] px-2.5 py-1 text-[10px] font-bold text-[#7C95BC] cursor-not-allowed shrink-0"
                  >
                    قرار
                  </button>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#8FB4FF]" />
              <h3 className="text-sm font-extrabold text-white">ملفات الموظفين</h3>
            </div>
            <p className="text-[11px] text-[#A9BCDC]">اكتمال الملفات والعقود</p>
            <div className="h-2 rounded-full bg-[#091936] border border-[#1E3B75] overflow-hidden">
              <div className="h-full bg-[#2F6BF0] rounded-full" style={{ width: useDemoMode ? "78%" : "100%" }} />
            </div>
            <p className="text-xs font-bold text-[#8FB4FF]">
              {useDemoMode ? "٪٧٨ مكتملة (بيانات عرض)" : `${fmt(staffCount)} حسابات إدارة مسجلة`}
            </p>
          </section>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC]">البيانات والأسماء في بطاقات التوظيف والإجازات أمثلة للعرض فقط.</p>
    </div>
  )
}
