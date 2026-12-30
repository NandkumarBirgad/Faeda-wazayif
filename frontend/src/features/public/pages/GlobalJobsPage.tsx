import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Bookmark, Briefcase, Globe2, Laptop, Plane, ShieldCheck } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface GlobalJob {
  id: string
  title: string
  title_en: string
  company: string
  city: string
  country: string
  mode: "onsite" | "hybrid" | "remote"
  visa: boolean
  relocation: boolean
  salary_min: number
  salary_max: number
  orig_currency: string
  match: number
}

export function GlobalJobsPage() {
  const [jobs, setJobs] = useState<GlobalJob[]>([])
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [fx, setFx] = useState<Record<string, number>>({ SAR: 1, USD: 0.2667, EUR: 0.246, GBP: 0.21, AED: 0.98, QAR: 0.97, CAD: 0.365, MYR: 1.24 })
  const [country, setCountry] = useState("all")
  const [mode, setMode] = useState("all")
  const [visaOnly, setVisaOnly] = useState(false)
  const [relocOnly, setRelocOnly] = useState(false)
  const [displayCurrency, setDisplayCurrency] = useState("SAR")
  const [lang, setLang] = useState<"ar" | "en">("ar")

  useEffect(() => {
    portalService
      .getGlobalJobs()
      .then((res) => {
        if (res?.jobs) setJobs(res.jobs)
        if (res?.saved_ids) setSavedIds(res.saved_ids)
        if (res?.fx_rates) setFx(res.fx_rates)
      })
      .catch(() => {})
  }, [])

  const toggleSave = async (jobId: string) => {
    const res = await portalService.toggleSaveGlobalJob(jobId)
    if (res?.saved_ids) setSavedIds(res.saved_ids)
  }

  const convert = (amount: number, fromCurr: string) => {
    const inSar = amount / (fx[fromCurr] || 1)
    return Math.round(inSar * (fx[displayCurrency] || 1)).toLocaleString("en-US")
  }

  const filtered = jobs.filter((j) => {
    if (country !== "all" && j.country !== country) return false
    if (mode !== "all" && j.mode !== mode) return false
    if (visaOnly && !j.visa) return false
    if (relocOnly && !j.relocation) return false
    return true
  })

  const countries = ["all", ...Array.from(new Set(jobs.map((j) => j.country)))]
  const visaCount = filtered.filter((j) => j.visa).length
  const remoteCount = filtered.filter((j) => j.mode === "remote").length

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-16 lg:pb-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-400">{lang === "ar" ? "الفرص" : "Opportunities"}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">{lang === "ar" ? "وظائف عالمية" : "Global Jobs"}</h1>
          <p className="mt-1 text-sm text-slate-400">
            {lang === "ar"
              ? "ابحث عن وظائف في أكثر من دولة، مع التأشيرة والانتقال والرواتب بعملتك."
              : "Search international roles with visa sponsorship, relocation, and salary conversion."}
          </p>
        </div>
        <div className="flex gap-1 rounded-xl border border-white/10 bg-[#0A1D3D] p-1 text-xs">
          <button type="button" onClick={() => setLang("ar")} className={`rounded-lg px-3 py-1 font-bold ${lang === "ar" ? "bg-[#2F6BF0] text-white" : "text-slate-300"}`}>العربية</button>
          <button type="button" onClick={() => setLang("en")} className={`rounded-lg px-3 py-1 font-bold ${lang === "en" ? "bg-[#2F6BF0] text-white" : "text-slate-300"}`}>English</button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: lang === "ar" ? "الدول" : "Countries", value: Math.max(0, countries.length - 1), icon: Globe2, color: "text-blue-400" },
          { label: lang === "ar" ? "الوظائف المعروضة" : "Open Roles", value: filtered.length, icon: Briefcase, color: "text-emerald-400" },
          { label: lang === "ar" ? "بتأشيرة" : "Visa Sponsored", value: visaCount, icon: Plane, color: "text-sky-400" },
          { label: lang === "ar" ? "عن بُعد" : "Remote", value: remoteCount, icon: Laptop, color: "text-amber-400" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{k.label}</span>
              <k.icon className={`h-4 w-4 ${k.color}`} />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-white">{k.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Filters */}
        <aside className="space-y-4 lg:col-span-4">
          <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 text-xs">
            <h2 className="text-sm font-bold text-white">{lang === "ar" ? "التصفية" : "Filters"}</h2>

            <div>
              <label className="mb-1.5 block text-slate-300">{lang === "ar" ? "الدولة" : "Country"}</label>
              <div className="flex flex-wrap gap-1.5">
                {countries.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCountry(c)}
                    className={`rounded-full px-3 py-1 font-semibold transition ${
                      country === c ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#061329] text-slate-300"
                    }`}
                  >
                    {c === "all" ? (lang === "ar" ? "كل الدول" : "All") : c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-slate-300">{lang === "ar" ? "نمط العمل" : "Work Mode"}</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "all", label: lang === "ar" ? "الكل" : "All" },
                  { key: "onsite", label: lang === "ar" ? "حضوري" : "On-site" },
                  { key: "hybrid", label: lang === "ar" ? "هجين" : "Hybrid" },
                  { key: "remote", label: lang === "ar" ? "عن بُعد" : "Remote" },
                ].map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMode(m.key)}
                    className={`rounded-full px-3 py-1 font-semibold ${
                      mode === m.key ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#061329] text-slate-300"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-slate-200">{lang === "ar" ? "تأشيرة عمل تتكفل بها الشركة" : "Visa Sponsorship"}</span>
              <input type="checkbox" checked={visaOnly} onChange={(e) => setVisaOnly(e.target.checked)} className="accent-blue-500" />
            </label>

            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-slate-200">{lang === "ar" ? "دعم الانتقال والسكن" : "Relocation Support"}</span>
              <input type="checkbox" checked={relocOnly} onChange={(e) => setRelocOnly(e.target.checked)} className="accent-blue-500" />
            </label>

            <div>
              <label className="mb-1 block text-slate-300">{lang === "ar" ? "عرض الرواتب بعملة" : "Display Currency"}</label>
              <select
                value={displayCurrency}
                onChange={(e) => setDisplayCurrency(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#061329] px-3 py-2 text-white outline-none"
              >
                {Object.keys(fx).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </section>

          {/* Readiness */}
          <section className="space-y-2.5 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 text-xs">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              {lang === "ar" ? "جاهزيتك للعمل في الخارج" : "International Readiness"}
            </h3>
            {[
              { label: "جواز السفر موثّق", status: "منجز", color: "text-emerald-300" },
              { label: "تصديق المؤهل دولياً", status: "قيد المراجعة", color: "text-amber-300" },
              { label: "توثيق الخبرة من جهة العمل", status: "منجز", color: "text-emerald-300" },
              { label: "وثائق الانتقال", status: "لم يبدأ", color: "text-slate-400" },
            ].map((item) => (
              <div key={item.label} className="flex justify-between rounded-lg bg-[#061329]/80 px-3 py-2">
                <span className="text-slate-200">{item.label}</span>
                <span className={`font-bold ${item.color}`}>{item.status}</span>
              </div>
            ))}
            <Link to="/verification" className="block rounded-xl bg-[#2F6BF0]/20 py-2 text-center font-bold text-blue-300 hover:bg-[#2F6BF0]/30">
              {lang === "ar" ? "إكمال التوثيق" : "Complete Verification"}
            </Link>
          </section>
        </aside>

        {/* Results */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
          {filtered.map((job) => {
            const isSaved = savedIds.includes(job.id)
            return (
              <div key={job.id} className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 transition hover:border-blue-400/50">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">{lang === "ar" ? job.title : job.title_en}</h3>
                      <p className="text-xs text-slate-400">{job.company} · {job.city}، {job.country}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      {job.match}%
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded-md bg-white/10 px-2 py-0.5 text-slate-200">
                      {job.mode === "remote" ? "عن بُعد" : job.mode === "hybrid" ? "هجين" : "حضوري"}
                    </span>
                    {job.visa && <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-300">تأشيرة عمل</span>}
                    {job.relocation && <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-emerald-300">دعم الانتقال</span>}
                  </div>

                  <div className="mt-4 rounded-xl bg-[#061329]/80 p-3 text-xs">
                    <p className="font-mono font-bold text-white" dir="ltr">
                      {convert(job.salary_min, job.orig_currency)} – {convert(job.salary_max, job.orig_currency)} {displayCurrency}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400" dir="ltr">
                      Original: {job.salary_min.toLocaleString()} – {job.salary_max.toLocaleString()} {job.orig_currency}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSave(job.id)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      isSaved ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : "border-white/15 bg-white/5 text-slate-200"
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {isSaved ? (lang === "ar" ? "محفوظة" : "Saved") : (lang === "ar" ? "حفظ" : "Save")}
                  </button>
                  <Link
                    to="/candidate/jobs"
                    className="flex-1 rounded-xl bg-[#2F6BF0] py-2 text-center text-xs font-bold text-white hover:bg-blue-500"
                  >
                    {lang === "ar" ? "تقديم" : "Apply"}
                  </Link>
                </div>
              </div>
            )
          })}
        </section>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: "اللغة والمنطقة", description: "اضبط عملتك ومنطقتك الزمنية وتقويمك.", to: "/language-region", accent: "cobalt" },
          { title: "جامعات عالمية", description: "قارن الجامعات الدولية واعتماداتها.", to: "/global-universities", accent: "sky" },
          { title: "مركز التوثيق", description: "أكمل التصديق الدولي لمؤهلاتك.", to: "/verification", accent: "emerald" },
        ]}
      />
    </div>
  )
}
