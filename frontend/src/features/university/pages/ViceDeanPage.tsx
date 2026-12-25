import { useEffect, useState } from "react"
import { Building2, Clock, CheckCircle2, Briefcase, TrendingUp, Send, RotateCcw } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface DeptOutput {
  id: string
  name: string
  alignment: number
  jobs_created: number
  hired_ratio: string
  faculty_rating: number
  papers: number
  accreditations: string
  status: "pending" | "approved" | "not_sent" | "returned"
}

export function ViceDeanPage() {
  const [depts, setDepts] = useState<DeptOutput[]>([])
  const [tab, setTab] = useState<"overview" | "incoming" | "send">("overview")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    portalService.getViceDeanOutputs().then(setDepts).catch(() => {})
  }, [])

  const updateDept = async (id: string, status: "approved" | "returned") => {
    const res = await portalService.updateViceDeanOutput(id, status)
    if (res?.departments) setDepts(res.departments)
    setNotice(status === "approved" ? "تم اعتماد مخرجات القسم وتجهيزها للإرسال للجامعة" : "أُعيدت المخرجات للقسم مع ملاحظة")
    setTimeout(() => setNotice(""), 3000)
  }

  const avgAlignment = depts.length ? Math.round(depts.reduce((s, d) => s + d.alignment, 0) / depts.length) : 81
  const pendingCount = depts.filter((d) => d.status === "pending").length
  const approvedCount = depts.filter((d) => d.status === "approved").length
  const totalJobs = depts.filter((d) => d.status === "approved").reduce((s, d) => s + d.jobs_created, 0)

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">وكيل الكلية · كلية الحاسب والمعلومات</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">مخرجات الكلية</h1>
        <p className="mt-1 text-sm text-slate-400">
          تستلم مخرجات الأقسام مرتبة، تراجعها، ثم ترسل المعتمد منها إلى الجامعة.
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
          { label: "أقسام الكلية", value: depts.length, sub: "عدد الأقسام", icon: Building2, color: "text-blue-400" },
          { label: "بانتظار مراجعتك", value: pendingCount, sub: "أقسام رفعت مخرجاتها", icon: Clock, color: "text-amber-400" },
          { label: "معتمدة", value: approvedCount, sub: "جاهزة للإرسال", icon: CheckCircle2, color: "text-emerald-400" },
          { label: "وظائف مستحدثة", value: totalJobs, sub: "من الأقسام المعتمدة", icon: Briefcase, color: "text-sky-400" },
          { label: "مواكبة السوق", value: `${avgAlignment}%`, sub: "متوسط الكلية", icon: TrendingUp, color: "text-emerald-400" },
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {([
          { key: "overview", label: "نظرة الكلية" },
          { key: "incoming", label: "الوارد من الأقسام" },
          { key: "send", label: "الإرسال إلى الجامعة" },
        ] as const).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              tab === t.key ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#0A1D3D] text-slate-300"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Departments Table */}
      <section className="overflow-x-auto rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
        <h2 className="mb-4 text-base font-bold text-white">الأقسام ومخرجاتها</h2>
        <table className="w-full min-w-[720px] text-right text-xs">
          <thead>
            <tr className="border-b border-white/10 text-slate-400">
              <th className="py-3">القسم</th>
              <th className="py-3">مواكبة السوق</th>
              <th className="py-3 text-center">وظائف مستحدثة</th>
              <th className="py-3 text-center">توظيف / ترشيح</th>
              <th className="py-3 text-center">تقييم الكادر</th>
              <th className="py-3 text-center">أبحاث منشورة</th>
              <th className="py-3 text-center">اعتمادات</th>
              <th className="py-3 text-center">الحالة</th>
              <th className="py-3 text-center">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {depts.map((d) => (
              <tr key={d.id} className="hover:bg-white/5">
                <td className="py-3.5 font-bold text-white">{d.name}</td>
                <td className="py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-emerald-400" style={{ width: `${d.alignment}%` }} />
                    </div>
                    <span className="font-mono text-emerald-300">{d.alignment}%</span>
                  </div>
                </td>
                <td className="py-3.5 text-center font-bold text-white">{d.jobs_created}</td>
                <td className="py-3.5 text-center text-slate-300">{d.hired_ratio}</td>
                <td className="py-3.5 text-center font-semibold text-amber-300">{d.faculty_rating}</td>
                <td className="py-3.5 text-center text-slate-300">{d.papers}</td>
                <td className="py-3.5 text-center text-slate-300">{d.accreditations}</td>
                <td className="py-3.5 text-center">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      d.status === "approved"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : d.status === "pending"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-600/40 text-slate-300"
                    }`}
                  >
                    {d.status === "approved" ? "معتمد" : d.status === "pending" ? "بانتظار المراجعة" : d.status === "returned" ? "أعيد للمراجعة" : "لم يُرفع بعد"}
                  </span>
                </td>
                <td className="py-3.5 text-center">
                  {d.status === "pending" ? (
                    <div className="flex justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateDept(d.id, "approved")}
                        className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-500"
                      >
                        اعتماد
                      </button>
                      <button
                        type="button"
                        onClick={() => updateDept(d.id, "returned")}
                        className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-[10px] text-slate-300"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    </div>
                  ) : d.status === "approved" ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
                      <Send className="h-3 w-3" /> جاهز للجامعة
                    </span>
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
          { title: "رئاسة الجامعة — المخرجات", description: "استقبال تقارير الكليات وإصدار الملخص الموحد.", to: "/university/outputs", accent: "cobalt" },
          { title: "رئيس القسم — المخرجات", description: "مراجعة مخرجات القسم قبل رفعها للكلية.", to: "/university/department-head", accent: "sky" },
          { title: "أبحاثي العلمية", description: "متابعة الأبحاث والبراءات المنشورة.", to: "/university/research", accent: "emerald" },
        ]}
      />
    </div>
  )
}
