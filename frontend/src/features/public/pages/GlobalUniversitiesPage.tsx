import { useEffect, useState } from "react"
import { Award, CheckCircle2, Globe2, GraduationCap, Handshake, Scale } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface GlobalUni {
  id: string
  name: string
  country: string
  region: "gulf" | "europe" | "asia" | "na"
  accreditations: string[]
  levels: string[]
  intl_students: number
  employment_rate: number
  partner: boolean
}

export function GlobalUniversitiesPage() {
  const { tl, isRTL } = useTrilingual()
  const [unis, setUnis] = useState<GlobalUni[]>([])
  const [requestedIds, setRequestedIds] = useState<string[]>([])
  const [compareIds, setCompareIds] = useState<string[]>([])
  const [region, setRegion] = useState("all")
  const [accred, setAccred] = useState("all")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    portalService
      .getGlobalUniversities()
      .then((res) => {
        if (res?.universities) setUnis(res.universities)
        if (res?.requested_ids) setRequestedIds(res.requested_ids)
      })
      .catch(() => {})
  }, [])

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    )
  }

  const handleRequest = async (id: string, name: string) => {
    const res = await portalService.requestUniversityPartnership(id)
    if (res?.requested_ids) setRequestedIds(res.requested_ids)
    setNotice(
      tl(
        `تم إرسال طلب الشراكة/التبادل إلى ${name}!`,
        `Partnership / exchange request sent to ${name}!`,
        `${name} को साझेदारी / एक्सचेंज अनुरोध भेजा गया!`
      )
    )
    setTimeout(() => setNotice(""), 3200)
  }

  const filtered = unis.filter((u) => {
    if (region !== "all" && u.region !== region) return false
    if (accred !== "all" && !u.accreditations.includes(accred)) return false
    return true
  })

  const avgEmp = filtered.length ? Math.round(filtered.reduce((s, u) => s + u.employment_rate, 0) / filtered.length) : 0
  const compared = unis.filter((u) => compareIds.includes(u.id))

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">{tl("الشبكة الأكاديمية", "Academic Network", "शैक्षणिक नेटवर्क")}</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">{tl("جامعات حول العالم", "Global Universities", "विश्व भर के विश्वविद्यालय")}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {tl(
            "قارن الجامعات باعتماداتها ونسب توظيف خريجيها، واطلب شراكة تدريب وتبادل.",
            "Compare universities by accreditation and graduate employability, and request training or exchange partnerships.",
            "मान्यता और प्लेसमेंट दर के आधार पर विश्वविद्यालयों की तुलना करें और साझेदारी का अनुरोध करें।"
          )}
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: tl("جامعات", "Universities", "विश्वविद्यालय"), value: filtered.length, icon: GraduationCap, color: "text-blue-400" },
          { label: tl("دول ممثلة", "Countries", "देश"), value: new Set(filtered.map((u) => u.country)).size, icon: Globe2, color: "text-sky-400" },
          { label: tl("شريكة للمنصة", "Platform Partners", "प्लेटफ़ॉर्म साझेदार"), value: filtered.filter((u) => u.partner).length, icon: Handshake, color: "text-emerald-400" },
          { label: tl("متوسط التوظيف", "Avg. Employability", "औसत रोज़गार दर"), value: `${avgEmp}%`, icon: Award, color: "text-amber-400" },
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

      {/* PDF p.13 Layout: Right Filters & Comparison Rail + Left 2-Col Universities Grid */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <aside className="space-y-4 lg:col-span-4 lg:sticky lg:top-20">
          <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 text-xs">
            <h2 className="text-sm font-extrabold text-white">{tl("التصفية", "Filters", "फ़िल्टर")}</h2>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-slate-400">{tl("المنطقة", "Region", "क्षेत्र")}</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "all", label: tl("الكل", "All", "सभी") },
                  { key: "gulf", label: tl("الخليج", "Gulf", "खाड़ी") },
                  { key: "europe", label: tl("أوروبا", "Europe", "यूरोप") },
                  { key: "asia", label: tl("آسيا", "Asia", "एशिया") },
                  { key: "na", label: tl("أمريكا الشمالية", "North America", "उत्तरी अमेरिका") },
                ].map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setRegion(r.key)}
                    className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                      region === r.key
                        ? "bg-[#2F6BF0] text-white"
                        : "border border-white/10 bg-[#061329] text-slate-300 hover:border-blue-400/50"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-slate-400">{tl("الاعتماد الدولي", "Accreditation", "मान्यता")}</p>
              <div className="flex flex-wrap gap-1.5">
                {["all", "ABET", "AACSB", "EQUIS", "AMBA", "WASC"].map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAccred(a)}
                    className={`rounded-full px-3 py-1 font-mono font-semibold transition cursor-pointer ${
                      accred === a
                        ? "bg-emerald-600 text-white"
                        : "border border-white/10 bg-[#061329] text-slate-300 hover:border-emerald-400/50"
                    }`}
                  >
                    {a === "all" ? tl("الكل", "All", "सभी") : a}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-blue-500/25 bg-[#0A1D3D]/85 p-5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-white">
                <Scale className="h-4 w-4 text-amber-400" />
                {tl(`للمقارنة (${compared.length} / 3)`, `Compare (${compared.length} / 3)`, `तुलना (${compared.length} / 3)`)}
              </h2>
              {compared.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
                >
                  {tl("مسح", "Clear", "साफ़ करें")}
                </button>
              )}
            </div>
            {compared.length === 0 ? (
              <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
                {tl(
                  "اختر حتى ثلاث جامعات من القائمة لمقارنتها جنباً إلى جنب.",
                  "Select up to three universities from the list to compare side by side.",
                  "तुलना के लिए सूची से अधिकतम तीन विश्वविद्यालय चुनें।"
                )}
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {compared.map((u) => (
                  <li
                    key={u.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#061329] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-bold text-white">{u.name}</p>
                      <p className="text-[10px] text-emerald-300">
                        {u.country} · {tl("توظيف", "Employed", "रोज़गार")} {u.employment_rate}%
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleCompare(u.id)}
                      className="text-[10px] text-slate-400 hover:text-rose-300 cursor-pointer"
                    >
                      {tl("إزالة", "Remove", "हटाएँ")}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>

        {/* Left Column: Balanced 2-Col Grid */}
        <section className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white">{tl("الجامعات", "Universities", "विश्वविद्यालय")}</h2>
            <span className="text-xs font-semibold text-slate-400">{tl(`${filtered.length} جامعة`, `${filtered.length} universities`, `${filtered.length} विश्वविद्यालय`)}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filtered.map((u) => {
              const isCompared = compareIds.includes(u.id)
              const isRequested = requestedIds.includes(u.id)
              return (
                <div
                  key={u.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 transition hover:border-blue-400/50"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-extrabold text-white">{u.name}</h3>
                        <p className="text-xs text-slate-400">{u.country}</p>
                      </div>
                      {u.partner && (
                        <span className="shrink-0 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {tl("شريكة", "Partner", "साझेदार")}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {u.accreditations.map((ac) => (
                        <span
                          key={ac}
                          className="rounded-md bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-300"
                        >
                          {ac}
                        </span>
                      ))}
                    </div>

                    <p className="mt-2.5 text-[11px] text-slate-400">
                      {u.levels.join(" · ")} · {tl("طلاب دوليون", "Intl. students", "अंतर्राष्ट्रीय छात्र")} {u.intl_students}%
                    </p>

                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-slate-400">{tl("توظيف الخريجين", "Graduate Employment", "स्नातक रोज़गार")}</span>
                        <span className="font-mono font-bold text-emerald-300">{u.employment_rate}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-emerald-400"
                          style={{ width: `${u.employment_rate}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(u.id)}
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                        isCompared
                          ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                          : "border-white/15 bg-white/5 text-slate-200"
                      }`}
                    >
                      <Scale className="h-3.5 w-3.5" />
                      {isCompared ? tl("مختارة", "Selected", "चयनित") : tl("مقارنة", "Compare", "तुलना")}
                    </button>
                    <button
                      type="button"
                      disabled={isRequested}
                      onClick={() => handleRequest(u.id, u.name)}
                      className="flex-1 rounded-xl bg-[#2F6BF0] py-2 text-xs font-bold text-white transition hover:bg-blue-500 disabled:bg-emerald-700 cursor-pointer"
                    >
                      {isRequested
                        ? tl("تم إرسال الطلب", "Request Sent", "अनुरोध भेजा गया")
                        : u.partner
                        ? tl("اطلب تبادلاً", "Request Exchange", "एक्सचेंज अनुरोध")
                        : tl("طلب شراكة", "Request Partnership", "साझेदारी अनुरोध")}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {/* Full Comparison Table */}
      {compared.length > 0 && (
        <section className="overflow-x-auto rounded-2xl border border-blue-500/30 bg-[#0A1D3D]/85 p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Scale className="h-4 w-4 text-amber-400" />
              {tl(`مقارنة الجامعات (${compared.length} / 3)`, `University Comparison (${compared.length} / 3)`, `विश्वविद्यालय तुलना (${compared.length} / 3)`)}
            </h2>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              {tl("مسح الكل", "Clear All", "सभी हटाएँ")}
            </button>
          </div>
          <table className="w-full min-w-[540px] text-start text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2 text-start">{tl("الجامعة", "University", "विश्वविद्यालय")}</th>
                <th className="py-2 text-start">{tl("الدولة", "Country", "देश")}</th>
                <th className="py-2 text-start">{tl("الاعتمادات", "Accreditations", "मान्यता")}</th>
                <th className="py-2 text-center">{tl("طلاب دوليون", "Intl. Students", "अंतर्राष्ट्रीय छात्र")}</th>
                <th className="py-2 text-center">{tl("توظيف الخريجين", "Employment", "रोज़गार")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {compared.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 font-bold text-white">{u.name}</td>
                  <td className="py-2.5 text-slate-300">{u.country}</td>
                  <td className="py-2.5 font-mono text-blue-300">{u.accreditations.join(", ")}</td>
                  <td className="py-2.5 text-center text-white">{u.intl_students}%</td>
                  <td className="py-2.5 text-center font-bold text-emerald-300">{u.employment_rate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <ContinueJourneyStrip
        items={[
          { title: tl("وظائف عالمية", "Global Jobs", "ग्लोबल नौकरियाँ"), description: tl("استعرض الوظائف الدولية بعملتك المفضلة.", "Browse international jobs in your preferred currency.", "अपनी पसंदीदा मुद्रा में अंतर्राष्ट्रीय नौकरियाँ देखें।"), to: "/global-jobs", accent: "cobalt" },
          { title: tl("اللغة والمنطقة", "Language & Region", "भाषा और क्षेत्र"), description: tl("اختر لغة الواجهة والدولة والعملة.", "Choose interface language, country, and currency.", "भाषा, देश और मुद्रा चुनें।"), to: "/language-region", accent: "sky" },
          { title: tl("دليل الجامعات المحلي", "Local Universities Directory", "स्थानीय विश्वविद्यालय निर्देशिका"), description: tl("استعرض الجامعات والكليات المحلية.", "Browse local universities and colleges.", "स्थानीय विश्वविद्यालय और कॉलेज देखें।"), to: "/universities-directory", accent: "emerald" },
        ]}
      />
    </div>
  )
}
