import { useState } from "react"
import { TrendingUp, Users, Sparkles, Building2, CheckCircle2, ArrowUpRight, SlidersHorizontal } from "lucide-react"
import { Link } from "react-router-dom"
import { ROUTES } from "@/config/routes"

interface MarketValueInsightsBandProps {
  baseAvgSalary: number
  baseScore: number
  language: string
  onOpenOptimizer: () => void
}

const SEGMENTS = [
  { id: "entry", labelAr: "مبتدئ", labelEn: "Entry", range: "٥,٠٠٠ – ٨,٠٠٠", mult: 0.68 },
  { id: "junior", labelAr: "متوسط", labelEn: "Mid-Level", range: "٨,٠٠٠ – ١١,٠٠٠", mult: 0.85 },
  { id: "mid", labelAr: "متقدم", labelEn: "Advanced", range: "١١,٠٠٠ – ١٥,٠٠٠", mult: 1.0 },
  { id: "senior", labelAr: "خبير", labelEn: "Expert", range: "١٥,٠٠٠ – ٢٢,٠٠٠", mult: 1.28 },
  { id: "elite", labelAr: "نخبة", labelEn: "Elite", range: "٢٢,٠٠٠+", mult: 1.58 },
]

const BOOST_ACTIONS = [
  { id: "cert", titleAr: "شهادة احترافية جديدة", titleEn: "New Accredited Cert", subAr: "من محاكي الشهادات", subEn: "Accredited Track", delta: 6, sarDelta: 1400 },
  { id: "project", titleAr: "مشروع كبير ناجح", titleEn: "Flagship Project", subAr: "يُضاف إلى ملفك", subEn: "Portfolio Boost", delta: 4, sarDelta: 950 },
  { id: "exp", titleAr: "خبرة في شركة كبرى", titleEn: "Enterprise Experience", subAr: "تعديل الخبرات", subEn: "Tier-1 Employer", delta: 5, sarDelta: 1200 },
]

const FACTOR_IMPACTS = [
  { labelAr: "الخبرة العملية", labelEn: "Work Experience", pct: 32 },
  { labelAr: "حجم المشاريع ونجاحها", labelEn: "Project Scale & Impact", pct: 18 },
  { labelAr: "الشركات التي عملت فيها", labelEn: "Employer Prestige", pct: 14 },
  { labelAr: "الجهة التعليمية وتصنيفها", labelEn: "University QS Rank", pct: 10 },
  { labelAr: "الموقع: الدولة والمنطقة والمدينة", labelEn: "Region & Market", pct: 10 },
  { labelAr: "المؤهل العلمي", labelEn: "Academic Degree", pct: 8 },
  { labelAr: "الشهادات الاحترافية", labelEn: "Certifications", pct: 8 },
]

export function MarketValueInsightsBand({
  baseAvgSalary,
  baseScore,
  language,
  onOpenOptimizer,
}: MarketValueInsightsBandProps) {
  const isAr = language === "ar"
  const [selectedSegment, setSelectedSegment] = useState<string>(
    baseScore >= 85 ? "senior" : baseScore >= 70 ? "mid" : "junior"
  )
  const [selectedBoosts, setSelectedBoosts] = useState<string[]>(["cert"])

  // Interactive Calculator Inputs matching Screenshot #1 "أدخل بياناتك 1..5"
  const [degreeInput, setDegreeInput] = useState(isAr ? "بكالوريوس" : "Bachelor's")
  const [majorInput, setMajorInput] = useState(isAr ? "علوم الحاسب" : "Computer Science")
  const [expRangeInput, setExpRangeInput] = useState(isAr ? "3 إلى 5 سنوات" : "3-5 Years")
  const [cityInput, setCityInput] = useState(isAr ? "الرياض" : "Riyadh")

  const toggleBoost = (id: string) => {
    setSelectedBoosts((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const extraSar = BOOST_ACTIONS.filter((b) => selectedBoosts.includes(b.id)).reduce(
    (sum, b) => sum + b.sarDelta,
    0
  )
  const extraPct = BOOST_ACTIONS.filter((b) => selectedBoosts.includes(b.id)).reduce(
    (sum, b) => sum + b.delta,
    0
  )

  const segmentObj = SEGMENTS.find((s) => s.id === selectedSegment) || SEGMENTS[2]
  const effectiveSalary = Math.round(baseAvgSalary * segmentObj.mult + extraSar)
  const minBand = Math.round(effectiveSalary * 0.82)
  const maxBand = Math.round(effectiveSalary * 1.18)

  const companySizes = [
    { labelAr: "شركات ناشئة", labelEn: "Startups", range: `${Math.round(effectiveSalary * 0.68).toLocaleString()} – ${Math.round(effectiveSalary * 0.92).toLocaleString()}`, pct: 58 },
    { labelAr: "شركات متوسطة", labelEn: "Mid-Market", range: `${Math.round(effectiveSalary * 0.85).toLocaleString()} – ${Math.round(effectiveSalary * 1.1).toLocaleString()}`, pct: 76 },
    { labelAr: "شركات كبرى", labelEn: "Enterprise", range: `${Math.round(effectiveSalary * 1.05).toLocaleString()} – ${Math.round(effectiveSalary * 1.42).toLocaleString()}`, pct: 96 },
  ]

  const monthlyTrend = [
    { month: "1", val: Math.round(effectiveSalary * 0.78) },
    { month: "3", val: Math.round(effectiveSalary * 0.83) },
    { month: "5", val: Math.round(effectiveSalary * 0.86) },
    { month: "7", val: Math.round(effectiveSalary * 0.90) },
    { month: "9", val: Math.round(effectiveSalary * 0.95) },
    { month: "11", val: Math.round(effectiveSalary * 0.98) },
    { month: "12", val: effectiveSalary },
  ]

  const maxTrend = Math.max(...monthlyTrend.map((m) => m.val), 1)
  const minTrend = Math.min(...monthlyTrend.map((m) => m.val), 0)
  const span = Math.max(maxTrend - minTrend, 1)
  const points = monthlyTrend
    .map((m, idx) => {
      const x = 18 + idx * ((340 - 36) / (monthlyTrend.length - 1))
      const y = 92 - ((m.val - minTrend) / span) * 62
      return `${x},${y}`
    })
    .join(" ")

  return (
    <div className="space-y-5">
      {/* ── HERO CARD matching Screenshot #1: Semicircle Gauge + Expected Range + 5 Tiers ── */}
      <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-6 sm:p-7 space-y-5 shadow-xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Salary Number & Badges */}
          <div className="space-y-3 text-center md:text-start flex-1">
            <div className="text-xs font-semibold text-[#A9BCDC]">
              {isAr ? "راتبك الشهري المرجح" : "Estimated Monthly Compensation"}
            </div>
            <div className="flex flex-wrap items-baseline justify-center md:justify-start gap-2.5">
              <span className="text-3xl sm:text-5xl font-black text-white tabular-nums tracking-tight">
                {minBand.toLocaleString()} – {maxBand.toLocaleString()}
              </span>
              <span className="text-base font-bold text-[#8FB4FF]">{isAr ? "ر.س" : "SAR"}</span>
            </div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="rounded-lg bg-[#2F6BF0] px-3 py-1 text-xs font-bold text-white">
                {isAr ? `المستوى: ${segmentObj.labelAr}` : `Tier: ${segmentObj.labelEn}`}
              </span>
              <span className="rounded-lg border border-[#1E3B75] bg-[#091936] px-3 py-1 text-xs font-bold text-[#8FB4FF]">
                {isAr ? `أعلى من ${Math.min(96, baseScore + 4)}% من الباحثين في تخصصك` : `Top ${Math.max(4, 100 - baseScore)}% in Specialization`}
              </span>
            </div>
          </div>

          {/* Semicircle Gauge Meter matching Screenshot #1 */}
          <div className="flex flex-col items-center shrink-0">
            <svg viewBox="0 0 180 105" className="w-44 h-28">
              <path
                d="M 20 90 A 70 70 0 0 1 160 90"
                fill="none"
                stroke="#1E3B75"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <path
                d="M 20 90 A 70 70 0 0 1 135 38"
                fill="none"
                stroke="#2F6BF0"
                strokeWidth="12"
                strokeLinecap="round"
              />
              <circle cx="135" cy="38" r="7" fill="#FFFFFF" stroke="#2F6BF0" strokeWidth="3" />
              <text x="20" y="102" fill="#A9BCDC" fontSize="9" textAnchor="middle">{isAr ? "أدنى" : "Min"}</text>
              <text x="160" y="102" fill="#A9BCDC" fontSize="9" textAnchor="middle">{isAr ? "أعلى" : "Max"}</text>
            </svg>
          </div>
        </div>

        {/* 5 Segment Tier Strip */}
        <div className="pt-2 border-t border-[#1E3B75]/70 space-y-2.5">
          <div className="text-xs font-bold text-[#A9BCDC]">
            {isAr ? "موقعك بين شرائح السوق" : "Your Position Across Market Segments"}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {SEGMENTS.map((seg) => {
              const active = selectedSegment === seg.id
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setSelectedSegment(seg.id)}
                  className={`rounded-xl border px-3 py-2 text-center text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                      : "border-[#1E3B75] bg-[#091936] text-[#D7E3F8] hover:border-[#2F6BF0]"
                  }`}
                >
                  {isAr ? seg.labelAr : seg.labelEn}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── 2-COLUMN BODY MATCHING SCREENSHOT #1 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Column: Factor Weights + Company Size + Trend + Quick Calculator (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Factor Impact Bars */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
              <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
              {isAr ? "أثر العوامل على التقدير" : "Valuation Factor Impact Weights"}
            </h3>
            <div className="space-y-3">
              {FACTOR_IMPACTS.map((f) => (
                <div key={f.labelEn} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{isAr ? f.labelAr : f.labelEn}</span>
                    <span className="text-[11px] text-[#A9BCDC] tabular-nums">
                      {isAr ? `${f.pct}% من التقدير` : `${f.pct}% weight`}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/70">
                    <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${Math.min(100, f.pct * 2.6)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* By Company Size */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3.5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
              <Building2 className="w-4 h-4 text-[#8FB4FF]" />
              {isAr ? "بحسب حجم الشركة" : "By Company Size"}
            </h3>
            <div className="space-y-3">
              {companySizes.map((item) => (
                <div key={item.labelEn} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-white font-semibold">{isAr ? item.labelAr : item.labelEn}</span>
                    <span className="font-bold text-[#8FB4FF] tabular-nums">{item.range} {isAr ? "ر.س" : "SAR"}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#091936] border border-[#1E3B75]/70 overflow-hidden">
                    <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 12-Month Trend Line Chart */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
                <TrendingUp className="w-4 h-4 text-[#8FB4FF]" />
                {isAr ? "اتجاه قيمتك خلال العام" : "Annual Valuation Trajectory"}
              </h3>
              <span className="rounded-md bg-[#091936] border border-[#1E3B75] px-2.5 py-0.5 text-[11px] font-bold text-[#8FB4FF]">
                +{Math.max(12, extraPct + 9)}%
              </span>
            </div>

            <svg viewBox="0 0 340 112" className="w-full h-36 overflow-visible">
              <defs>
                <linearGradient id="mvTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2F6BF0" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#2F6BF0" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {[24, 54, 84].map((y) => (
                <line key={y} x1="12" y1={y} x2="328" y2={y} stroke="#1E3B75" strokeDasharray="3 3" strokeWidth="1" />
              ))}
              <polygon points={`18,96 ${points} 322,96`} fill="url(#mvTrendFill)" />
              <polyline fill="none" stroke="#2F6BF0" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" points={points} />
              {monthlyTrend.map((m, idx) => {
                const x = 18 + idx * ((340 - 36) / (monthlyTrend.length - 1))
                const y = 92 - ((m.val - minTrend) / span) * 62
                return (
                  <g key={m.month}>
                    <circle cx={x} cy={y} r="3.5" fill="#8FB4FF" stroke="#061329" strokeWidth="1.5" />
                    <text x={x} y="108" textAnchor="middle" fill="#A9BCDC" fontSize="9">
                      {m.month}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          {/* أدخل بياناتك (1..5 Compact Form matching Screenshot #1) */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
              <SlidersHorizontal className="w-4 h-4 text-[#8FB4FF]" />
              {isAr ? "أدخل بياناتك لحساب التقدير المخصص" : "Customize Your Market Inputs"}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[#A9BCDC] mb-1">{isAr ? "١. المؤهل العلمي" : "1. Degree"}</label>
                <select
                  value={degreeInput}
                  onChange={(e) => setDegreeInput(e.target.value)}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-white focus:border-[#2F6BF0] focus:outline-none"
                >
                  <option>{isAr ? "بكالوريوس" : "Bachelor's"}</option>
                  <option>{isAr ? "ماجستير" : "Master's"}</option>
                  <option>{isAr ? "دكتوراه" : "PhD"}</option>
                </select>
              </div>
              <div>
                <label className="block text-[#A9BCDC] mb-1">{isAr ? "التخصص" : "Specialization"}</label>
                <input
                  type="text"
                  value={majorInput}
                  onChange={(e) => setMajorInput(e.target.value)}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-white focus:border-[#2F6BF0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[#A9BCDC] mb-1">{isAr ? "٢. سنوات الخبرة" : "2. Experience"}</label>
                <select
                  value={expRangeInput}
                  onChange={(e) => setExpRangeInput(e.target.value)}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-white focus:border-[#2F6BF0] focus:outline-none"
                >
                  <option>{isAr ? "1 إلى 3 سنوات" : "1-3 Years"}</option>
                  <option>{isAr ? "3 إلى 5 سنوات" : "3-5 Years"}</option>
                  <option>{isAr ? "5 إلى 10 سنوات" : "5-10 Years"}</option>
                </select>
              </div>
              <div>
                <label className="block text-[#A9BCDC] mb-1">{isAr ? "٣. المدينة المستهدفة" : "3. Target City"}</label>
                <input
                  type="text"
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-white focus:border-[#2F6BF0] focus:outline-none"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenOptimizer}
              className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              {isAr ? "احسب القيمة السوقية وحسّن ملفك" : "Recalculate & Optimize Profile"}
            </button>
          </div>
        </div>

        {/* Side Column: "ارفع قيمتك" + "قيمة فريقك" (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Boost Card */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#8FB4FF]" />
                {isAr ? "ارفع قيمتك" : "Boost Your Value"}
              </h3>
              <span className="text-xs font-bold text-[#8FB4FF]">+{extraPct}%</span>
            </div>
            <div className="space-y-2.5">
              {BOOST_ACTIONS.map((action) => {
                const picked = selectedBoosts.includes(action.id)
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => toggleBoost(action.id)}
                    className={`w-full flex items-center justify-between rounded-xl border p-3 text-start transition-colors cursor-pointer ${
                      picked
                        ? "border-[#2F6BF0] bg-[#091936] text-white"
                        : "border-[#1E3B75] bg-[#091936]/70 text-[#D7E3F8] hover:border-[#2F6BF0]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate flex items-center gap-1.5">
                        <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${picked ? "text-[#2F6BF0]" : "text-[#4C6599]"}`} />
                        <span>{isAr ? action.titleAr : action.titleEn}</span>
                      </div>
                      <div className="text-[10px] text-[#A9BCDC] mt-0.5 ps-5">
                        {isAr ? action.subAr : action.subEn}
                      </div>
                    </div>
                    <span className="rounded-lg bg-[#2F6BF0] px-2 py-1 text-[11px] font-bold text-white shrink-0">
                      +{action.delta}%
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Team Combined Value Card */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#8FB4FF]" />
                {isAr ? "قيمة فريقك" : "Team Value"}
              </h3>
              <Link
                to={ROUTES.CANDIDATE.TEAMS}
                className="text-[11px] font-bold text-[#8FB4FF] hover:text-white inline-flex items-center gap-0.5"
              >
                <span>{isAr ? "الفرق" : "Teams"}</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-2 text-xs">
              {[
                { name: isAr ? "فاطمة محمد (قائدة الفريق)" : "Team Lead", range: `${Math.round(effectiveSalary * 0.85 / 1000)} – ${Math.round(effectiveSalary * 1.15 / 1000)} ألف` },
                { name: isAr ? "مطور أنظمة خلفية" : "Backend Dev", range: "7 – 11 ألف" },
                { name: isAr ? "مصمم تجربة مستخدم" : "UI/UX Designer", range: "6 – 9 ألف" },
              ].map((m) => (
                <div key={m.name} className="flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2">
                  <span className="font-semibold text-white truncate">{m.name}</span>
                  <span className="font-bold text-[#8FB4FF] shrink-0">{m.range}</span>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-[#2F6BF0]/40 bg-[#2F6BF0]/10 px-3 py-2 text-center text-xs font-bold text-white">
              {isAr
                ? `المجموع الشهري للفريق: ${Math.round(effectiveSalary * 2.1).toLocaleString()} – ${Math.round(effectiveSalary * 2.9).toLocaleString()} ر.س`
                : `Combined Team: ${Math.round(effectiveSalary * 2.1).toLocaleString()} – ${Math.round(effectiveSalary * 2.9).toLocaleString()} SAR`}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
