/**
 * features/university/components/UniversityDashboardPdfView.tsx
 *
 * Screen #38 — University Dashboard (/university/dashboard)
 * Matches PDF page 42 ("لوحة الجامعة") section-for-section:
 *   1. Breadcrumb + badge + title "أين يعمل خريجوك اليوم؟" + cohort select + تصدير التقرير + قائمة الخريجين
 *   2. 5 equal KPI cards (exact PDF p.42 count)
 *   3. Full-width "التوظيف بحسب التخصص" table (7 rows in demo, real department_rates in real mode)
 *   4. 2-column charts row: "اتجاه التوظيف عبر الدفعات" (7/12) + "القطاعات التي توظف خريجيك" Donut (5/12, SINGLE %!)
 *   5. 2-column row: "أبرز الشركات الموظِّفة" (4/12) + "أحدث الخريجين الموظفين" table (8/12)
 *   6. 3-column bottom row: "الوظائف المستحدثة" | "الحاضنات" | "الابتكارات" (+ فتح صفحة الابتكارات)
 *   7. Full-width "تنبيهات وتوصيات" 3-column card
 *   8. Sample / Real notice line
 * Demo data strictly behind `import.meta.env.DEV && ?demo=1`.
 */
import { useState } from "react"
import { Link } from "react-router-dom"
import { getAvatarInitial } from "@/lib/utils"
import {
  Users,
  Briefcase,
  Target,
  Building2,
  Clock,
  GraduationCap,
  Download,
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  Award,
  Zap,
  LayoutGrid,
} from "lucide-react"
import toast from "react-hot-toast"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { UNIVERSITY_DASHBOARD_DEMO } from "@/mocks/universityDashboardDemo"
import type {
  GraduateEmploymentKPIs,
  UniversityStudentItem,
  UniversityDashboardData,
} from "../types/university.types"

interface Props {
  useDemoMode: boolean
  isRTL: boolean
  kpis: GraduateEmploymentKPIs
  dashboardData: UniversityDashboardData
}

function SectorDonut({
  segments,
  centerValue,
  centerLabel,
}: {
  segments: { label: string; pct: number; display: string; color: string }[]
  centerValue: string
  centerLabel: string
}) {
  const r = 56
  const c = 2 * Math.PI * r
  let acc = 0
  const total = Math.max(segments.reduce((s, x) => s + x.pct, 0), 1)

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
      <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
        <svg className="w-40 h-40 -rotate-90" viewBox="0 0 144 144">
          <circle cx="72" cy="72" r={r} fill="none" stroke="#1E3B75" strokeWidth="18" />
          {segments.map((seg) => {
            const len = (seg.pct / total) * c
            const offset = -acc
            acc += len
            return (
              <circle
                key={seg.label}
                cx="72"
                cy="72"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="18"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={offset}
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-black text-white leading-none">{centerValue}</span>
          <span className="text-[11px] text-[#A9BCDC] mt-1 font-semibold">{centerLabel}</span>
        </div>
      </div>

      {/* Single % per row (fixes duplicate % legend bug) */}
      <div className="flex-1 w-full space-y-2.5">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="font-bold text-[#D7E3F8] truncate">{seg.label}</span>
            </div>
            <span className="font-extrabold text-white shrink-0">{seg.display}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function UniversityDashboardPdfView({ useDemoMode, isRTL, kpis, dashboardData }: Props) {
  const { tl, language } = useTrilingual()
  const [cohort, setCohort] = useState(UNIVERSITY_DASHBOARD_DEMO.cohortOptions[0])
  const fmt = (v: string | number | null | undefined) => (language === "ar" ? toArabicIndicDigits(v) : String(v ?? ""))

  const stats = dashboardData.stats
  const realStudents: UniversityStudentItem[] = dashboardData.recent_students || []
  const deptRates = kpis.department_rates || []

  // 5 KPI cards (exact PDF p.42 count)
  const kpiCards = useDemoMode
    ? [
        { ...UNIVERSITY_DASHBOARD_DEMO.kpis[0], icon: Users },
        { ...UNIVERSITY_DASHBOARD_DEMO.kpis[1], icon: Briefcase },
        { ...UNIVERSITY_DASHBOARD_DEMO.kpis[2], icon: Target },
        { ...UNIVERSITY_DASHBOARD_DEMO.kpis[3], icon: Building2 },
        { ...UNIVERSITY_DASHBOARD_DEMO.kpis[4], icon: Clock },
      ]
    : [
        {
          label: tl("الخريجون المتابعون", "Tracked Graduates", "ट्रैक किए गए स्नातक"),
          value: fmt(kpis.overall_metrics.total_graduates_surveyed || stats.graduates_count || 0),
          sub: tl(
            `في ${fmt(deptRates.length || stats.departments_count || 0)} تخصصات`,
            `across ${fmt(deptRates.length || stats.departments_count || 0)} majors`,
            `${fmt(deptRates.length || stats.departments_count || 0)} शाखाओं में`
          ),
          icon: Users,
        },
        {
          label: tl("موظفون خلال ٦ أشهر", "Employed in 6 mo", "6 माह में नियोजित"),
          value: language === "ar"
            ? `٪${fmt(Math.round(kpis.overall_metrics.in_field_employment_rate || 0))}`
            : `${Math.round(kpis.overall_metrics.in_field_employment_rate || 0)}%`,
          sub: tl(
            `${fmt(kpis.overall_metrics.total_employed || 0)} موظف`,
            `${kpis.overall_metrics.total_employed || 0} employed`,
            `${kpis.overall_metrics.total_employed || 0} नियोजित`
          ),
          icon: Briefcase,
        },
        {
          label: tl("يعملون في تخصصهم", "Working in Major", "अपने क्षेत्र में कार्यरत"),
          value: language === "ar"
            ? `٪${fmt(kpis.labor_market_status?.employed_in_field_pct ?? 0)}`
            : `${kpis.labor_market_status?.employed_in_field_pct ?? 0}%`,
          sub: tl(
            `مستهدف ٢٠٣٠: ٪${fmt(kpis.overall_metrics.vision_2030_target ?? 75)}`,
            `2030 Target: ${kpis.overall_metrics.vision_2030_target ?? 75}%`,
            `लक्ष्य 2030: ${kpis.overall_metrics.vision_2030_target ?? 75}%`
          ),
          icon: Target,
        },
        {
          label: tl("شركات موظِّفة", "Hiring Companies", "नियुक्त करने वाली कंपनियां"),
          value: "—",
          sub: tl("غير متوفر حالياً", "Unavailable", "वर्तमान में अनुपलब्ध"),
          icon: Building2,
        },
        {
          label: tl("متوسط مدة التوظيف", "Avg Time to Hire", "औसत रोजगार समय"),
          value: tl(
            `${fmt(kpis.unemployment_duration?.average_months_to_employment ?? 0)} شهر`,
            `${kpis.unemployment_duration?.average_months_to_employment ?? 0} mo`,
            `${kpis.unemployment_duration?.average_months_to_employment ?? 0} माह`
          ),
          sub: tl("بعد التخرج", "Post-graduation", "स्नातक के बाद"),
          icon: Clock,
        },
      ]

  const majorRows = useDemoMode
    ? UNIVERSITY_DASHBOARD_DEMO.majors
    : deptRates.map((d) => ({
        major: d.department,
        graduates: fmt(d.graduates_count),
        employed: fmt(d.employed_count),
        inMajor: "—",
        rate: Math.round(d.rate),
        displayRate: language === "ar" ? `٪${fmt(Math.round(d.rate))}` : `${Math.round(d.rate)}%`,
        tone: d.rate >= 70 ? ("blue" as const) : ("amber" as const),
      }))

  const trendPoints = useDemoMode
    ? UNIVERSITY_DASHBOARD_DEMO.cohortTrend
    : [{
        year: language === "ar" ? "٢٠٢٦" : "2026",
        pct: Math.round(kpis.overall_metrics.in_field_employment_rate || 0),
        display: language === "ar"
          ? `٪${fmt(Math.round(kpis.overall_metrics.in_field_employment_rate || 0))}`
          : `${Math.round(kpis.overall_metrics.in_field_employment_rate || 0)}%`,
      }]

  const sectorSegments = useDemoMode
    ? UNIVERSITY_DASHBOARD_DEMO.sectors
    : [
        {
          label: tl("في التخصص", "In Field", "अपने क्षेत्र में"),
          pct: kpis.labor_market_status?.employed_in_field_pct ?? 0,
          display: language === "ar" ? `٪${fmt(kpis.labor_market_status?.employed_in_field_pct ?? 0)}` : `${kpis.labor_market_status?.employed_in_field_pct ?? 0}%`,
          color: "#2F6BF0",
        },
        {
          label: tl("تخصص مجاور", "Adjacent Field", "संबंधित क्षेत्र"),
          pct: kpis.labor_market_status?.employed_adjacent_pct ?? 0,
          display: language === "ar" ? `٪${fmt(kpis.labor_market_status?.employed_adjacent_pct ?? 0)}` : `${kpis.labor_market_status?.employed_adjacent_pct ?? 0}%`,
          color: "#14B8A6",
        },
        {
          label: tl("يبحث عن عمل", "Seeking Work", "रोजगार की तलाश"),
          pct: kpis.labor_market_status?.actively_seeking_work_pct ?? 0,
          display: language === "ar" ? `٪${fmt(kpis.labor_market_status?.actively_seeking_work_pct ?? 0)}` : `${kpis.labor_market_status?.actively_seeking_work_pct ?? 0}%`,
          color: "#F59E0B",
        },
        {
          label: tl("دراسات عليا", "Higher Education", "उच्च शिक्षा"),
          pct: kpis.labor_market_status?.continuing_higher_education_pct ?? 0,
          display: language === "ar" ? `٪${fmt(kpis.labor_market_status?.continuing_higher_education_pct ?? 0)}` : `${kpis.labor_market_status?.continuing_higher_education_pct ?? 0}%`,
          color: "#60A5FA",
        },
      ]

  const graduateRows = useDemoMode
    ? UNIVERSITY_DASHBOARD_DEMO.recentGraduates
    : realStudents.slice(0, 5).map((st) => ({
        initial: getAvatarInitial(st.fullname, language) || (language === "ar" ? "خ" : "G"),
        name: st.fullname,
        major: st.department || tl("غير محدد", "Unspecified", "निर्दिष्ट नहीं"),
        degree: st.educational_qualification || tl("بكالوريوس", "Bachelor", "स्नातक"),
        company: st.preferred_field || "—",
        status: st.verification?.status === "verified"
          ? tl("موثّق", "Verified", "सत्यापित")
          : tl("قيد المراجعة", "In Review", "समीक्षाधीन"),
        inField: st.verification?.status === "verified",
      }))

  const handleExport = () => {
    toast.success(tl("جاري تحضير التقرير للطباعة / PDF...", "Preparing report for print / PDF...", "रिपोर्ट प्रिंट / PDF के लिए तैयार हो रही है..."))
    setTimeout(() => window.print(), 200)
  }

  return (
    <div className="space-y-5 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* 1. Header Row matching PDF p.42 */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[#A9BCDC]">{tl("الجامعات / لوحة المتابعة", "Universities / Dashboard", "विश्वविद्यालय / डैशबोर्ड")}</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] px-3 py-1 text-[11px] font-bold text-[#D7E3F8]">
            <GraduationCap className="w-3.5 h-3.5 text-[#8FB4FF]" />
            <span>{tl("حساب جهة تعليمية", "Academic Account", "शैक्षणिक खाता")}</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight pt-1">
            {tl("أين يعمل خريجوك اليوم؟", "Where Do Your Graduates Work Today?", "आपके स्नातक आज कहाँ काम कर रहे हैं?")}
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC] max-w-2xl">
            {tl(
              "تابع توظيف الخريجين بحسب التخصص والمؤهل والشركة، وقس أثر برامجك على سوق العمل بمؤشرات حقيقية.",
              "Track graduate employment by major, degree, and employer, and measure real labor-market impact.",
              "मेजर, डिग्री और कंपनी के अनुसार स्नातक रोजगार ट्रैक करें और वास्तविक श्रम-बाजार प्रभाव मापें।"
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={cohort}
            onChange={(e) => {
              setCohort(e.target.value)
              if (!useDemoMode) {
                toast(tl("تصفية الدفعة غير متاحة على السجلات المباشرة بعد.", "Cohort filtering is not yet available on live records.", "लाइव रिकॉर्ड पर बैच फ़िल्टर अभी उपलब्ध नहीं है।"))
              }
            }}
            aria-label={tl("الدفعة", "Cohort", "बैच")}
            className="rounded-xl border border-[#1E3B75] bg-[#0B1E42] px-3.5 py-2 text-xs font-bold text-white focus:border-[#2F6BF0] focus:outline-none"
          >
            {UNIVERSITY_DASHBOARD_DEMO.cohortOptions.map((c) => {
              const year = c
                .replace("دفعة ", "")
                .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
              return (
                <option key={c} value={c}>
                  {tl(c, `Cohort ${year}`, `बैच ${year}`)}
                </option>
              )
            })}
          </select>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{tl("تصدير التقرير", "Export Report", "रिपोर्ट निर्यात करें")}</span>
          </button>
          <Link
            to="/university/students"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
          >
            <Users className="w-3.5 h-3.5" />
            <span>{tl("قائمة الخريجين", "Graduates List", "स्नातक सूची")}</span>
          </Link>
        </div>
      </section>

      {/* 2. 5 Equal KPI Cards (exact PDF p.42 count) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 px-4 py-4 flex items-center justify-between gap-2.5"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-[11px] font-medium text-[#A9BCDC] leading-tight">{kpi.label}</p>
                <p className="text-xl sm:text-2xl font-black text-white leading-none">{kpi.value}</p>
                <p className="text-[10px] text-[#7C95BC] truncate">{kpi.sub}</p>
              </div>
              <div className="w-9 h-9 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
          )
        })}
      </div>

      {/* 3. Full-width: التوظيف بحسب التخصص */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
            <GraduationCap className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("التوظيف بحسب التخصص", "Employment by Major", "मेजर के अनुसार रोजगार")}</h2>
            <p className="text-[11px] text-[#A9BCDC]">{tl("عدد الخريجين الموظفين ونسبة من يعملون في مجال دراستهم", "Employed graduates and share working in their field", "नियोजित स्नातक और अपने क्षेत्र में कार्यरत प्रतिशत")}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                <th className="py-2.5 px-3 font-semibold text-start">{tl("التخصص", "Major", "मेजर")}</th>
                <th className="py-2.5 px-3 font-semibold text-center">{tl("خريجو الدفعة", "Graduates", "स्नातक")}</th>
                <th className="py-2.5 px-3 font-semibold text-center">{tl("موظفون", "Employed", "नियोजित")}</th>
                <th className="py-2.5 px-3 font-semibold text-center">{tl("في التخصص نفسه", "In Major", "उसी क्षेत्र में")}</th>
                <th className="py-2.5 px-3 font-semibold text-start">{tl("نسبة التوظيف في التخصص", "In-Field Rate", "इन-फील्ड दर")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/60">
              {majorRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-[#A9BCDC]">
                    {tl("لا توجد بيانات تخصصات متاحة حالياً.", "No major breakdown available yet.", "अभी कोई मेजर डेटा उपलब्ध नहीं है।")}
                  </td>
                </tr>
              ) : (
                majorRows.map((row) => (
                  <tr key={row.major} className="hover:bg-[#091936]/50">
                    <td className="py-3 px-3 font-bold text-white whitespace-nowrap">{row.major}</td>
                    <td className="py-3 px-3 text-center text-[#D7E3F8]">{row.graduates}</td>
                    <td className="py-3 px-3 text-center text-[#D7E3F8]">{row.employed}</td>
                    <td className="py-3 px-3 text-center text-[#D7E3F8]">{row.inMajor}</td>
                    <td className="py-3 px-3 min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
                          <div
                            className={`h-full rounded-full ${row.tone === "amber" ? "bg-amber-400" : "bg-[#2F6BF0]"}`}
                            style={{ width: `${Math.min(100, Math.max(0, row.rate))}%` }}
                          />
                        </div>
                        <span className="font-extrabold text-white w-10 text-end shrink-0">{row.displayRate}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. 2-Column Charts Row: Cohort Trend (7/12) + Sectors Donut (5/12, SINGLE %!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-7 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("اتجاه التوظيف عبر الدفعات", "Employment Trend Across Cohorts", "बैचों के अनुसार रोजगार रुझान")}</h2>
              <p className="text-[11px] text-[#A9BCDC]">{tl("نسبة الموظفين خلال ٦ أشهر من التخرج", "Share employed within 6 months of graduation", "स्नातक के 6 महीनों के भीतर नियोजित दर")}</p>
            </div>
          </div>

          <div className="w-full overflow-hidden">
            {trendPoints.length > 1 ? (
              <svg viewBox="0 0 600 170" className="w-full h-44 overflow-visible">
                <defs>
                  <linearGradient id="uniTrendArea38" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2F6BF0" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#2F6BF0" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[35, 80, 125].map((y) => (
                  <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#1E3B75" strokeDasharray="3 4" />
                ))}
                {(() => {
                  const pts = trendPoints.map((p, i) => ({
                    x: isRTL
                      ? 560 - (i * 520) / Math.max(trendPoints.length - 1, 1)
                      : 40 + (i * 520) / Math.max(trendPoints.length - 1, 1),
                    y: 140 - ((p.pct - 45) / 40) * 95,
                    ...p,
                  }))
                  const lineStr = pts.map((p) => `${p.x},${p.y}`).join(" ")
                  return (
                    <>
                      <polygon
                        fill="url(#uniTrendArea38)"
                        points={`${pts[0].x},140 ${lineStr} ${pts[pts.length - 1].x},140`}
                      />
                      <polyline fill="none" stroke="#2F6BF0" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points={lineStr} />
                      {pts.map((p) => (
                        <g key={p.year}>
                          <circle cx={p.x} cy={p.y} r="4.5" fill="#FFFFFF" stroke="#2F6BF0" strokeWidth="2.5" />
                          <text x={p.x} y={p.y - 12} textAnchor="middle" fill="#D7E3F8" fontSize="11" fontWeight="700">{p.display}</text>
                          <text x={p.x} y="160" textAnchor="middle" fill="#A9BCDC" fontSize="11" fontWeight="600">{p.year}</text>
                        </g>
                      ))}
                    </>
                  )
                })()}
              </svg>
            ) : (
              <div className="h-44 rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 flex flex-col items-center justify-center text-center gap-1">
                <p className="text-2xl font-black text-white">{trendPoints[0]?.display || "—"}</p>
                <p className="text-xs text-[#A9BCDC]">{tl("معدل توظيف الدفعة الحالية (تاريخ الدفعات السابقة غير متوفر)", "Current cohort employment rate (prior cohort history unavailable)", "वर्तमान बैच रोजगार दर (पिछले बैचों का इतिहास अनुपलब्ध)")}</p>
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
              <LayoutGrid className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("القطاعات التي توظف خريجيك", "Sectors Hiring Your Graduates", "स्नातकों को नियुक्त करने वाले क्षेत्र")}</h2>
              <p className="text-[11px] text-[#A9BCDC]">
                {useDemoMode
                  ? tl("توزيع الخريجين الموظفين بحسب القطاع", "Employed graduates by sector", "क्षेत्र के अनुसार नियोजित स्नातक")
                  : tl("توزيع حالة الخريجين في سوق العمل", "Graduate labor market status distribution", "श्रम बाजार स्थिति वितरण")}
              </p>
            </div>
          </div>

          <SectorDonut
            segments={sectorSegments}
            centerValue={useDemoMode ? UNIVERSITY_DASHBOARD_DEMO.sectorsTotal : fmt(kpis.overall_metrics.total_employed || 0)}
            centerLabel={useDemoMode ? tl("شركة", "Companies", "कंपनियां") : tl("موظف", "Employed", "नियोजित")}
          />
        </section>
      </div>

      {/* 5. 2-Column Row: Top Hiring Companies (4/12) + Recent Employed Graduates Table (8/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("أبرز الشركات الموظِّفة", "Top Hiring Companies", "शीर्ष भर्ती कंपनियां")}</h2>
              <p className="text-[11px] text-[#A9BCDC]">{tl("الأكثر توظيفاً لخريجيك", "Most active employers of your graduates", "आपके स्नातकों के प्रमुख नियोक्ता")}</p>
            </div>
          </div>

          {useDemoMode ? (
            <div className="space-y-2">
              {UNIVERSITY_DASHBOARD_DEMO.topCompanies.map((comp) => (
                <div
                  key={comp.rank}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                      {comp.rank}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{comp.name}</p>
                      <p className="text-[10px] text-[#A9BCDC] truncate">{comp.field}</p>
                    </div>
                  </div>
                  <div className="text-end shrink-0">
                    <p className="text-xs font-black text-white leading-none">{comp.count}</p>
                    <p className="text-[10px] text-[#7C95BC]">{comp.unit}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-10 text-center text-xs text-[#A9BCDC]">
              {tl("بيانات الشركات الموظِّفة غير متوفرة حالياً من السجلات المباشرة.", "Hiring employer breakdown is not yet available from live records.", "लाइव रिकॉर्ड से भर्ती कंपनियों का डेटा अभी उपलब्ध नहीं है।")}
            </div>
          )}
        </section>

        <section className="lg:col-span-8 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("أحدث الخريجين الموظفين", "Recent Employed Graduates", "हाल ही में नियोजित स्नातक")}</h2>
                <p className="text-[11px] text-[#A9BCDC]">
                  {useDemoMode
                    ? tl("آخر من أعلنوا وظيفتهم الجديدة", "Latest reported hires", "नवीनतम घोषित नियुक्तियां")
                    : tl("أحدث الخريجين المسجلين في نظام الجامعة", "Latest graduates registered in the university portal", "विश्वविद्यालय पोर्टल में नवीनतम पंजीकृत स्नातक")}
                </p>
              </div>
            </div>
            <Link
              to="/university/students"
              className="rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white shrink-0"
            >
              {tl("عرض الكل", "View All", "सभी देखें")}
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                  <th className="py-2.5 px-3 font-semibold text-start">{tl("الاسم", "Name", "नाम")}</th>
                  <th className="py-2.5 px-3 font-semibold text-start">{tl("التخصص", "Major", "मेजर")}</th>
                  <th className="py-2.5 px-3 font-semibold text-start">{tl("المؤهل العلمي", "Degree", "डिग्री")}</th>
                  <th className="py-2.5 px-3 font-semibold text-start">{useDemoMode ? tl("الشركة", "Company", "कंपनी") : tl("المسار", "Track", "क्षेत्र")}</th>
                  <th className="py-2.5 px-3 font-semibold text-start">{tl("الحالة", "Status", "स्थिति")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3B75]/60">
                {graduateRows.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#A9BCDC]">
                      {tl("لا يوجد خريجون مسجلون حالياً.", "No graduates registered yet.", "अभी कोई स्नातक पंजीकृत नहीं है।")}
                    </td>
                  </tr>
                ) : (
                  graduateRows.map((g, i) => (
                    <tr key={`${g.name}-${i}`} className="hover:bg-[#091936]/50">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <span className="w-7 h-7 rounded-full bg-[#2459C7] text-white text-[11px] font-black flex items-center justify-center shrink-0">
                            {g.initial}
                          </span>
                          <span className="font-bold text-white whitespace-nowrap">{g.name}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-[#D7E3F8] whitespace-nowrap">{g.major}</td>
                      <td className="py-3 px-3 text-[#A9BCDC] whitespace-nowrap">{g.degree}</td>
                      <td className="py-3 px-3 text-[#D7E3F8] whitespace-nowrap">{g.company}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold border whitespace-nowrap ${
                            g.inField
                              ? "bg-teal-500/15 border-teal-500/40 text-teal-300"
                              : "bg-amber-500/15 border-amber-500/40 text-amber-300"
                          }`}
                        >
                          {g.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* 6. 3-Column Bottom Row: الوظائف المستحدثة | الحاضنات | الابتكارات */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {/* الوظائف المستحدثة */}
        <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white">{tl("الوظائف المستحدثة", "New Jobs Created", "सृजित नई नौकरियां")}</h2>
              <p className="text-[11px] text-[#A9BCDC]">{tl("وظائف أنشأتها الجهات لخريجيك خلال الدفعة", "Roles created by employers for this cohort", "इस बैच के लिए नियोक्ताओं द्वारा सृजित पद")}</p>
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {useDemoMode ? UNIVERSITY_DASHBOARD_DEMO.newJobs.total : fmt(stats.career_opportunities_count || 0)}
            </span>
            <span className="text-[11px] text-[#A9BCDC]">
              {useDemoMode
                ? UNIVERSITY_DASHBOARD_DEMO.newJobs.sub
                : tl("فرصة وظيفية مرتبطة بالجامعة", "opportunities linked to the university", "विश्वविद्यालय से जुड़े अवसर")}
            </span>
          </div>

          {useDemoMode ? (
            <div className="space-y-3">
              {UNIVERSITY_DASHBOARD_DEMO.newJobs.bars.map((b) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#D7E3F8]">{b.label}</span>
                    <span className="font-bold text-white">{b.display}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${Math.min(100, Math.round((b.value / 80) * 100))}%`, backgroundColor: b.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#A9BCDC] rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 p-4 text-center">
              {tl("تفاصيل الوظائف المستحدثة بحسب القطاع غير متوفرة حالياً.", "Sector breakdown for new jobs is not yet available.", "नई नौकरियों का क्षेत्र-वार विवरण अभी उपलब्ध नहीं है।")}
            </p>
          )}
        </section>

        {/* الحاضنات */}
        <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-white">{tl("الحاضنات", "Incubators", "इनक्यूबेटर")}</h2>
              <p className="text-[11px] text-[#A9BCDC]">{tl("مشاريع طلابك وخريجيك داخل الحاضنات", "Student & graduate ventures in incubators", "इनक्यूबेटर में छात्र और स्नातक प्रोजेक्ट्स")}</p>
            </div>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">
              {useDemoMode ? UNIVERSITY_DASHBOARD_DEMO.incubators.total : fmt(stats.incubator_ventures_count || 0)}
            </span>
            <span className="text-[11px] text-[#A9BCDC]">
              {useDemoMode
                ? UNIVERSITY_DASHBOARD_DEMO.incubators.sub
                : tl("مشروعاً مسجلاً في الحاضنة", "ventures registered in incubator", "इनक्यूबेटर में पंजीकृत प्रोजेक्ट्स")}
            </span>
          </div>

          {useDemoMode ? (
            <div className="space-y-2.5">
              {UNIVERSITY_DASHBOARD_DEMO.incubators.items.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{item.name}</p>
                    <p className="text-[10px] text-[#A9BCDC] truncate">{item.detail}</p>
                  </div>
                  <span className="text-sm font-black text-white shrink-0">{item.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#A9BCDC] rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 p-4 text-center">
              {tl("توزيع الحاضنات الفرعية غير متوفر حالياً.", "Sub-incubator breakdown is not yet available.", "उप-इनक्यूबेटर वितरण अभी उपलब्ध नहीं है।")}
            </p>
          )}
        </section>

        {/* الابتكارات */}
        <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-white">{tl("الابتكارات", "Innovations", "नवाचार")}</h2>
                <p className="text-[11px] text-[#A9BCDC]">{tl("ابتكارات الجامعة في كل مرحلة", "University innovations at every stage", "हर चरण में विश्वविद्यालय नवाचार")}</p>
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">
                {useDemoMode ? UNIVERSITY_DASHBOARD_DEMO.innovations.total : fmt(stats.academic_projects_count || 0)}
              </span>
              <span className="text-[11px] text-[#A9BCDC]">
                {useDemoMode
                  ? UNIVERSITY_DASHBOARD_DEMO.innovations.sub
                  : tl("مشروعاً وابتكاراً مسجلاً", "registered projects & innovations", "पंजीकृत प्रोजेक्ट और नवाचार")}
              </span>
            </div>

            {useDemoMode ? (
              <div className="space-y-3">
                {UNIVERSITY_DASHBOARD_DEMO.innovations.bars.map((b) => (
                  <div key={b.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#D7E3F8]">{b.label}</span>
                      <span className="font-bold text-white">{b.display}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.min(100, Math.round((b.value / 16) * 100))}%`, backgroundColor: b.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#A9BCDC] rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 p-4 text-center">
                {tl("تفاصيل المراحل متاحة داخل صفحة الابتكارات.", "Stage breakdown is available on the Innovations page.", "चरण विवरण नवाचार पृष्ठ पर उपलब्ध है।")}
              </p>
            )}
          </div>

          <Link
            to="/university/incubator"
            className="w-full rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-white text-center"
          >
            {tl("فتح صفحة الابتكارات", "Open Innovations Page", "नवाचार पृष्ठ खोलें")}
          </Link>
        </section>
      </div>

      {/* 7. Alerts & Recommendations (3 horizontal cards matching PDF p.42) */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("تنبيهات وتوصيات", "Alerts & Recommendations", "अलर्ट और सिफारिशें")}</h2>
            <p className="text-[11px] text-[#A9BCDC]">{tl("قراءة سريعة تساعدك على اتخاذ القرار", "Quick insights to support decisions", "निर्णय लेने में सहायक त्वरित जानकारी")}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {(useDemoMode
            ? UNIVERSITY_DASHBOARD_DEMO.alerts
            : [
                {
                  title: language === "ar"
                    ? `نسبة التوظيف في التخصص: ٪${fmt(Math.round(kpis.overall_metrics.in_field_employment_rate || 0))}`
                    : tl("", `In-field employment rate: ${Math.round(kpis.overall_metrics.in_field_employment_rate || 0)}%`, `इन-फील्ड रोजगार दर: ${Math.round(kpis.overall_metrics.in_field_employment_rate || 0)}%`),
                  desc: kpis.overall_metrics.performance_status || tl("مقارنة بمستهدف رؤية ٢٠٣٠.", "Compared against Vision 2030 target.", "विज़न 2030 लक्ष्य की तुलना में।"),
                  tone: "teal" as const,
                },
                {
                  title: tl(
                    `${fmt(stats.pending_verifications || 0)} طلبات توثيق أكاديمي بانتظار المراجعة`,
                    `${stats.pending_verifications || 0} verification requests pending review`,
                    `${stats.pending_verifications || 0} सत्यापन अनुरोध समीक्षा लंबित`
                  ),
                  desc: tl(
                    "راجع طلبات التوثيق لضمان سرعة ربط الخريجين بالفرص.",
                    "Review pending verifications to connect graduates faster.",
                    "स्नातकों को जल्दी जोड़ने के लिए लंबित सत्यापनों की समीक्षा करें।"
                  ),
                  tone: "amber" as const,
                },
                {
                  title: tl(
                    `${fmt(stats.coop_students_count || 0)} متدربين في مسار التدريب التعاوني`,
                    `${stats.coop_students_count || 0} trainees in Co-op track`,
                    `सहकारी प्रशिक्षण में ${stats.coop_students_count || 0} प्रशिक्षु`
                  ),
                  desc: tl(
                    "تابع التقارير الأسبوعية والزيارات الإشرافية من قسم التدريب.",
                    "Track weekly reports and supervisory visits in Co-op.",
                    "प्रशिक्षण विभाग में साप्ताहिक रिपोर्ट और दौरे ट्रैक करें।"
                  ),
                  tone: "blue" as const,
                },
              ]
          ).map((a, idx) => {
            const Icon = a.tone === "amber" ? AlertTriangle : a.tone === "teal" ? Award : TrendingUp
            const toneCls =
              a.tone === "amber"
                ? "text-amber-300 border-amber-500/30 bg-amber-500/10"
                : a.tone === "teal"
                ? "text-teal-300 border-teal-500/30 bg-teal-500/10"
                : "text-[#8FB4FF] border-[#2F6BF0]/30 bg-[#2F6BF0]/10"
            return (
              <div
                key={idx}
                className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 p-4 flex items-start gap-3"
              >
                <span className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${toneCls}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-extrabold text-white leading-snug">{a.title}</p>
                  <p className="text-[11px] text-[#A9BCDC] leading-relaxed">{a.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 8. Data Notice */}
      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? tl("البيانات والأسماء في هذه الصفحة أمثلة للعرض فقط، وتظهر بيانات الخريج بموافقته.", "Sample data shown on this page is illustrative; graduate data appears with consent.", "इस पृष्ठ पर दिखाया गया डेटा उदाहरण है; स्नातक डेटा सहमति से दिखता है।")
          : tl("البيانات والأرقام المباشرة تعكس السجلات المتاحة للجامعة حالياً.", "Live figures reflect records currently available to the university.", "लाइव आंकड़े वर्तमान में विश्वविद्यालय के लिए उपलब्ध रिकॉर्ड दर्शाते हैं।")}
      </p>
    </div>
  )
}
