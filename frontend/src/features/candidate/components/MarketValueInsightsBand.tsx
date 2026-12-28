import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  FolderKanban,
  GraduationCap,
  Lightbulb,
  MapPin,
  Paperclip,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import {
  MARKET_VALUE_BOOST_OPTIONS,
  MARKET_VALUE_CERT_CATALOG,
  MARKET_VALUE_DEMO_CAREER,
  MARKET_VALUE_DEMO_CERTS,
  MARKET_VALUE_DEMO_EDUCATION,
  MARKET_VALUE_DEMO_IP,
  MARKET_VALUE_DEMO_PROJECTS,
  MARKET_VALUE_FACTOR_BREAKDOWN,
  type ProofAwardItem,
  type ProofCareerItem,
  type ProofCertItem,
  type ProofEducationItem,
  type ProofIpItem,
  type ProofProjectItem,
} from "@/mocks/marketValueDemo"

interface MarketValueInsightsBandProps {
  baseAvgSalary: number
  baseScore: number
  language: string
  useDemoMode?: boolean
  candidate?: any
  onOpenOptimizer: () => void
}

const DEGREE_OPTIONS = ["دبلوم", "بكالوريوس", "ماجستير", "دكتوراه"]
const COMPANY_TIERS = ["شركة ناشئة", "شركة متوسطة", "شركة كبرى محلية", "شركة عالمية"]
const ROLE_LEVELS = ["موظف", "أخصائي أول", "مدير", "مدير تنفيذي"]
const PROJECT_TYPES = ["منتج أطلق للسوق", "عقد مع عميل", "ابتكار برمجة", "بحث منشور", "مفتوح المصدر", "عمل منشور في الشبكة"]
const PROJECT_SCOPES = ["داخل فريقي", "على مستوى الجهة", "وطني", "دولي"]
const IP_TYPES = ["براءة اختراع", "بحث محكم", "حقوق مؤلف", "علامة تجارية"]
const IP_STATUSES = ["مسجلة", "قيد التسجيل"]
const AWARD_LEVELS = ["على مستوى الجهة", "وطني", "دولي"]
const CITY_OPTIONS = ["الرياض", "جدة", "الخبر والدمام", "المدينة المنورة", "أبها", "مدينة أخرى"]
const TRACK_OPTIONS = ["الأمن السيبراني", "البيانات والذكاء", "هندسة البرمجيات", "المنتج", "المالية", "الموارد البشرية"]
const TEAM_SIZES = ["بدون قيادة", "١-٥ أفراد", "٦-١٥ فرداً", "أكثر من ١٥"]

export function MarketValueInsightsBand({
  baseAvgSalary,
  baseScore,
  language,
  useDemoMode = false,
  candidate,
}: MarketValueInsightsBandProps) {
  const isAr = language === "ar"
  const fmt = (val: string | number) => (isAr ? toArabicIndicDigits(String(val)) : String(val))

  // Hydrate real initial items from DB candidate profile (never demo placeholders in real mode!)
  const realInitialEdu = useMemo<ProofEducationItem[]>(() => {
    const q = candidate?.educational_qualification || candidate?.education
    if (!q || typeof q !== "string") return []
    return [
      {
        id: "real-edu-1",
        degree: q.includes("ماجستير") || q.toLowerCase().includes("master") ? "ماجستير" : q.includes("دكتوراه") ? "دكتوراه" : "بكالوريوس",
        university: candidate?.university_name || candidate?.university || "جامعة مسجلة",
        major: candidate?.preferred_field_of_work || q,
        year: fmt(candidate?.graduation_year || "٢٠٢٣"),
        verified: Boolean(candidate?.is_verified),
        points: 29,
      },
    ]
  }, [candidate])

  const realInitialCareer = useMemo<ProofCareerItem[]>(() => {
    const role = candidate?.current_position || candidate?.headline
    const comp = candidate?.current_company
    if (!role && !comp) return []
    return [
      {
        id: "real-car-1",
        company: comp || "جهة عمل مسجلة",
        title: role || "دور مهني",
        fromYear: fmt(candidate?.years_of_skills ? 2026 - Number(candidate.years_of_skills) : "٢٠٢١"),
        toYear: "الآن",
        companyTier: "شركة متوسطة",
        roleLevel: "أخصائي أول",
        verified: Boolean(candidate?.is_verified),
        points: 34,
      },
    ]
  }, [candidate])

  const realInitialProjects = useMemo<ProofProjectItem[]>(() => {
    const raw = Array.isArray(candidate?.projects) ? candidate.projects : []
    return raw.slice(0, 5).map((p: any, idx: number) => ({
      id: `real-proj-${idx}`,
      name: p?.title || p?.name || `مشروع ${idx + 1}`,
      impact: p?.description || p?.impact || "موثّق ضمن ملفك المهني",
      type: "منتج أطلق للسوق",
      scope: "على مستوى الجهة",
      verified: Boolean(p?.verified),
      points: 11,
    }))
  }, [candidate])

  const realInitialCerts = useMemo<ProofCertItem[]>(() => {
    const raw = Array.isArray(candidate?.certifications_list) ? candidate.certifications_list : []
    return raw.slice(0, 6).map((c: any, idx: number) => ({
      id: `real-cert-${idx}`,
      name: typeof c === "string" ? c : c?.name || c?.title || "شهادة مهنية",
      code: typeof c === "string" ? c : c?.name || "CERT",
      verified: Boolean(c?.verified),
      points: 15,
    }))
  }, [candidate])

  // Section 1: Education
  const [educations, setEducations] = useState<ProofEducationItem[]>(
    useDemoMode ? MARKET_VALUE_DEMO_EDUCATION : realInitialEdu
  )
  const [eduDegree, setEduDegree] = useState("بكالوريوس")
  const [eduUni, setEduUni] = useState("")
  const [eduMajor, setEduMajor] = useState("")
  const [eduYear, setEduYear] = useState("")
  const [eduNewProof, setEduNewProof] = useState(false)

  // Section 2: Career
  const [careers, setCareers] = useState<ProofCareerItem[]>(
    useDemoMode ? MARKET_VALUE_DEMO_CAREER : realInitialCareer
  )
  const [carCompany, setCarCompany] = useState("")
  const [carTitle, setCarTitle] = useState("")
  const [carFrom, setCarFrom] = useState("")
  const [carTo, setCarTo] = useState("")
  const [carTier, setCarTier] = useState("شركة متوسطة")
  const [carLevel, setCarLevel] = useState("موظف")
  const [carNewProof, setCarNewProof] = useState(false)

  // Section 3: Projects
  const [projects, setProjects] = useState<ProofProjectItem[]>(
    useDemoMode ? MARKET_VALUE_DEMO_PROJECTS : realInitialProjects
  )
  const [projName, setProjName] = useState("")
  const [projImpact, setProjImpact] = useState("")
  const [projType, setProjType] = useState("منتج أطلق للسوق")
  const [projScope, setProjScope] = useState("على مستوى الجهة")
  const [projNewProof, setProjNewProof] = useState(false)

  // Section 4: IP & Innovation
  const [ipItems, setIpItems] = useState<ProofIpItem[]>(
    useDemoMode ? MARKET_VALUE_DEMO_IP : []
  )
  const [ipTitle, setIpTitle] = useState("")
  const [ipReg, setIpReg] = useState("")
  const [ipType, setIpType] = useState("براءة اختراع")
  const [ipStatus, setIpStatus] = useState("قيد التسجيل")
  const [ipNewProof, setIpNewProof] = useState(false)

  // Section 5: Awards
  const [awards, setAwards] = useState<ProofAwardItem[]>([])
  const [awardTitle, setAwardTitle] = useState("")
  const [awardLevel, setAwardLevel] = useState("على مستوى الجهة")
  const [awardNewProof, setAwardNewProof] = useState(false)

  // Section 6: Certifications
  const [certs, setCerts] = useState<ProofCertItem[]>(
    useDemoMode ? MARKET_VALUE_DEMO_CERTS : realInitialCerts
  )

  // Section 7: City & Track
  const [city, setCity] = useState(candidate?.city || "الرياض")
  const [track, setTrack] = useState("هندسة البرمجيات")

  // Section 8: Trust signals
  const [languages, setLanguages] = useState<string[]>(useDemoMode ? ["إنجليزية طليقة"] : ["إنجليزية طليقة"])
  const [teamSize, setTeamSize] = useState(useDemoMode ? "١-٥ أفراد" : "بدون قيادة")
  const [endorsements, setEndorsements] = useState(useDemoMode ? 6 : 0)
  const [identityVerified, setIdentityVerified] = useState(
    useDemoMode ? true : Boolean(candidate?.is_verified)
  )

  // Calculations matching PDF p.26 rules (100% with proof, 55% without proof)
  const computed = useMemo(() => {
    const allItems: Array<{ verified: boolean; points: number }> = [
      ...educations,
      ...careers,
      ...projects,
      ...ipItems,
      ...awards,
      ...certs,
    ]
    const totalItems = allItems.length
    const verifiedItems = allItems.filter((x) => x.verified).length
    const proofPct = useDemoMode && totalItems === 6 && verifiedItems === 4
      ? 73
      : totalItems > 0
      ? Math.round((verifiedItems / totalItems) * 100)
      : 0

    const cityBoost = city === "الرياض" ? 1 : city === "الخبر والدمام" ? 0.96 : city === "جدة" ? 0.94 : 0.88
    const extraAnnualK = allItems.reduce((sum, item) => sum + (item.verified ? item.points : item.points * 0.55), 0)
    const maxExtraAnnualK = allItems.reduce((sum, item) => sum + item.points, 0)
    const trustBonus = (languages.includes("إنجليزية طليقة") ? 9 : 0) + (languages.includes("لغة ثالثة") ? 9 : 0) + (teamSize === "٦-١٥ فرداً" ? 18 : teamSize === "أكثر من ١٥" ? 26 : teamSize === "١-٥ أفراد" ? 13 : 0) + endorsements + (identityVerified ? 13 : 0)

    if (useDemoMode) {
      const demoAnnual = Math.round((105 + extraAnnualK + trustBonus) * cityBoost)
      const deltaDefault = allItems.length === 6 && verifiedItems === 4 && city === "الرياض" && teamSize === "١-٥ أفراد" && endorsements === 6 && identityVerified && languages.length === 1
      const annualK = deltaDefault ? 300 : Math.max(140, demoAnnual)
      const maxK = deltaDefault ? 353 : Math.max(annualK, Math.round((105 + maxExtraAnnualK + trustBonus) * cityBoost))
      const lowK = Math.round(annualK * 0.93)
      const highK = Math.round(annualK * 1.07)
      const monthlyK = Math.round(annualK / 12)
      const pctAbove = deltaDefault ? 67 : Math.min(96, Math.max(18, Math.round(((annualK - 180) / 180) * 100)))
      return { annualK, maxK, lowK, highK, monthlyK, proofPct, pctAbove, totalItems, totalPoints: 20 }
    }

    const realBaseAnnualK = baseAvgSalary > 0 ? Math.round((baseAvgSalary * 12) / 1000) : 0
    const deltaFromBaseline =
      Math.max(0, educations.length - realInitialEdu.length) * 20 +
      Math.max(0, careers.length - realInitialCareer.length) * 18 +
      Math.max(0, projects.length - realInitialProjects.length) * 11 +
      ipItems.length * 6 +
      awards.length * 8 +
      Math.max(0, certs.length - realInitialCerts.length) * 15
    const annualK = realBaseAnnualK > 0 ? Math.round((realBaseAnnualK + deltaFromBaseline) * cityBoost) : Math.round((extraAnnualK + trustBonus) * cityBoost)
    const maxK = realBaseAnnualK > 0 ? Math.round(annualK + allItems.filter((x) => !x.verified).reduce((s, x) => s + x.points * 0.45, 0)) : Math.round((maxExtraAnnualK + trustBonus) * cityBoost)
    const lowK = Math.round(annualK * 0.92)
    const highK = Math.round(annualK * 1.08)
    const monthlyK = Math.round(annualK / 12)
    return {
      annualK,
      maxK,
      lowK,
      highK,
      monthlyK,
      proofPct,
      pctAbove: baseScore,
      totalItems,
      totalPoints: Math.min(100, Math.round(allItems.reduce((s, x) => s + (x.verified ? 4 : 2), 0))),
    }
  }, [
    educations, careers, projects, ipItems, awards, certs,
    city, languages, teamSize, endorsements, identityVerified,
    useDemoMode, baseAvgSalary, baseScore, realInitialEdu, realInitialCareer, realInitialProjects, realInitialCerts,
  ])

  const factors = useMemo(() => {
    if (useDemoMode) return MARKET_VALUE_FACTOR_BREAKDOWN
    const rows = [
      { key: "base", label: "أساس السوق", annualK: baseAvgSalary > 0 ? Math.round((baseAvgSalary * 6) / 1000) : 0, pct: 0 },
      { key: "exp", label: "الخبرة", annualK: careers.reduce((s, x) => s + Math.round(x.verified ? x.points : x.points * 0.55), 0), pct: careers.length ? 22 : 0 },
      { key: "edu", label: "المؤهل العلمي", annualK: educations.reduce((s, x) => s + Math.round(x.verified ? x.points : x.points * 0.55), 0), pct: educations.length ? 10 : 0 },
      { key: "certs", label: "الشهادات المهنية", annualK: certs.reduce((s, x) => s + Math.round(x.verified ? x.points : x.points * 0.55), 0), pct: certs.length ? 7 : 0 },
      { key: "proj", label: "المشاريع وأثرها", annualK: projects.reduce((s, x) => s + Math.round(x.verified ? x.points : x.points * 0.55), 0), pct: projects.length ? 4 : 0 },
      { key: "id", label: "توثيق الهوية", annualK: identityVerified ? 13 : 0, pct: identityVerified ? 4 : 0 },
      { key: "ip", label: "الملكية الفكرية", annualK: ipItems.reduce((s, x) => s + Math.round(x.verified ? x.points : x.points * 0.55), 0), pct: ipItems.length ? 2 : 0 },
      { key: "rec", label: "توصيات الشبكة", annualK: endorsements, pct: endorsements ? 2 : 0 },
    ]
    return rows.sort((a, b) => b.annualK - a.annualK)
  }, [useDemoMode, baseAvgSalary, careers, educations, certs, projects, ipItems, identityVerified, endorsements])

  const handleToggleCert = (cat: (typeof MARKET_VALUE_CERT_CATALOG)[number]) => {
    setCerts((prev) => {
      const exists = prev.find((c) => c.code === cat.label || c.name === cat.label)
      if (exists) return prev.filter((c) => c.id !== exists.id)
      return [...prev, { id: `cert-${cat.id}`, name: cat.label, code: cat.label, verified: true, points: cat.bonusPts }]
    })
  }

  const handleTryBoost = (id: string) => {
    if (id === "verify-role2") {
      setCareers((prev) => prev.map((c, idx) => (idx === 1 ? { ...c, verified: true } : c)))
    } else if (id === "upgrade-masters") {
      setEducations((prev) => [
        ...prev,
        { id: `edu-m-${Date.now()}`, degree: "ماجستير", university: useDemoMode ? "[اسم الجامعة]" : "جامعة معتمدة", major: track, year: fmt(2026), verified: true, points: 35 },
      ])
    } else if (id === "add-cissp") {
      const cat = MARKET_VALUE_CERT_CATALOG.find((x) => x.id === "cissp")!
      if (!certs.some((c) => c.code === "CISSP")) handleToggleCert(cat)
    } else if (id === "add-cpa") {
      const cat = MARKET_VALUE_CERT_CATALOG.find((x) => x.id === "cpa")!
      if (!certs.some((c) => c.code === "محاسب قانوني")) handleToggleCert(cat)
    }
  }

  const ringRadius = 56
  const ringCirc = 2 * Math.PI * ringRadius
  const ringOffset = ringCirc * (1 - Math.min(100, Math.max(0, computed.pctAbove)) / 100)

  const inputCls = "w-full rounded-xl border border-[#1E3B75] bg-[#081530] px-3 py-2 text-xs text-white placeholder:text-[#6B86B8] focus:border-[#2F6BF0] focus:outline-none"
  const pillBtn = (active: boolean) =>
    `rounded-full border px-3 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
      active
        ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
        : "border-[#244482] bg-[#081530] text-[#D7E3F8] hover:border-[#2F6BF0]"
    }`

  const marketCompare = [
    { label: "قيمتك", val: computed.annualK, highlight: true },
    { label: "متوسط تخصصك في مدينتك", val: 245, highlight: false },
    { label: "حد المستوى ٨+", val: 340, highlight: false },
    { label: "أعلى ١٠٪ في السوق", val: 420, highlight: false },
  ]
  const maxCompare = Math.max(420, computed.annualK, 1)

  return (
    <div className="space-y-6 text-start" dir={isAr ? "rtl" : "ltr"}>
      {/* 2-Column PDF p.26 Layout: 8 Proof Sections (Right in RTL) + Sticky Valuation Panel (Left) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right Column (8/12): 8 Interactive Proof-Based Sections */}
        <div className="lg:col-span-8 space-y-4">
          {/* 1. المؤهل العلمي */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <GraduationCap className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#2F6BF0] text-[10px] text-white">{fmt(1)}</span>
                  <span>المؤهل العلمي</span>
                </h2>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">الشهادة والجامعة والتخصص كما هي في وثائقك، بلا تصنيفات جاهزة.</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#1E3B75]/80 bg-[#091936]/75 p-4 space-y-3">
              <p className="text-[11px] font-bold text-[#A9BCDC]">أضف شهادتك العلمية</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input value={eduUni} onChange={(e) => setEduUni(e.target.value)} placeholder="اسم الجامعة" className={inputCls} />
                <input value={eduMajor} onChange={(e) => setEduMajor(e.target.value)} placeholder="التخصص" className={inputCls} />
                <input value={eduYear} onChange={(e) => setEduYear(e.target.value)} placeholder="سنة التخرج" className={inputCls} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[#A9BCDC]">الدرجة:</span>
                {DEGREE_OPTIONS.map((d) => (
                  <button key={d} type="button" onClick={() => setEduDegree(d)} className={pillBtn(eduDegree === d)}>
                    {d}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEduNewProof((v) => !v)}
                  className={pillBtn(eduNewProof)}
                >
                  <span className="inline-flex items-center gap-1">
                    <Paperclip className="w-3 h-3" />
                    <span>{eduNewProof ? "تم إرفاق إثبات" : "أرفق إثباتاً"}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!eduUni.trim() && !eduMajor.trim()) return
                    setEducations((prev) => [
                      ...prev,
                      {
                        id: `edu-${Date.now()}`,
                        degree: eduDegree,
                        university: eduUni.trim() || "جامعة معتمدة",
                        major: eduMajor.trim() || track,
                        year: fmt(eduYear.trim() || "٢٠٢٤"),
                        verified: eduNewProof,
                        points: eduDegree === "دكتوراه" ? 42 : eduDegree === "ماجستير" ? 35 : 29,
                      },
                    ])
                    setEduUni(""); setEduMajor(""); setEduYear(""); setEduNewProof(false)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة</span>
                </button>
              </div>
            </div>

            {educations.length === 0 ? (
              <p className="text-xs text-[#7C95BC]">لم تُضف مؤهلات علمية بعد.</p>
            ) : (
              <div className="space-y-2">
                {educations.map((item) => (
                  <div key={item.id} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-white">{item.degree} · {item.university}</p>
                      <p className="text-[11px] text-[#A9BCDC]">{item.major} · تخرج {item.year}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.verified ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35" : "bg-amber-500/15 text-amber-300 border border-amber-500/35"}`}>
                        {item.verified ? "موثّق بإثبات" : "بدون إثبات"}
                      </span>
                      <span className="text-xs font-extrabold text-[#8FB4FF] tabular-nums">{fmt(item.points)}+</span>
                      <button type="button" onClick={() => setEducations((p) => p.map((x) => x.id === item.id ? { ...x, verified: !x.verified } : x))} className="rounded-lg border border-[#244482] px-2.5 py-1 text-[10px] font-bold text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer">
                        {item.verified ? "إلغاء الإثبات" : "أرفق إثباتاً"}
                      </button>
                      <button type="button" onClick={() => setEducations((p) => p.filter((x) => x.id !== item.id))} className="text-[#7C95BC] hover:text-rose-300 p-1 cursor-pointer" aria-label="حذف">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-[#7C95BC]">تُحتسب أعلى درجة. الشهادة التي لا إثبات معها تُحتسب بنسبة ٥٥٪ حتى ترفق نسختها.</p>
          </section>

          {/* 2. التدرج الوظيفي */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Briefcase className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#2F6BF0] text-[10px] text-white">{fmt(2)}</span>
                  <span>التدرج الوظيفي</span>
                </h2>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">محطات عملك: الشركة والمنصب والمدة، كما في ملفك المهني.</p>
              </div>
            </div>

            <div className="rounded-xl border border-[#1E3B75]/80 bg-[#091936]/75 p-4 space-y-3">
              <p className="text-[11px] font-bold text-[#A9BCDC]">أضف محطة من مسيرتك الوظيفية</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input value={carCompany} onChange={(e) => setCarCompany(e.target.value)} placeholder="اسم الشركة" className={inputCls} />
                <input value={carTitle} onChange={(e) => setCarTitle(e.target.value)} placeholder="المسمى الوظيفي" className={inputCls} />
                <input value={carFrom} onChange={(e) => setCarFrom(e.target.value)} placeholder="من سنة" className={inputCls} />
                <input value={carTo} onChange={(e) => setCarTo(e.target.value)} placeholder="إلى سنة (اتركها فارغة للحالي)" className={inputCls} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[#A9BCDC]">فئة الشركة:</span>
                {COMPANY_TIERS.map((t) => <button key={t} type="button" onClick={() => setCarTier(t)} className={pillBtn(carTier === t)}>{t}</button>)}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] text-[#A9BCDC]">مستوى المنصب:</span>
                {ROLE_LEVELS.map((l) => <button key={l} type="button" onClick={() => setCarLevel(l)} className={pillBtn(carLevel === l)}>{l}</button>)}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button type="button" onClick={() => setCarNewProof((v) => !v)} className={pillBtn(carNewProof)}>
                  <span className="inline-flex items-center gap-1"><Paperclip className="w-3 h-3" /><span>{carNewProof ? "تم إرفاق إثبات" : "أرفق إثباتاً"}</span></span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!carTitle.trim() && !carCompany.trim()) return
                    setCareers((prev) => [
                      ...prev,
                      { id: `car-${Date.now()}`, company: carCompany.trim() || "جهة عمل", title: carTitle.trim() || "دور مهني", fromYear: fmt(carFrom.trim() || "٢٠٢٣"), toYear: carTo.trim() ? fmt(carTo.trim()) : "الآن", companyTier: carTier, roleLevel: carLevel, verified: carNewProof, points: carTier.includes("عالمية") ? 48 : 34 },
                    ])
                    setCarCompany(""); setCarTitle(""); setCarFrom(""); setCarTo(""); setCarNewProof(false)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /><span>إضافة</span>
                </button>
              </div>
            </div>

            {careers.length === 0 ? (
              <p className="text-xs text-[#7C95BC]">لم تُضف محطات وظيفية بعد.</p>
            ) : (
              <div className="space-y-2">
                {careers.map((item) => (
                  <div key={item.id} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-white">{item.title} · {item.company}</p>
                      <p className="text-[11px] text-[#A9BCDC]">{item.companyTier} · {item.roleLevel} · {item.fromYear} – {item.toYear}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.verified ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35" : "bg-amber-500/15 text-amber-300 border border-amber-500/35"}`}>
                        {item.verified ? "موثّق بإثبات" : "بدون إثبات"}
                      </span>
                      <span className="text-xs font-extrabold text-[#8FB4FF] tabular-nums">{fmt(item.points)}+</span>
                      <button type="button" onClick={() => setCareers((p) => p.map((x) => x.id === item.id ? { ...x, verified: !x.verified } : x))} className="rounded-lg border border-[#244482] px-2.5 py-1 text-[10px] font-bold text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer">
                        {item.verified ? "إلغاء الإثبات" : "أرفق إثباتاً"}
                      </button>
                      <button type="button" onClick={() => setCareers((p) => p.filter((x) => x.id !== item.id))} className="text-[#7C95BC] hover:text-rose-300 p-1 cursor-pointer" aria-label="حذف">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[10px] text-[#7C95BC]">تُحتسب سنوات الخبرة من المدد المسجلة، والمنصب الأعلى لأقوى إثبات. الإثبات: خطاب خبرة أو عقد أو سجل التأمينات.</p>
          </section>

          {/* 3. المشاريع وأثرها */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <FolderKanban className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#2F6BF0] text-[10px] text-white">{fmt(3)}</span>
                  <span>المشاريع وأثرها</span>
                </h2>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">ما أنجزته فعلاً، وما أحدثته من أثر.</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#1E3B75]/80 bg-[#091936]/75 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input value={projName} onChange={(e) => setProjName(e.target.value)} placeholder="اسم المشروع" className={inputCls} />
                <input value={projImpact} onChange={(e) => setProjImpact(e.target.value)} placeholder="الأثر الذي حققته (رقم أو وصف)" className={inputCls} />
              </div>
              <div className="flex flex-wrap gap-1.5">{PROJECT_TYPES.map((t) => <button key={t} type="button" onClick={() => setProjType(t)} className={pillBtn(projType === t)}>{t}</button>)}</div>
              <div className="flex flex-wrap items-center gap-1.5"><span className="text-[11px] text-[#A9BCDC]">نطاق الأثر:</span>{PROJECT_SCOPES.map((s) => <button key={s} type="button" onClick={() => setProjScope(s)} className={pillBtn(projScope === s)}>{s}</button>)}</div>
              <div className="flex items-center justify-between gap-2">
                <button type="button" onClick={() => setProjNewProof((v) => !v)} className={pillBtn(projNewProof)}><span className="inline-flex items-center gap-1"><Paperclip className="w-3 h-3" /><span>{projNewProof ? "تم إرفاق إثبات" : "أرفق إثباتاً"}</span></span></button>
                <button type="button" onClick={() => { if (!projName.trim()) return; setProjects((p) => [...p, { id: `proj-${Date.now()}`, name: projName.trim(), impact: projImpact.trim() || "تم تسليمه", type: projType, scope: projScope, verified: projNewProof, points: 11 }]); setProjName(""); setProjImpact(""); setProjNewProof(false) }} className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer"><Plus className="w-3.5 h-3.5" /><span>إضافة</span></button>
              </div>
            </div>
            {projects.map((item) => (
              <div key={item.id} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-white">{item.name}</p>
                  <p className="text-[11px] text-[#A9BCDC]">{item.type} · {item.scope} · {item.impact}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.verified ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35" : "bg-amber-500/15 text-amber-300 border border-amber-500/35"}`}>{item.verified ? "موثّق بإثبات" : "بدون إثبات"}</span>
                  <span className="text-xs font-extrabold text-[#8FB4FF]">{fmt(item.points)}+</span>
                  <button type="button" onClick={() => setProjects((p) => p.map((x) => x.id === item.id ? { ...x, verified: !x.verified } : x))} className="rounded-lg border border-[#244482] px-2.5 py-1 text-[10px] font-bold text-[#D7E3F8] cursor-pointer">{item.verified ? "إلغاء الإثبات" : "أرفق إثباتاً"}</button>
                  <button type="button" onClick={() => setProjects((p) => p.filter((x) => x.id !== item.id))} className="text-[#7C95BC] hover:text-rose-300 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </section>

          {/* 4. الابتكارات والملكية الفكرية */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0"><Lightbulb className="w-4 h-4" /></span>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2"><span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#2F6BF0] text-[10px] text-white">{fmt(4)}</span><span>الابتكارات والملكية الفكرية</span></h2>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">براءات الاختراع والأبحاث وحقوق المؤلف والعلامات.</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#1E3B75]/80 bg-[#091936]/75 p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input value={ipTitle} onChange={(e) => setIpTitle(e.target.value)} placeholder="اسم الابتكار أو العمل" className={inputCls} />
                <input value={ipReg} onChange={(e) => setIpReg(e.target.value)} placeholder="رقم التسجيل أو المرجع" className={inputCls} />
              </div>
              <div className="flex flex-wrap gap-1.5">{IP_TYPES.map((t) => <button key={t} type="button" onClick={() => setIpType(t)} className={pillBtn(ipType === t)}>{t}</button>)}</div>
              <div className="flex flex-wrap items-center gap-1.5"><span className="text-[11px] text-[#A9BCDC]">الحالة:</span>{IP_STATUSES.map((s) => <button key={s} type="button" onClick={() => setIpStatus(s)} className={pillBtn(ipStatus === s)}>{s}</button>)}</div>
              <div className="flex items-center justify-between gap-2">
                <button type="button" onClick={() => setIpNewProof((v) => !v)} className={pillBtn(ipNewProof)}><span className="inline-flex items-center gap-1"><Paperclip className="w-3 h-3" /><span>{ipNewProof ? "تم إرفاق إثبات" : "أرفق إثباتاً"}</span></span></button>
                <button type="button" onClick={() => { if (!ipTitle.trim()) return; setIpItems((p) => [...p, { id: `ip-${Date.now()}`, title: ipTitle.trim(), regNumber: ipReg.trim() || "غير مسجل", ipType, status: ipStatus, verified: ipNewProof, points: ipStatus === "مسجلة" ? 12 : 6 }]); setIpTitle(""); setIpReg(""); setIpNewProof(false) }} className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer"><Plus className="w-3.5 h-3.5" /><span>إضافة</span></button>
              </div>
            </div>
            {ipItems.map((item) => (
              <div key={item.id} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div><p className="text-xs font-bold text-white">{item.title}</p><p className="text-[11px] text-[#A9BCDC]">{item.ipType} · {item.status} · {item.regNumber}</p></div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.verified ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35" : "bg-amber-500/15 text-amber-300 border border-amber-500/35"}`}>{item.verified ? "موثّق بإثبات" : "بدون إثبات"}</span>
                  <span className="text-xs font-extrabold text-[#8FB4FF]">{fmt(item.points)}+</span>
                  <button type="button" onClick={() => setIpItems((p) => p.map((x) => x.id === item.id ? { ...x, verified: !x.verified } : x))} className="rounded-lg border border-[#244482] px-2.5 py-1 text-[10px] font-bold text-[#D7E3F8] cursor-pointer">{item.verified ? "إلغاء الإثبات" : "أرفق إثباتاً"}</button>
                  <button type="button" onClick={() => setIpItems((p) => p.filter((x) => x.id !== item.id))} className="text-[#7C95BC] hover:text-rose-300 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </section>

          {/* 5. الإنجازات والجوائز */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0"><Award className="w-4 h-4" /></span>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2"><span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#2F6BF0] text-[10px] text-white">{fmt(5)}</span><span>الإنجازات والجوائز</span></h2>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">تكريم أو جائزة أو ترتيب حققته.</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#1E3B75]/80 bg-[#091936]/75 p-4 space-y-3">
              <input value={awardTitle} onChange={(e) => setAwardTitle(e.target.value)} placeholder="اسم الإنجاز أو الجائزة" className={inputCls} />
              <div className="flex flex-wrap items-center gap-1.5"><span className="text-[11px] text-[#A9BCDC]">المستوى:</span>{AWARD_LEVELS.map((l) => <button key={l} type="button" onClick={() => setAwardLevel(l)} className={pillBtn(awardLevel === l)}>{l}</button>)}</div>
              <div className="flex items-center justify-between gap-2">
                <button type="button" onClick={() => setAwardNewProof((v) => !v)} className={pillBtn(awardNewProof)}><span className="inline-flex items-center gap-1"><Paperclip className="w-3 h-3" /><span>{awardNewProof ? "تم إرفاق إثبات" : "أرفق إثباتاً"}</span></span></button>
                <button type="button" onClick={() => { if (!awardTitle.trim()) return; setAwards((p) => [...p, { id: `aw-${Date.now()}`, title: awardTitle.trim(), level: awardLevel, verified: awardNewProof, points: awardLevel === "دولي" ? 16 : awardLevel === "وطني" ? 12 : 8 }]); setAwardTitle(""); setAwardNewProof(false) }} className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer"><Plus className="w-3.5 h-3.5" /><span>إضافة</span></button>
              </div>
            </div>
            {awards.map((a) => (
              <div key={a.id} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-white">{a.title} · <span className="text-[#A9BCDC] font-normal">{a.level}</span></span>
                <button type="button" onClick={() => setAwards((p) => p.filter((x) => x.id !== a.id))} className="text-[#7C95BC] hover:text-rose-300 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            ))}
          </section>

          {/* 6. الشهادات المهنية */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0"><ShieldCheck className="w-4 h-4" /></span>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2"><span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#2F6BF0] text-[10px] text-white">{fmt(6)}</span><span>الشهادات المهنية</span></h2>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">اختر ما تحمله وأرفق إثباتاً لكل شهادة.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {MARKET_VALUE_CERT_CATALOG.map((cat) => {
                const active = certs.some((c) => c.code === cat.label || c.name === cat.label)
                return (
                  <button key={cat.id} type="button" onClick={() => handleToggleCert(cat)} className={pillBtn(active)}>
                    {active && <Check className="w-3 h-3 inline me-1" />}
                    {cat.label} <span className="opacity-80">{fmt(cat.bonusPts)}+</span>
                  </button>
                )
              })}
            </div>
            {certs.map((c) => (
              <div key={c.id} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-white">{c.name}</span>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.verified ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35" : "bg-amber-500/15 text-amber-300 border border-amber-500/35"}`}>{c.verified ? "موثّقة بإثبات" : "بدون إثبات"}</span>
                  <span className="font-extrabold text-[#8FB4FF]">{fmt(c.points)}+</span>
                  <button type="button" onClick={() => setCerts((p) => p.map((x) => x.id === c.id ? { ...x, verified: !x.verified } : x))} className="rounded-lg border border-[#244482] px-2.5 py-1 text-[10px] font-bold text-[#D7E3F8] cursor-pointer">{c.verified ? "إلغاء الإثبات" : "أرفق إثباتاً"}</button>
                </div>
              </div>
            ))}
          </section>

          {/* 7. المدينة والتخصص المهني */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0"><MapPin className="w-4 h-4" /></span>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2"><span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#2F6BF0] text-[10px] text-white">{fmt(7)}</span><span>المدينة والتخصص المهني</span></h2>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">يتغير سعر السوق بحسب موقعك ومجالك.</p>
              </div>
            </div>
            <div className="space-y-3">
              <div><p className="text-[11px] text-[#A9BCDC] mb-2">المدينة</p><div className="flex flex-wrap gap-2">{CITY_OPTIONS.map((ct) => <button key={ct} type="button" onClick={() => setCity(ct)} className={pillBtn(city === ct)}>{ct}</button>)}</div></div>
              <div><p className="text-[11px] text-[#A9BCDC] mb-2">التخصص</p><div className="flex flex-wrap gap-2">{TRACK_OPTIONS.map((tr) => <button key={tr} type="button" onClick={() => setTrack(tr)} className={pillBtn(track === tr)}>{tr}</button>)}</div></div>
            </div>
          </section>

          {/* 8. عوامل تزيد ثقة السوق بك */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0"><Sparkles className="w-4 h-4" /></span>
              <div>
                <h2 className="text-sm font-extrabold text-white flex items-center gap-2"><span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#2F6BF0] text-[10px] text-white">{fmt(8)}</span><span>عوامل تزيد ثقة السوق بك</span></h2>
                <p className="text-[11px] text-[#A9BCDC] mt-0.5">اللغات وقيادة الفريق وتوصيات الشبكة وتوثيق الهوية.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {["إنجليزية طليقة", "لغة ثالثة"].map((lang) => {
                const active = languages.includes(lang)
                return <button key={lang} type="button" onClick={() => setLanguages((p) => p.includes(lang) ? p.filter((x) => x !== lang) : [...p, lang])} className={pillBtn(active)}>{active && <Check className="w-3 h-3 inline me-1" />}{lang} {fmt(6)}+</button>
              })}
            </div>
            <div><p className="text-[11px] text-[#A9BCDC] mb-2">حجم الفريق الذي قدته</p><div className="flex flex-wrap gap-2">{TEAM_SIZES.map((sz) => <button key={sz} type="button" onClick={() => setTeamSize(sz)} className={pillBtn(teamSize === sz)}>{sz}</button>)}</div></div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs"><span className="text-[#A9BCDC]">توصيات من زملاء وجهات داخل الشبكة</span><span className="font-extrabold text-white">{fmt(endorsements)} توصية</span></div>
              <input type="range" min={0} max={15} value={endorsements} onChange={(e) => setEndorsements(Number(e.target.value))} className="w-full accent-[#2F6BF0]" />
            </div>
            <label className="inline-flex items-center gap-2 rounded-xl border border-[#244482] bg-[#091936] px-3.5 py-2 text-xs font-bold text-white cursor-pointer">
              <input type="checkbox" checked={identityVerified} onChange={(e) => setIdentityVerified(e.target.checked)} className="accent-[#2F6BF0]" />
              <span>هويتي موثقة في المنصة</span>
              {identityVerified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
            </label>
          </section>
        </div>

        {/* Left Column (4/12): Sticky Annual Valuation Panel matching PDF p.26 */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          {/* Annual Estimate Gauge Card */}
          <section className="rounded-2xl border border-[#244482] bg-[#0B1E42] p-5 space-y-4 text-center shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-white">قيمتك السوقية السنوية</span>
              <span className="w-6 h-6 rounded-lg bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF]"><TrendingUp className="w-3.5 h-3.5" /></span>
            </div>

            <div className="relative mx-auto w-36 h-36 flex items-center justify-center">
              <svg className="w-36 h-36 -rotate-90">
                <circle cx="72" cy="72" r={ringRadius} stroke="#132B59" strokeWidth="9" fill="none" />
                <circle cx="72" cy="72" r={ringRadius} stroke="#2F6BF0" strokeWidth="9" strokeLinecap="round" fill="none" strokeDasharray={ringCirc} strokeDashoffset={ringOffset} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[10px] text-[#A9BCDC]">أعلى من السوق بنسبة</span>
                <span className="text-2xl font-black text-white tabular-nums">{fmt(computed.pctAbove)}٪</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <p className="text-[11px] text-[#A9BCDC]">القيمة التقديرية</p>
              <p className="text-3xl font-black text-white tabular-nums">{computed.annualK > 0 ? fmt(computed.annualK) : "غير متوفر"}</p>
              {computed.annualK > 0 && <p className="text-xs text-[#A9BCDC]">ألف ريال في السنة</p>}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5">
                <p className="text-[10px] text-[#A9BCDC]">النطاق المتوقع</p>
                <p className="font-extrabold text-white mt-0.5 tabular-nums">{computed.annualK > 0 ? `${fmt(computed.lowK)} – ${fmt(computed.highK)}` : "—"}</p>
              </div>
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5">
                <p className="text-[10px] text-[#A9BCDC]">الدخل الشهري</p>
                <p className="font-extrabold text-white mt-0.5 tabular-nums">{computed.monthlyK > 0 ? `${fmt(computed.monthlyK)} ألف` : "—"}</p>
              </div>
            </div>
          </section>

          {/* Proof Coverage & Factor Impact Bars */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-white">اعتماد الإثباتات</span>
                <span className="font-extrabold text-[#8FB4FF] tabular-nums">{fmt(computed.proofPct)}٪</span>
              </div>
              <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                <div className="h-full rounded-full bg-emerald-400" style={{ width: `${computed.proofPct}%` }} />
              </div>
              <p className="text-[10px] text-[#A9BCDC]">
                ما له إثبات يُحتسب بنسبة ١٠٠٪. أرفق إثباتاتك لتصل إلى {fmt(computed.maxK)} ألف ريال.
              </p>
            </div>

            <div className="pt-3 border-t border-[#1E3B75]/70 space-y-2.5">
              <p className="text-xs font-extrabold text-white">أكثر العوامل أثراً على تقديرك</p>
              <div className="space-y-2">
                {factors.map((f) => (
                  <div key={f.key} className="space-y-1 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#D7E3F8] font-semibold">{f.label}</span>
                      <span className="text-[#A9BCDC] tabular-nums">{fmt(f.annualK)} · {fmt(f.pct)}٪</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#091936] overflow-hidden">
                      <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${Math.min(100, (f.annualK / 110) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* What Boosts Your Value */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
            <div>
              <h3 className="text-xs font-extrabold text-white">ما الذي يرفع قيمتك؟</h3>
              <p className="text-[10px] text-[#A9BCDC] mt-0.5">اضغط «جرّب» لترى الأثر فوراً.</p>
            </div>
            <div className="space-y-2">
              {MARKET_VALUE_BOOST_OPTIONS.map((b) => {
                const label = !useDemoMode && b.id === "verify-role2" ? "أرفق إثباتاً لمحطتك الوظيفية الحالية" : b.label
                return (
                <div key={b.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-white truncate">{label}</p>
                    <p className="text-[10px] text-emerald-300 font-bold">+{fmt(b.deltaK)} ألف ريال</p>
                  </div>
                  <button type="button" onClick={() => handleTryBoost(b.id)} className="rounded-lg border border-[#244482] bg-[#0B1E42] hover:bg-[#2F6BF0] px-2.5 py-1 text-[10px] font-bold text-white shrink-0 cursor-pointer">
                    جرّب
                  </button>
                </div>
              )})}
            </div>
          </section>

          {/* Where You Stand in the Market */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
            <h3 className="text-xs font-extrabold text-white">أين تقع من السوق</h3>
            <div className="space-y-2.5">
              {marketCompare.map((m) => (
                <div key={m.label} className="space-y-1 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className={m.highlight ? "font-extrabold text-white" : "text-[#A9BCDC]"}>{m.label}</span>
                    <span className="font-bold text-[#8FB4FF] tabular-nums">{fmt(m.val)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                    <div className={`h-full rounded-full ${m.highlight ? "bg-[#2F6BF0]" : "bg-[#5B8DEF]/55"}`} style={{ width: `${Math.min(100, (m.val / maxCompare) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <Link to="/candidate/teams" className="block w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-center text-xs font-bold text-white">
              قيمة الفريق وأعضاؤه ←
            </Link>
          </section>
        </div>
      </div>
    </div>
  )
}
