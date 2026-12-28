import { useEffect, useState } from "react"
import { BookOpen, FileText, Award, Trash2, CheckCircle2, Send, Quote } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface ResearchItem {
  id: string
  title: string
  type: string
  venue: string
  authors: string
  summary: string
  impact: string
  citations: number
  status: "published" | "review" | "draft"
  stage_label: string
}

const TYPES = ["بحث محكّم", "ورقة مؤتمر", "براءة اختراع", "كتاب أو فصل"]

export function FacultyResearchPage() {
  const [items, setItems] = useState<ResearchItem[]>([])
  const [filter, setFilter] = useState<"all" | "published" | "review" | "draft">("all")
  const [title, setTitle] = useState("")
  const [type, setType] = useState("بحث محكّم")
  const [venue, setVenue] = useState("")
  const [authors, setAuthors] = useState("")
  const [summary, setSummary] = useState("")
  const [impact, setImpact] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    portalService
      .getResearch()
      .then((rows: ResearchItem[]) => {
        const clean = Array.isArray(rows)
          ? rows.filter((r) => !String(r.title || "").includes("بحث تجريبي"))
          : []
        setItems(clean)
      })
      .catch(() => {})
  }, [])

  const flash = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(""), 3000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const res = await portalService.createResearch({ title, type, venue, authors, summary, impact })
    if (res?.research) setItems(res.research)
    setTitle("")
    setVenue("")
    setAuthors("")
    setSummary("")
    setImpact("")
    flash("تم رفع البحث العلمي وإرساله للمراجعة!")
  }

  const handleStatus = async (id: string, status: "review" | "published") => {
    const res = await portalService.updateResearchStatus(id, status)
    if (res?.research) setItems(res.research)
    flash(status === "published" ? "تم تأكيد النشر" : "تم الإرسال للتحكيم")
  }

  const handleDelete = async (id: string) => {
    const res = await portalService.deleteResearch(id)
    if (res?.research) setItems(res.research)
    flash("تم حذف السجل")
  }

  const publishedCount = items.filter((i) => i.status === "published").length
  const reviewCount = items.filter((i) => i.status === "review").length
  const patentCount = items.filter((i) => i.type.includes("براءة")).length
  const totalCitations = items.reduce((acc, i) => acc + (i.citations || 0), 0)
  const visible = items.filter((i) => filter === "all" || i.status === filter)

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-extrabold text-white">أبحاثي العلمية</h1>
        <p className="mt-1 text-sm text-slate-400">
          ارفع أبحاثك وتابع نشرها وتحكيمها، وتصل تلقائياً إلى رئيس القسم والكلية والجامعة.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          {notice}
        </div>
      )}

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "أبحاث منشورة", value: publishedCount, sub: "في مجلات ومؤتمرات", icon: BookOpen, color: "text-emerald-400" },
          { label: "قيد التحكيم", value: reviewCount, sub: "بانتظار القرار", icon: FileText, color: "text-amber-400" },
          { label: "براءات", value: patentCount, sub: "مسجلة أو مقدمة", icon: Award, color: "text-sky-400" },
          { label: "الاقتباسات", value: totalCitations, sub: "إجمالي الاقتباسات", icon: Quote, color: "text-blue-400" },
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upload Form */}
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-white">ارفع بحثاً علمياً</h2>

          <div>
            <label className="mb-1 block text-xs text-slate-300">عنوان البحث</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="العنوان الكامل"
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-slate-300">النوع</label>
            <div className="flex flex-wrap gap-1.5">
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    type === t ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#061329] text-slate-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="الجهة العلمية (مجلة أو مؤتمر)"
              className="rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2 text-xs text-white outline-none"
            />
            <input
              type="text"
              value={authors}
              onChange={(e) => setAuthors(e.target.value)}
              placeholder="الباحثون المشاركون"
              className="rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2 text-xs text-white outline-none"
            />
          </div>

          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="ملخص البحث (المشكلة والمنهج والنتائج)"
            className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2 text-xs text-white outline-none"
          />

          <textarea
            rows={2}
            value={impact}
            onChange={(e) => setImpact(e.target.value)}
            placeholder="ما يضيفه البحث (القيمة العلمية أو التطبيقية للمجتمع والقطاع)"
            className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2 text-xs text-white outline-none"
          />

          <button type="submit" className="w-full rounded-xl bg-[#2F6BF0] py-3 text-sm font-bold text-white hover:bg-blue-500">
            رفع البحث
          </button>
        </form>

        {/* Research List */}
        <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">أبحاثي</h2>
            <div className="flex gap-1 rounded-xl bg-[#061329] p-1 text-xs">
              {([
                { key: "all", label: "الكل" },
                { key: "published", label: "منشور" },
                { key: "review", label: "قيد التحكيم" },
                { key: "draft", label: "مسودة" },
              ] as const).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setFilter(t.key)}
                  className={`rounded-lg px-3 py-1 font-semibold ${filter === t.key ? "bg-[#2F6BF0] text-white" : "text-slate-400"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {visible.map((r) => (
              <div key={r.id} className="rounded-xl border border-white/10 bg-[#061329]/85 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-white">{r.title}</h3>
                    <p className="text-[11px] text-slate-400">{r.type} · {r.venue} · {r.authors}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      r.status === "published"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : r.status === "review"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-slate-600/40 text-slate-300"
                    }`}
                  >
                    {r.status === "published" ? "منشور" : r.status === "review" ? "قيد التحكيم" : "مسودة"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-300">{r.summary}</p>
                <div className="mt-2 rounded-lg bg-[#0A1D3D]/80 px-3 py-2 text-[11px] text-blue-200">
                  <span className="font-bold text-blue-400">ما يضيفه البحث: </span>
                  {r.impact}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-slate-400">المسار: {r.stage_label} · الاقتباسات: {r.citations}</span>
                  <div className="flex items-center gap-2">
                    {r.status === "draft" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(r.id, "review")}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#2F6BF0] px-2.5 py-1 font-bold text-white"
                      >
                        <Send className="h-3 w-3" /> إرسال للتحكيم
                      </button>
                    )}
                    {r.status === "review" && (
                      <button
                        type="button"
                        onClick={() => handleStatus(r.id, "published")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white"
                      >
                        <CheckCircle2 className="h-3 w-3" /> تأكيد النشر
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(r.id)}
                      className="rounded-lg border border-rose-500/30 p-1.5 text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: "رئيس القسم", description: "اعتماد الأبحاث ومخرجات القسم ورفعها للكلية.", to: "/university/department-head", accent: "cobalt" },
          { title: "وكيل الكلية", description: "مراجعة مخرجات الأقسام وإرسالها للجامعة.", to: "/university/vice-dean", accent: "sky" },
          { title: "ابتكاري (الطلاب)", description: "استعرض ابتكارات الطلاب المرفوعة.", to: "/candidate/innovation", accent: "emerald" },
        ]}
      />
    </div>
  )
}
