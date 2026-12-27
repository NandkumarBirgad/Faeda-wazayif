import { useState, useMemo, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  Users,
  MapPin,
  Clock,
  Check,
  Plus,
  UserPlus,
  ShieldCheck,
  TrendingUp,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import toast from "react-hot-toast"

interface CertifiedTalent {
  id: string
  initial: string
  name: string
  title: string
  domain: string
  level: "A+" | "A" | "B"
  city: string
  availability: "now" | "30d"
  marketValue: number // annual thousand SAR
  fit: number
  yearsExp: number
  skills: string[]
  company: string
}

const TALENTS: CertifiedTalent[] = [
  {
    id: "t1",
    initial: "م",
    name: "م. محمد الشهري",
    title: "مدير منتج أول",
    domain: "المنتج",
    level: "A+",
    city: "الرياض",
    availability: "now",
    marketValue: 340,
    fit: 96,
    yearsExp: 12,
    skills: ["استراتيجية المنتج", "إدارة أصحاب المصلحة", "OKR"],
    company: "شركة النطاق الرقمي",
  },
  {
    id: "t2",
    initial: "ه",
    name: "م. هالة القحطاني",
    title: "مهندس برمجيات رئيسي",
    domain: "الهندسة",
    level: "A+",
    city: "جدة",
    availability: "30d",
    marketValue: 310,
    fit: 94,
    yearsExp: 10,
    skills: ["معمارية الأنظمة", "الحوسبة السحابية", "Java"],
    company: "مجموعة الحلول السحابية",
  },
  {
    id: "t3",
    initial: "س",
    name: "سارة العتيبي",
    title: "محلل بيانات أول",
    domain: "البيانات",
    level: "A",
    city: "الرياض",
    availability: "now",
    marketValue: 245,
    fit: 88,
    yearsExp: 7,
    skills: ["SQL", "Python", "لوحات القياس"],
    company: "مركز البيانات الوطني",
  },
  {
    id: "t4",
    initial: "ن",
    name: "نورة الدوسري",
    title: "مدير تجربة المستخدم",
    domain: "التصميم",
    level: "A+",
    city: "الخبر",
    availability: "30d",
    marketValue: 255,
    fit: 91,
    yearsExp: 8,
    skills: ["بحث المستخدم", "نظم التصميم", "Figma"],
    company: "استوديو التجربة الرقمية",
  },
  {
    id: "t5",
    initial: "ك",
    name: "خالد الحربي",
    title: "مدير مشاريع PMP",
    domain: "إدارة المشاريع",
    level: "A",
    city: "الدمام",
    availability: "now",
    marketValue: 270,
    fit: 89,
    yearsExp: 11,
    skills: ["PMP", "إدارة المخاطر", "Agile"],
    company: "شركة البنية الحديثة",
  },
  {
    id: "t6",
    initial: "ف",
    name: "فهد العنزي",
    title: "مهندس أمن معلومات",
    domain: "الأمن السيبراني",
    level: "A+",
    city: "الرياض",
    availability: "30d",
    marketValue: 325,
    fit: 95,
    yearsExp: 8,
    skills: ["اختبار الاختراق", "ISO 27001", "SOC"],
    company: "درع السيبرانية",
  },
  {
    id: "t7",
    initial: "ر",
    name: "ريم السبيعي",
    title: "مدير مالي",
    domain: "المالية",
    level: "A",
    city: "المدينة المنورة",
    availability: "30d",
    marketValue: 295,
    fit: 91,
    yearsExp: 13,
    skills: ["التخطيط المالي", "التدقيق", "IFRS"],
    company: "المجموعة المالية الخليجية",
  },
  {
    id: "t8",
    initial: "ل",
    name: "لمى الغامدي",
    title: "مسؤول استقطاب المواهب",
    domain: "الموارد البشرية",
    level: "B",
    city: "أبها",
    availability: "now",
    marketValue: 190,
    fit: 86,
    yearsExp: 6,
    skills: ["الاستقطاب التنفيذي", "تقييم الكفاءات", "التوطين"],
    company: "شركة المواهب الأولى",
  },
]

const DOMAINS = ["الكل", "المنتج", "الهندسة", "البيانات", "التصميم", "الأمن السيبراني", "المالية"]
const LEVELS = ["الكل", "A+", "A", "B"]
const CITIES = ["كل المدن", "الرياض", "جدة", "الخبر", "الدمام", "أبها"]

export function SelectTeamMembersPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [domainFilter, setDomainFilter] = useState("الكل")
  const [levelFilter, setLevelFilter] = useState("الكل")
  const [cityFilter, setCityFilter] = useState("كل المدن")
  const [availFilter, setAvailFilter] = useState<"all" | "now" | "30d">("all")
  const [selectedIds, setSelectedIds] = useState<string[]>(["t1", "t2", "t3"])
  const [liveTalents, setLiveTalents] = useState<CertifiedTalent[]>(TALENTS)

  useEffect(() => {
    portalService
      .getTalentPool()
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) {
          setLiveTalents(rows as CertifiedTalent[])
          setSelectedIds(rows.slice(0, 3).map((r: CertifiedTalent) => r.id))
        }
      })
      .catch(() => {})
  }, [])

  const filtered = useMemo(() => {
    return liveTalents.filter((t) => {
      if (domainFilter !== "الكل" && t.domain !== domainFilter) return false
      if (levelFilter !== "الكل" && t.level !== levelFilter) return false
      if (cityFilter !== "كل المدن" && t.city !== cityFilter) return false
      if (availFilter !== "all" && t.availability !== availFilter) return false
      return true
    })
  }, [liveTalents, domainFilter, levelFilter, cityFilter, availFilter])

  const selectedTalents = useMemo(
    () => liveTalents.filter((t) => selectedIds.includes(t.id)),
    [liveTalents, selectedIds]
  )

  const totalAnnualValue = useMemo(
    () => selectedTalents.reduce((sum, t) => sum + t.marketValue, 0),
    [selectedTalents]
  )

  const coveredDomains = useMemo(
    () => Array.from(new Set(selectedTalents.map((t) => t.domain))),
    [selectedTalents]
  )

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="space-y-1">
        <div className="text-xs text-[#A9BCDC]">
          {L("الفرق / إنشاء فريق / اختيار الأعضاء", "Teams / Create Team / Select Members")}
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          {L("اختر أعضاء فريقك من الكفاءات المعتمدة", "Select Team Members from Certified Talent")}
        </h1>
        <p className="text-sm text-[#A9BCDC]">
          {L(
            "كفاءات بمستوى A+ و A، مع مدينة كل عضو وتوفره وقيمته السوقية.",
            "Certified A+ and A talents with city, availability and market value."
          )}
        </p>
      </div>

      {/* Filters */}
      <div className="faeda-card p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[#A9BCDC]">{L("التخصص", "Domain")}</label>
            <div className="flex flex-wrap gap-1.5">
              {DOMAINS.slice(0, 5).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDomainFilter(d)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    domainFilter === d
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[#A9BCDC]">{L("المستوى", "Level")}</label>
            <div className="flex flex-wrap gap-1.5">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLevelFilter(l)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    levelFilter === l
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[#A9BCDC]">{L("المدينة", "City")}</label>
            <div className="flex flex-wrap gap-1.5">
              {CITIES.slice(0, 4).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCityFilter(c)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    cityFilter === c
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[#A9BCDC]">{L("التوفر", "Availability")}</label>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "all" as const, label: L("الكل", "All") },
                { id: "now" as const, label: L("متاح فوراً", "Now") },
                { id: "30d" as const, label: L("خلال 30 يوماً", "Within 30d") },
              ].map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAvailFilter(a.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    availFilter === a.id
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Talent Cards + Team Summary Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-3">
          <div className="text-xs font-bold text-[#A9BCDC]">
            {filtered.length} {L("كفاءات مطابقة للتصفية", "matching certified talents")}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((talent) => {
              const selected = selectedIds.includes(talent.id)
              return (
                <div
                  key={talent.id}
                  className={`p-5 rounded-2xl border transition-all space-y-3 ${
                    selected
                      ? "bg-[#132C5C]/90 border-[#2F6BF0] shadow-lg shadow-[#2F6BF0]/15"
                      : "faeda-card"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-[#091936] border border-[#2F6BF0]/40 flex items-center justify-center text-sm font-black text-[#8FB4FF] shrink-0">
                        {talent.initial}
                      </div>
                      <div>
                        <div className="text-sm font-black text-white">{talent.name}</div>
                        <div className="text-xs text-[#A9BCDC]">{talent.title}</div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-black">
                      {talent.level}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3 text-[11px] text-[#A9BCDC]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#8FB4FF]" />
                      {talent.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-400" />
                      {talent.availability === "now"
                        ? L("متاح فوراً", "Available now")
                        : L("خلال 30 يوماً", "Within 30 days")}
                    </span>
                    <span>
                      {talent.yearsExp} {L("سنوات خبرة", "yrs exp")}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {talent.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[10px] font-bold text-[#D7E3F8]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#1E3B75] flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-[#7C95BC]">
                        {L("القيمة السوقية السنوية", "Annual Market Value")}
                      </div>
                      <div className="text-base font-black text-white">
                        {talent.marketValue} {L("ألف ريال", "K SAR")}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-[10px] text-[#7C95BC]">{L("ملاءمة الفريق", "Team Fit")}</div>
                      <div className="text-sm font-black text-emerald-400">{talent.fit}%</div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleMember(talent.id)}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      selected
                        ? "bg-[#2F6BF0] text-white"
                        : "bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
                    }`}
                  >
                    {selected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    {selected ? L("ضمن الفريق", "In Team") : L("إضافة للفريق", "Add to Team")}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Summary Sidebar */}
        <aside className="lg:col-span-4 space-y-4 sticky top-20">
          <div className="faeda-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#8FB4FF]" />
                <h2 className="text-base font-extrabold text-white">{L("ملخص الفريق", "Team Summary")}</h2>
              </div>
              <span className="text-xs text-[#A9BCDC]">{L("يتحدث تلقائياً", "Live")}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                <div className="text-2xl font-black text-white">{selectedTalents.length}</div>
                <div className="text-[11px] text-[#A9BCDC]">{L("أعضاء", "Members")}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                <div className="text-2xl font-black text-[#8FB4FF]">{totalAnnualValue}</div>
                <div className="text-[11px] text-[#A9BCDC]">{L("ألف ريال / سنة", "K SAR / yr")}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#D7E3F8]">
                {L("الأعضاء المختارون", "Selected Members")}
              </div>
              {selectedTalents.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-[#091936] border border-[#1E3B75]"
                >
                  <div>
                    <div className="text-xs font-bold text-white">{t.name}</div>
                    <div className="text-[10px] text-[#A9BCDC]">{t.title}</div>
                  </div>
                  <span className="text-xs font-black text-amber-300">{t.marketValue}k</span>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[#D7E3F8]">
                {L("التخصصات المغطاة", "Covered Domains")}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {coveredDomains.map((d) => (
                  <span
                    key={d}
                    className="px-2.5 py-0.5 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[10px] font-bold text-[#8FB4FF]"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  toast.success(
                    L("تم حفظ الأعضاء المختارين والمتابعة للهيكل", "Selected members saved")
                  )
                  navigate("/candidate/teams/create")
                }}
                className="w-full py-3 rounded-xl faeda-btn-primary text-xs font-extrabold cursor-pointer"
              >
                {L("متابعة إلى الهيكل والصلاحيات", "Continue to Structure & Roles")}
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.success(L("تم نسخ رابط دعوة عضو من خارج المنصة", "External invite link copied"))
                }
                className="w-full py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                {L("دعوة عضو من خارج المنصة", "Invite External Member")}
              </button>
            </div>
          </div>

          <div className="faeda-card p-5 space-y-2 text-xs text-[#D7E3F8]">
            <div className="flex items-center gap-2 font-bold text-white">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              {L("شروط الإضافة", "Eligibility Checks")}
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              {L("موافقة العضو على الانضمام", "Member consent verified")}
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              {L("ملف مهني مكتمل ومعتمد", "Complete verified profile")}
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              {L("تعارض مصالح غير معلن: لا يوجد", "No undeclared conflicts")}
            </div>
          </div>

          {/* Coverage Gaps (PDF #3) */}
          <div className="faeda-card p-5 space-y-3 text-xs">
            <div className="font-bold text-white">
              {L("إكمال التغطية", "Complete Coverage")}
            </div>
            <p className="text-[11px] text-[#A9BCDC]">
              {L("تخصصات لم يغطها فريقك بعد", "Domains not yet covered by your team")}
            </p>
            <div className="space-y-2">
              {[
                { domain: L("الأمن السيبراني", "Cybersecurity"), count: 6 },
                { domain: L("المالية", "Finance"), count: 4 },
                { domain: L("الموارد البشرية", "Human Resources"), count: 3 },
              ].map((gap) => (
                <button
                  key={gap.domain}
                  type="button"
                  onClick={() => setDomainFilter(gap.domain)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] transition-colors cursor-pointer"
                >
                  <span className="font-bold text-white">{gap.domain}</span>
                  <span className="text-[10px] text-[#8FB4FF]">
                    {gap.count} {L("كفاءات مطابقة", "matching")}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* How Market Value is Calculated — 6 Weighted Factors (PDF #3) */}
          <div className="faeda-card p-5 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-white">
              <TrendingUp className="w-4 h-4 text-[#8FB4FF]" />
              {L("كيف تُحسب القيمة السوقية", "How Market Value is Calculated")}
            </div>
            <p className="text-[11px] text-[#A9BCDC]">
              {L("ستة عوامل، وكل عامل له وزن", "Six weighted factors")}
            </p>
            <div className="space-y-2">
              {[
                { label: L("المؤهل العلمي وتصنيف الجامعة", "Degree & University Rank"), weight: "20%" },
                { label: L("سنوات الخبرة ومستوى المنصب", "Experience & Seniority"), weight: "25%" },
                { label: L("حجم المشاريع ونسبة نجاحها", "Project Scale & Success"), weight: "25%" },
                { label: L("الشهادات المهنية المعتمدة", "Verified Certifications"), weight: "15%" },
                { label: L("الشركات التي عمل بها", "Previous Employers"), weight: "10%" },
                { label: L("الدولة والمنطقة والمدينة", "Country & City"), weight: "5%" },
              ].map((f) => (
                <div key={f.label} className="flex items-center justify-between text-[11px]">
                  <span className="text-[#D7E3F8]">{f.label}</span>
                  <span className="font-black text-[#8FB4FF]">{L("حتى", "up to")} {f.weight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* A+ Standard Card (PDF #3) */}
          <div className="faeda-card p-5 space-y-2 text-xs border-amber-400/30 bg-amber-500/5">
            <div className="flex items-center gap-2 font-black text-amber-300">
              <ShieldCheck className="w-4 h-4" />
              {L("معيار مستوى A+", "A+ Level Standard")}
            </div>
            <p className="text-[11px] text-[#D7E3F8] leading-relaxed">
              {L(
                "يُمنح بعد مراجعة المؤهل والخبرة والمشاريع الموثقة وتقييم جهات عمل سابقة، ويُجدد كل 12 شهراً.",
                "Awarded after verifying education, experience, documented projects and employer reviews. Renewed every 12 months."
              )}
            </p>
          </div>
        </aside>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {L("الأسماء والبيانات والقيم أمثلة للعرض فقط.", "Names, profiles, and valuations shown are illustrative.")}
      </p>

      {/* ── Continue Your Journey (PDF p.20 / Screen 16) ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: L("ملف الفريق", "Team Profile"),
            description: L("الملف العام للفريق: الأعضاء والتخصصات والمشاريع", "Manage teams and public portfolios"),
            to: "/candidate/teams",
          },
          {
            title: L("أعضاء الفريق", "Team Members"),
            description: L("إدارة أعضاء الفريق وأدوارهم والمهام الأسبوعية", "Roles & weekly task board"),
            to: "/candidate/teams/1",
            accent: "sky",
          },
          {
            title: L("هيكل الفريق (للشركة)", "Team Structure (Company View)"),
            description: L("هيكل الفريق كما تراه الشركة قبل الاستقطاب", "Org tree & selective hiring"),
            to: "/company/teams/1/structure",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
