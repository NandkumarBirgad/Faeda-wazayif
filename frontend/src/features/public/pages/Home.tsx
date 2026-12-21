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
import { useState } from "react"
import { Link } from "react-router-dom"
import {
  Users,
  TrendingUp,
  Megaphone,
  Video,
  Briefcase,
  GraduationCap,
  Building2,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { EditableRegion } from "@/components/shared/EditableRegion"
import { useSitePreviewStore } from "@/store/sitePreview.store"
import { useEcosystemStore } from "@/store/ecosystem.store"
import {
  FaedaCard,
  FaedaStatusBadge,
  FaedaSectionTitle,
} from "@/components/ui/faeda-system"

type PersonaTab = "candidates" | "companies" | "universities"

export function Home() {
  const { language, isRTL } = useTranslation()
  const [activePersona, setActivePersona] = useState<PersonaTab>("candidates")
  const getCopy = useSitePreviewStore((s) => s.getCopy)
  const setManualPillar = useEcosystemStore((s) => s.setManualPillar)

  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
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
      <BackPageWatermark />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 space-y-10 relative z-10">
        {/* ── Hero Section matching PDF Page 18 ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center py-2">
          <div className="lg:col-span-6 space-y-5 text-start">
            <EditableRegion
              pageKey="home"
              sectionKey="hero_badge"
              label="شارة القسم الرئيسي"
              valueAr={heroBadgeText}
              valueEn="Professional Network for Teams, Companies & Universities"
            >
              <FaedaStatusBadge tone="primary" className="px-3.5 py-1 text-xs">
                {heroBadgeText}
              </FaedaStatusBadge>
            </EditableRegion>

            <h1 className="text-3xl sm:text-5xl font-black text-white leading-[1.28] tracking-tight">
              {L("تُقدَّر قيمتك", "Discover Your Worth")}{" "}
              <span className="text-[var(--faeda-brand-soft)]">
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
              </Link>
              <Link
                to={ROUTES.CANDIDATE.MARKET_VALUE}
                className="px-6 py-2.5 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface)] hover:border-[var(--faeda-stroke-strong)] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
              >
                <span>{L("احسب قيمتك السوقية", "Calculate Market Value")}</span>
              </Link>
            </div>
          </div>

          {/* Glowing Emblem Hub + 4 Orbiting Feature Chips */}
          <div className="lg:col-span-6 relative flex items-center justify-center py-6 sm:py-8">
            <div className="relative w-full max-w-[440px] h-[275px] sm:h-[305px] flex items-center justify-center">
              <div className="absolute inset-6 rounded-full border border-[var(--faeda-stroke)]/60" />
              <div className="absolute inset-14 rounded-full border border-[var(--faeda-brand)]/25" />

              {/* Top Right / Start Floating Badge */}
              <Link
                to={ROUTES.TEAMS.LIST}
                className="absolute top-1 start-10 sm:start-20 faeda-card px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:border-[var(--faeda-stroke-strong)] transition-all"
              >
                <Users className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("فريق متكامل", "Integrated Team")}</span>
              </Link>

              {/* Top Left / End Floating Badge */}
              <Link
                to={ROUTES.CANDIDATE.MARKET_VALUE}
                className="absolute top-6 end-0 sm:end-4 faeda-card px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:border-[var(--faeda-stroke-strong)] transition-all"
              >
                <TrendingUp className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("القيمة السوقية", "Market Value")}</span>
              </Link>

              {/* Center Official White Logo Card */}
              <div className="relative z-10 p-1 rounded-[26px] shadow-[0_0_65px_rgba(47,107,240,0.38)]">
                <FaedaBrandMark className="px-8 py-6 rounded-[24px]" />
              </div>

              {/* Bottom Start Floating Badge */}
              <Link
                to="/meeting"
                className="absolute bottom-4 start-8 sm:start-16 faeda-card px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:border-[var(--faeda-stroke-strong)] transition-all"
              >
                <Video className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("مقابلة مباشرة", "Live Interview")}</span>
              </Link>

              {/* Bottom End Floating Badge */}
              <Link
                to={ROUTES.POSTS.LIST}
                className="absolute bottom-8 end-2 sm:end-6 faeda-card px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:border-[var(--faeda-stroke-strong)] transition-all"
              >
                <Megaphone className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("حملة إعلانية", "Ad Campaign")}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── 3-Role Perspective Card & Switcher (Right-aligned tabs in RTL matching PDF Page 18) ── */}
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
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    active
                      ? "bg-[#2F6BF0] text-white border border-[#5B8DEF]/50 shadow-lg shadow-[#2F6BF0]/30"
                      : "bg-[var(--faeda-surface-sub)] border border-[var(--faeda-stroke)] text-[var(--faeda-ink-soft)] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {personaCards.map((card, i) => {
              const Icon = card.icon
              return (
                <Link
                  key={i}
                  to={card.to}
                  className="rounded-2xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/85 p-5 flex items-start gap-3.5 hover:border-[var(--faeda-stroke-strong)] transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-[var(--faeda-surface)] border border-[var(--faeda-stroke)] flex items-center justify-center text-[var(--faeda-brand-soft)] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 text-start">
                    <h3 className="text-sm font-extrabold text-white">{card.title}</h3>
                    <p className="text-xs text-[var(--faeda-ink-muted)] leading-relaxed">{card.desc}</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </FaedaCard>

        {/* ── How the Platform Works (4 Numbered Steps matching PDF Page 18) ── */}
        <section className="space-y-4">
          <FaedaSectionTitle title={L("كيف تعمل المنصة", "How Faeda Works")} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {platformSteps.map((step) => (
              <FaedaCard key={step.num} className="p-5 text-center space-y-3 hover:border-[var(--faeda-stroke-strong)]">
                <div className="w-9 h-9 rounded-full bg-[var(--faeda-brand)] text-white font-extrabold text-sm flex items-center justify-center mx-auto shadow-[var(--faeda-shadow-glow)]">
                  {step.num}
                </div>
                <h3 className="text-sm font-extrabold text-white">{step.title}</h3>
                <p className="text-xs text-[var(--faeda-ink-muted)]">{step.desc}</p>
              </FaedaCard>
            ))}
          </div>
        </section>

        {/* ── Bottom Gradient CTA Banner matching PDF Page 18 ── */}
        <section className="rounded-3xl bg-gradient-to-l from-[#1C4AC6] via-[#265DE0] to-[#3B7BFA] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[var(--faeda-shadow-glow)]">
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
            className="px-6 py-2.5 rounded-xl bg-white hover:bg-white/90 text-[#061329] text-xs sm:text-sm font-extrabold whitespace-nowrap shadow-lg transition-all"
          >
            {L("أنشئ فريقك", "Create Your Team")}
          </Link>
        </section>

        <p className="text-[11px] text-[var(--faeda-ink-muted)] text-start">
          {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
        </p>
      </div>
    </div>
  )
}
