/**
 * features/candidate/pages/CandidateMarketValuePage.tsx
 *
 * Candidate AI Market Value Calculator & Salary Benchmark Command Center (/candidate/market-value).
 * Implements the remaining 40% of the Market Value intelligence engine:
 *  1. Composite AI Score Ring & Visual Metrics (0-100 score + percentile ranking)
 *  2. Interactive Saudi Market Salary Benchmark Chart (10th, 25th, Median, Current, 75th, 90th percentile)
 *  3. Explainable 5-Factor Score Breakdown (Education, QS World Ranking bonus, Experience, GPA, Certifications)
 *  4. Interactive "What-If" Market Value Simulator & Calculator (real-time salary forecast)
 *  5. High-Impact Career ROI Recommendations
 *  6. Matching Opportunities within/above Market Value
 *
 * Fully localized for Arabic (RTL), English (LTR), and Hindi (LTR).
 */
import { useState, useMemo, useEffect } from "react"
import { Link } from "react-router-dom"
import {
  TrendingUp,
  Sparkles,
  Award,
  GraduationCap,
  Briefcase,
  Clock,
  MapPin,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Info,
  Building2,
  SlidersHorizontal,
  RefreshCw,
  Share2,
  Zap,
  Target,
  ChevronRight,
  ChevronLeft,
  Compass,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { useCandidateDashboard } from "../hooks/useCandidateDashboard"
import { FaedaProfileOptimizerModal } from "../components/FaedaProfileOptimizerModal"
import { MarketValueInsightsBand } from "../components/MarketValueInsightsBand"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import toast from "react-hot-toast"

// Certifications available in the Simulator
interface SimCert {
  id: string
  name_ar: string
  name_en: string
  name_hi: string
  category: string
  bonusSalary: number
  bonusPoints: number
}

const AVAILABLE_SIM_CERTS: SimCert[] = [
  {
    id: "aws-solutions-architect",
    name_ar: "شهادة مهندس حلول سحابية معتمد (AWS Solutions Architect)",
    name_en: "AWS Certified Solutions Architect",
    name_hi: "एडब्ल्यूएस सर्टिफाइड सॉल्यूशंस आर्किटेक्ट",
    category: "Cloud",
    bonusSalary: 2500,
    bonusPoints: 5,
  },
  {
    id: "cka-kubernetes",
    name_ar: "مدير كوبرنيتيس معتمد (CKA - Certified Kubernetes Admin)",
    name_en: "Certified Kubernetes Administrator (CKA)",
    name_hi: "सर्टिफाइड कुबेरनेट्स एडमिनिस्ट्रेटर (CKA)",
    category: "DevOps",
    bonusSalary: 2200,
    bonusPoints: 4,
  },
  {
    id: "pmp-management",
    name_ar: "محترف إدارة المشاريع (PMP® Certification)",
    name_en: "Project Management Professional (PMP)",
    name_hi: "प्रोजेक्ट मैनेजमेंट प्रोफेशनल (PMP)",
    category: "Management",
    bonusSalary: 2000,
    bonusPoints: 4,
  },
  {
    id: "cissp-security",
    name_ar: "أمن نظم معلومات احترافي (CISSP Security)",
    name_en: "Certified Information Systems Security (CISSP)",
    name_hi: "सर्टिफाइड इन्फॉर्मेशन सिस्टम्स सिक्योरिटी (CISSP)",
    category: "Security",
    bonusSalary: 3200,
    bonusPoints: 6,
  },
  {
    id: "ai-specialist",
    name_ar: "تخصص معتمد في الذكاء الاصطناعي وتعلم الآلة (AI / ML)",
    name_en: "AI & Machine Learning Specialist Credential",
    name_hi: "एआई और मशीन लर्निंग विशेषज्ञ क्रेडेंशियल",
    category: "AI",
    bonusSalary: 2800,
    bonusPoints: 5,
  },
]

export function CandidateMarketValuePage() {
  const { language, isRTL } = useTranslation()
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight
  const ChevronIcon = isRTL ? ChevronLeft : ChevronRight

  const { dashboard, isLoading, refetch } = useCandidateDashboard()
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [mvTab, setMvTab] = useState<"executive" | "simulator">("executive")
  const [isOptimizerModalOpen, setIsOptimizerModalOpen] = useState(false)

  // Interactive Simulator State
  const [simExpYears, setSimExpYears] = useState<number>(4)
  const [simDegree, setSimDegree] = useState<"bachelor" | "master" | "phd">("bachelor")
  const [simUniTier, setSimUniTier] = useState<"top100" | "top500" | "standard">("top500")
  const [simSelectedCerts, setSimSelectedCerts] = useState<string[]>(["aws-solutions-architect"])
  const [simRegion, setSimRegion] = useState<"riyadh" | "jeddah" | "eastern" | "remote">("riyadh")
  const [simCompanyTier, setSimCompanyTier] = useState<"tier1" | "growth" | "corporate" | "sme">("tier1")
  const [simEnterpriseProjects, setSimEnterpriseProjects] = useState<number>(3)
  const [benchmarkSpecialization, setBenchmarkSpecialization] = useState<string>("software-engineering")

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  // Candidate Data with safe, realistic defaults if backend dashboard is loading or missing
  const mvData = dashboard?.market_value
  const candidate = dashboard?.candidate

  const baseScore = mvData?.score || 78
  const baseAvgSalary = mvData?.value || mvData?.range?.avg_salary || 22500
  const baseMinSalary = mvData?.range?.min_salary || 18000
  const baseMaxSalary = mvData?.range?.max_salary || 27000
  const specializationName = mvData?.specialization || candidate?.specialization || "تطوير البرمجيات وهندسة النظم"
  const qsRank = mvData?.qs_rank_string || "101-150 (KFUPM)"
  const percentileLabel = mvData?.percentile_label || "Top Performer (Top 15%)"

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success(
        language === "ar"
          ? "تمت إعادة احتساب القيمة السوقية بنجاح وفق أحدث مؤشرات السوق"
          : language === "hi"
          ? "नवीनतम बाजार संकेतकों के साथ बाजार मूल्य की पुनः गणना सफल रही"
          : "Market value successfully recalculated with latest salary benchmarks"
      )
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      toast.success(
        language === "ar"
          ? "تم نسخ رابط تقرير القيمة السوقية للحافظة"
          : language === "hi"
          ? "बाजार मूल्य रिपोर्ट लिंक कॉपी किया गया"
          : "Market Value report link copied to clipboard!"
      )
    }
  }

  // --- Dynamic Simulator Calculations ---
  const simulationResults = useMemo(() => {
    // Degree bonus
    let degreeSalary = 0
    let degreePoints = 15
    if (simDegree === "master") {
      degreeSalary = 3000
      degreePoints = 20
    } else if (simDegree === "phd") {
      degreeSalary = 6500
      degreePoints = 25
    }

    // University bonus
    let uniSalary = 0
    let uniPoints = 5
    if (simUniTier === "top100") {
      uniSalary = 2500
      uniPoints = 20
    } else if (simUniTier === "top500") {
      uniSalary = 1500
      uniPoints = 15
    }

    // Experience bonus (baseline 12,000 for 0-2 yrs, scales up)
    let expSalary = 0
    let expPoints = 5
    if (simExpYears >= 8) {
      expSalary = 11000
      expPoints = 25
    } else if (simExpYears >= 5) {
      expSalary = 7500
      expPoints = 20
    } else if (simExpYears >= 3) {
      expSalary = 4500
      expPoints = 15
    } else if (simExpYears >= 1) {
      expSalary = 2000
      expPoints = 10
    }

    // Certifications bonus
    let certsSalary = 0
    let certsPoints = 0
    simSelectedCerts.forEach((certId) => {
      const match = AVAILABLE_SIM_CERTS.find((c) => c.id === certId)
      if (match) {
        certsSalary += match.bonusSalary
        certsPoints += match.bonusPoints
      }
    })
    certsPoints = Math.min(certsPoints, 15)

    // Company Prestige Multiplier
    let compMultiplier = 1.0
    let compPoints = 4
    if (simCompanyTier === "tier1") {
      compMultiplier = 1.25 // Tier-1 National Champion (+25%)
      compPoints = 20
    } else if (simCompanyTier === "growth") {
      compMultiplier = 1.15 // High-Growth Tech Venture (+15%)
      compPoints = 14
    } else if (simCompanyTier === "corporate") {
      compMultiplier = 1.08 // Established Corporate (+8%)
      compPoints = 9
    }

    // Enterprise Projects Bonus
    const projectsSalary = simEnterpriseProjects * 1800
    const projectsPoints = Math.min(simEnterpriseProjects * 6, 20)

    // Regional multiplier
    let regionMultiplier = 1.0
    if (simRegion === "riyadh") regionMultiplier = 1.15 // Riyadh market premium
    if (simRegion === "eastern") regionMultiplier = 1.05
    if (simRegion === "remote") regionMultiplier = 0.95

    const baseCalculation = (12000 + expSalary + degreeSalary + uniSalary + certsSalary + projectsSalary) * compMultiplier
    const finalSimulatedSalary = Math.round(baseCalculation * regionMultiplier)
    const simulatedScore = Math.min(degreePoints + uniPoints + expPoints + 8 + certsPoints + compPoints + projectsPoints, 100)
    const salaryDiff = finalSimulatedSalary - baseAvgSalary
    const pctDiff = ((salaryDiff / baseAvgSalary) * 100).toFixed(1)

    return {
      simulatedSalary: finalSimulatedSalary,
      simulatedScore,
      salaryDiff,
      pctDiff,
      compMultiplier,
      compPoints,
      projectsPoints,
      projectsSalary,
      breakdown: {
        education: degreePoints,
        university: uniPoints,
        experience: expPoints,
        gpa: 8,
        certifications: certsPoints,
        company: compPoints,
        projects: projectsPoints,
      },
    }
  }, [simExpYears, simDegree, simUniTier, simSelectedCerts, simRegion, simCompanyTier, simEnterpriseProjects, baseAvgSalary])

  // --- Benchmark Percentiles for Current Role ---
  const benchmarkPercentiles = useMemo(() => {
    // Saudi market benchmarks based on selected specialization
    const multi =
      benchmarkSpecialization === "cloud-architecture"
        ? 1.25
        : benchmarkSpecialization === "ai-machine-learning"
        ? 1.3
        : benchmarkSpecialization === "cybersecurity"
        ? 1.2
        : benchmarkSpecialization === "product-management"
        ? 1.15
        : 1.0

    return [
      {
        percentile: "10th",
        label_ar: "المستوى المبتدئ (10%)",
        label_en: "Entry Level (10th %ile)",
        label_hi: "प्रवेश स्तर (10वां %ile)",
        amount: Math.round(11000 * multi),
        desc_ar: "الحد الأدنى لرواتب الخريجين والمبتدئين",
        desc_en: "Fresh graduates and entry-level baseline",
        desc_hi: "नए स्नातक और प्रवेश स्तर का आधार",
      },
      {
        percentile: "25th",
        label_ar: "المستوى التأسيسي (25%)",
        label_en: "Market Foundation (25th %ile)",
        label_hi: "बाजार आधार (25वां %ile)",
        amount: Math.round(15500 * multi),
        desc_ar: "مهنيون بخبرة 1-2 سنوات",
        desc_en: "Professionals with 1-2 years experience",
        desc_hi: "1-2 साल के अनुभव वाले पेशेवर",
      },
      {
        percentile: "50th",
        label_ar: "متوسط السوق السعودي (50%)",
        label_en: "Saudi Median (50th %ile)",
        label_hi: "सऊदी औसत (50वां %ile)",
        amount: Math.round(21000 * multi),
        desc_ar: "المعدل الشائع في السوق للخبرات المتوسطة",
        desc_en: "The standard market benchmark for mid-level",
        desc_hi: "मध्यम स्तर के लिए मानक बाजार बेंचमार्क",
      },
      {
        percentile: "75th",
        label_ar: "المستوى المتقدم (75%)",
        label_en: "Senior Specialist (75th %ile)",
        label_hi: "वरिष्ठ विशेषज्ञ (75वां %ile)",
        amount: Math.round(27500 * multi),
        desc_ar: "رواد التقنية وذوو الشهادات والخبرة المعمقة",
        desc_en: "High-impact seniors with top certifications",
        desc_hi: "शीर्ष प्रमाणपत्रों के साथ वरिष्ठ पेशेवर",
      },
      {
        percentile: "90th",
        label_ar: "نخبة السوق وكبار المهندسين (90%)",
        label_en: "Market Leaders (90th %ile)",
        label_hi: "बाजार लीडर (90वां %ile)",
        amount: Math.round(35000 * multi),
        desc_ar: "قادة الفرق والمعماريون في كبرى الشركات وصناديق الاستثمار",
        desc_en: "Tech leads & architects at sovereign & tier-1 enterprises",
        desc_hi: "शीर्ष कंपनियों में तकनीकी प्रमुख और आर्किटेक्ट",
      },
    ]
  }, [benchmarkSpecialization])

  const toggleSimCert = (certId: string) => {
    setSimSelectedCerts((prev) =>
      prev.includes(certId) ? prev.filter((id) => id !== certId) : [...prev, certId]
    )
  }

  return (
    <div className="space-y-8 pb-16">
      {/* ── 1. Top Breadcrumbs & Page Header ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 border-b border-white/5 pb-6">
        <div className="space-y-2">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to={ROUTES.CANDIDATE.ROOT} className="hover:text-primary transition-colors">
              {language === "ar" ? "لوحة التحكم" : language === "hi" ? "डैशबोर्ड" : "Dashboard"}
            </Link>
            <ChevronIcon className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-white font-medium">
              {language === "ar"
                ? "القيمة السوقية والتطوير المهني"
                : language === "hi"
                ? "एआई बाजार मूल्य कैलकुलेटर"
                : "Market Value & Career Development"}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-white tracking-tight">
              {language === "ar"
                ? "القيمة السوقية والتطوير المهني"
                : language === "hi"
                ? "एआई बाजार मूल्य और वेतन बेंचमार्क"
                : "Market Value & Career Development"}
            </h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/15 text-primary border border-primary/30 flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{language === "ar" ? "تقييم مهني قائم على البيانات" : language === "hi" ? "विज़न 2030 बेंचमार्क" : "Data-Driven Career Assessment"}</span>
            </span>
          </div>

          <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
            {language === "ar"
              ? "تقييم احترافي مستند إلى بيانات المؤهلات والخبرات المعتمدة، وسجل المشاريع المنجزة، والمسارات الوظيفية بسوق العمل السعودي والخليجي 2026."
              : language === "hi"
              ? "क्यूएस विश्व रैंकिंग, कार्य अनुभव, सत्यापित कौशल और सऊदी बाजार के वास्तविक डेटा पर आधारित पारदर्शी एआई मुआवजा विश्लेषण।"
              : "Data-driven career valuation based on verified institutional qualifications, professional experience, enterprise projects, and Saudi 2026 market benchmarks."}
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsOptimizerModalOpen(true)}
            className="rounded-xl border-[#1E3B75] bg-[#091936] hover:bg-[#102652] text-[#8FB4FF] hover:text-white gap-2 font-bold text-xs"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#8FB4FF]" />
            <span>{language === "ar" ? "تحسين ملف فائدة" : language === "hi" ? "फायदा प्रोफाइल ऑप्टिमाइज़र" : "Faeda Profile Optimizer"}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleShare}
            className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white gap-2 font-medium text-xs"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{language === "ar" ? "مشاركة التقرير" : language === "hi" ? "साझा करें" : "Share"}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 text-white gap-2 font-medium text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-primary" : ""}`} />
            <span>{language === "ar" ? "تحديث الحساب" : language === "hi" ? "रीफ्रेश करें" : "Recalculate"}</span>
          </Button>

          <Link to={ROUTES.CANDIDATE.PROFILE}>
            <Button size="sm" className="rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white gap-1.5 font-bold text-xs">
              <span>{language === "ar" ? "تحديث ملفي" : language === "hi" ? "प्रोफ़ाइल सुधारें" : "Update Profile Factors"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Mode Switcher: Executive Clean UI (Screenshot #1) vs Full Simulator */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[#091936] border border-[#1E3B75] w-fit">
        <button
          type="button"
          onClick={() => setMvTab("executive")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            mvTab === "executive" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
          }`}
        >
          {language === "ar" ? "القيمة السوقية (الواجهة الرئيسية)" : "Market Value Overview"}
        </button>
        <button
          type="button"
          onClick={() => setMvTab("simulator")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            mvTab === "simulator" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
          }`}
        >
          {language === "ar" ? "المحاكي المتقدم والتفاصيل" : "Deep Simulator & Benchmarks"}
        </button>
      </div>

      {mvTab === "executive" ? (
        <MarketValueInsightsBand
          baseAvgSalary={baseAvgSalary}
          baseScore={baseScore}
          language={language}
          onOpenOptimizer={() => setIsOptimizerModalOpen(true)}
        />
      ) : (
        <>

      {/* ── 2. Hero Intelligence Row: Big Value Display + Circular Gauge + Market Tier ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Card: Estimated Monthly & Annual Salary (7 cols) */}
        <div className="lg:col-span-7 flex flex-col">
          <GlassCard className="p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/40 flex items-center justify-center text-[#8FB4FF]">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#8FB4FF] uppercase tracking-wider block">
                      {language === "ar" ? "القيمة السوقية التقديرية الحالية" : language === "hi" ? "वर्तमान अनुमानित बाजार मूल्य" : "Estimated Current Market Value"}
                    </span>
                    <h2 className="text-lg font-bold text-white font-heading">
                      {specializationName}
                    </h2>
                  </div>
                </div>

                <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#2F6BF0] text-white">
                  {percentileLabel}
                </span>
              </div>

              {/* Big Monthly Salary Metric */}
              <div className="p-6 rounded-2xl bg-[#091936] border border-[#1E3B75] mb-6">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3">
                  <div>
                    <span className="text-xs text-[#A9BCDC] font-medium block mb-1">
                      {language === "ar" ? "الراتب الشهري المرجح (SAR / شهرياً)" : language === "hi" ? "अनुमानित मासिक वेतन (SAR / माह)" : "Expected Monthly Compensation (SAR / Month)"}
                    </span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-4xl sm:text-5xl font-black font-heading text-white tracking-tight">
                        {baseAvgSalary.toLocaleString()}
                      </span>
                      <span className="text-sm sm:text-base font-bold text-[#8FB4FF]">
                        {language === "ar" ? "ريال سعودي" : "SAR"}
                      </span>
                    </div>
                  </div>

                  <div className="text-start sm:text-end">
                    <span className="text-xs text-[#A9BCDC] block mb-0.5">
                      {language === "ar" ? "النطاق العادل للتعاقد" : language === "hi" ? "निष्पक्ष प्रस्ताव सीमा" : "Fair Contract Range"}
                    </span>
                    <p className="text-sm font-bold text-[#D7E3F8]">
                      {baseMinSalary.toLocaleString()} – {baseMaxSalary.toLocaleString()} SAR
                    </p>
                  </div>
                </div>

                {/* Range Bar Graphic */}
                <div className="mt-4 pt-4 border-t border-[#1E3B75] space-y-2">
                  <div className="flex justify-between text-[11px] text-[#A9BCDC]">
                    <span>{language === "ar" ? "الحد الأدنى المتوقع" : language === "hi" ? "न्यूनतम" : "Min"}: {baseMinSalary.toLocaleString()}</span>
                    <span className="text-[#8FB4FF] font-bold">{language === "ar" ? "المعدل المرجح" : language === "hi" ? "औसत" : "Target"}: {baseAvgSalary.toLocaleString()}</span>
                    <span>{language === "ar" ? "الحد الأعلى المقترح" : language === "hi" ? "उच्चतम" : "Max"}: {baseMaxSalary.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#061329] overflow-hidden relative border border-[#1E3B75]">
                    <div
                      className="h-full rounded-full bg-[#2F6BF0]"
                      style={{ width: "70%" }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Metrics Footer */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-[#1E3B75]">
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                <span className="text-[11px] text-[#A9BCDC] block">{language === "ar" ? "التقييم السنوي" : language === "hi" ? "वार्षिक मूल्यांकन" : "Annual Valuation"}</span>
                <span className="text-sm font-bold text-white">{(baseAvgSalary * 12).toLocaleString()} SAR</span>
              </div>
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                <span className="text-[11px] text-[#A9BCDC] block">{language === "ar" ? "تصنيف الجامعة (QS)" : language === "hi" ? "क्यूएस यूनिवर्सिटी" : "QS University Tier"}</span>
                <span className="text-sm font-bold text-[#8FB4FF] truncate block">{qsRank}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] col-span-2 sm:col-span-1">
                <span className="text-[11px] text-[#A9BCDC] block">{language === "ar" ? "مستوى الطلب بالسوق" : language === "hi" ? "बाजार मांग स्तर" : "Market Competitiveness"}</span>
                <span className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#2F6BF0]" />
                  <span>{language === "ar" ? "مرتفع جداً" : language === "hi" ? "बहुत उच्च" : "Very High"}</span>
                </span>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right Card: Score Ring & Tier Badge (5 cols) */}
        <div className="lg:col-span-5 flex flex-col">
          <GlassCard className="p-6 sm:p-8 bg-[#0C1F44] border-[#1E3B75] shadow-2xl rounded-3xl flex flex-col items-center justify-between text-center h-full">
            <div className="w-full flex items-center justify-between pb-3 border-b border-[#1E3B75]">
              <span className="text-xs font-bold text-[#8FB4FF] flex items-center gap-1.5 uppercase tracking-wider">
                <Zap className="w-4 h-4 text-[#2F6BF0]" />
                <span>{language === "ar" ? "مؤشر الجاهزية والتطور المهني" : language === "hi" ? "एआई स्कोर इंडिकेटर" : "Career Readiness & Development Index"}</span>
              </span>
              <span className="text-xs font-bold text-[#A9BCDC]">100 / {baseScore}</span>
            </div>

            {/* Glowing Circular Radial Meter */}
            <div className="my-6 relative flex items-center justify-center">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-slate-800"
                  fill="transparent"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  stroke="currentColor"
                  strokeWidth="12"
                  strokeDasharray={2 * Math.PI * 80}
                  strokeDashoffset={2 * Math.PI * 80 * (1 - baseScore / 100)}
                  strokeLinecap="round"
                  className="text-primary transition-all duration-1000 ease-out"
                  fill="transparent"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-4xl sm:text-5xl font-black font-heading text-white tracking-tight">
                  {baseScore}
                </span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  / 100
                </span>
                <span className="text-[11px] text-primary font-bold mt-1 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20">
                  {baseScore >= 80 ? "Top 10%" : baseScore >= 65 ? "Top 25%" : "Top 50%"}
                </span>
              </div>
            </div>

            <div className="space-y-2 w-full">
              <h3 className="text-base font-bold text-white font-heading">
                {language === "ar"
                  ? "مستوى تنافسي ممتاز في السوق السعودي"
                  : language === "hi"
                  ? "सऊदी टेक बाजार में उत्कृष्ट प्रतिस्पर्धा"
                  : "Strong Competitive Standing in Saudi Market"}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {language === "ar"
                  ? "نقاطك تضعك ضمن الشريحة المتقدمة من الكفاءات الوطنية المتوافقة مع احتياجات كبرى المشاريع الرقمية والجهات المستقطبة."
                  : language === "hi"
                  ? "आपका स्कोर आपको सऊदी डिजिटल परियोजनाओं के अनुरूप शीर्ष स्तर के उम्मीदवारों में रखता है।"
                  : "Your score places you in the upper bracket of verified national talent matching tier-1 hiring specs."}
              </p>
            </div>

            <div className="w-full pt-4 mt-2 border-t border-white/5">
              <Link to={ROUTES.CANDIDATE.JOBS} className="w-full">
                <Button variant="outline" size="sm" className="w-full rounded-xl border-primary/30 text-primary hover:bg-primary/10 font-bold text-xs gap-2">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{language === "ar" ? "استعراض الوظائف المطابقة لمستواي" : language === "hi" ? "मेरे स्तर की नौकरियां देखें" : "Explore Matching Jobs"}</span>
                </Button>
              </Link>
            </div>
          </GlassCard>
        </div>

      </div>

      {/* ── 2.2 Market Segments Tier Selector, Company Size Bars & 12-Month Trend (Screenshot #1) ── */}
      <MarketValueInsightsBand
        baseAvgSalary={baseAvgSalary}
        baseScore={baseScore}
        language={language}
        onOpenOptimizer={() => setIsOptimizerModalOpen(true)}
      />

      {/* ── 2.5 Faeda Profile Optimizer & Saudi Market Benchmark Card ── */}
      <GlassCard className="p-6 rounded-3xl shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/40 shrink-0 flex items-center justify-center">
              <ShieldCheck className="w-7 h-7 text-[#8FB4FF]" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {language === "ar"
                    ? "مطور ملف فائدة وتحليل القيمة السوقية السعودية"
                    : language === "hi"
                    ? "फायदा प्रोफाइल ऑप्टिमाइज़र एवं मार्केट वैल्यू"
                    : "Faeda Profile Optimizer & Saudi Tech Benchmark"}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#091936] text-[#8FB4FF] border border-[#1E3B75] flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#2F6BF0]" />
                  {language === "ar" ? "معيار سوق العمل السعودي" : "Saudi Market Benchmark"}
                </span>
              </div>
              <p className="text-xs text-[#A9BCDC] max-w-2xl leading-relaxed">
                {language === "ar"
                  ? "تدقيق شامل لملفك الشخصي على منصة فائدة وظائف: فحص العنوان والنبذة والمهارات والظهور لمستقطبي الشركات السعودية مع محاكاة فورية للمعيار السعري."
                  : language === "hi"
                  ? "सऊदी जॉब मार्केट में फायदा प्रोफाइल की मजबूती, कौशल विश्लेषण और रिक्रूटर विजिबिलिटी का वास्तविक ऑडिट।"
                  : "Comprehensive audit of your native Faeda profile: headline, bio, skill gap, and Saudi recruiter visibility with real-time benchmark estimation."}
              </p>
            </div>
          </div>

          <Button
            onClick={() => setIsOptimizerModalOpen(true)}
            className="text-xs font-bold bg-[#2F6BF0] hover:bg-[#2559D4] text-white gap-2 rounded-xl py-5 px-5 shrink-0 self-end md:self-center cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{language === "ar" ? "فتح مطور ملف فائدة الآن" : language === "hi" ? "फायदा प्रोफाइल ऑप्टिमाइज़र खोलें" : "Open Faeda Optimizer"}</span>
            <ArrowIcon className="w-4 h-4" />
          </Button>
        </div>
      </GlassCard>

      {/* ── 3. Interactive Saudi Market Salary Benchmark Chart (Percentiles) ── */}
      <GlassCard className="p-6 sm:p-8 bg-card/60 border-white/10 rounded-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
              <Building2 className="w-4 h-4" />
              <span>{language === "ar" ? "مؤشر الرواتب المعياري بالسوق السعودي (سنة 2026)" : language === "hi" ? "सऊदी बाजार वेतन बेंचमार्क (2026)" : "Saudi Market Compensation Benchmark (2026)"}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold font-heading text-white">
              {language === "ar" ? "مقارنة راتبك مع شرائح السوق المختلفة" : language === "hi" ? "विभिन्न बाजार श्रेणियों के साथ अपने वेतन की तुलना करें" : "How Your Compensation Compares Across Market Percentiles"}
            </h3>
          </div>

          {/* Role Specialization Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium shrink-0">
              {language === "ar" ? "التخصص:" : language === "hi" ? "विशेषज्ञता:" : "Track:"}
            </span>
            <select
              value={benchmarkSpecialization}
              onChange={(e) => setBenchmarkSpecialization(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white font-medium focus:border-[#2F6BF0] focus:outline-none"
            >
              <option value="software-engineering">{language === "ar" ? "هندسة البرمجيات والتطبيقات" : language === "hi" ? "सॉफ्टवेयर इंजीनियरिंग" : "Software Engineering"}</option>
              <option value="cloud-architecture">{language === "ar" ? "الحوسبة السحابية وبنية الأنظمة" : language === "hi" ? "क्लाउड आर्किटेक्चर" : "Cloud & DevOps"}</option>
              <option value="ai-machine-learning">{language === "ar" ? "الذكاء الاصطناعي وعلم البيانات" : language === "hi" ? "एआई और डेटा साइंस" : "AI & Data Science"}</option>
              <option value="cybersecurity">{language === "ar" ? "الأمن السيبراني وحماية البيانات" : language === "hi" ? "साइबर सुरक्षा" : "Cybersecurity"}</option>
              <option value="product-management">{language === "ar" ? "إدارة المنتجات الرقمية" : language === "hi" ? "उत्पाद प्रबंधन" : "Product Management"}</option>
            </select>
          </div>
        </div>

        {/* Visual Benchmark Columns */}
        <div className="space-y-4 pt-2">
          {benchmarkPercentiles.map((tier) => {
            const isCurrentBracket =
              baseAvgSalary >= tier.amount * 0.85 && baseAvgSalary <= tier.amount * 1.18

            const barWidthPercent = Math.min(Math.round((tier.amount / 36000) * 100), 100)

            return (
              <div
                key={tier.percentile}
                className={`p-4 rounded-2xl border transition-all ${
                  isCurrentBracket
                    ? "bg-primary/10 border-primary/40 shadow-lg shadow-primary/10"
                    : "bg-white/5 border-white/5 hover:border-white/10"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-xs font-bold font-mono ${
                        isCurrentBracket
                          ? "bg-[#2F6BF0] text-white"
                          : "bg-[#091936] text-[#D7E3F8] border border-[#1E3B75]"
                      }`}
                    >
                      {tier.percentile}
                    </span>
                    <div>
                      <span className="text-sm font-bold text-white block">
                        {language === "ar" ? tier.label_ar : language === "hi" ? tier.label_hi : tier.label_en}
                      </span>
                      <span className="text-[11px] text-[#A9BCDC]">
                        {language === "ar" ? tier.desc_ar : language === "hi" ? tier.desc_hi : tier.desc_en}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {isCurrentBracket && (
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#2F6BF0] text-white flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{language === "ar" ? "نطاقك الحالي" : language === "hi" ? "आपका वर्तमान स्तर" : "Your Standing"}</span>
                      </span>
                    )}
                    <span className="text-base sm:text-lg font-black font-heading font-mono text-white">
                      {tier.amount.toLocaleString()} <span className="text-xs font-sans text-[#A9BCDC]">SAR/mo</span>
                    </span>
                  </div>
                </div>

                {/* Progress Visual Bar */}
                <div className="w-full h-2 rounded-full bg-[#091936] border border-[#1E3B75] overflow-hidden relative mt-1">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isCurrentBracket
                        ? "bg-[#2F6BF0]"
                        : "bg-[#1E3B75]"
                    }`}
                    style={{ width: `${barWidthPercent}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>

        <p className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-2">
          <Info className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>
            {language === "ar"
              ? "مؤشرات الرواتب تعتمد على معطيات سوق العمل في الرياض وجدة والمنطقة الشرقية ومتوسط عروض المنشآت المعتمدة بمنصة فائدة وظائف."
              : language === "hi"
              ? "वेतन डेटा रियाध, जेद्दा और पूर्वी प्रांत में वास्तविक नियोक्ताओं के बाजार रुझानों पर आधारित है।"
              : "Salary indicators reflect verified market compensation reports across Riyadh, Jeddah, Eastern Province, and tier-1 tech enterprises."}
          </span>
        </p>
      </GlassCard>

      {/* ── 4. Career Assessment & Useful Results (No confidential formulas exposed) ── */}
      <GlassCard className="p-6 sm:p-8 bg-card/60 border-white/10 rounded-3xl space-y-6">
        <div className="space-y-1 pb-4 border-b border-white/5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>
              {language === "ar"
                ? "نتائج التقييم ومسار التطوير المهني"
                : language === "hi"
                ? "करियर मूल्यांकन एवं परिणाम"
                : "Career Assessment and Key Insights"}
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold font-heading text-white">
            {language === "ar"
              ? "النتائج التقييمية ومسارات التطوير المهني الموصى بها"
              : language === "hi"
              ? "व्यावसायिक मूल्यांकन और करियर अंतर्दृष्टि"
              : "Professional Assessment and Career Insights"}
          </h3>
          <p className="text-xs text-muted-foreground">
            {language === "ar"
              ? "تحليل شامل لملفك المهني يوضح نقاط القوة التنافسية، مسارات النمو، والقيمة السوقية التقديرية بناءً على البيانات المعتمدة دون كشف خوارزميات داخلية سرية."
              : language === "hi"
              ? "आपकी सत्यापित प्रोफ़ाइल पर आधारित प्रमुख ताकतें और विकास के क्षेत्र।"
              : "Profile-based evaluation highlighting key strengths, career development progress, and market value overview."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Result 1: Current Professional Profile */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/8 hover:border-emerald-500/30 transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  {language === "ar" ? "ملف موثق" : "Verified Profile"}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white font-heading">
                {language === "ar" ? "الملف المهني الحالي" : language === "hi" ? "वर्तमान प्रोफ़ाइल" : "Current Professional Profile"}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === "ar"
                  ? "مهندس برمجيات متخصص في النظم الموزعة والحوسبة السحابية، حاصل على درجة البكالوريوس المعتمدة وخبرة ميدانية في كبرى المنشآت."
                  : "Software Engineer specializing in distributed cloud systems with verified degree and enterprise background."}
              </p>
            </div>
            <div className="pt-3 border-t border-white/5 space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>{language === "ar" ? "الجهة الحالية:" : "Company:"}</span>
                <span className="text-white font-bold">FAEDA / Partner</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>{language === "ar" ? "المؤهل:" : "Degree:"}</span>
                <span className="text-secondary font-medium">{language === "ar" ? "بكالوريوس هندسة" : "B.Sc. Engineering"}</span>
              </div>
            </div>
          </div>

          {/* Result 2: Career Development Progress */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/8 hover:border-emerald-500/30 transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-0.5 rounded-full border border-cyan-500/20">
                  {language === "ar" ? "جاهزية متقدمة" : "80% Readiness"}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white font-heading">
                {language === "ar" ? "مؤشر التطور المهني" : language === "hi" ? "करियर प्रगति" : "Career Development Progress"}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === "ar"
                  ? "إنجاز 4 محطات مهنية رئيسية بنجاح: المؤهل الأكاديمي، إتمام 400 ساعة تدريب تعاوني، إنجاز 3 مشاريع كبرى، وتأكيد الخبرة العملية."
                  : "Completed 4 key career milestones: degree accreditation, 400h co-op training, 3 enterprise projects, and active employment."}
              </p>
            </div>
            <div className="pt-3 border-t border-white/5 flex items-center justify-between text-xs">
              <span className="text-slate-400">{language === "ar" ? "المحطات المكتملة:" : "Milestones:"}</span>
              <span className="text-emerald-400 font-bold">4 / 5 {language === "ar" ? "محطات منجزة" : "Completed"}</span>
            </div>
          </div>

          {/* Result 3: Key Strengths */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/8 hover:border-emerald-500/30 transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  {language === "ar" ? "أعلى 10%" : "Top 10%"}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white font-heading">
                {language === "ar" ? "أبرز نقاط القوة التنافسية" : language === "hi" ? "प्रमुख ताकतें" : "Key Strengths"}
              </h4>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>{language === "ar" ? "شهادة جامعية موثقة من جامعة مصنفة دولياً" : "Accredited degree from top-ranked university"}</li>
                <li>{language === "ar" ? "سجل تسليم مشاريع كبرى بنسبة نجاح 100%" : "Proven enterprise project delivery track record"}</li>
                <li>{language === "ar" ? "خبرة مثبتة بجهات وطنية كبرى (أرامكو، إس تي سي)" : "Tier-1 enterprise experience background"}</li>
              </ul>
            </div>
            <div className="pt-3 border-t border-white/5 text-[11px] text-emerald-400 font-mono">
              ✓ {language === "ar" ? "قوة تنافسية عالية في السوق السعودي" : "High market competitiveness"}
            </div>
          </div>

          {/* Result 4: Areas for Development */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/8 hover:border-primary/30 transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/20">
                  {language === "ar" ? "فرص نمو" : "Growth Path"}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white font-heading">
                {language === "ar" ? "مجالات التطوير المهني الموصى بها" : language === "hi" ? "विकास के क्षेत्र" : "Areas for Development"}
              </h4>
              <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
                <li>{language === "ar" ? "إضافة شهادة إدارة المشاريع PMP أو كوبرنيتيس CKA" : "Add professional PMP or CKA certification"}</li>
                <li>{language === "ar" ? "توسيع مساهمات المشاريع مفتوحة المصدر والقيادة التقنية" : "Deepen tech lead and architecture scope"}</li>
                <li>{language === "ar" ? "المشاركة في حملات وتحديات الابتكار المؤسسية" : "Join active enterprise innovation challenges"}</li>
              </ul>
            </div>
            <div className="pt-3 border-t border-white/5 text-[11px] text-amber-300 font-mono">
              ↑ {language === "ar" ? "ترفع القيمة السوقية بنسبة 15-20%" : "Potential +15-20% value increase"}
            </div>
          </div>

          {/* Result 5: Market Value Overview */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-white/5 to-white/5 border border-emerald-500/30 hover:border-emerald-400/50 transition-all flex flex-col justify-between space-y-3 shadow-lg">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  {language === "ar" ? "نطاق تعاقدي عادل" : "Fair Contract Range"}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white font-heading">
                {language === "ar" ? "نطاق القيمة السوقية التقديرية" : language === "hi" ? "बाजार मूल्य अवलोकन" : "Market Value Overview"}
              </h4>
              <div className="text-xl sm:text-2xl font-black text-secondary font-mono">
                {baseMinSalary.toLocaleString()} – {baseMaxSalary.toLocaleString()} <span className="text-xs text-slate-400">SAR/mo</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === "ar"
                  ? "متوسط الراتب المقدر بناءً على المؤهلات وسنوات الخبرة بسوق الرياض والشرقية هو 17,500 ر.س شهرياً."
                  : "Expected monthly benchmark based on verified credentials in Saudi market is 17,500 SAR/mo."}
              </p>
            </div>
            <div className="pt-3 border-t border-white/5 text-[11px] text-slate-400">
              {language === "ar" ? "معدل الطلب بالسوق: مرتفع جداً" : "Market Demand: High"}
            </div>
          </div>

          {/* Result 6: Professional Growth History */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/8 hover:border-primary/30 transition-all flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="text-[11px] font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                  {language === "ar" ? "تدرج تصاعدي" : "Career Trajectory"}
                </span>
              </div>
              <h4 className="text-sm font-bold text-white font-heading">
                {language === "ar" ? "سجل النمو الوظيفي التاريخي" : language === "hi" ? "करियर विकास इतिहास" : "Professional Growth History"}
              </h4>
              <div className="space-y-1.5 text-xs text-slate-300 font-mono">
                <div className="flex justify-between">
                  <span>{language === "ar" ? "متدرب تعاوني (Co-op):" : "Co-op Trainee:"}</span>
                  <span className="text-slate-400">4,000 SAR</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === "ar" ? "مهندس مبتدئ (Junior):" : "Junior Associate:"}</span>
                  <span className="text-slate-300">9,500 SAR</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === "ar" ? "أخصائي متوسط (Mid-Level):" : "Mid Specialist:"}</span>
                  <span className="text-secondary font-bold">14,000 SAR</span>
                </div>
                <div className="flex justify-between">
                  <span>{language === "ar" ? "مهندس أول معتمد (Senior):" : "Senior / Enterprise:"}</span>
                  <span className="text-emerald-400 font-bold">17,500+ SAR</span>
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-white/5 text-[11px] text-emerald-400 font-mono">
              ↗ {language === "ar" ? "نمو وظيفي وتصاعد مهني مستمر" : "Steady upward career trajectory"}
            </div>
          </div>
        </div>

        {/* Clear Disclaimer Banner */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-start gap-3 text-xs text-slate-300 leading-relaxed">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <span>
            {language === "ar"
              ? "تنويه مهني: القيمة السوقية المعروضة هي تقدير استرشادي مبني على تحليل بيانات ملفك المهني المتاحة والموثقة (المؤهل الأكاديمي، ساعات التدريب التعاوني، سنوات الخبرة، والمشاريع المنجزة) ومؤشرات السوق السعودي 2026. هذه الأرقام مخصصة للتوجيه المهني والتفاوض الوظيفي وليست عقداً ملزماً."
              : language === "hi"
              ? "व्यावसायिक सूचना: प्रदर्शित बाजार मूल्य आपकी सत्यापित प्रोफ़ाइल जानकारी और सऊदी 2026 बाजार रुझानों पर आधारित एक दिशानिर्देश अनुमान है।"
              : "Professional Note: The displayed market value is a data-driven career estimate calculated based on available verified profile information (education, completed co-op hours, experience years, and enterprise projects) aligned with Saudi 2026 market benchmarks."}
          </span>
        </div>
      </GlassCard>

      {/* ── 5. Interactive "What-If" AI Market Value Simulator (The Calculator UI) ── */}
      <GlassCard className="p-6 sm:p-8 rounded-3xl space-y-8 relative overflow-hidden">
        
        {/* Top Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#1E3B75]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#8FB4FF]">
              <SlidersHorizontal className="w-4 h-4 text-[#2F6BF0]" />
              <span>{language === "ar" ? "محاكي القيمة السوقية التفاعلي (What-If Simulator)" : language === "hi" ? "इंटरैक्टिव बाजार मूल्य सिम्युलेटर" : "Interactive Market Value Simulator (What-If Calculator)"}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black font-heading text-white">
              {language === "ar" ? "كم ستكون قيمتك السوقية عند إضافة مهارات أو شهادات جديدة؟" : language === "hi" ? "नए कौशल या प्रमाणपत्र जोड़ने पर आपका वेतन कितना होगा?" : "Simulate Your Future Market Value & Salary Growth"}
            </h3>
            <p className="text-xs text-[#A9BCDC]">
              {language === "ar"
                ? "غيّر المتغيرات أدناه لترى كيف تؤثر كل شهادة إضافية أو سنة خبرة أو درجة أكاديمية على معيار الراتب الاسترشادي بناءً على أحدث بيانات السوق المتاحة."
                : language === "hi"
                ? "नीचे दिए गए विकल्पों को बदलकर देखें कि नया अनुभव या प्रमाणपत्र सऊदी जॉब मार्केट डेटासेट के आधार पर बेंचमार्क वेतन को कैसे प्रभावित करता है।"
                : "Adjust the levers below to see projected Saudi Market Salary Benchmarks based on the latest available market dataset."}
            </p>
          </div>

          {/* Live Simulated Result Capsule */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#091936] border border-[#2F6BF0] text-start sm:text-end shrink-0 shadow-lg">
            <span className="text-[11px] font-bold text-[#A9BCDC] uppercase tracking-wider block mb-0.5">
              {language === "ar" ? "الراتب المتوقع بالمحاكاة" : language === "hi" ? "अनुमानित सिम्युलेटेड वेतन" : "Projected Monthly Compensation"}
            </span>
            <div className="flex items-baseline justify-start sm:justify-end gap-2">
              <span className="text-3xl sm:text-4xl font-black font-heading font-mono text-white">
                {simulationResults.simulatedSalary.toLocaleString()}
              </span>
              <span className="text-xs font-bold text-[#8FB4FF]">SAR/mo</span>
            </div>
            <div className="flex items-center justify-start sm:justify-end gap-2 mt-1">
              <span className="text-xs font-bold text-white bg-[#2F6BF0] px-2.5 py-0.5 rounded-full">
                +{simulationResults.salaryDiff.toLocaleString()} SAR (+{simulationResults.pctDiff}%)
              </span>
              <span className="text-[11px] text-[#A9BCDC] font-mono">Score: {simulationResults.simulatedScore}/100</span>
            </div>
          </div>
        </div>

        {/* Levers & Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Control 1: Experience Years Slider */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>{language === "ar" ? "سنوات الخبرة العملية" : language === "hi" ? "कार्य अनुभव वर्ष" : "Years of Experience"}</span>
                </label>
                <span className="text-sm font-black font-mono text-primary px-3 py-1 rounded-lg bg-primary/10 border border-primary/20">
                  {simExpYears} {language === "ar" ? "سنوات" : language === "hi" ? "वर्ष" : "Years"}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                value={simExpYears}
                onChange={(e) => setSimExpYears(Number(e.target.value))}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>0 {language === "ar" ? "مبتدئ" : "Junior"}</span>
                <span>3-5 {language === "ar" ? "متوسط" : "Mid"}</span>
                <span>7+ {language === "ar" ? "متقدم / خبير" : "Senior / Lead"}</span>
              </div>
            </div>

            {/* Control 2: Degree Level */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
              <label className="text-sm font-bold text-white flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" />
                <span>{language === "ar" ? "الدرجة العلمية المستهدفة" : language === "hi" ? "लक्षित शैक्षणिक डिग्री" : "Target Academic Qualification"}</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: "bachelor", label_ar: "بكالوريوس", label_en: "Bachelor", label_hi: "बैचलर" },
                    { key: "master", label_ar: "ماجستير (+3K SAR)", label_en: "Master (+3K)", label_hi: "मास्टर (+3K)" },
                    { key: "phd", label_ar: "دكتوراه (+6.5K SAR)", label_en: "PhD (+6.5K)", label_hi: "पीएचडी (+6.5K)" },
                  ] as const
                ).map((deg) => (
                  <button
                    key={deg.key}
                    type="button"
                    onClick={() => setSimDegree(deg.key)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center border ${
                      simDegree === deg.key
                        ? "bg-primary text-white border-primary shadow-md shadow-primary/20"
                        : "bg-slate-900/60 text-slate-300 border-white/5 hover:border-white/20"
                    }`}
                  >
                    {language === "ar" ? deg.label_ar : language === "hi" ? deg.label_hi : deg.label_en}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 3: University Ranking Tier */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
              <label className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-sky-400" />
                <span>{language === "ar" ? "تصنيف الجامعة المعتمد (QS Tier)" : language === "hi" ? "विश्वविद्यालय क्यूएस टियर" : "University Ranking Tier (QS)"}</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: "top100", label_ar: "أفضل 100 عالمياً (+20)", label_en: "Top 100 QS", label_hi: "शीर्ष 100 क्यूएस" },
                    { key: "top500", label_ar: "أفضل 500 عالمياً (+15)", label_en: "Top 500 QS", label_hi: "शीर्ष 500 क्यूएस" },
                    { key: "standard", label_ar: "جامعة معتمدة (+5)", label_en: "Accredited", label_hi: "मान्यता प्राप्त" },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.key}
                    type="button"
                    onClick={() => setSimUniTier(tier.key)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center border ${
                      simUniTier === tier.key
                        ? "bg-sky-600 text-white border-sky-500 shadow-md shadow-sky-600/20"
                        : "bg-slate-900/60 text-slate-300 border-white/5 hover:border-white/20"
                    }`}
                  >
                    {language === "ar" ? tier.label_ar : language === "hi" ? tier.label_hi : tier.label_en}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 4: Target Region */}
            <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-3">
              <label className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>{language === "ar" ? "المنطقة / بيئة العمل في المملكة" : language === "hi" ? "कार्य क्षेत्र" : "Location / Work Setup"}</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { key: "riyadh", label_ar: "الرياض (+15%)", label_en: "Riyadh (+15%)", label_hi: "रियाध (+15%)" },
                    { key: "jeddah", label_ar: "جدة (معياري)", label_en: "Jeddah (1.0x)", label_hi: "जेद्दा (1.0x)" },
                    { key: "eastern", label_ar: "الشرقية (+5%)", label_en: "Eastern (+5%)", label_hi: "पूर्वी प्रांत (+5%)" },
                    { key: "remote", label_ar: "عن بعد (Remote)", label_en: "Remote", label_hi: "रिमोट" },
                  ] as const
                ).map((reg) => (
                  <button
                    key={reg.key}
                    type="button"
                    onClick={() => setSimRegion(reg.key)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all text-center border ${
                      simRegion === reg.key
                        ? "bg-emerald-600 text-white border-emerald-500"
                        : "bg-slate-900/60 text-slate-300 border-white/5 hover:border-white/20"
                    }`}
                  >
                    {language === "ar" ? reg.label_ar : language === "hi" ? reg.label_hi : reg.label_en}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 5: Employer Prestige Tier & Company Valuation Multiplier */}
            <div className="p-5 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-white flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#2F6BF0]" />
                  <span>{language === "ar" ? "تصنيف وقيمة جهة العمل (Employer Prestige)" : "Employer Valuation & Prestige Tier"}</span>
                </label>
                <span className="text-xs font-bold font-mono text-[#8FB4FF] bg-[#0C1F44] px-2.5 py-0.5 rounded-full border border-[#1E3B75]">
                  {simCompanyTier === "tier1" ? "+25% Boost" : simCompanyTier === "growth" ? "+15% Boost" : simCompanyTier === "corporate" ? "+8% Boost" : "1.0x Base"}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { key: "tier1", label_ar: "جهة رائدة (أرامكو/STC/علم)", label_en: "Tier-1 Champion (+25%)" },
                    { key: "growth", label_ar: "شركة تقنية واعدة", label_en: "Growth Venture (+15%)" },
                    { key: "corporate", label_ar: "شركة كبرى معتمدة", label_en: "Corporate (+8%)" },
                    { key: "sme", label_ar: "ناشئة / متوسطة", label_en: "SME / Startup" },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.key}
                    type="button"
                    onClick={() => setSimCompanyTier(tier.key)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition-all text-center border cursor-pointer ${
                      simCompanyTier === tier.key
                        ? "bg-[#2F6BF0] text-white border-[#2F6BF0]"
                        : "bg-[#0C1F44] text-[#D7E3F8] border-[#1E3B75] hover:border-[#2F6BF0]"
                    }`}
                  >
                    {language === "ar" ? tier.label_ar : tier.label_en}
                  </button>
                ))}
              </div>
            </div>

            {/* Control 6: Delivered Enterprise Projects Scale */}
            <div className="p-5 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2F6BF0]" />
                  <span>{language === "ar" ? "المشاريع الكبرى المنجزة (Enterprise Projects)" : "Verified Enterprise Projects"}</span>
                </label>
                <span className="text-xs font-bold font-mono text-[#8FB4FF] bg-[#0C1F44] px-2.5 py-0.5 rounded-full border border-[#1E3B75]">
                  {simEnterpriseProjects} {language === "ar" ? "مشاريع مؤسسية" : "Projects"} (+{simEnterpriseProjects * 1800} SAR)
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="6"
                step="1"
                value={simEnterpriseProjects}
                onChange={(e) => setSimEnterpriseProjects(Number(e.target.value))}
                className="w-full h-2 bg-[#061329] rounded-lg appearance-none cursor-pointer accent-[#2F6BF0]"
              />
              <div className="flex justify-between text-[11px] text-[#A9BCDC]">
                <span>0 {language === "ar" ? "بدون مشاريع كبرى" : "None"}</span>
                <span>2-3 {language === "ar" ? "مشاريع متوسطة وكبرى" : "2-3 Enterprise"}</span>
                <span>5+ {language === "ar" ? "محفظة مشاريع خبيرة" : "5+ Elite"}</span>
              </div>
            </div>

          </div>

          {/* Right Column: High-Value Certifications Multi-select (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#1E3B75]">
              <span className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-[#2F6BF0]" />
                <span>{language === "ar" ? "إضافة شهادات مهنية للمحاكاة" : language === "hi" ? "सिम्युलेटर में प्रमाणपत्र जोड़ें" : "Add Target Certifications"}</span>
              </span>
              <span className="text-xs text-[#8FB4FF] font-bold">
                {simSelectedCerts.length} {language === "ar" ? "محددة" : "selected"}
              </span>
            </div>

            <p className="text-xs text-[#A9BCDC] leading-relaxed">
              {language === "ar"
                ? "اختر الشهادات التي تنوي الحصول عليها لترى العائد الاستثماري (ROI) المباشر على راتبك الشهري."
                : language === "hi"
                ? "अपने मासिक वेतन पर तत्काल लाभ देखने के लिए इच्छित प्रमाणपत्र चुनें।"
                : "Select certificates you plan to pursue to calculate the instant salary return."}
            </p>

            <div className="space-y-2.5 pt-1">
              {AVAILABLE_SIM_CERTS.map((cert) => {
                const isChecked = simSelectedCerts.includes(cert.id)
                return (
                  <div
                    key={cert.id}
                    onClick={() => toggleSimCert(cert.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isChecked
                        ? "bg-[#2F6BF0]/15 border-[#2F6BF0] text-white"
                        : "bg-[#091936] border-[#1E3B75] hover:border-[#2F6BF0]/60 text-[#D7E3F8]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isChecked
                            ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                            : "border-[#1E3B75] bg-[#0C1F44]"
                        }`}
                      >
                        {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <h5 className="text-xs sm:text-sm font-bold leading-tight">
                          {language === "ar" ? cert.name_ar : language === "hi" ? cert.name_hi : cert.name_en}
                        </h5>
                        <span className="text-[10px] text-[#A9BCDC]">{cert.category} • +{cert.bonusPoints} pts</span>
                      </div>
                    </div>

                    <span className="text-xs font-bold font-mono text-[#8FB4FF] shrink-0">
                      +{cert.bonusSalary} SAR
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Growth CTA */}
            <div className="p-4 rounded-2xl bg-[#091936] border border-[#1E3B75] mt-4 space-y-2">
              <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2F6BF0]" />
                <span>{language === "ar" ? "كيف تبدأ زيادة قيمتك السوقية؟" : language === "hi" ? "शुरुआत कैसे करें?" : "Ready to lock in this valuation?"}</span>
              </h5>
              <p className="text-[11px] text-[#A9BCDC] leading-relaxed">
                {language === "ar"
                  ? "قم بتحديث شهاداتك وإرفاق مشاريعك الفعلية لتمكين أصحاب العمل من تقديم عروض تفوق سقف السوق."
                  : language === "hi"
                  ? "नियोक्ताओं से उच्च प्रस्ताव प्राप्त करने के लिए अपनी प्रोफ़ाइल में प्रमाणपत्र और प्रोजेक्ट जोड़ें।"
                  : "Add your latest projects and certifications to your profile so employers match your target salary."}
              </p>
              <Link to={ROUTES.CANDIDATE.PROFILE}>
                <Button size="sm" className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs gap-1.5 mt-2">
                  <span>{language === "ar" ? "الانتقال إلى محرر الملف الشخصي" : language === "hi" ? "प्रोफ़ाइल अपडेट करें" : "Go to Profile Editor"}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

          </div>

        </div>

      </GlassCard>

      {/* ── 6. Actionable Career Growth Recommendations (Prioritized by ROI) ── */}
      <GlassCard className="p-6 sm:p-8 bg-card/60 border-white/10 rounded-3xl space-y-6">
        <div className="space-y-1 pb-4 border-b border-white/5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
            <TrendingUp className="w-4 h-4" />
            <span>{language === "ar" ? "توصيات تعظيم القيمة السوقية (Career Growth Actions)" : language === "hi" ? "कैरियर विकास सिफारिशें" : "Actionable Steps to Maximize Your Market Value"}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold font-heading text-white">
            {language === "ar" ? "خطوات عملية لرفع راتبك في العقد القادم (+20% إلى +35%)" : language === "hi" ? "अपने अगले अनुबंध में वेतन बढ़ाने के व्यावहारिक कदम" : "Concrete Steps to Boost Your Compensation in Next Role"}
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {language === "ar" ? "أولوية قصوى (عائد +2,500 ريال)" : language === "hi" ? "शीर्ष प्राथमिकता (+2,500 SAR)" : "Top ROI (+2,500 SAR)"}
              </span>
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </div>
            <h4 className="text-sm font-bold text-white">
              {language === "ar" ? "الحصول على شهادة بنية سحابية (AWS / Azure)" : language === "hi" ? "क्लाउड सर्टिफिकेशन प्राप्त करें" : "Earn AWS or Azure Cloud Credential"}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {language === "ar"
                ? "مشاريع التحول الرقمي بالمملكة تعطي أولوية قصوى لمهندسي السحابة؛ الشهادة تضيف ما معدله 2,500 ريال للراتب الأساسي."
                : language === "hi"
                ? "क्लाउड प्रमाणन वेतन में औसतन 2,500 रियाल की वृद्धि करता है।"
                : "Enterprises in Riyadh prioritize cloud architects, adding ~2,500 SAR directly to baseline offers."}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-sky-950/20 border border-sky-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">
                {language === "ar" ? "توثيق المشاريع (+2,000 ريال)" : language === "hi" ? "प्रोजेक्ट डॉक्युमेंटेशन (+2,000 SAR)" : "High ROI (+2,000 SAR)"}
              </span>
              <Briefcase className="w-4 h-4 text-sky-400" />
            </div>
            <h4 className="text-sm font-bold text-white">
              {language === "ar" ? "توثيق هندسة وتصميم الأنظمة في مشاريعك" : language === "hi" ? "सिस्टम आर्किटेक्चर दस्तावेज़ित करें" : "Document System Architecture in Projects"}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {language === "ar"
                ? "إضافة روابط لمشاريع حقيقية ونماذج معمارية يثبت خبرتك العملية ويمنح أصحاب العمل الثقة لمنحك درجة Senior."
                : language === "hi"
                ? "वास्तविक प्रोजेक्ट्स और आर्किटेक्चर लिंक जोड़ने से वरिष्ठ पद और वेतन प्राप्त होता है।"
                : "Highlighting production system design in your portfolio moves you into the Senior tier bracket."}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-primary/10 border border-primary/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary/20 text-primary border border-primary/30">
                {language === "ar" ? "الحضور المهني (+1,200 ريال)" : language === "hi" ? "सामुदायिक उपस्थिति (+1,200 SAR)" : "Visibility (+1,200 SAR)"}
              </span>
              <Award className="w-4 h-4 text-primary" />
            </div>
            <h4 className="text-sm font-bold text-white">
              {language === "ar" ? "نشر مقالات تقنية وتجارب عملية في منصة فائدة" : language === "hi" ? "लेख और केस स्टडी प्रकाशित करें" : "Publish Articles on /posts Hub"}
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              {language === "ar"
                ? "المرشحون الذين ينشرون مقالات في مجتمع فائدة يتلقون عروض توظيف مباشرة تزيد بنسبة 40% عن غيرهم."
                : language === "hi"
                ? "फायदा समुदाय में लेख प्रकाशित करने वाले उम्मीदवारों को 40% अधिक सीधे प्रस्ताव मिलते हैं।"
                : "Candidates who publish articles on Faeda receive 40% more direct inquiries from hiring leaders."}
            </p>
          </div>

        </div>
      </GlassCard>

      {/* ── 7. Matching High-Paying Opportunities within/above Benchmark ── */}
      <GlassCard className="p-6 sm:p-8 bg-card/60 border-white/10 rounded-3xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-white/5">
          <div className="space-y-1">
            <span className="text-xs font-bold text-primary flex items-center gap-1.5 uppercase tracking-wider">
              <Target className="w-4 h-4" />
              <span>{language === "ar" ? "فرص وظيفية مطابقة لتقييمك المالي" : language === "hi" ? "आपके मूल्य से मेल खाने वाले अवसर" : "Opportunities Matching Your Target Valuation"}</span>
            </span>
            <h3 className="text-lg sm:text-xl font-bold font-heading text-white">
              {language === "ar" ? "وظائف معتمدة تقدم رواتب تتطابق أو تتجاوز قيمتك السوقية" : language === "hi" ? "सत्यापित नौकरियां जो आपके बाजार मूल्य से मेल खाती हैं" : "Verified Roles Paying at or Above Your Market Benchmark"}
            </h3>
          </div>

          <Link to={ROUTES.CANDIDATE.JOBS}>
            <Button variant="outline" size="sm" className="rounded-xl border-white/10 text-white hover:bg-white/5 text-xs font-bold gap-1.5">
              <span>{language === "ar" ? "عرض جميع الفرص (12+)" : language === "hi" ? "सभी नौकरियां देखें" : "View All Opportunities"}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          <div className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/40 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-base font-bold text-white hover:text-primary transition-colors">
                    {language === "ar" ? "كبير مهندسي برمجيات واجهات وتطبيقات" : language === "hi" ? "वरिष्ठ फ़्रंटएंड इंजीनियर" : "Senior Full-Stack & Frontend Engineer"}
                  </h4>
                  <p className="text-xs text-sky-400 font-medium">شركة حلول التقنية المالية (Fintech Solutions) • الرياض</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 shrink-0">
                  24K - 28K SAR
                </span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">
                {language === "ar"
                  ? "تطوير تطبيقات منصات الدفع السحابية باستخدام React, TypeScript, Node.js بنظام عمل هجين بالرياض."
                  : language === "hi"
                  ? "रियाध में हाइब्रिड कार्य प्रणाली के साथ React और TypeScript का उपयोग करके क्लाउड भुगतान प्लेटफॉर्म का विकास।"
                  : "Develop high-scale financial infrastructure using React, TypeScript, and microservices in Riyadh."}
              </p>
            </div>
            <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-between">
              <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>{language === "ar" ? "مطابقة تامة لتقييمك (100% Fit)" : language === "hi" ? "पूर्ण अनुकूलता (100%)" : "100% Compensation Fit"}</span>
              </span>
              <Link to={ROUTES.CANDIDATE.JOBS}>
                <Button size="sm" className="rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-xs h-8 px-4">
                  {language === "ar" ? "تقديم الآن" : language === "hi" ? "आवेदन करें" : "Apply"}
                </Button>
              </Link>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-primary/40 transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-base font-bold text-white hover:text-primary transition-colors">
                    {language === "ar" ? "مهندس بنية سحابية وديف أوبس (Cloud DevOps Lead)" : language === "hi" ? "क्लाउड डेवऑप्स लीड" : "Cloud Solutions & DevOps Lead"}
                  </h4>
                  <p className="text-xs text-sky-400 font-medium">مجموعة الابتكار الرقمي • الرياض / عن بعد</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 shrink-0">
                  26K - 32K SAR
                </span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2">
                {language === "ar"
                  ? "إدارة بيئات Kubernetes وسحابة AWS وتأمين العمليات المستمرة لملايين المستخدمين."
                  : language === "hi"
                  ? "कुबेरनेट्स और एडब्ल्यूएस क्लाउड प्रबंधन और सिस्टम की निरंतर सुरक्षा।"
                  : "Lead cloud infrastructure, Kubernetes clusters, and automated CI/CD for enterprise clients."}
              </p>
            </div>
            <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-between">
              <span className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>{language === "ar" ? "أعلى من قيمتك الحالية (+15%)" : language === "hi" ? "वर्तमान से 15% अधिक" : "Above Benchmark (+15%)"}</span>
              </span>
              <Link to={ROUTES.CANDIDATE.JOBS}>
                <Button size="sm" className="rounded-xl bg-primary hover:bg-primary/90 text-white font-bold text-xs h-8 px-4">
                  {language === "ar" ? "تقديم الآن" : language === "hi" ? "आवेदन करें" : "Apply"}
                </Button>
              </Link>
            </div>
          </div>

        </div>
      </GlassCard>
        </>
      )}

      {/* AI Faeda Profile Analyzer & Optimizer Modal */}
      <FaedaProfileOptimizerModal
        isOpen={isOptimizerModalOpen}
        onClose={() => setIsOptimizerModalOpen(false)}
        initialData={{
          candidate_name: (candidate as any)?.fullname || candidate?.name || "",
          role: specializationName || (candidate as any)?.preferred_field_of_work || "Full Stack Developer",
          headline: candidate?.about ? candidate.about.slice(0, 100) : (candidate?.headline || ""),
          about: candidate?.about || "",
          skills: (candidate as any)?.skills || ["React", "TypeScript", "Node.js", "Python", "Docker"],
          experienceYears: typeof (candidate as any)?.years_of_skills === "number" ? (candidate as any).years_of_skills : simExpYears,
          location: (candidate as any)?.city ? `${(candidate as any).city}, Saudi Arabia` : (candidate?.location || candidate?.country || "Riyadh, Saudi Arabia"),
          education: (candidate as any)?.educational_qualification || "",
          projects_count: ((candidate as any)?.projects || []).length,
          certifications_count: ((candidate as any)?.certifications_list || []).length,
        }}
      />
      {/* Sample Notice & Continue Your Journey (PDF p.26 / Screen 22) */}
      <p className="text-[11px] text-[#A9BCDC] text-start">
        {language === "ar"
          ? "التقدير استرشادي ويعتمد على ما تدخله وإثباتاتك، وليس عرضاً وظيفياً ولا التزاماً بأي مبلغ. الأسماء والأرقام أمثلة للعرض."
          : "Estimates are illustrative based on your inputs and proofs, not a job offer or salary guarantee."}
      </p>
      <ContinueJourneyStrip
        items={[
          {
            title: language === "ar" ? "الخبرات والمشاريع" : "Career Path & Experience",
            description: language === "ar" ? "الخبرات والمشاريع: الجهة والمسمى والتدرج الوظيفي وما تراه الشركة" : "Chronological career timeline & verification",
            to: "/candidate/experience",
          },
          {
            title: language === "ar" ? "الباقات والدفع" : "Plans & Payment",
            description: language === "ar" ? "الباقات والدفع ثلاث باقات وطرق دفع وملخص الطلب" : "Choose a plan with transparent pricing",
            to: "/plans",
            accent: "sky",
          },
          {
            title: language === "ar" ? "تقاريري" : "My Reports",
            description: language === "ar" ? "أداء ملفك وفريقك وحملاتك وقيمتك السوقية في مكان واحد" : "Analytics & PDF exports",
            to: "/candidate/reports",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
