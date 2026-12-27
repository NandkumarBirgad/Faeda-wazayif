/**
 * features/public/pages/Home.tsx
 *
 * Landing Page matching PDF Page 18 ("الصفحة الرئيسية") pixel-for-pixel:
 * - Centered BackPageWatermark behind Midnight Navy canvas
 * - Hero: Badge + Bilingual Title + Subtitle + 2 CTAs (أنشئ فريقك / احسب قيمتك السوقية) + Orbiting Emblem Diagram
 * - Right-aligned 3-Role Perspective Switcher (الباحثون عن عمل | الشركات | الجهات التعليمية) + 3 interactive sub-cards
 * - "كيف تعمل المنصة" 4 numbered steps
 * - Bottom Cobalt Gradient CTA Banner ("ابدأ ببناء فريقك اليوم") + Sample Notice
 */
import { useState, useEffect, useRef, useMemo } from "react"
import { Link } from "react-router-dom"
import { motion, AnimatePresence, useInView, useScroll, useSpring } from "motion/react"
import {
  Users,
  TrendingUp,
  Megaphone,
  Video,
  Briefcase,
  GraduationCap,
  Building2,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Award,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { EditableRegion } from "@/components/shared/EditableRegion"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { useSitePreviewStore } from "@/store/sitePreview.store"
import { useEcosystemStore } from "@/store/ecosystem.store"
import { portalService } from "@/shared/services/portal.service"
import {
  FaedaCard,
  FaedaStatusBadge,
  FaedaSectionTitle,
} from "@/components/ui/faeda-system"

type PersonaTab = "candidates" | "companies" | "universities"

function AnimatedCounter({ target, suffix = "", duration = 1200 }: { target: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const [value, setValue] = useState(0)

  useEffect(() => {
    if (!inView) return
    let start: number | null = null
    let frame = 0
    const tick = (ts: number) => {
      if (start === null) start = ts
      const progress = Math.min(1, (ts - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(target * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, target, duration])

  return (
    <span ref={ref}>
      {value.toLocaleString()}
      {suffix}
    </span>
  )
}

const MINI_ESTIMATOR_DOMAINS = [
  { id: "software", ar: "هندسة البرمجيات", en: "Software Eng", baseSar: 11000, perYear: 1650 },
  { id: "ai", ar: "الذكاء الاصطناعي والبيانات", en: "AI & Data", baseSar: 13000, perYear: 1950 },
  { id: "cyber", ar: "الأمن السيبراني", en: "Cybersecurity", baseSar: 12500, perYear: 1850 },
  { id: "product", ar: "إدارة المنتج وتجربة المستخدم", en: "Product & UX", baseSar: 10500, perYear: 1500 },
  { id: "finance", ar: "المالية والمحاسبة", en: "Finance", baseSar: 9500, perYear: 1350 },
]

export function Home() {
  const { language, isRTL } = useTranslation()
  const [activePersona, setActivePersona] = useState<PersonaTab>("candidates")
  const [estDomainId, setEstDomainId] = useState("software")
  const [estYears, setEstYears] = useState(4)
  const [estCerts, setEstCerts] = useState(true)
  const [serverEstimate, setServerEstimate] = useState<{
    low: number
    high: number
    annualK: number
    percentile: number
  } | null>(null)
  const getCopy = useSitePreviewStore((s) => s.getCopy)
  const setManualPillar = useEcosystemStore((s) => s.setManualPillar)
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 })

  const liveEstimate = useMemo(() => {
    const dom = MINI_ESTIMATOR_DOMAINS.find((d) => d.id === estDomainId) || MINI_ESTIMATOR_DOMAINS[0]
    const certBoost = estCerts ? 1.16 : 1
    const mid = Math.round((dom.baseSar + estYears * dom.perYear) * certBoost)
    const low = Math.round(mid * 0.88 / 500) * 500
    const high = Math.round(mid * 1.12 / 500) * 500
    const percentile = Math.min(96, Math.round(40 + estYears * 3.2 + (estCerts ? 12 : 0)))
    return serverEstimate || { low, high, annualK: Math.round((mid * 12) / 1000), percentile }
  }, [estDomainId, estYears, estCerts, serverEstimate])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      portalService
        .estimateMarketValue({ domain: estDomainId, years_exp: estYears, has_certs: estCerts })
        .then((est) => {
          if (est) {
            setServerEstimate({
              low: est.monthly_low,
              high: est.monthly_high,
              annualK: est.annual_k,
              percentile: est.percentile,
            })
          }
        })
        .catch(() => setServerEstimate(null))
    }, 180)
    return () => window.clearTimeout(timer)
  }, [estDomainId, estYears, estCerts])

  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const livePulseItems = [
    L("تم تكوين فريق تطوير ويب جديد · الرياض", "New web dev squad formed · Riyadh"),
    L("توثيق مهندس أمن سيبراني بمستوى A+", "Cybersecurity engineer verified at A+"),
    L("اعتماد تقرير تدريب تعاوني · كلية الحاسب", "Co-op report approved · CS College"),
    L("مقابلة جماعية مباشرة مجدولة · 4 مشاركين", "Live panel interview scheduled · 4 attendees"),
    L("إدراج ابتكار طلابي جاهز للتبني", "New student innovation ready for adoption"),
    L("عرض استقطاب جديد لفريق تصميم UX", "New team offer sent to UX Design squad"),
  ]
  const heroBadgeText = getCopy("home", "hero_badge", "شبكة مهنية للفرق والشركات والجهات التعليمية", "Professional Network for Teams, Companies & Universities", language)
  const heroSubtitleText = getCopy("home", "hero_subtitle", "كوّن فريقك، اعرف قيمتك السوقية، وتواصل مع الشركات والجهات التعليمية عبر بريد ومقابلات ودردشة داخل منصة واحدة.", "Build your team, benchmark your market value, and collaborate with employers and universities through mail, live video interviews, and chat on one platform.", language)
  const ctaBannerTitle = getCopy("home", "cta_banner_title", "ابدأ ببناء فريقك اليوم", "Start Building Your Team Today", language)
  const ctaBannerSub = getCopy("home", "cta_banner_sub", "أنشئ فريقاً وانشر أعمالكم أمام الشركات.", "Form a team and showcase your projects directly to verified employers.", language)

  const personaCards = {
    candidates: [
      {
        title: L("كوّن فريقك وتقدّم كفريق", "Form Your Team & Apply Together"),
        desc: L("اجمع زملاءك وتقدموا للوظائف معاً أو بجزء من الفريق.", "Unite specialists and apply to team or solo opportunities seamlessly."),
        icon: Users,
        to: "/candidate/teams/create",
      },
      {
        title: L("اعرف قيمتك السوقية", "Discover Your Market Value"),
        desc: L("تقدير مبني على المؤهل والخبرة والمشاريع والموقع.", "Salary estimate calculated from qualifications, projects, and location."),
        icon: TrendingUp,
        to: ROUTES.CANDIDATE.MARKET_VALUE,
      },
      {
        title: L("عرّف الشركات بعلامتك", "Promote Your Brand to Companies"),
        desc: L("أطلق حملة عامة أو مخصصة تعرض خدماتك على الشركات.", "Launch targeted visibility campaigns showcasing your expertise."),
        icon: Megaphone,
        to: ROUTES.CANDIDATE.CAMPAIGNS,
      },
    ],
    companies: [
      {
        title: L("استقطب فرقاً متكاملة أو أعضاء", "Hire Whole Squads or Key Talent"),
        desc: L("تعاقد مع فريق جاهز للعمل معاً أو اختر أفراداً محددين بالمهارة.", "Recruit cohesive pre-formed squads or select individual members."),
        icon: Users,
        to: ROUTES.COMPANY.TEAMS,
      },
      {
        title: L("نشر وظائف متعددة المناصب", "Publish Multi-Role Team Jobs"),
        desc: L("حدّد المناصب المطلوبة وطريقة القبول (فريق كامل / جزء / فرد).", "Specify roles and flexible acceptance criteria for teams or individuals."),
        icon: Briefcase,
        to: "/company/jobs/publish-team",
      },
      {
        title: L("مقابلات موحدة وعرض أعمال مباشر", "Unified Live Interviews & Portfolio Stage"),
        desc: L("أجرِ المقابلات عبر غرفة المنصة مع لجنة التقييم ومحضر معتمد.", "Conduct committee interviews directly on-site with live 5-project scoring."),
        icon: Video,
        to: "/company/interviews",
      },
    ],
    universities: [
      {
        title: L("لوحة أين يعمل خريجوك اليوم؟", "Graduate Placement Observatory"),
        desc: L("تتبع توظيف الخريجين بحسب التخصص والدفعة والقطاع والشركة.", "Track alumni placements by major, cohort, sector, and employer."),
        icon: GraduationCap,
        to: ROUTES.UNIVERSITY.DASHBOARD,
      },
      {
        title: L("إشراف التدريب التعاوني والتقارير", "Co-op Training Supervision & Hours"),
        desc: L("اعتماد التقارير الأسبوعية ومتابعة ساعات الحضور وتقييم جهات التدريب.", "Review weekly trainee reports, attendance hours, and supervisor visits."),
        icon: Building2,
        to: ROUTES.UNIVERSITY.COOP,
      },
      {
        title: L("ابتكارات جامعتك أمام الشركات", "Student Innovations Marketplace"),
        desc: L("اعرض مشاريع التخرج والنماذج الأولية للتبني والشراكات الصناعية.", "Showcase ready-to-adopt student innovations directly to hiring partners."),
        icon: Megaphone,
        to: ROUTES.UNIVERSITY.INCUBATOR,
      },
    ],
  }[activePersona]

  const platformSteps = [
    { num: 1, title: L("كوّن فريقك", "Build Your Team"), desc: L("أنشئ فريقاً وحدّد الأدوار.", "Create a team and assign member roles.") },
    { num: 2, title: L("اعرف قيمتك", "Measure Market Value"), desc: L("احسب القيمة السوقية للفرد والفريق.", "Calculate individual & combined team value.") },
    { num: 3, title: L("تواصل وقابل", "Connect & Interview"), desc: L("بريد ودردشة ومقابلة مباشرة.", "Official mail, live chat, and video interviews.") },
    { num: 4, title: L("انطلق بحملتك", "Launch Your Campaign"), desc: L("عرّف بعلامتك أو أعلن عن وظيفتك.", "Promote your brand or job opportunity.") },
  ]

  return (
    <div className="min-h-screen relative overflow-x-hidden pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX, transformOrigin: isRTL ? "right" : "left" }}
        className="fixed top-0 inset-x-0 h-[3px] z-50 bg-gradient-to-r from-[#2F6BF0] via-[#38BDF8] to-emerald-400 shadow-[0_0_12px_rgba(56,189,248,0.65)] pointer-events-none"
      />
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-10 relative z-10">
        {/* ── Hero Section matching PDF Page 18 + Interactive Entrance ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center py-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 space-y-5 text-start"
          >
            <EditableRegion
              pageKey="home"
              sectionKey="hero_badge"
              label="شارة القسم الرئيسي"
              valueAr={heroBadgeText}
              valueEn="Professional Network for Teams, Companies & Universities"
            >
              <FaedaStatusBadge tone="primary" className="px-3.5 py-1 text-xs inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                {heroBadgeText}
              </FaedaStatusBadge>
            </EditableRegion>

            <h1 className="text-3xl sm:text-5xl font-black text-white leading-[1.28] tracking-tight">
              {L("تُقدَّر قيمتك", "Discover Your Worth")}{" "}
              <span className="bg-gradient-to-l from-[#8FB4FF] via-[#5B9BF8] to-[#38BDF8] bg-clip-text text-transparent">
                {L("وقيمة فريقك", "& Your Team's Value")}
              </span>
              <br />
              {L("في سوق العمل", "In Today's Job Market")}
            </h1>

            <EditableRegion
              pageKey="home"
              sectionKey="hero_subtitle"
              label="الوصف الرئيسي"
              valueAr={heroSubtitleText}
              valueEn="Build your team, benchmark your market value, and collaborate with employers and universities through mail, live video interviews, and chat on one platform."
            >
              <p className="text-sm sm:text-base text-[var(--faeda-ink-muted)] leading-relaxed max-w-xl">
                {heroSubtitleText}
              </p>
            </EditableRegion>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/candidate/teams/create"
                className="faeda-btn-primary px-6 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-lg shadow-[#2F6BF0]/30"
              >
                <span>{L("أنشئ فريقك", "Create Your Team")}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                to={ROUTES.CANDIDATE.MARKET_VALUE}
                className="px-6 py-2.5 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface)] hover:border-[var(--faeda-stroke-strong)] hover:-translate-y-0.5 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
              >
                <span>{L("احسب قيمتك السوقية", "Calculate Market Value")}</span>
              </Link>
            </div>
          </motion.div>

          {/* Glowing Emblem Hub + 4 Animated Orbiting Feature Chips */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 relative flex items-center justify-center py-6 sm:py-8"
          >
            <div className="relative w-full max-w-[440px] h-[275px] sm:h-[305px] flex items-center justify-center">
              <div className="absolute inset-6 rounded-full border border-[var(--faeda-stroke)]/60 faeda-pulse-ring" />
              <div className="absolute inset-14 rounded-full border border-[var(--faeda-brand)]/35 faeda-pulse-ring" style={{ animationDelay: "1.2s" }} />

              <Link
                to={ROUTES.TEAMS.LIST}
                className="absolute top-1 start-10 sm:start-20 faeda-card faeda-float px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:scale-105 transition-transform"
              >
                <Users className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("فريق متكامل", "Integrated Team")}</span>
              </Link>

              <Link
                to={ROUTES.CANDIDATE.MARKET_VALUE}
                className="absolute top-6 end-0 sm:end-4 faeda-card faeda-float-delayed px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:scale-105 transition-transform"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>{L("القيمة السوقية", "Market Value")}</span>
              </Link>

              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
                className="relative z-10 p-1 rounded-[26px] shadow-[0_0_75px_rgba(47,107,240,0.45)] cursor-pointer"
              >
                <FaedaBrandMark className="px-8 py-6 rounded-[24px]" />
              </motion.div>

              <Link
                to="/meeting"
                className="absolute bottom-4 start-8 sm:start-16 faeda-card faeda-float-delayed px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:scale-105 transition-transform"
              >
                <Video className="w-3.5 h-3.5 text-sky-400" />
                <span>{L("مقابلة مباشرة", "Live Interview")}</span>
              </Link>

              <Link
                to={ROUTES.POSTS.LIST}
                className="absolute bottom-8 end-2 sm:end-6 faeda-card faeda-float px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:scale-105 transition-transform"
              >
                <Megaphone className="w-3.5 h-3.5 text-amber-300" />
                <span>{L("حملة إعلانية", "Ad Campaign")}</span>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* ── Live Animated Ecosystem KPI Strip ── */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {[
            { label: L("كفاءة مسجلة", "Verified Talents"), target: 12450, suffix: "+", accent: "text-[#8FB4FF]" },
            { label: L("فريق مهني جاهز", "Ready Teams"), target: 640, suffix: "+", accent: "text-emerald-400" },
            { label: L("جهة وشركة شريكة", "Partner Companies"), target: 312, suffix: "+", accent: "text-sky-400" },
            { label: L("دقة مطابقة الفرص", "Avg. Match Score"), target: 94, suffix: "%", accent: "text-amber-300" },
          ].map((stat, idx) => (
            <div key={idx} className="faeda-card p-5 text-center space-y-1">
              <div className={`text-2xl sm:text-3xl font-black ${stat.accent}`}>
                <AnimatedCounter target={stat.target} suffix={stat.suffix} />
              </div>
              <div className="text-xs font-bold text-[var(--faeda-ink-muted)]">{stat.label}</div>
            </div>
          ))}
        </motion.section>

        {/* ── Live Ecosystem Activity Marquee (pauses on hover) ── */}
        <div
          dir="ltr"
          className="faeda-marquee-wrap faeda-card overflow-hidden py-3 px-4 border-[#1E3B75]/80"
        >
          <div className="faeda-marquee-track gap-6">
            {[...livePulseItems, ...livePulseItems].map((item, idx) => (
              <div
                key={idx}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#091936] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8] whitespace-nowrap"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Live Interactive Mini Market Value Simulator ── */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="faeda-card p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <FaedaSectionTitle title={L("جرّب حاسبة القيمة السوقية فوراً", "Try Live Market Value Preview")} />
              <p className="text-xs text-[var(--faeda-ink-muted)]">
                {L("حرّك المؤشر واختر تخصصك لترى النطاق التقديري مباشرة.", "Pick your specialty and slide experience to preview live SAR range.")}
              </p>
            </div>
            <Link
              to={ROUTES.CANDIDATE.MARKET_VALUE}
              className="px-4 py-2 rounded-xl bg-[var(--faeda-surface-sub)] border border-[var(--faeda-stroke)] hover:border-[var(--faeda-stroke-strong)] text-xs font-bold text-[#8FB4FF] inline-flex items-center gap-1.5 self-start transition-colors"
            >
              <span>{L("الحاسبة التفصيلية", "Full Calculator")}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap gap-2">
                {MINI_ESTIMATOR_DOMAINS.map((dom) => {
                  const active = estDomainId === dom.id
                  return (
                    <button
                      key={dom.id}
                      type="button"
                      onClick={() => setEstDomainId(dom.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? "bg-[#2F6BF0] border-[#2F6BF0] text-white shadow-lg shadow-[#2F6BF0]/30"
                          : "bg-[var(--faeda-surface-sub)] border-[var(--faeda-stroke)] text-[var(--faeda-ink-soft)] hover:text-white"
                      }`}
                    >
                      {language === "ar" ? dom.ar : dom.en}
                    </button>
                  )
                })}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[var(--faeda-ink-soft)]">{L("سنوات الخبرة", "Years of Experience")}</span>
                  <span className="text-[#8FB4FF] font-black">{estYears} {L("سنوات", "years")}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={estYears}
                  onChange={(e) => setEstYears(Number(e.target.value))}
                  className="w-full accent-[#2F6BF0] cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={() => setEstCerts((p) => !p)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                  estCerts
                    ? "bg-emerald-500/15 border-emerald-400/50 text-emerald-300"
                    : "bg-[var(--faeda-surface-sub)] border-[var(--faeda-stroke)] text-[var(--faeda-ink-muted)]"
                }`}
              >
                <Award className="w-4 h-4" />
                {L("شهادات مهنية موثقة (+16%)", "Verified Professional Certs (+16%)")}
              </button>
            </div>

            <div className="lg:col-span-5 faeda-card-sub p-6 text-center space-y-3 border-[#2F6BF0]/40">
              <div className="text-[11px] font-bold text-[#A9BCDC]">
                {L("النطاق الشهري التقديري", "Estimated Monthly Range")}
              </div>
              <motion.div
                key={`${liveEstimate.low}-${liveEstimate.high}`}
                initial={{ scale: 0.94, opacity: 0.6 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="text-2xl sm:text-3xl font-black text-white"
              >
                {liveEstimate.low.toLocaleString()} – {liveEstimate.high.toLocaleString()}{" "}
                <span className="text-sm text-[#8FB4FF]">{L("ر.س", "SAR")}</span>
              </motion.div>
              <div className="text-xs text-emerald-300 font-bold">
                ≈ {liveEstimate.annualK}K {L("ر.س سنوياً", "SAR / year")}
              </div>
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-[11px] text-[#A9BCDC]">
                  <span>{L("موقعك مقارنة بالسوق", "Market Percentile")}</span>
                  <span className="font-black text-white">{L("أعلى من", "Top")} {100 - liveEstimate.percentile}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#061329] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-[#2F6BF0]"
                    animate={{ width: `${liveEstimate.percentile}%` }}
                    transition={{ type: "spring", stiffness: 120, damping: 18 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </motion.section>

        {/* ── 3-Role Perspective Card & Animated Switcher ── */}
        <FaedaCard className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-start gap-2">
            {[
              { id: "candidates" as const, label: L("الباحثون عن عمل", "Job Seekers") },
              { id: "companies" as const, label: L("الشركات", "Companies") },
              { id: "universities" as const, label: L("الجهات التعليمية", "Universities") },
            ].map((tab) => {
              const active = activePersona === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActivePersona(tab.id)
                    setManualPillar(tab.id === "universities" ? "incubator" : tab.id === "companies" ? "seerat" : "wazayif")
                  }}
                  className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                    active ? "text-white" : "text-[var(--faeda-ink-soft)] hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="home-persona-pill"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-[#2F6BF0] border border-[#5B8DEF]/50 shadow-lg shadow-[#2F6BF0]/30"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePersona}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              {personaCards.map((card, i) => {
                const Icon = card.icon
                return (
                  <Link
                    key={i}
                    to={card.to}
                    className="rounded-2xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/85 p-5 flex items-start gap-3.5 hover:border-[var(--faeda-stroke-strong)] hover:-translate-y-1 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[var(--faeda-surface)] border border-[var(--faeda-stroke)] group-hover:border-[#2F6BF0] flex items-center justify-center text-[var(--faeda-brand-soft)] shrink-0 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 text-start">
                      <h3 className="text-sm font-extrabold text-white group-hover:text-[#8FB4FF] transition-colors">{card.title}</h3>
                      <p className="text-xs text-[var(--faeda-ink-muted)] leading-relaxed">{card.desc}</p>
                    </div>
                  </Link>
                )
              })}
            </motion.div>
          </AnimatePresence>
        </FaedaCard>

        {/* ── How the Platform Works (4 Numbered Steps with Scroll Reveal) ── */}
        <section className="space-y-4">
          <FaedaSectionTitle title={L("كيف تعمل المنصة", "How Faeda Works")} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {platformSteps.map((step, idx) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -4 }}
              >
                <FaedaCard className="p-5 h-full text-center space-y-3 hover:border-[var(--faeda-stroke-strong)]">
                  <div className="w-9 h-9 rounded-full bg-[var(--faeda-brand)] text-white font-extrabold text-sm flex items-center justify-center mx-auto shadow-[var(--faeda-shadow-glow)]">
                    {step.num}
                  </div>
                  <h3 className="text-sm font-extrabold text-white">{step.title}</h3>
                  <p className="text-xs text-[var(--faeda-ink-muted)]">{step.desc}</p>
                </FaedaCard>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── Bottom Gradient CTA Banner matching PDF Page 18 ── */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl bg-gradient-to-l from-[#1C4AC6] via-[#265DE0] to-[#3B7BFA] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[var(--faeda-shadow-glow)]"
        >
          <div className="text-center sm:text-start space-y-1">
            <EditableRegion
              pageKey="home"
              sectionKey="cta_banner_title"
              label="عنوان دعوة البناء"
              valueAr={ctaBannerTitle}
              valueEn="Start Building Your Team Today"
            >
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {ctaBannerTitle}
              </h2>
            </EditableRegion>
            <EditableRegion
              pageKey="home"
              sectionKey="cta_banner_sub"
              label="وصف دعوة البناء"
              valueAr={ctaBannerSub}
              valueEn="Form a team and showcase your projects directly to verified employers."
            >
              <p className="text-xs sm:text-sm text-white/90">
                {ctaBannerSub}
              </p>
            </EditableRegion>
          </div>
          <Link
            to="/candidate/teams/create"
            className="px-6 py-2.5 rounded-xl bg-white hover:bg-white/90 hover:-translate-y-0.5 text-[#061329] text-xs sm:text-sm font-extrabold whitespace-nowrap shadow-lg transition-all"
          >
            {L("أنشئ فريقك", "Create Your Team")}
          </Link>
        </motion.section>

        <p className="text-[11px] text-[var(--faeda-ink-muted)] text-start">
          {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
        </p>

        {/* ── Continue Your Journey (PDF p.14 / Screen 10) ── */}
        <ContinueJourneyStrip
          items={[
            {
              title: L("لوحتي · باحث عن عمل", "My Dashboard · Job Seeker"),
              description: L("لوحة الباحث عن عمل", "Job seeker command center"),
              to: ROUTES.CANDIDATE.DASHBOARD,
            },
            {
              title: L("لوحة الشركة", "Company Dashboard"),
              description: L("لوحة الشركة", "Hiring & teams hub"),
              to: ROUTES.COMPANY.DASHBOARD,
              accent: "sky",
            },
            {
              title: L("تقاريري", "My Reports"),
              description: L("تقارير المستخدم", "Analytics & PDF exports"),
              to: "/candidate/reports",
              accent: "emerald",
            },
          ]}
        />
      </div>
    </div>
  )
}
