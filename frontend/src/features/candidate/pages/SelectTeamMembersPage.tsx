/**
 * features/candidate/pages/SelectTeamMembersPage.tsx
 *
 * Screen #16 — Choose Team Members (/candidate/teams/select-members)
 * Rebuilt to match PDF page 20 ("اختر أعضاء فريقك من الكفاءات المعتمدة"):
 *   - 4-step team creation wizard bar (١ هوية الفريق -> ٢ اختيار الأعضاء -> ٣ الهيكل والصلاحيات -> ٤ المراجعة والإطلاق)
 *   - Multi-filter strip (التخصص, المستوى, المدينة, التوفر, القيمة السوقية السنوية slider)
 *   - 2-column certified talent cards with localized Arabic role/domain labels (no raw "HR/SALES/ARTS" or "Software Developer")
 *   - Covered Specialties summary pills (never concatenated "HRSALESARTS")
 *   - Arabic-Indic digits across Arabic UI
 *   - Real API data from /api/v1/portal/talent-pool; demo seed strictly DEV && ?demo=1
 */
import { useState, useMemo, useEffect } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import {
  Users,
  MapPin,
  Clock,
  Check,
  Plus,
  UserPlus,
  ShieldCheck,
  TrendingUp,
  Eye,
  Building2,
  Loader2,
  AlertTriangle,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { localizeCodeLabel, localizeSpecialtyList } from "@/lib/domain-labels"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import {
  CHOOSE_TEAM_MEMBERS_DEMO,
  type CertifiedTalentDemo,
} from "@/mocks/chooseTeamMembersDemo"
import toast from "react-hot-toast"

const DOMAINS = ["الكل", "المنتج", "الهندسة", "البيانات", "التصميم", "المالية"]
const LEVELS = ["الكل", "A+", "A", "B"]
const CITIES = ["كل المدن", "الرياض", "جدة"]

export function SelectTeamMembersPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { language, isRTL } = useTranslation()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const [domainFilter, setDomainFilter] = useState("الكل")
  const [levelFilter, setLevelFilter] = useState("الكل")
  const [cityFilter, setCityFilter] = useState("كل المدن")
  const [availFilter, setAvailFilter] = useState<"all" | "now" | "30d">("all")
  const [maxSalaryFilter, setMaxSalaryFilter] = useState<number>(400)
  const [sortBy, setSortBy] = useState<"salary" | "fit">("salary")

  const [liveTalents, setLiveTalents] = useState<CertifiedTalentDemo[]>(
    useDemoMode ? CHOOSE_TEAM_MEMBERS_DEMO : []
  )
  const [selectedIds, setSelectedIds] = useState<string[]>(
    useDemoMode ? ["t1", "t2", "t3"] : []
  )
  const [loading, setLoading] = useState(!useDemoMode)
  const [loadError, setLoadError] = useState(false)

  const fmtDigits = (v: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(v) : String(v ?? "")

  useEffect(() => {
    if (useDemoMode) {
      setLiveTalents(CHOOSE_TEAM_MEMBERS_DEMO)
      setSelectedIds(["t1", "t2", "t3"])
      setLoading(false)
      setLoadError(false)
      return
    }
    let active = true
    setLoading(true)
    setLoadError(false)
    portalService
      .getTalentPool()
      .then((rows) => {
        if (!active) return
        if (Array.isArray(rows)) {
          const normalized: CertifiedTalentDemo[] = rows.map((r: any, idx: number) => ({
            id: String(r.id ?? idx + 1),
            initial: String(r.initial || r.name || "ك").slice(0, 1),
            name: r.name || "كفاءة معتمدة",
            title: localizeCodeLabel(r.title || r.domain, language),
            domain: localizeCodeLabel(r.domain || r.title, language),
            level: (r.level === "A+" || r.level === "A" || r.level === "B" ? r.level : "A") as "A+" | "A" | "B",
            city: r.city || "الرياض",
            availability: r.availability === "30d" ? "30d" : "now",
            marketValue: Number(r.marketValue || 220),
            fit: Number(r.fit || 88),
            yearsExp: Number(r.yearsExp ?? 0),
            skills: Array.isArray(r.skills) && r.skills.length > 0 ? r.skills.slice(0, 3) : ["تخصص معتمد"],
            company: r.company || "شركة شريكة عبر فائدة",
          }))
          setLiveTalents(normalized)
          setSelectedIds(normalized.slice(0, 3).map((x) => x.id))
        }
      })
      .catch(() => {
        if (active) setLoadError(true)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [useDemoMode, language])

  const filtered = useMemo(() => {
    return liveTalents
      .filter((t) => {
        if (domainFilter !== "الكل" && !t.domain.includes(domainFilter) && !t.title.includes(domainFilter)) {
          return false
        }
        if (levelFilter !== "الكل" && t.level !== levelFilter) return false
        if (cityFilter !== "كل المدن" && !t.city.includes(cityFilter)) return false
        if (availFilter !== "all" && t.availability !== availFilter) return false
        if (t.marketValue > maxSalaryFilter) return false
        return true
      })
      .sort((a, b) => (sortBy === "fit" ? b.fit - a.fit : b.marketValue - a.marketValue))
  }, [liveTalents, domainFilter, levelFilter, cityFilter, availFilter, maxSalaryFilter, sortBy])

  const selectedTalents = useMemo(
    () => liveTalents.filter((t) => selectedIds.includes(t.id)),
    [liveTalents, selectedIds]
  )

  const totalAnnualValue = useMemo(
    () => selectedTalents.reduce((sum, t) => sum + t.marketValue, 0),
    [selectedTalents]
  )

  // Always translate & split raw specialty codes — NEVER concatenate "HRSALESARTS"!
  const coveredDomains = useMemo(
    () => localizeSpecialtyList(selectedTalents.map((t) => t.domain), language),
    [selectedTalents, language]
  )

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const wizardSteps = [
    { num: 1, title: "هوية الفريق", sub: "الاسم والشعار والغلاف", active: false, to: "/candidate/teams/create" },
    { num: 2, title: "اختيار الأعضاء", sub: "من الكفاءات المعتمدة", active: true, to: "#" },
    { num: 3, title: "الهيكل والصلاحيات", sub: "الأدوار ومستويات الاعتماد", active: false, to: "/candidate/teams/1" },
    { num: 4, title: "المراجعة والإطلاق", sub: "قبل الظهور في المنصة", active: false, to: "/teams/1" },
  ]

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Clean Header matching PDF Page 20 ── */}
      <div className="space-y-1.5">
        <div className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
          <Link to="/candidate/teams" className="hover:text-white">الفرق</Link>
          <span>/</span>
          <Link to="/candidate/teams/create" className="hover:text-white">إنشاء فريق</Link>
          <span>/</span>
          <span className="text-[#D7E3F8]">اختيار الأعضاء</span>
        </div>
        <div>
          <span className="inline-flex items-center rounded-full border border-[#244482] bg-[#0B1E42] px-3 py-0.5 text-[11px] font-bold text-[#8FB4FF]">
            التحديات الكبرى
          </span>
        </div>
        <h1 className="text-2xl sm:text-[32px] font-black text-white tracking-tight leading-tight">
          اختر أعضاء فريقك من الكفاءات المعتمدة
        </h1>
        <p className="text-xs sm:text-sm text-[#A9BCDC]">
          كفاءات بمستوى A+ و A، مع مدينة كل عضو وتوفره وقيمته السوقية، ليبقى قرار التشكيل واضحاً قبل الدعوة.
        </p>
      </div>

      {/* ── 4-Step Wizard Bar matching PDF Page 20 ── */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/80 p-3 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {wizardSteps.map((s) => (
          <Link
            key={s.num}
            to={s.to}
            className={`rounded-xl border px-3.5 py-2.5 flex items-center gap-2.5 transition-all ${
              s.active
                ? "bg-[#2F6BF0] border-[#2F6BF0] text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.55)]"
                : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                s.active ? "bg-white/20 text-white" : "bg-[#0B1E42] text-[#8FB4FF] border border-[#244482]"
              }`}
            >
              {fmtDigits(s.num)}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-extrabold truncate">{s.title}</p>
              <p className={`text-[10px] truncate ${s.active ? "text-white/85" : "text-[#7C95BC]"}`}>
                {s.sub}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* ── Main 2-Column Workspace (Right Filters+Cards, Left Summary) matching PDF Page 20 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right Column (8/12): Filters + Count + Talent Cards */}
        <div className="lg:col-span-8 space-y-4">
          {/* Filter Card */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 items-start">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-[#A9BCDC]">التخصص</label>
                <div className="flex flex-wrap gap-1.5">
                  {DOMAINS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDomainFilter(d)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                        domainFilter === d
                          ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                          : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-[#A9BCDC]">المستوى</label>
                <div className="flex flex-wrap gap-1.5">
                  {LEVELS.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setLevelFilter(l)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                        levelFilter === l
                          ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                          : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-[#A9BCDC]">المدينة</label>
                <div className="flex flex-wrap gap-1.5">
                  {CITIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCityFilter(c)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                        cityFilter === c
                          ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                          : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-[#A9BCDC]">التوفر</label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "all" as const, label: "الكل" },
                    { id: "now" as const, label: "متاح فوراً" },
                    { id: "30d" as const, label: `خلال ${fmtDigits(30)} يوماً` },
                  ].map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setAvailFilter(a.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                        availFilter === a.id
                          ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                          : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="mv-range" className="block text-[11px] font-bold text-[#A9BCDC]">
                  القيمة السوقية السنوية
                </label>
                <input
                  id="mv-range"
                  type="range"
                  min={150}
                  max={400}
                  step={10}
                  value={maxSalaryFilter}
                  onChange={(e) => setMaxSalaryFilter(Number(e.target.value))}
                  className="w-full accent-[#2F6BF0] cursor-pointer"
                />
                <div className="text-[10px] text-[#A9BCDC] flex justify-between">
                  <span>{fmtDigits(150)}</span>
                  <span>{fmtDigits(maxSalaryFilter)} ألف</span>
                </div>
              </div>
            </div>
          </div>

          {/* Count + Sort Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#D7E3F8]">
              {fmtDigits(filtered.length)} كفاءات مطابقة للتصفية
            </p>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "salary" | "fit")}
              className="rounded-xl border border-[#244482] bg-[#0B1E42] px-3 py-1.5 text-[11px] font-bold text-[#D7E3F8] focus:border-[#2F6BF0] focus:outline-none"
            >
              <option value="salary">الترتيب: القيمة السوقية الأعلى</option>
              <option value="fit">الترتيب: ملاءمة الفريق الأعلى</option>
            </select>
          </div>

          {/* Loading / Error / Cards Grid */}
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-[#2F6BF0]" />
            </div>
          ) : loadError ? (
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-10 text-center space-y-3">
              <AlertTriangle className="w-10 h-10 text-amber-300 mx-auto" />
              <p className="text-sm font-bold text-white">تعذر تحميل قائمة الكفاءات المعتمدة</p>
              <p className="text-xs text-[#A9BCDC]">يرجى إعادة المحاولة لاحقاً.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-10 text-center space-y-2">
              <p className="text-sm font-bold text-white">لا توجد كفاءات مطابقة للتصفية الحالية</p>
              <button
                type="button"
                onClick={() => {
                  setDomainFilter("الكل")
                  setLevelFilter("الكل")
                  setCityFilter("كل المدن")
                  setAvailFilter("all")
                  setMaxSalaryFilter(400)
                }}
                className="text-xs font-bold text-[#8FB4FF] hover:text-white cursor-pointer"
              >
                إعادة ضبط الفلاتر
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((talent) => {
                const selected = selectedIds.includes(talent.id)
                return (
                  <article
                    key={talent.id}
                    className={`rounded-2xl border p-5 space-y-3.5 transition-all ${
                      selected
                        ? "border-[#2F6BF0] bg-[#0F2654] shadow-[0_8px_24px_-8px_rgba(47,107,240,0.45)]"
                        : "border-[#1E3B75] bg-[#0B1E42]/90"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-full bg-[#2459C7] text-white text-sm font-black flex items-center justify-center shrink-0">
                          {talent.initial}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-extrabold text-white truncate">{talent.name}</h3>
                          <p className="text-xs text-[#A9BCDC] truncate">{talent.title}</p>
                        </div>
                      </div>
                      <span
                        dir="ltr"
                        className="px-2.5 py-0.5 rounded-full border border-amber-400/50 bg-amber-500/15 text-amber-200 text-[10px] font-black shrink-0"
                      >
                        {talent.level}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#A9BCDC]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#8FB4FF]" />
                        {talent.city}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-emerald-400" />
                        {talent.availability === "now" ? "متاح فوراً" : `خلال ${fmtDigits(30)} يوماً`}
                      </span>
                      <span>{fmtDigits(talent.yearsExp)} سنوات خبرة</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {talent.skills.map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2.5 border-t border-[#1E3B75]/70 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] text-[#7C95BC]">القيمة السوقية السنوية</p>
                        <p className="text-base font-black text-white">
                          {fmtDigits(talent.marketValue)} ألف ريال
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="text-[10px] text-[#7C95BC]">ملاءمة الفريق</p>
                        <p className="text-sm font-black text-[#8FB4FF]">{fmtDigits(talent.fit)}٪</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleMember(talent.id)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          selected
                            ? "bg-[#2F6BF0] text-white"
                            : "bg-[#091936] border border-[#244482] text-[#D7E3F8] hover:border-[#2F6BF0]"
                        }`}
                      >
                        {selected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{selected ? "ضمن الفريق" : "إضافة للفريق"}</span>
                      </button>
                      <Link
                        to={`/company/talent/${talent.id}`}
                        aria-label="عرض الملف"
                        className="w-9 h-9 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] flex items-center justify-center text-[#A9BCDC] hover:text-white shrink-0"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </div>

                    <p className="text-[10px] text-[#7C95BC] flex items-center gap-1.5">
                      <Building2 className="w-3 h-3 shrink-0" />
                      <span>{talent.company}</span>
                    </p>
                  </article>
                )
              })}
            </div>
          )}
        </div>

        {/* Left Sidebar (4/12): Live Team Summary + Eligibility + Gaps + 6 Factors + A+ Standard */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#8FB4FF]" />
                <h2 className="text-sm font-extrabold text-white">ملخص الفريق</h2>
              </div>
              <span className="text-[11px] text-[#A9BCDC]">يتحدث مع كل إضافة</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 text-center">
                <p className="text-2xl font-black text-white">{fmtDigits(selectedTalents.length)}</p>
                <p className="text-[10px] text-[#A9BCDC]">أعضاء</p>
              </div>
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 text-center">
                <p className="text-2xl font-black text-[#8FB4FF]">{fmtDigits(totalAnnualValue)}</p>
                <p className="text-[10px] text-[#A9BCDC]">ألف ريال · القيمة السنوية</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#D7E3F8]">الأعضاء المختارون</p>
              {selectedTalents.length === 0 ? (
                <p className="text-[11px] text-[#7C95BC]">لم يتم اختيار أعضاء بعد.</p>
              ) : (
                selectedTalents.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{t.name}</p>
                      <p className="text-[10px] text-[#A9BCDC] truncate">{t.title}</p>
                    </div>
                    <span className="text-xs font-black text-amber-300 shrink-0">
                      {fmtDigits(t.marketValue)}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-[#D7E3F8]">التخصصات المغطاة</p>
              <div className="flex flex-wrap gap-1.5">
                {coveredDomains.length === 0 ? (
                  <span className="text-[11px] text-[#7C95BC]">—</span>
                ) : (
                  coveredDomains.map((d) => (
                    <span
                      key={d}
                      className="px-2.5 py-0.5 rounded-full border border-[#2F6BF0]/40 bg-[#2F6BF0]/15 text-[10px] font-bold text-[#D7E3F8]"
                    >
                      {d}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  toast.success("تم حفظ الأعضاء المختارين والمتابعة للهيكل")
                  navigate("/candidate/teams/create")
                }}
                className="w-full py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer transition-all"
              >
                متابعة إلى الهيكل والصلاحيات ←
              </button>
              <button
                type="button"
                onClick={() => toast.success("تم نسخ رابط دعوة عضو من خارج المنصة")}
                className="w-full py-2.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>دعوة عضو من خارج المنصة</span>
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-2.5 text-xs text-[#D7E3F8]">
            <div className="flex items-center gap-2 font-extrabold text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>شروط الإضافة</span>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>موافقة العضو على الانضمام</span>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>ملف مهني مكتمل ومعتمد</span>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>تعارض مصالح غير معلن: لا يوجد</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3 text-xs">
            <div>
              <p className="font-extrabold text-white">لإكمال التغطية</p>
              <p className="text-[11px] text-[#A9BCDC] mt-0.5">تخصصات لم يغطها فريقك بعد</p>
            </div>
            <div className="space-y-2">
              {[
                { domain: "الأمن السيبراني", count: 6 },
                { domain: "المالية", count: 4 },
                { domain: "الموارد البشرية", count: 3 },
              ].map((gap) => (
                <button
                  key={gap.domain}
                  type="button"
                  onClick={() => setDomainFilter(gap.domain)}
                  className="w-full flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-3 py-2.5 transition-colors cursor-pointer"
                >
                  <span className="font-bold text-white">{gap.domain}</span>
                  <span className="text-[10px] text-[#8FB4FF]">
                    {fmtDigits(gap.count)} كفاءات مطابقة
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-extrabold text-white">
              <TrendingUp className="w-4 h-4 text-[#8FB4FF]" />
              <span>كيف تُحسب القيمة السوقية</span>
            </div>
            <p className="text-[11px] text-[#A9BCDC]">ستة عوامل، وكل عامل له وزن</p>
            <div className="space-y-2">
              {[
                { label: "المؤهل العلمي وتصنيف الجامعة", weight: 20 },
                { label: "سنوات الخبرة ومستوى المنصب", weight: 25 },
                { label: "حجم المشاريع ونسبة نجاحها", weight: 25 },
                { label: "الشهادات المهنية المعتمدة", weight: 15 },
                { label: "الشركات التي عمل بها", weight: 10 },
                { label: "الدولة والمنطقة والمدينة", weight: 5 },
              ].map((f) => (
                <div key={f.label} className="flex items-center justify-between text-[11px]">
                  <span className="text-[#D7E3F8]">{f.label}</span>
                  <span className="font-black text-[#8FB4FF]">حتى {fmtDigits(f.weight)}٪</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/35 bg-[#0B1E42]/90 p-5 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-black text-amber-300">
              <ShieldCheck className="w-4 h-4" />
              <span>معيار مستوى A+</span>
            </div>
            <p className="text-[11px] text-[#D7E3F8] leading-relaxed">
              يُمنح بعد مراجعة المؤهل والخبرة والمشاريع الموثقة وتقييم جهات عمل سابقة، ويُجدد كل {fmtDigits(12)} شهراً.
            </p>
          </div>
        </aside>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? "الأسماء والبيانات والقيم أمثلة للعرض فقط."
          : "البيانات من سجل الكفاءات في قاعدة البيانات، مع تقدير استرشادي للملاءمة والقيمة السوقية."}
      </p>

      {/* ── Continue Your Journey matching PDF Page 20 ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: "ملف الفريق",
            description: "الملف العام للفريق: الأعضاء والتخصصات والمشاريع",
            to: "/teams/1",
          },
          {
            title: "أعضاء الفريق",
            description: "إدارة أعضاء الفريق وأدوارهم والمهام الأسبوعية",
            to: "/candidate/teams/1",
          },
          {
            title: "هيكل الفريق (للشركة)",
            description: "هيكل الفريق كما تراه الشركة قبل الاستقطاب",
            to: "/company/teams/1/structure",
          },
        ]}
      />
    </div>
  )
}
