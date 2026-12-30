import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Bookmark, Briefcase, Globe2, Laptop, Plane, ShieldCheck } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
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
  const { tl, language, isRTL, setLanguage } = useTrilingual()
  const [jobs, setJobs] = useState<GlobalJob[]>([])
  const [savedIds, setSavedIds] = useState<string[]>([])
  const [fx, setFx] = useState<Record<string, number>>({ SAR: 1, USD: 0.2667, EUR: 0.246, GBP: 0.21, AED: 0.98, QAR: 0.97, CAD: 0.365, MYR: 1.24 })
  const [country, setCountry] = useState("all")
  const [mode, setMode] = useState("all")
  const [visaOnly, setVisaOnly] = useState(false)
  const [relocOnly, setRelocOnly] = useState(false)
  const [displayCurrency, setDisplayCurrency] = useState("SAR")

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
    <div dir={isRTL ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-16 lg:pb-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-400">{tl("الفرص", "Opportunities", "अवसर")}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">{tl("وظائف عالمية", "Global Jobs", "ग्लोबल नौकरियाँ")}</h1>
          <p className="mt-1 text-sm text-slate-400">
            {tl(
              "ابحث عن وظائف في أكثر من دولة، مع التأشيرة والانتقال والرواتب بعملتك.",
              "Search international roles with visa sponsorship, relocation, and salary conversion.",
              "वीज़ा प्रायोजन, रीलोकेशन और अपनी मुद्रा में वेतन रूपांतरण के साथ अंतर्राष्ट्रीय नौकरियाँ खोजें।"
            )}
          </p>
        </div>
        <div className="flex gap-1 rounded-xl border border-white/10 bg-[#0A1D3D] p-1 text-xs">
          <button type="button" onClick={() => setLanguage("ar")} className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${language === "ar" ? "bg-[#2F6BF0] text-white" : "text-slate-300"}`}>العربية</button>
          <button type="button" onClick={() => setLanguage("en")} className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${language === "en" ? "bg-[#2F6BF0] text-white" : "text-slate-300"}`}>English</button>
          <button type="button" onClick={() => setLanguage("hi")} className={`rounded-lg px-3 py-1 font-bold cursor-pointer ${language === "hi" ? "bg-[#2F6BF0] text-white" : "text-slate-300"}`}>हिन्दी</button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: tl("الدول", "Countries", "देश"), value: Math.max(0, countries.length - 1), icon: Globe2, color: "text-blue-400" },
          { label: tl("الوظائف المعروضة", "Open Roles", "खुली नौकरियाँ"), value: filtered.length, icon: Briefcase, color: "text-emerald-400" },
          { label: tl("بتأشيرة", "Visa Sponsored", "वीज़ा प्रायोजित"), value: visaCount, icon: Plane, color: "text-sky-400" },
          { label: tl("عن بُعد", "Remote", "रिमोट"), value: remoteCount, icon: Laptop, color: "text-amber-400" },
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
            <h2 className="text-sm font-bold text-white">{tl("التصفية", "Filters", "फ़िल्टर")}</h2>

            <div>
              <label className="mb-1.5 block text-slate-300">{tl("الدولة", "Country", "देश")}</label>
              <div className="flex flex-wrap gap-1.5">
                {countries.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCountry(c)}
                    className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                      country === c ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#061329] text-slate-300"
                    }`}
                  >
                    {c === "all" ? tl("كل الدول", "All Countries", "सभी देश") : c}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-slate-300">{tl("نمط العمل", "Work Mode", "कार्य मोड")}</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "all", label: tl("الكل", "All", "सभी") },
                  { key: "onsite", label: tl("حضوري", "On-site", "ऑन-साइट") },
                  { key: "hybrid", label: tl("هجين", "Hybrid", "हाइब्रिड") },
                  { key: "remote", label: tl("عن بُعد", "Remote", "रिमोट") },
                ].map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMode(m.key)}
                    className={`rounded-full px-3 py-1 font-semibold cursor-pointer ${
                      mode === m.key ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#061329] text-slate-300"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-slate-200">{tl("تأشيرة عمل تتكفل بها الشركة", "Visa Sponsorship", "वीज़ा प्रायोजन")}</span>
              <input type="checkbox" checked={visaOnly} onChange={(e) => setVisaOnly(e.target.checked)} className="accent-blue-500" />
            </label>

            <label className="flex cursor-pointer items-center justify-between">
              <span className="text-slate-200">{tl("دعم الانتقال والسكن", "Relocation Support", "रीलोकेशन सहायता")}</span>
              <input type="checkbox" checked={relocOnly} onChange={(e) => setRelocOnly(e.target.checked)} className="accent-blue-500" />
            </label>

            <div>
              <label className="mb-1 block text-slate-300">{tl("عرض الرواتب بعملة", "Display Currency", "मुद्रा चुनें")}</label>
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
              {tl("جاهزيتك للعمل في الخارج", "International Readiness", "अंतर्राष्ट्रीय तत्परता")}
            </h3>
            {[
              { label: tl("جواز السفر موثّق", "Passport verified", "पासपोर्ट सत्यापित"), status: tl("منجز", "Done", "पूर्ण"), color: "text-emerald-300" },
              { label: tl("تصديق المؤهل دولياً", "Degree attestation", "डिग्री प्रमाणीकरण"), status: tl("قيد المراجعة", "In Review", "समीक्षाधीन"), color: "text-amber-300" },
              { label: tl("توثيق الخبرة من جهة العمل", "Experience verified", "अनुभव सत्यापित"), status: tl("منجز", "Done", "पूर्ण"), color: "text-emerald-300" },
              { label: tl("وثائق الانتقال", "Relocation documents", "रीलोकेशन दस्तावेज़"), status: tl("لم يبدأ", "Not Started", "शुरू नहीं"), color: "text-slate-400" },
            ].map((item) => (
              <div key={item.label} className="flex justify-between rounded-lg bg-[#061329]/80 px-3 py-2">
                <span className="text-slate-200">{item.label}</span>
                <span className={`font-bold ${item.color}`}>{item.status}</span>
              </div>
            ))}
            <Link to="/verification" className="block rounded-xl bg-[#2F6BF0]/20 py-2 text-center font-bold text-blue-300 hover:bg-[#2F6BF0]/30">
              {tl("إكمال التوثيق", "Complete Verification", "सत्यापन पूरा करें")}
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
                      <h3 className="text-sm font-extrabold text-white">{language === "ar" ? job.title : job.title_en}</h3>
                      <p className="text-xs text-slate-400">{job.company} · {job.city}, {job.country}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      {job.match}%
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded-md bg-white/10 px-2 py-0.5 text-slate-200">
                      {job.mode === "remote"
                        ? tl("عن بُعد", "Remote", "रिमोट")
                        : job.mode === "hybrid"
                        ? tl("هجين", "Hybrid", "हाइब्रिड")
                        : tl("حضوري", "On-site", "ऑन-साइट")}
                    </span>
                    {job.visa && <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-sky-300">{tl("تأشيرة عمل", "Visa Sponsored", "वीज़ा")}</span>}
                    {job.relocation && <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-emerald-300">{tl("دعم الانتقال", "Relocation", "रीलोकेशन")}</span>}
                  </div>

                  <div className="mt-4 rounded-xl bg-[#061329]/80 p-3 text-xs">
                    <p className="font-mono font-bold text-white" dir="ltr">
                      {convert(job.salary_min, job.orig_currency)} – {convert(job.salary_max, job.orig_currency)} {displayCurrency}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400" dir="ltr">
                      {tl("الأصلي", "Original", "मूल")}: {job.salary_min.toLocaleString()} – {job.salary_max.toLocaleString()} {job.orig_currency}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleSave(job.id)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                      isSaved ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : "border-white/15 bg-white/5 text-slate-200"
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {isSaved ? tl("محفوظة", "Saved", "सहेजा गया") : tl("حفظ", "Save", "सहेजें")}
                  </button>
                  <Link
                    to="/jobs"
                    className="flex-1 rounded-xl bg-[#2F6BF0] py-2 text-center text-xs font-bold text-white hover:bg-blue-500"
                  >
                    {tl("تقديم", "Apply", "आवेदन करें")}
                  </Link>
                </div>
              </div>
            )
          })}
        </section>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: tl("اللغة والمنطقة", "Language & Region", "भाषा और क्षेत्र"), description: tl("اضبط عملتك ومنطقتك الزمنية وتقويمك.", "Set your currency, timezone, and calendar.", "अपनी मुद्रा और समय क्षेत्र चुनें।"), to: "/language-region", accent: "cobalt" },
          { title: tl("جامعات عالمية", "Global Universities", "ग्लोबल विश्वविद्यालय"), description: tl("قارن الجامعات الدولية واعتماداتها.", "Compare international universities & accreditations.", "अंतर्राष्ट्रीय विश्वविद्यालयों की तुलना करें।"), to: "/global-universities", accent: "sky" },
          { title: tl("مركز التوثيق", "Verification Center", "सत्यापन केंद्र"), description: tl("أكمل التصديق الدولي لمؤهلاتك.", "Complete international credential verification.", "अंतर्राष्ट्रीय सत्यापन पूरा करें।"), to: "/verification", accent: "emerald" },
        ]}
      />
    </div>
  )
}
