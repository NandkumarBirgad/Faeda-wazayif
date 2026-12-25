import { useEffect, useState } from "react"
import { Landmark, Clock, CheckCircle2, Briefcase, TrendingUp, RotateCcw } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface CollegeOutput {
  id: string
  name: string
  departments: number
  alignment: number
  jobs_created: number
  hired: number
  faculty_rating: number
  accreditations: string
  status: "pending" | "accepted" | "returned" | "not_sent"
}

export function UniversityOutputsPage() {
  const [colleges, setColleges] = useState<CollegeOutput[]>([])
  const [notice, setNotice] = useState("")

  useEffect(() => {
    portalService.getUniversityOutputs().then(setColleges).catch(() => {})
  }, [])

  const updateCollege = async (id: string, status: "accepted" | "returned") => {
    const res = await portalService.updateUniversityOutput(id, status)
    if (res?.colleges) setColleges(res.colleges)
    setNotice(status === "accepted" ? "تم قبول تقرير الكلية وإدراجه في الملخص الموحد" : "أُعيد تقرير الكلية للمراجعة بملاحظة")
    setTimeout(() => setNotice(""), 3000)
  }

  const accepted = colleges.filter((c) => c.status === "accepted")
  const pendingCount = colleges.filter((c) => c.status === "pending").length
  const totalJobs = accepted.reduce((s, c) => s + c.jobs_created, 0)
  const avgAlign = accepted.length ? `${Math.round(accepted.reduce((s, c) => s + c.alignment, 0) / accepted.length)}%` : "—"

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">رئاسة الجامعة · المخرجات</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">مخرجات الجامعة</h1>
        <p className="mt-1 text-sm text-slate-400">
          تصل إليك تقارير وكلاء الكليات مرتبة، فتقبلها أو تعيدها، ثم تصدر ملخصاً موحداً.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          {notice}
        </div>
      )}

      {/* 5 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: "الكليات", value: colleges.length, sub: "عدد الكليات", icon: Landmark, color: "text-blue-400" },
          { label: "بانتظار قرارك", value: pendingCount, sub: "تقارير وصلت", icon: Clock, color: "text-amber-400" },
          { label: "مقبولة", value: accepted.length, sub: "ضمن الملخص", icon: CheckCircle2, color: "text-emerald-400" },
          { label: "وظائف مستحدثة", value: totalJobs, sub: "من الكليات المقبولة", icon: Briefcase, color: "text-sky-400" },
          { label: "مواكبة السوق", value: avgAlign, sub: "متوسط الكليات المقبولة", icon: TrendingUp, color: "text-emerald-400" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{k.label}</span>
              <k.icon className={`h-4 w-4 ${k.color}`} />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">{k.value}</p>
            <p className="text-[11px] text-slate-400">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Colleges Comparison Table */}
      <section className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
        <div className="mb-4">
          <h2 className="text-base font-bold text-white">الكليات ومخرجاتها</h2>
          <p className="text-xs text-slate-400">مقارنة الكليات في صف واحد.</p>
        </div>

        <table className="w-full min-w-[700px] text-right text-xs">
          <thead>
            <tr className="border-b border-white/10 text-slate-400">
              <th className="py-3">الكلية</th>
              <th className="py-3 text-center">الأقسام</th>
              <th className="py-3">مواكبة السوق</th>
              <th className="py-3 text-center">وظائف مستحدثة</th>
              <th className="py-3 text-center">تم توظيفهم</th>
              <th className="py-3 text-center">تقييم الكادر</th>
              <th className="py-3 text-center">اعتمادات سارية</th>
              <th className="py-3 text-center">الحالة</th>
              <th className="py-3 text-center">قرار</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {colleges.map((c) => (
              <tr key={c.id} className="hover:bg-white/5">
                <td className="py-3.5 font-bold text-white">{c.name}</td>
                <td className="py-3.5 text-center text-slate-300">{c.departments}</td>
                <td className="py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-emerald-400" style={{ width: `${c.alignment}%` }} />
                    </div>
                    <span className="font-mono text-emerald-300">{c.alignment}%</span>
                  </div>
                </td>
                <td className="py-3.5 text-center font-bold text-white">{c.jobs_created}</td>
                <td className="py-3.5 text-center text-slate-300">{c.hired}</td>
                <td className="py-3.5 text-center font-semibold text-amber-300">{c.faculty_rating}</td>
                <td className="py-3.5 text-center text-slate-300">{c.accreditations}</td>
                <td className="py-3.5 text-center">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      c.status === "accepted"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : c.status === "pending"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-600/40 text-slate-300"
                    }`}
                  >
                    {c.status === "accepted" ? "مقبول" : c.status === "pending" ? "بانتظار القرار" : c.status === "returned" ? "أعيد بملاحظة" : "لم يصل بعد"}
                  </span>
                </td>
                <td className="py-3.5 text-center">
                  {c.status === "pending" ? (
                    <div className="flex justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateCollege(c.id, "accepted")}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-500"
                      >
                        قبول
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCollege(c.id, "returned")}
                        className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[10px] text-slate-300"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-slate-500">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <ContinueJourneyStrip
        items={[
          { title: "وكيل الكلية", description: "متابعة مخرجات الأقسام قبل وصولها لرئاسة الجامعة.", to: "/university/vice-dean", accent: "sky" },
          { title: "مؤشرات الأداء (KPIs)", description: "شرح كل مؤشر وقيمته ومستهدفه في الجامعة.", to: "/university/kpis", accent: "cobalt" },
          { title: "دليل الجامعات", description: "استعراض الجامعة والكليات كما تراها الشركات.", to: "/universities-directory", accent: "emerald" },
        ]}
      />
    </div>
  )
}
