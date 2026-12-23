import { useState, useEffect } from "react"
import { portalService } from "@/shared/services/portal.service"
import { Link } from "react-router-dom"
import { Check, RotateCcw, Users, GraduationCap, Briefcase, Clock } from "lucide-react"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"

interface IncomingEval {
  id: string
  student: string
  company: string
  supervisor: string
  score: number
  visited: boolean
  tag: string
  note: string
  status: "pending" | "approved" | "returned"
}

export function UniversityDepartmentHeadPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [tab, setTab] = useState<"pending" | "approved" | "returned">("pending")
  const [items, setItems] = useState<IncomingEval[]>([
    { id: "d1", student: "خالد العمري", company: "شركة النطاق السحابي", supervisor: "د. عبدالله السالم", score: 88, visited: true, tag: "ربط المعرفة بالتطبيق", note: "التزم الطالب بالحضور وأنجز وحدة كاملة، تمت زيارة الجهة والمتابعة مع مشرفها.", status: "pending" },
    { id: "d2", student: "ريم الدوسري", company: "مجموعة الحلول الرقمية", supervisor: "د. منى الحربي", score: 81, visited: true, tag: "مهارة تقنية جديدة", note: "أداء جيد ويحتاج تحسين توثيق العمل.", status: "pending" },
    { id: "d3", student: "سلطان الحربي", company: "درع السيبرانية", supervisor: "د. فهد العتيبي", score: 74, visited: false, tag: "حل مشكلة حقيقية", note: "لم تتم زيارة الجهة بعد والمتابعة عن بعد فقط.", status: "pending" },
  ])

  useEffect(() => {
    portalService
      .getCoopCoordinator()
      .then((res) => {
        if (Array.isArray(res?.evaluations) && res.evaluations.length) {
          setItems(
            res.evaluations.map((ev: any) => ({
              id: ev.id,
              student: ev.student,
              company: ev.company,
              supervisor: ev.supervisor,
              score: ev.score,
              visited: Boolean(ev.visited),
              tag: ev.outcome || "تقييم",
              note: ev.note || "",
              status:
                ev.status === "approved"
                  ? "approved"
                  : ev.status === "returned"
                  ? "returned"
                  : "pending",
            }))
          )
        }
      })
      .catch(() => {})
  }, [])

  const updateStatus = (id: string, status: "approved" | "returned") => {
    portalService.updateEvaluationStatus(id, status).catch(() => {})
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)))
    toast.success(status === "approved" ? L("تم اعتماد التقييم في سجل الطالب", "Evaluation approved") : L("أُعيد التقييم للمراجعة بملاحظة", "Returned for review"))
  }

  const visible = items.filter((i) => i.status === tab)

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{L("رئيس القسم — علوم الحاسب", "Department Head — Computer Science")}</h1>
          <p className="text-sm text-[#A9BCDC]">{L("ما يصلك من مسؤول التدريب والتوظيف، ومؤشرات القسم، في صفحة واحدة.", "Incoming evaluations from the co-op coordinator and department KPIs.")}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/university/structure" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]">{L("هيكل الجامعة", "Structure")}</Link>
          <Link to="/university/college" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold">{L("صفحة الكلية", "College Page")}</Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: L("طلاب القسم", "Students"), value: 264, icon: Users },
          { label: L("أنهوا التدريب", "Completed Co-op"), value: 64, icon: GraduationCap },
          { label: L("وظفوا في التخصص", "Employed in Major"), value: 52, icon: Briefcase },
          { label: L("تقييمات بانتظارك", "Awaiting Approval"), value: items.filter((i) => i.status === "pending").length, icon: Clock },
        ].map((k, i) => (
          <div key={i} className="faeda-card p-5 space-y-1">
            <div className="flex justify-between text-xs text-[#A9BCDC] font-bold"><span>{k.label}</span><k.icon className="w-4 h-4 text-[#8FB4FF]" /></div>
            <div className="text-3xl font-black text-white">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Incoming Queue */}
          <div className="faeda-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-white faeda-section-title">{L("الوارد من مسؤول التدريب والتوظيف", "Incoming Evaluations")}</h2>
              <div className="flex gap-1.5">
                {[
                  { id: "pending" as const, label: L("بانتظار قرارك", "Pending") },
                  { id: "approved" as const, label: L("تم اعتمادها", "Approved") },
                  { id: "returned" as const, label: L("أعيدت للمراجعة", "Returned") },
                ].map((t) => (
                  <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${tab === t.id ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>{t.label}</button>
                ))}
              </div>
            </div>

            {visible.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#7C95BC] bg-[#091936] rounded-xl border border-[#1E3B75]">
                {L("لا توجد تقييمات في هذا التبويب حالياً.", "No evaluations in this tab.")}
              </div>
            ) : (
              <div className="space-y-3">
                {visible.map((ev) => (
                  <div key={ev.id} className="p-4 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm font-black text-white">{ev.student} · {ev.company}</div>
                        <div className="text-[11px] text-[#A9BCDC]">{L("المشرف الأكاديمي:", "Supervisor:")} {ev.supervisor}</div>
                        <div className="flex gap-1.5 mt-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${ev.visited ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" : "bg-amber-500/15 border-amber-500/30 text-amber-300"}`}>
                            {ev.visited ? L("زار الجهة التدريبية", "Visited site") : L("لم يزر الجهة بعد", "Not visited")}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#132C5C] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF]">{ev.tag}</span>
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="text-[10px] text-[#7C95BC]">{L("التقييم", "Score")}</div>
                        <div className="text-2xl font-black text-white">{ev.score}%</div>
                      </div>
                    </div>
                    <p className="text-xs text-[#D7E3F8]">{ev.note}</p>
                    {ev.status === "pending" && (
                      <div className="flex justify-end gap-2 pt-2 border-t border-[#1E3B75]/60">
                        <button type="button" onClick={() => updateStatus(ev.id, "returned")} className="px-3.5 py-1.5 rounded-xl bg-[#0C1F44] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8] inline-flex items-center gap-1 cursor-pointer">
                          <RotateCcw className="w-3.5 h-3.5" /> {L("إعادة للمراجعة", "Return")}
                        </button>
                        <button type="button" onClick={() => updateStatus(ev.id, "approved")} className="px-4 py-1.5 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                          <Check className="w-3.5 h-3.5" /> {L("اعتماد", "Approve")}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Training & Employment by Level */}
          <div className="faeda-card p-6 space-y-3">
            <h2 className="text-base font-extrabold text-white faeda-section-title">{L("التدريب والتوظيف في القسم", "Training & Employment by Level")}</h2>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                  <th className="py-2 text-start">{L("المستوى", "Level")}</th>
                  <th className="py-2 text-center">{L("الطلاب", "Students")}</th>
                  <th className="py-2 text-center">{L("في التدريب", "In Co-op")}</th>
                  <th className="py-2 text-center">{L("وظفوا", "Employed")}</th>
                  <th className="py-2 text-center">{L("باحثون", "Seeking")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3B75]/50">
                <tr><td className="py-3 font-bold text-white">{L("المستوى السابع", "Level 7")}</td><td className="py-3 text-center">64</td><td className="py-3 text-center text-[#7C95BC]">—</td><td className="py-3 text-center text-[#7C95BC]">—</td><td className="py-3 text-center text-[#7C95BC]">—</td></tr>
                <tr><td className="py-3 font-bold text-white">{L("المستوى الثامن", "Level 8")}</td><td className="py-3 text-center">58</td><td className="py-3 text-center font-bold text-[#8FB4FF]">58</td><td className="py-3 text-center text-[#7C95BC]">—</td><td className="py-3 text-center text-[#7C95BC]">—</td></tr>
                <tr><td className="py-3 font-bold text-white">{L("خريجو الدفعة", "Graduates")}</td><td className="py-3 text-center">64</td><td className="py-3 text-center text-[#7C95BC]">—</td><td className="py-3 text-center font-bold text-emerald-400">52</td><td className="py-3 text-center font-bold text-amber-300">12</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <aside className="lg:col-span-4 faeda-card p-6 space-y-4 sticky top-20">
          <h2 className="text-base font-extrabold text-white faeda-section-title">{L("مسار التقييم", "Evaluation Path")}</h2>
          {[
            L("المشرف الأكاديمي يقيّم الطالب", "Academic supervisor evaluates"),
            L("مسؤول التدريب والتوظيف يراجع", "Coordinator reviews"),
            L("تصلك أنت للاعتماد", "Arrives for your approval"),
            L("يعتمد التقييم في سجل الطالب", "Recorded in student profile"),
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2.5 text-xs text-[#D7E3F8]">
              <span className="w-6 h-6 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0] text-[10px] font-black text-white flex items-center justify-center shrink-0">{i + 1}</span>
              {s}
            </div>
          ))}
        </aside>
      </div>
    </div>
  )
}
