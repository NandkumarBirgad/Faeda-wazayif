import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Lightbulb, Upload, CheckCircle2, Sparkles } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { useAuthStore } from "@/store/auth.store"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface Innovation {
  id: string
  title: string
  domain: string
  problem: string
  solution: string
  impact: string
  beneficiaries: string
  stage: "submitted" | "dept_head" | "vice_dean" | "university"
  stage_label: string
}

const DOMAINS = ["الصحة", "التعليم", "البيئة", "التمكين", "الاقتصاد", "التقنية"]
const STAGES = [
  { key: "submitted", label: "رفع" },
  { key: "dept_head", label: "رئيس القسم" },
  { key: "vice_dean", label: "وكيل الكلية" },
  { key: "university", label: "الجامعة" },
] as const

export function StudentInnovationPage() {
  const { user } = useAuthStore()
  const isUniversityRole = user?.role === "university"
  const [items, setItems] = useState<Innovation[]>([])
  const [title, setTitle] = useState("")
  const [domain, setDomain] = useState("الصحة")
  const [problem, setProblem] = useState("")
  const [solution, setSolution] = useState("")
  const [impact, setImpact] = useState("")
  const [beneficiaries, setBeneficiaries] = useState("")
  const [hasFile, setHasFile] = useState(true)
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    portalService.getInnovations().then(setItems).catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setBusy(true)
    try {
      const res = await portalService.createInnovation({ title, domain, problem, solution, impact, beneficiaries })
      if (res?.innovations) setItems(res.innovations)
      setTitle("")
      setProblem("")
      setSolution("")
      setImpact("")
      setBeneficiaries("")
      setNotice("تم رفع الابتكار بنجاح وأُرسل إلى رئيس القسم للمراجعة!")
      setTimeout(() => setNotice(""), 3500)
    } finally {
      setBusy(false)
    }
  }

  const stageIndex = (stage: string) => STAGES.findIndex((s) => s.key === stage)

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">ابتكاري</h1>
          <p className="mt-1 text-sm text-slate-400">
            ارفع ابتكارك، وشاهد كيف يراه الآخرون: المشكلة والحل وكيف يساهم، وتابع مساره حتى الجامعة.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/universities-directory" className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10">
            دليل الجامعات
          </Link>
          <Link to="/candidate/experience" className="rounded-xl bg-[#2F6BF0] px-4 py-2 text-xs font-bold text-white hover:bg-blue-500">
            خبراتي ومشاريعي
          </Link>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload Form */}
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">1</span>
            <div>
              <h2 className="text-base font-bold text-white">ارفع ابتكارك</h2>
              <p className="text-xs text-slate-400">يراه رئيس القسم ثم وكيل الكلية ثم الجامعة، ويظهر للشركات بعد الاعتماد.</p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">اسم الابتكار</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="اسم واضح ومختصر"
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">المجال</label>
            <div className="flex flex-wrap gap-2">
              {DOMAINS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDomain(d)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    domain === d ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#061329] text-slate-300 hover:border-blue-400/50"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">المشكلة التي يحلها</label>
            <textarea
              rows={2}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder="من يعاني منها؟ وما حجمها؟"
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">الحل الذي تقدمه</label>
            <textarea
              rows={2}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder="كيف يعمل ابتكارك؟"
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">كيف يساهم الحل</label>
            <textarea
              rows={2}
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              placeholder="ما الأثر الذي يحققه للمستفيدين والمجتمع؟"
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">المستفيدون</label>
            <input
              type="text"
              value={beneficiaries}
              onChange={(e) => setBeneficiaries(e.target.value)}
              placeholder="مثال: مرضى العيادات"
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={hasFile} onChange={(e) => setHasFile(e.target.checked)} className="accent-blue-500" />
            <Upload className="h-3.5 w-3.5 text-blue-400" />
            إرفاق ملف العرض أو النموذج الأولي
          </label>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2F6BF0] py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-60"
          >
            <Lightbulb className="h-4 w-4" />
            {busy ? "جاري الرفع..." : "رفع الابتكار"}
          </button>
        </form>

        {/* Live Preview & Path Tracker */}
        <div className="space-y-5 lg:col-span-6">
          <section className="rounded-2xl border border-blue-500/30 bg-[#0A1D3D]/80 p-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-400" />
                <h2 className="text-base font-bold text-white">معاينة: كما يراه الآخرون</h2>
              </div>
              <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-bold text-blue-300">{domain}</span>
            </div>
            <p className="mb-4 text-xs text-slate-400">تتحدّث المعاينة مباشرة أثناء كتابتك.</p>

            <div className="rounded-xl border border-white/10 bg-[#061329]/90 p-5">
              <p className="text-xs text-slate-400">المبتكر · كلية الحاسب والمعلومات</p>
              <h3 className="mt-1 text-lg font-extrabold text-white">{title || "اسم ابتكارك"}</h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-[#0A1D3D]/70 p-3">
                  <p className="text-[11px] font-bold text-blue-300">المشكلة</p>
                  <p className="mt-1 text-xs text-slate-300">{problem || "ستظهر هنا المشكلة التي يحلها ابتكارك."}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0A1D3D]/70 p-3">
                  <p className="text-[11px] font-bold text-emerald-300">الحل</p>
                  <p className="mt-1 text-xs text-slate-300">{solution || "سيظهر هنا الحل الذي تقدمه."}</p>
                </div>
              </div>
              <div className="mt-3 rounded-lg border border-white/10 bg-[#0A1D3D]/70 p-3">
                <p className="text-[11px] font-bold text-sky-300">كيف يساهم الحل</p>
                <p className="mt-1 text-xs text-slate-300">{impact || "سيظهر هنا كيف يساهم الحل في المجتمع."}</p>
                <p className="mt-2 text-[11px] text-slate-400">المستفيدون: {beneficiaries || "—"}</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-6">
            <h2 className="mb-4 text-base font-bold text-white">ابتكاراتي ومسارها</h2>
            <div className="space-y-4">
              {items
                .filter((inn, idx, arr) => {
                  const sig = `${(inn.title || "").trim().toLowerCase()}|${inn.domain}|${inn.stage}`
                  return arr.findIndex((x) => `${(x.title || "").trim().toLowerCase()}|${x.domain}|${x.stage}` === sig) === idx
                })
                .map((inn) => {
                const idx = stageIndex(inn.stage)
                return (
                  <div key={inn.id} className="rounded-xl border border-white/10 bg-[#061329]/80 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-white">{inn.title}</p>
                        <p className="text-[11px] text-blue-300">{inn.stage_label} · {inn.domain}</p>
                      </div>
                      <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        {inn.stage_label}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-4 gap-2">
                      {STAGES.map((st, sIdx) => (
                        <div
                          key={st.key}
                          className={`rounded-lg px-2 py-1 text-center text-[10px] font-bold ${
                            sIdx <= idx ? "bg-[#2F6BF0]/30 text-blue-200 border border-blue-400/40" : "bg-white/5 text-slate-500"
                          }`}
                        >
                          {st.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>

      <ContinueJourneyStrip
        items={
          isUniversityRole
            ? [
                { title: "أبحاثي العلمية (عضو هيئة التدريس)", description: "رفع الأبحاث العلمية ومتابعة التحكيم والنشر.", to: "/university/research", accent: "cobalt" },
                { title: "وكيل الكلية", description: "بيانات الكلية ومراجعة مخرجات الأقسام.", to: "/university/vice-dean", accent: "sky" },
                { title: "دليل الجامعات", description: "استعراض الجامعات والكليات والمشاريع المعتمدة.", to: "/universities-directory", accent: "emerald" },
              ]
            : [
                { title: "تدريبي التعاوني", description: "متابعة ساعات التدريب والتقارير الأسبوعية.", to: "/candidate/coop-training", accent: "cobalt" },
                { title: "تقاريري", description: "عرض تقارير الأداء والتقدم المهني.", to: "/candidate/reports", accent: "sky" },
                { title: "بطاقتي (سيرة فائدة)", description: "أرفق سيرتك وابتكاراتك ببطاقتك الذكية.", to: "/candidate/my-card", accent: "emerald" },
              ]
        }
      />
    </div>
  )
}
