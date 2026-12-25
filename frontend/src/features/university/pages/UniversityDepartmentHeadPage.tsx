import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  Check,
  RotateCcw,
  TrendingUp,
  Briefcase,
  Users,
  Award,
  Send,
  Star,
  AlertCircle,
  CheckCircle2,
} from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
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
  const [tab, setTab] = useState<"overview" | "courses" | "innovations" | "faculty" | "accreditations" | "incoming">("overview")
  const [items, setItems] = useState<IncomingEval[]>([
    { id: "d1", student: "خالد العمري", company: "شركة النطاق السحابي", supervisor: "د. عبدالله السالم", score: 88, visited: true, tag: "ربط المعرفة بالتطبيق", note: "التزم الطالب بالحضور وأنجز وحدة كاملة، تمت زيارة الجهة والمتابعة مع مشرفها.", status: "pending" },
    { id: "d2", student: "ريم الدوسري", company: "مجموعة الحلول الرقمية", supervisor: "د. منى الحربي", score: 81, visited: true, tag: "مهارة تقنية جديدة", note: "أداء جيد ويحتاج تحسين توثيق العمل.", status: "pending" },
    { id: "d3", student: "سلطان الحربي", company: "درع السيبرانية", supervisor: "د. فهد العتيبي", score: 74, visited: false, tag: "حل مشكلة حقيقية", note: "لم تتم زيارة الجهة بعد والمتابعة عن بعد فقط.", status: "pending" },
  ])
  const [sections, setSections] = useState({
    courses: true,
    innovations: true,
    faculty: true,
    accreditations: true,
  })
  const [note, setNote] = useState("")
  const [sending, setSending] = useState(false)
  const [sentOk, setSentOk] = useState(false)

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
    toast.success(status === "approved" ? "تم اعتماد التقييم في سجل الطالب" : "أُعيد التقييم للمراجعة بملاحظة")
  }

  const handleSendToViceDean = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      await portalService.sendDepartmentOutputToViceDean({ dept_id: "dept-cs", sections, note })
      setSentOk(true)
      toast.success("تم رفع مخرجات القسم إلى وكيل الكلية بنجاح!")
      setTimeout(() => setSentOk(false), 3500)
    } finally {
      setSending(false)
    }
  }

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-400">رئيس القسم · علوم الحاسب</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">مخرجات القسم</h1>
          <p className="mt-1 text-sm text-slate-400">
            كل ما أنتجه القسم في مكان واحد: المواد ومواكبتها للسوق، الابتكارات وأثرها في التوظيف، الكادر والأبحاث، والاعتمادات الدولية.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/university/vice-dean" className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10">
            وكيل الكلية
          </Link>
          <Link to="/university/research" className="rounded-xl bg-[#2F6BF0] px-4 py-2 text-xs font-bold text-white hover:bg-blue-500">
            الأبحاث العلمية
          </Link>
        </div>
      </div>

      {/* 5 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: "مواكبة المواد للسوق", value: "82%", sub: "متوسط تغطية المهارات", icon: TrendingUp, color: "text-emerald-400" },
          { label: "وظائف مستحدثة", value: "3", sub: "من ابتكارات معتمدة", icon: Briefcase, color: "text-sky-400" },
          { label: "توظيف / ترشيح", value: "8 / 5", sub: "مرشحون ومعيّنون", icon: Users, color: "text-blue-400" },
          { label: "تقييم الكادر", value: "4.3", sub: "من 5", icon: Star, color: "text-amber-400" },
          { label: "اعتمادات دولية", value: "1/1", sub: "سارية من إجمالي البرامج", icon: Award, color: "text-emerald-400" },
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
          { key: "overview", label: "نظرة عامة" },
          { key: "courses", label: "المواد وسوق العمل" },
          { key: "innovations", label: "الابتكارات والوظائف" },
          { key: "faculty", label: "الكادر والأبحاث" },
          { key: "accreditations", label: "الاعتمادات الدولية" },
          { key: "incoming", label: `الوارد (${items.filter((i) => i.status === "pending").length})` },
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Content */}
        <div className="space-y-5 lg:col-span-7">
          {tab === "overview" && (
            <>
              <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
                <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-white">
                  <AlertCircle className="h-4 w-4 text-amber-400" />
                  ما يحتاج قرارك
                </h2>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#061329]/80 p-3.5">
                    <div>
                      <p className="font-bold text-white">1 مواد دون 75% مواكبة</p>
                      <p className="text-slate-400">تحتاج تحديث المحتوى لتواكب المهارات المطلوبة.</p>
                    </div>
                    <button type="button" onClick={() => setTab("courses")} className="rounded-lg bg-white/10 px-3 py-1.5 font-bold text-white">
                      عرض المواد
                    </button>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#061329]/80 p-3.5">
                    <div>
                      <p className="font-bold text-white">1 ابتكار بانتظار الاعتماد</p>
                      <p className="text-slate-400">اعتمادها يحتسب أثرها في الوظائف المستحدثة.</p>
                    </div>
                    <button type="button" onClick={() => setTab("innovations")} className="rounded-lg bg-white/10 px-3 py-1.5 font-bold text-white">
                      مراجعة
                    </button>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5">
                <h2 className="mb-4 text-base font-bold text-white">مخرجات القسم في سطر</h2>
                <div className="space-y-4 text-xs">
                  {[
                    { label: "مواكبة المواد لسوق العمل", detail: "5 مواد · 1 تحتاج تحديثاً", pct: 82, value: "82%", color: "bg-emerald-400" },
                    { label: "ابتكارات معتمدة", detail: "3 وظائف مستحدثة · 8 تم توظيفهم · 5 مرشحون", pct: 67, value: "2/3", color: "bg-blue-400" },
                    { label: "تقييم الكادر والأبحاث", detail: "13 بحثاً منشوراً · 5 قيد التحكيم", pct: 86, value: "4.3/5", color: "bg-amber-400" },
                    { label: "الاعتمادات الدولية", detail: "1 سارية من 1", pct: 100, value: "1/1", color: "bg-emerald-400" },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-white">{row.label}</span>
                          <span className="mr-2 text-slate-400">{row.detail}</span>
                        </div>
                        <span className="font-mono font-bold text-white">{row.value}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div className={`h-full rounded-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {tab === "courses" && (
            <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5 space-y-3">
              <h2 className="text-base font-bold text-white">المواد ومواكبتها لسوق العمل</h2>
              {[
                { name: "تطوير تطبيقات الويب الحديثة", pct: 91, status: "مواكب" },
                { name: "قواعد البيانات المتقدمة", pct: 86, status: "مواكب" },
                { name: "هندسة البرمجيات الرشيقة", pct: 84, status: "مواكب" },
                { name: "الحوسبة السحابية (بحاجة تحديث)", pct: 68, status: "تحتاج تحديث" },
              ].map((c) => (
                <div key={c.name} className="flex items-center justify-between rounded-xl bg-[#061329]/80 p-3.5 text-xs">
                  <span className="font-bold text-white">{c.name}</span>
                  <div className="flex items-center gap-3">
                    <span className={c.pct >= 75 ? "text-emerald-300 font-mono" : "text-amber-300 font-mono"}>{c.pct}%</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.pct >= 75 ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                      {c.status}
                    </span>
                  </div>
                </div>
              ))}
            </section>
          )}

          {tab === "innovations" && (
            <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5 space-y-3">
              <h2 className="text-base font-bold text-white">الابتكارات والوظائف المستحدثة</h2>
              {[
                { title: "منصة «مواعيد» لحجز العيادات", jobs: 2, status: "معتمد" },
                { title: "تطبيق «تيسير» للتواصل بالإشارة", jobs: 1, status: "معتمد" },
                { title: "أداة تلخيص المحاضرات بالعربية", jobs: 0, status: "بانتظار الاعتماد" },
              ].map((inn) => (
                <div key={inn.title} className="flex items-center justify-between rounded-xl bg-[#061329]/80 p-3.5 text-xs">
                  <div>
                    <p className="font-bold text-white">{inn.title}</p>
                    <p className="text-slate-400">وظائف مستحدثة: {inn.jobs}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${inn.status === "معتمد" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>
                    {inn.status}
                  </span>
                </div>
              ))}
            </section>
          )}

          {tab === "faculty" && (
            <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-white">الكادر والأبحاث</h2>
                <Link to="/university/research" className="text-xs font-bold text-blue-400 hover:underline">إدارة الأبحاث ←</Link>
              </div>
              {[
                { name: "د. محمد العلي", papers: 6, rating: "4.6 / 5" },
                { name: "د. سارة الحربي", papers: 4, rating: "4.4 / 5" },
                { name: "د. عبدالله السالم", papers: 3, rating: "4.1 / 5" },
              ].map((f) => (
                <div key={f.name} className="flex items-center justify-between rounded-xl bg-[#061329]/80 p-3.5 text-xs">
                  <span className="font-bold text-white">{f.name}</span>
                  <span className="text-slate-300">{f.papers} أبحاث · <span className="text-amber-300 font-bold">{f.rating}</span></span>
                </div>
              ))}
            </section>
          )}

          {tab === "accreditations" && (
            <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5 space-y-3">
              <h2 className="text-base font-bold text-white">الاعتمادات الدولية</h2>
              <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 text-xs">
                <div>
                  <p className="font-bold text-white">اعتماد ABET — بكالوريوس علوم الحاسب</p>
                  <p className="text-slate-400">سارٍ حتى ديسمبر 2028</p>
                </div>
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-bold text-emerald-300">سارٍ</span>
              </div>
            </section>
          )}

          {tab === "incoming" && (
            <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-5 space-y-3">
              <h2 className="text-base font-bold text-white">الوارد من مسؤول التدريب والتوظيف</h2>
              {items.map((ev) => (
                <div key={ev.id} className="rounded-xl border border-white/10 bg-[#061329]/80 p-4 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{ev.student} · {ev.company}</span>
                    <span className="font-mono font-bold text-emerald-300">{ev.score}%</span>
                  </div>
                  <p className="text-slate-400">{ev.note}</p>
                  {ev.status === "pending" && (
                    <div className="flex justify-end gap-2 pt-2">
                      <button type="button" onClick={() => updateStatus(ev.id, "returned")} className="inline-flex items-center gap-1 rounded-lg bg-white/5 px-3 py-1 text-slate-300">
                        <RotateCcw className="h-3 w-3" /> إعادة
                      </button>
                      <button type="button" onClick={() => updateStatus(ev.id, "approved")} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white">
                        <Check className="h-3 w-3" /> اعتماد
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}
        </div>

        {/* Left: Send to Vice Dean Panel */}
        <form onSubmit={handleSendToViceDean} className="space-y-4 rounded-2xl border border-blue-500/30 bg-[#0A1D3D]/85 p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <Send className="h-5 w-5 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">رفع مخرجات القسم إلى وكيل الكلية</h2>
              <p className="text-xs text-slate-400">تُرسل مرتبة ومفصّلة لا ملفاً مرفوقاً.</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-semibold text-slate-300">الأقسام المضمّنة في التقرير:</p>
            {([
              { key: "courses", label: "المواد ومواكبتها للسوق" },
              { key: "innovations", label: "الابتكارات والوظائف المستحدثة" },
              { key: "faculty", label: "الكادر والأبحاث" },
              { key: "accreditations", label: "الاعتمادات الدولية" },
            ] as const).map((sec) => (
              <label key={sec.key} className="flex cursor-pointer items-center justify-between rounded-xl bg-[#061329]/80 px-4 py-3">
                <span className="font-semibold text-white">{sec.label}</span>
                <button
                  type="button"
                  onClick={() => setSections({ ...sections, [sec.key]: !sections[sec.key] })}
                  className={`relative h-5 w-10 rounded-full transition ${sections[sec.key] ? "bg-[#2F6BF0]" : "bg-slate-600"}`}
                >
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${sections[sec.key] ? "left-0.5" : "right-0.5"}`} />
                </button>
              </label>
            ))}
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">ملاحظة لوكيل الكلية</label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: بيانات الفصل الأول، مع توصية بتحديث مادتي الحوسبة السحابية"
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-xs text-white outline-none focus:border-blue-500"
            />
          </div>

          {sentOk && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4" /> تم إرسال التقرير إلى وكيل الكلية بنجاح!
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2F6BF0] py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sending ? "جاري الرفع..." : "رفع إلى وكيل الكلية"}
          </button>
        </form>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: "وكيل الكلية", description: "استعراض مخرجات الأقسام بعد رفعها للكلية.", to: "/university/vice-dean", accent: "sky" },
          { title: "رئاسة الجامعة — المخرجات", description: "تقارير وكلاء الكليات والملخص الموحد للجامعة.", to: "/university/outputs", accent: "cobalt" },
          { title: "أبحاثي العلمية", description: "رفع ومتابعة الأبحاث والبراءات المنشورة.", to: "/university/research", accent: "emerald" },
        ]}
      />
    </div>
  )
}
