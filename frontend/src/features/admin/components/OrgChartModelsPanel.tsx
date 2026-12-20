/**
 * features/admin/components/OrgChartModelsPanel.tsx
 *
 * Interactive 4-Model Organizational Chart (Hierarchy, Flat, Matrix, Project-based)
 * + Weekly Departmental Tasks strip matching Screenshot #19 ("الهيكل التنظيمي").
 */
import { useState } from "react"
import { useTranslation } from "@/i18n"
import { Network, Layers, Grid, Target } from "lucide-react"

type OrgModel = "hierarchical" | "flat" | "matrix" | "project"

export function OrgChartModelsPanel() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [activeModel, setActiveModel] = useState<OrgModel>("hierarchical")

  const models = [
    { id: "hierarchical" as OrgModel, label: L("هرمي", "Hierarchical"), desc: L("إدارة عليا ثم أقسام ثم فرق.", "Executive top-down structure."), icon: Network },
    { id: "flat" as OrgModel, label: L("مسطح", "Flat"), desc: L("أدوار متقاربة بلا مستويات كثيرة.", "Direct cross-functional peers."), icon: Layers },
    { id: "matrix" as OrgModel, label: L("مصفوفي", "Matrix"), desc: L("كل عضو يتبع قسماً ومشروعاً معاً.", "Dual department & project ownership."), icon: Grid },
    { id: "project" as OrgModel, label: L("حسب المشاريع", "Project Pods"), desc: L("فرق مؤقتة متخصصة لكل مشروع.", "Dedicated sprint pods per initiative."), icon: Target },
  ]

  const departments = [
    { name: L("التسويق", "Marketing"), count: 3, weeklyTask: L("تحديث نصوص الموقع", "Update site copy"), owner: L("كاتب المحتوى", "Content Writer") },
    { name: L("تقنية المعلومات", "IT & Security"), count: 2, weeklyTask: L("مراجعة الصلاحيات", "Audit RBAC rules"), owner: L("مسؤول الصلاحيات", "Security Lead") },
    { name: L("الموارد البشرية", "Human Resources"), count: 2, weeklyTask: L("فرز المرشحين", "Screen applicants"), owner: L("أخصائي التوظيف", "Recruiter") },
    { name: L("المالية والمحاسبة", "Finance"), count: 2, weeklyTask: L("اعتماد القيود", "Post entries"), owner: L("المحاسب", "Accountant") },
  ]

  return (
    <div className="space-y-6" dir={isRTL ? "rtl" : "ltr"}>
      {/* 4 Switchable Org Structure Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {models.map((m) => {
          const Icon = m.icon
          const active = activeModel === m.id
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveModel(m.id)}
              className={`text-start p-4 rounded-2xl border transition-all cursor-pointer ${
                active ? "bg-[#0C1F44] border-[#2F6BF0] shadow-lg" : "bg-[#0C1F44] border-[#1E3B75] hover:border-[#2F6BF0]"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF]">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-extrabold text-white">{m.label}</span>
                </div>
                {active && (
                  <span className="px-2 py-0.5 rounded-lg bg-[#2F6BF0] text-white text-[10px] font-bold">
                    {L("المفعل", "Active")}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#A9BCDC]">{m.desc}</p>
            </button>
          )
        })}
      </div>

      {/* Hierarchical Model View */}
      {(activeModel === "hierarchical" || activeModel === "project") && (
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 space-y-6">
          <h3 className="text-sm font-extrabold text-white">
            {activeModel === "hierarchical" ? L("النموذج الهرمي", "Hierarchical Structure") : L("توزيع فرق المشاريع", "Project-Based Pods")}
          </h3>
          <div className="flex flex-col items-center">
            <div className="px-6 py-2.5 rounded-xl bg-[#2F6BF0] text-white text-xs font-extrabold shadow-md">
              {activeModel === "hierarchical" ? L("الإدارة العليا", "Executive Leadership") : L("مبادرات المنصة الاستراتيجية", "Strategic Initiatives")}
            </div>
            <div className="w-px h-6 bg-[#1E3B75]" />
            <div className="w-3/4 h-px bg-[#1E3B75]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {departments.map((d) => (
              <div key={d.name} className="rounded-xl bg-[#091936] border border-[#1E3B75] p-4 text-center space-y-1">
                <p className="text-sm font-bold text-white">{d.name}</p>
                <p className="text-[11px] text-[#8FB4FF] font-semibold">
                  {d.count} {L("أعضاء", "members")}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Flat & Matrix Views */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-6 space-y-4 ${activeModel === "flat" ? "border-[#2F6BF0] bg-[#0C1F44]" : "border-[#1E3B75] bg-[#0C1F44]"}`}>
          <h3 className="text-sm font-extrabold text-white">{L("النموذج المسطح", "Flat Model Roles")}</h3>
          <div className="flex flex-wrap gap-2.5">
            {[
              L("مدير الموقع", "Platform Manager"),
              L("كاتب المحتوى", "Content Writer"),
              L("مصممة واجهات", "UI/UX Designer"),
              L("مطور واجهات وخلفية", "Full-Stack Engineer"),
              L("محاسب", "Accountant"),
              L("أخصائي توظيف", "Recruiter"),
            ].map((role) => (
              <span
                key={role}
                className="px-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs font-bold text-white"
              >
                {role}
              </span>
            ))}
          </div>
        </div>

        <div className={`rounded-2xl border p-6 space-y-4 ${activeModel === "matrix" ? "border-[#2F6BF0] bg-[#0C1F44]" : "border-[#1E3B75] bg-[#0C1F44]"}`}>
          <h3 className="text-sm font-extrabold text-white">{L("النموذج المصفوفي", "Matrix Grid")}</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] text-center">
              <thead>
                <tr className="text-[#8FB4FF]">
                  <th className="py-2 text-start">{L("القسم \\ المشروع", "Dept / Project")}</th>
                  <th className="py-2">{L("مشروع الموقع", "Web Portal")}</th>
                  <th className="py-2">{L("مشروع الحملات", "Campaigns")}</th>
                  <th className="py-2">{L("مشروع التوظيف", "Hiring")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3B75]/40">
                {[
                  { dept: L("التسويق", "Marketing"), cells: ["UI/UX", "Ads", "Brand"] },
                  { dept: L("تقنية المعلومات", "IT"), cells: ["API", "Analytics", "WebRTC"] },
                  { dept: L("الموارد البشرية", "HR"), cells: ["Specs", "Talent", "Interviews"] },
                ].map((row) => (
                  <tr key={row.dept}>
                    <td className="py-2.5 text-start font-bold text-white">{row.dept}</td>
                    {row.cells.map((c, idx) => (
                      <td key={idx} className="p-1.5">
                        <div className="py-1.5 px-2 rounded-lg bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] font-semibold">
                          {c}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Weekly Department Tasks Strip */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 space-y-4">
        <h3 className="text-sm font-extrabold text-white">{L("المهام الأسبوعية للأقسام", "Weekly Department Tasks")}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {departments.map((d) => (
            <div key={d.name} className="rounded-xl bg-[#091936] border border-[#1E3B75] p-4 space-y-2">
              <p className="text-xs font-bold text-[#8FB4FF]">{d.name}</p>
              <div className="rounded-lg bg-[#0C1F44] border border-[#1E3B75] p-2.5">
                <p className="text-xs font-bold text-white">{d.weeklyTask}</p>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">{d.owner}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
