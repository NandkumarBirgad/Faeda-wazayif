/**
 * features/university/components/UniversityGraduatesPdfView.tsx
 *
 * Screen #39 — Graduate Tracking (/university/students)
 * Matches PDF page 43 ("متابعة الخريجين") section-for-section:
 *   1. Breadcrumb + title "متابعة الخريجين" + subtitle + "تصدير Excel" (real CSV UTF-8 BOM download) + "مراسلة الخريجين"
 *   2. 4 equal KPI cards
 *   3. Filter bar (هيكل الجامعة / الكلية toggle + search + cohort/college/major/degree/status)
 *   4. 2-column workspace:
 *        - Right (8/12 in RTL): Graduates table (6 columns) + count + pagination pills
 *        - Left (4/12 in RTL): Selected graduate dossier card ("ملف الخريج المحدد") + privacy note
 *   5. Sample / Real data notice
 * Demo data strictly gated behind `import.meta.env.DEV && ?demo=1`.
 */
import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  Users,
  Briefcase,
  Target,
  Building2,
  Download,
  Mail,
  Search,
  ShieldCheck,
  ExternalLink,
} from "lucide-react"
import toast from "react-hot-toast"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { localizeCodeLabel } from "@/lib/domain-labels"
import {
  UNIVERSITY_GRADUATES_DEMO,
  type GraduateTrackerDemoRow,
} from "@/mocks/universityGraduatesDemo"
import type { UniversityStudentItem } from "../types/university.types"

interface DisplayRow extends GraduateTrackerDemoRow {
  studentRef?: UniversityStudentItem
  isVerified?: boolean
}

interface Props {
  useDemoMode: boolean
  isRTL: boolean
  language: string
  students: UniversityStudentItem[]
  isLoading: boolean
  onVerifyDirect: (student: UniversityStudentItem) => void
}

function downloadCsvExcel(rows: DisplayRow[], filename: string) {
  const esc = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`
  const header = ["الاسم", "المسمى", "التخصص", "الكلية", "المؤهل العلمي", "الشركة", "القطاع", "تاريخ التوظيف", "الحالة"]
  const lines = [
    header.map(esc).join(","),
    ...rows.map((r) =>
      [r.name, r.role, r.major, r.college, r.degree, r.company, r.sector, r.hiredDate, r.status]
        .map(esc)
        .join(",")
    ),
  ]
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function UniversityGraduatesPdfView({
  useDemoMode,
  isRTL,
  language,
  students,
  isLoading,
  onVerifyDirect,
}: Props) {
  const { tl } = useTrilingual()
  const fmt = (v: string | number | null | undefined) =>
    language === "ar" ? toArabicIndicDigits(v) : String(v ?? "")

  const localizeStatus = (status: string) => {
    if (status === "في التخصص") return tl("في التخصص", "In Field", "अपने क्षेत्र में")
    if (status === "خارج التخصص") return tl("خارج التخصص", "Outside Field", "अन्य क्षेत्र")
    if (status === "يبحث عن عمل") return tl("يبحث عن عمل", "Seeking Work", "रोजगार की तलाश")
    return status
  }

  const [viewScope, setViewScope] = useState<"structure" | "college">("college")
  const [search, setSearch] = useState("")
  const [batchFilter, setBatchFilter] = useState("الكل")
  const [collegeFilter, setCollegeFilter] = useState("الكل")
  const [majorFilter, setMajorFilter] = useState("الكل")
  const [degreeFilter, setDegreeFilter] = useState("الكل")
  const [statusFilter, setStatusFilter] = useState("الكل")
  const [selectedId, setSelectedId] = useState<number>(1)
  const [page, setPage] = useState(1)

  const baseRows: DisplayRow[] = useMemo(() => {
    if (useDemoMode) return UNIVERSITY_GRADUATES_DEMO.rows
    return students.map((st, idx) => {
      const verified = st.verification?.status === "verified"
      const majorClean = st.department && st.department !== "عام" ? st.department : "عام"
      const statusLabel: DisplayRow["status"] =
        st.preferred_field && st.preferred_field !== "—" ? "يبحث عن عمل" : "يبحث عن عمل"
      return {
        id: st.id || idx + 1,
        initial: (st.fullname || "خ").slice(0, 1),
        name: st.fullname,
        role: st.preferred_field ? localizeCodeLabel(st.preferred_field, language) : "—",
        major: majorClean,
        college: st.university || "—",
        degree: st.educational_qualification || "بكالوريوس",
        company: "—",
        sector: "—",
        hiredDate: "—",
        batch: st.graduation_date ? fmt(st.graduation_date) : "—",
        durationToHire: "—",
        status: statusLabel,
        isVerified: verified,
        studentRef: st,
        timeline: [
          {
            title: verified
              ? tl("سجل أكاديمي موثق من الجامعة", "Verified academic record by university", "विश्वविद्यालय द्वारा सत्यापित शैक्षणिक रिकॉर्ड")
              : tl("سجل طالب مسجل بانتظار التوثيق الأكاديمي", "Registered student record pending verification", "सत्यापन लंबित पंजीकृत छात्र रिकॉर्ड"),
            date: st.graduation_date ? fmt(st.graduation_date) : tl("حالياً", "Current", "वर्तमान"),
          },
        ],
      }
    })
  }, [useDemoMode, students, language, isRTL])

  const filterOptions = useMemo(() => {
    const uniq = (arr: string[]) => Array.from(new Set(arr.filter((x) => x && x !== "—")))
    return {
      batches: uniq(baseRows.map((r) => r.batch)),
      colleges: uniq(baseRows.map((r) => r.college)),
      majors: uniq(baseRows.map((r) => r.major)),
      degrees: uniq(baseRows.map((r) => r.degree)),
    }
  }, [baseRows])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return baseRows.filter((r) => {
      if (q && !`${r.name} ${r.role} ${r.company} ${r.major}`.toLowerCase().includes(q)) return false
      if (batchFilter !== "الكل" && r.batch !== batchFilter) return false
      if (collegeFilter !== "الكل" && r.college !== collegeFilter) return false
      if (majorFilter !== "الكل" && r.major !== majorFilter) return false
      if (degreeFilter !== "الكل" && r.degree !== degreeFilter) return false
      if (statusFilter !== "الكل" && r.status !== statusFilter) return false
      return true
    })
  }, [baseRows, search, batchFilter, collegeFilter, majorFilter, degreeFilter, statusFilter])

  const active = filteredRows.find((r) => r.id === selectedId) || filteredRows[0] || null

  const kpis = useDemoMode
    ? [
        { ...UNIVERSITY_GRADUATES_DEMO.kpis[0], icon: Users },
        { ...UNIVERSITY_GRADUATES_DEMO.kpis[1], icon: Briefcase },
        { ...UNIVERSITY_GRADUATES_DEMO.kpis[2], icon: Target },
        { ...UNIVERSITY_GRADUATES_DEMO.kpis[3], icon: Building2 },
      ]
    : [
        {
          label: tl("يعملون في تخصصهم", "Working in Major", "अपने क्षेत्र में कार्यरत"),
          value: "—",
          icon: Users,
        },
        {
          label: tl("يعملون خارج التخصص", "Outside Major", "अन्य क्षेत्र में कार्यरत"),
          value: "—",
          icon: Briefcase,
        },
        {
          label: tl("يبحثون عن عمل", "Seeking Work", "रोजगार की तलाश"),
          value: fmt(baseRows.length),
          icon: Target,
        },
        {
          label: tl("شركة موظِّفة", "Hiring Companies", "भर्ती कंपनियां"),
          value: "—",
          icon: Building2,
        },
      ]

  const handleExport = () => {
    if (filteredRows.length === 0) {
      toast.error(tl("لا توجد سجلات لتصديرها.", "No records to export.", "निर्यात करने के लिए कोई रिकॉर्ड नहीं।"))
      return
    }
    downloadCsvExcel(
      filteredRows,
      useDemoMode ? "graduates_demo_export.csv" : "graduates_export.csv"
    )
    toast.success(
      tl(
        `تم تصدير ${fmt(filteredRows.length)} سجل بصيغة CSV متوافقة مع Excel.`,
        `Exported ${filteredRows.length} records to Excel-compatible CSV.`,
        `${filteredRows.length} रिकॉर्ड Excel CSV में निर्यात किए गए।`
      )
    )
  }

  return (
    <div className="space-y-5 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* 1. Header Row matching PDF p.43 */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[#A9BCDC]">{tl("لوحة الجامعة / الخريجون", "University Dashboard / Graduates", "विश्वविद्यालय डैशबोर्ड / स्नातक")}</p>
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
            {tl("متابعة الخريجين", "Graduate Tracking", "स्नातक ट्रैकिंग")}
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC] max-w-2xl">
            {tl(
              "كل خريج بتخصصه ومؤهله والشركة التي يعمل بها، مع فلاتر تكشف لك أين يعمل كل تخصص.",
              "Every graduate with major, degree, and employer, with filters showing where each major lands.",
              "प्रत्येक स्नातक का मेजर, डिग्री और कंपनी विवरण, फ़िल्टर के साथ कि कौन सा मेजर कहाँ काम कर रहा है।"
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{tl("تصدير Excel", "Export Excel", "Excel निर्यात करें")}</span>
          </button>
          <Link
            to="/university/mail/compose"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{tl("مراسلة الخريجين", "Message Graduates", "स्नातकों को संदेश भेजें")}</span>
          </Link>
        </div>
      </section>

      {/* 2. 4 Equal KPI Cards (exact PDF p.43 count) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 px-4 py-4 flex items-center justify-between gap-2.5"
            >
              <div className="space-y-1 min-w-0">
                <p className="text-xl sm:text-2xl font-black text-white leading-none">{kpi.value}</p>
                <p className="text-[11px] font-medium text-[#A9BCDC] truncate">{kpi.label}</p>
              </div>
              <div className="w-9 h-9 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
          )
        })}
      </div>

      {/* 3. Filter Bar Card matching PDF p.43 */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Scope pills */}
          <div className="inline-flex rounded-xl border border-[#1E3B75] bg-[#091936] p-1">
            <button
              type="button"
              onClick={() => setViewScope("structure")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                viewScope === "structure" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              {tl("هيكل الجامعة", "University Structure", "विश्वविद्यालय संरचना")}
            </button>
            <button
              type="button"
              onClick={() => setViewScope("college")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                viewScope === "college" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              {tl("الكلية", "College", "कॉलेज")}
            </button>
          </div>

          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className={`w-3.5 h-3.5 text-[#7C95BC] absolute top-1/2 -translate-y-1/2 ${isRTL ? "right-3" : "left-3"}`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tl("ابحث باسم الخريج أو الشركة", "Search by graduate name or company", "स्नातक या कंपनी नाम से खोजें")}
              className={`w-full rounded-xl border border-[#1E3B75] bg-[#091936] py-2 ${isRTL ? "pr-9 pl-3" : "pl-9 pr-3"} text-xs text-white placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none`}
            />
          </div>

          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            aria-label={tl("الدفعة", "Cohort", "बैच")}
            className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
          >
            <option value="الكل">{tl("الدفعة: الكل", "Cohort: All", "बैच: सभी")}</option>
            {filterOptions.batches.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>

          <select
            value={collegeFilter}
            onChange={(e) => setCollegeFilter(e.target.value)}
            aria-label={tl("الكلية", "College", "कॉलेज")}
            className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
          >
            <option value="الكل">{tl("الكلية: الكل", "College: All", "कॉलेज: सभी")}</option>
            {filterOptions.colleges.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          <select
            value={majorFilter}
            onChange={(e) => setMajorFilter(e.target.value)}
            aria-label={tl("التخصص", "Major", "मेजर")}
            className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
          >
            <option value="الكل">{tl("التخصص: الكل", "Major: All", "मेजर: सभी")}</option>
            {filterOptions.majors.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={degreeFilter}
            onChange={(e) => setDegreeFilter(e.target.value)}
            aria-label={tl("المؤهل", "Degree", "डिग्री")}
            className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
          >
            <option value="الكل">{tl("المؤهل: الكل", "Degree: All", "डिग्री: सभी")}</option>
            {filterOptions.degrees.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label={tl("الحالة", "Status", "स्थिति")}
            className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
          >
            <option value="الكل">{tl("الحالة: الكل", "Status: All", "स्थिति: सभी")}</option>
            <option value="في التخصص">{tl("في التخصص", "In Field", "अपने क्षेत्र में")}</option>
            <option value="خارج التخصص">{tl("خارج التخصص", "Outside Field", "अन्य क्षेत्र")}</option>
            <option value="يبحث عن عمل">{tl("يبحث عن عمل", "Seeking Work", "रोजगार की तलाश")}</option>
          </select>

          {(search || batchFilter !== "الكل" || collegeFilter !== "الكل" || majorFilter !== "الكل" || degreeFilter !== "الكل" || statusFilter !== "الكل") && (
            <button
              type="button"
              onClick={() => {
                setSearch("")
                setBatchFilter("الكل")
                setCollegeFilter("الكل")
                setMajorFilter("الكل")
                setDegreeFilter("الكل")
                setStatusFilter("الكل")
              }}
              className="text-xs font-bold text-[#8FB4FF] hover:text-white cursor-pointer"
            >
              {tl("مسح الفلاتر", "Clear Filters", "फ़िल्टर साफ़ करें")}
            </button>
          )}
        </div>
      </section>

      {/* 4. 2-Column Workspace: Table (8/12) + Selected Graduate Dossier (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Table */}
        <section className="lg:col-span-8 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#1E3B75] text-[#A9BCDC] bg-[#091936]/70">
                  <th className="py-3 px-4 font-semibold text-start">{tl("الخريج والمسمى", "Graduate & Role", "स्नातक और भूमिका")}</th>
                  <th className="py-3 px-3 font-semibold text-start">{tl("التخصص", "Major", "मेजर")}</th>
                  <th className="py-3 px-3 font-semibold text-center">{tl("المؤهل العلمي", "Degree", "डिग्री")}</th>
                  <th className="py-3 px-3 font-semibold text-start">{tl("الشركة والقطاع", "Company & Sector", "कंपनी और क्षेत्र")}</th>
                  <th className="py-3 px-3 font-semibold text-start">{tl("تاريخ التوظيف", "Hire Date", "नियुक्ति तिथि")}</th>
                  <th className="py-3 px-3 font-semibold text-center">{tl("الحالة", "Status", "स्थिति")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3B75]/60">
                {!useDemoMode && isLoading ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#A9BCDC]">{tl("جاري تحميل بيانات الخريجين...", "Loading graduates...", "स्नातक डेटा लोड हो रहा है...")}</td>
                  </tr>
                ) : filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#A9BCDC]">
                      {tl("لا توجد سجلات خريجين مطابقة للتصفية الحالية.", "No graduate records match the current filters.", "वर्तमान फ़िल्टर से मेल खाने वाला कोई स्नातक रिकॉर्ड नहीं।")}
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((g) => {
                    const isSelected = active?.id === g.id
                    const badgeCls =
                      g.status === "في التخصص"
                        ? "bg-teal-500/15 border-teal-500/40 text-teal-300"
                        : g.status === "خارج التخصص"
                        ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                        : "bg-[#2F6BF0]/15 border-[#2F6BF0]/40 text-[#8FB4FF]"
                    return (
                      <tr
                        key={g.id}
                        onClick={() => setSelectedId(g.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-[#132E62]" : "hover:bg-[#091936]/55"
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                              {g.initial}
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-white whitespace-nowrap">{g.name}</p>
                              <p className="text-[11px] text-[#A9BCDC] truncate max-w-[160px]">{g.role}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[#D7E3F8] whitespace-nowrap">{g.major}</td>
                        <td className="py-3 px-3 text-center">
                          <span className="inline-flex rounded-full border border-[#244482] bg-[#091936] px-2.5 py-0.5 text-[10px] font-bold text-[#D7E3F8] whitespace-nowrap">
                            {g.degree}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <p className="text-[#D7E3F8] font-semibold whitespace-nowrap">{g.company}</p>
                          {g.sector !== "—" && (
                            <p className="text-[10px] text-[#7C95BC]">{g.sector}</p>
                          )}
                        </td>
                        <td className="py-3 px-3 text-[#A9BCDC] whitespace-nowrap">{g.hiredDate}</td>
                        <td className="py-3 px-3 text-center">
                          <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap ${badgeCls}`}>
                            {localizeStatus(g.status)}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-[#1E3B75] bg-[#091936]/50">
            <p className="text-[11px] text-[#A9BCDC]">
              {useDemoMode
                ? tl(
                    `عرض ${fmt(filteredRows.length)} من ${UNIVERSITY_GRADUATES_DEMO.totalCountDisplay} خريجاً`,
                    `Showing ${filteredRows.length} of ${UNIVERSITY_GRADUATES_DEMO.totalCountDisplay} graduates`,
                    `${UNIVERSITY_GRADUATES_DEMO.totalCountDisplay} में से ${filteredRows.length} स्नातक दिखाए गए`
                  )
                : tl(
                    `عرض ${fmt(filteredRows.length)} من ${fmt(baseRows.length)} سجل`,
                    `Showing ${filteredRows.length} of ${baseRows.length} records`,
                    `${baseRows.length} में से ${filteredRows.length} रिकॉर्ड`
                  )}
            </p>
            <div className="flex items-center gap-1.5">
              {(useDemoMode ? [1, 2, 3, 4] : [1]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setPage(p)
                    if (useDemoMode && p > 1) toast(tl("الصفحات الإضافية متاحة للعرض النموذجي فقط.", "Extra pages are only available in demo preview.", "अतिरिक्त पृष्ठ केवल डेमो में उपलब्ध हैं।"))
                  }}
                  className={`w-8 h-8 rounded-lg text-xs font-bold border cursor-pointer transition-colors ${
                    page === p
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#0B1E42] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {fmt(p)}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Selected Graduate Dossier */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold text-[#A9BCDC]">{tl("ملف الخريج المحدد", "Selected Graduate Profile", "चयनित स्नातक प्रोफ़ाइल")}</h2>
            {active?.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                <ShieldCheck className="w-3 h-3" />
                {tl("موثق", "Verified", "सत्यापित")}
              </span>
            )}
          </div>

          {!active ? (
            <p className="text-xs text-[#A9BCDC] py-8 text-center">{tl("اختر خريجاً من الجدول لعرض ملفه ومساره.", "Select a graduate from the table to inspect their profile.", "प्रोफ़ाइल देखने के लिए तालिका से एक स्नातक चुनें।")}</p>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-[#2459C7] text-white text-base font-black flex items-center justify-center shrink-0">
                  {active.initial}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-black text-white truncate">{active.name}</p>
                  <p className="text-[11px] text-[#A9BCDC] truncate">
                    {active.role}
                    {active.company !== "—" ? ` · ${active.company}` : ""}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
                  <p className="text-[10px] text-[#A9BCDC]">{tl("التخصص", "Major", "मेजर")}</p>
                  <p className="font-bold text-white mt-0.5">{active.major}</p>
                </div>
                <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
                  <p className="text-[10px] text-[#A9BCDC]">{tl("المؤهل", "Degree", "डिग्री")}</p>
                  <p className="font-bold text-white mt-0.5">{active.degree}</p>
                </div>
                <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
                  <p className="text-[10px] text-[#A9BCDC]">{tl("التخرج", "Graduation", "स्नातक वर्ष")}</p>
                  <p className="font-bold text-white mt-0.5">{active.batch}</p>
                </div>
                <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3">
                  <p className="text-[10px] text-[#A9BCDC]">{tl("مدة التوظيف", "Time to Hire", "रोजगार समय")}</p>
                  <p className="font-bold text-white mt-0.5">{active.durationToHire}</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <p className="text-xs font-extrabold text-white">{tl("المسار بعد التخرج", "Post-Graduation Journey", "स्नातक के बाद की यात्रा")}</p>
                <div className="space-y-3 border-s border-[#1E3B75] ps-4">
                  {active.timeline.map((step, idx) => (
                    <div key={idx} className="relative">
                      <span className="absolute -start-[21px] top-1 w-2.5 h-2.5 rounded-full bg-[#2F6BF0] ring-4 ring-[#0B1E42]" />
                      <p className="text-xs font-bold text-white leading-snug">{step.title}</p>
                      <p className="text-[10px] text-[#A9BCDC] mt-0.5">{step.date}</p>
                    </div>
                  ))}
                </div>
              </div>

              {active.studentRef && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#1E3B75]">
                  <Link
                    to={`/university/students/${active.studentRef.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3 py-2 text-[11px] font-bold text-white"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{tl("عرض السجل الأكاديمي", "View Academic Record", "शैक्षणिक रिकॉर्ड देखें")}</span>
                  </Link>
                  {!active.isVerified && (
                    <button
                      type="button"
                      onClick={() => onVerifyDirect(active.studentRef!)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-3 py-2 text-[11px] font-bold text-white cursor-pointer"
                    >
                      <ShieldCheck className="w-3 h-3" />
                      <span>{tl("توثيق رسمي", "Verify Officially", "आधिकारिक सत्यापन")}</span>
                    </button>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-[#1E3B75] bg-[#091936]/70 p-3 flex items-start gap-2 text-[11px] text-[#A9BCDC]">
                <ShieldCheck className="w-4 h-4 text-[#8FB4FF] shrink-0 mt-0.5" />
                <span>{tl("تظهر هذه البيانات لأن الخريج وافق على مشاركتها مع جامعته.", "This data is visible because the graduate consented to share it.", "यह डेटा इसलिए दिख रहा है क्योंकि स्नातक ने इसे साझा करने की सहमति दी है।")}</span>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* 5. Honest Notice */}
      <p className="text-[11px] text-[#A9BCDC]">
        {useDemoMode
          ? tl("البيانات والأسماء في هذه الصفحة أمثلة للعرض فقط.", "Sample data and names on this page are illustrative only.", "इस पृष्ठ पर दिखाया गया डेटा और नाम केवल उदाहरण हैं।")
          : tl("البيانات المعروضة تعكس الطلاب والخريجين المسجلين للجامعة فعلياً في قاعدة البيانات.", "Displayed data reflects students and graduates registered in the live database.", "दिखाया गया डेटा डेटाबेस में विश्वविद्यालय के वास्तविक छात्रों और स्नातकों को दर्शाता है।")}
      </p>
    </div>
  )
}
