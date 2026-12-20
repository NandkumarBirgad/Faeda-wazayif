/**
 * features/public/pages/Home.tsx
 *
 * Matches PDF Page 18 — Faeda Ecosystem Welcome & Professional Network Hero:
 * - Hero with white-card "وظائف فائدة" emblem & 4 orbiting interactive badges
 * - 3-role interactive perspective tabs (الباحثون عن عمل | الشركات | الجهات التعليمية)
 * - 4-step "كيف تعمل المنصة" journey grid
 * - Bottom "ابدأ ببناء فريقك اليوم" CTA banner
 */
import { useState } from "react"
import { Link } from "react-router-dom"
import {
  Users,
  TrendingUp,
  Video,
  Megaphone,
  Briefcase,
  Building2,
  GraduationCap,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { FaedaCard, FaedaSectionTitle, FaedaStatusBadge } from "@/components/ui/faeda-system"

export function Home() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const [activePersona, setActivePersona] = useState<"candidates" | "companies" | "universities">("candidates")

  const personaCards = {
    candidates: [
      {
        title: L("كوّن فريقك وتقدّم كفريق", "Form Your Team & Apply Together"),
        desc: L("اجمع زملاءك وتقدموا للوظائف معاً أو بجزء من الفريق.", "Unite teammates and apply together or as partial squads."),
        icon: Users,
      },
      {
        title: L("اعرف قيمتك السوقية", "Know Your Market Value"),
        desc: L("تقدير مبني على المؤهل والخبرة والمشاريع والموقع.", "Compensation benchmark based on degree, experience, and location."),
        icon: TrendingUp,
      },
      {
        title: L("عرّف الشركات بعلامتك", "Promote Your Personal Brand"),
        desc: L("أطلق حملة عامة أو مخصصة تعرض خدماتك على الشركات.", "Launch targeted visibility campaigns directly to hiring employers."),
        icon: Megaphone,
      },
    ],
    companies: [
      {
        title: L("استقطاب فريق كامل أو أعضاء محددين", "Hire Full Squads or Key Members"),
        desc: L("تصفح هياكل الفرق وأعمالها المشتركة وقدّم عروض الاستقطاب بضغطة واحدة.", "Inspect team org trees and hire complete squads with one offer."),
        icon: Users,
      },
      {
        title: L("نشر وظائف جماعية متكاملة", "Publish Multi-Role Team Openings"),
        desc: L("حدّد المناصب المطلوبة وطريقة القبول (فريق كامل / جزء / فرد).", "Specify roles and flexible acceptance criteria for teams or individuals."),
        icon: Briefcase,
      },
      {
        title: L("مقابلات موحدة وعرض أعمال مباشر", "Unified Live Interviews & Portfolio Stage"),
        desc: L("أجرِ المقابلات عبر غرفة المنصة مع لجنة التقييم ومحضر معتمد.", "Conduct committee interviews directly on-site with live 5-project scoring."),
        icon: Video,
      },
    ],
    universities: [
      {
        title: L("لوحة أين يعمل خريجوك اليوم؟", "Graduate Placement Observatory"),
        desc: L("تتبع توظيف الخريجين بحسب التخصص والدفعة والقطاع والشركة.", "Track alumni placements by major, cohort, sector, and employer."),
        icon: GraduationCap,
      },
      {
        title: L("إشراف التدريب التعاوني والتقارير", "Co-op Training Supervision & Hours"),
        desc: L("اعتماد التقارير الأسبوعية ومتابعة ساعات الحضور وتقييم جهات التدريب.", "Review weekly trainee reports, attendance hours, and supervisor visits."),
        icon: Building2,
      },
      {
        title: L("ابتكارات جامعتك أمام الشركات", "Student Innovations Marketplace"),
        desc: L("اعرض مشاريع التخرج والنماذج الأولية للتبني والشراكات الصناعية.", "Showcase ready-to-adopt student innovations directly to hiring partners."),
        icon: Megaphone,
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
    <div className="min-h-screen relative overflow-x-hidden pb-16" dir={isRTL ? "rtl" : "ltr"}>
      <BackPageWatermark />

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 space-y-12 relative z-10">
        {/* ── Hero Section matching PDF Page 18 ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center py-4">
          <div className="lg:col-span-6 space-y-5 text-start">
            <FaedaStatusBadge tone="primary" className="px-3.5 py-1 text-xs">
              {L("شبكة مهنية للفرق والشركات والجهات التعليمية", "Professional Network for Teams, Companies & Universities")}
            </FaedaStatusBadge>

            <h1 className="text-3xl sm:text-5xl font-black text-white leading-[1.25] tracking-tight">
              {L("تُقدَّر قيمتك", "Discover Your Worth")}{" "}
              <span className="text-[var(--faeda-brand-soft)]">
                {L("وقيمة فريقك", "& Your Team's Value")}
              </span>
              <br />
              {L("في سوق العمل", "In Today's Job Market")}
            </h1>

            <p className="text-sm sm:text-base text-[var(--faeda-ink-muted)] leading-relaxed max-w-xl">
              {L(
                "كوّن فريقك، اعرف قيمتك السوقية، وتواصل مع الشركات والجهات التعليمية عبر بريد ومقابلات ودردشة داخل منصة واحدة.",
                "Build your team, benchmark your market value, and collaborate with employers and universities through mail, live video interviews, and chat on one platform."
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/candidate/teams/create"
                className="faeda-btn-primary px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold inline-flex items-center gap-2"
              >
                <Users className="w-4 h-4" />
                <span>{L("أنشئ فريقك", "Create Your Team")}</span>
              </Link>
              <Link
                to={ROUTES.CANDIDATE.MARKET_VALUE}
                className="px-6 py-3 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface)] hover:border-[var(--faeda-stroke-strong)] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
              >
                <TrendingUp className="w-4 h-4 text-[var(--faeda-brand-soft)]" />
                <span>{L("احسب قيمتك السوقية", "Calculate Market Value")}</span>
              </Link>
              <Link
                to={ROUTES.JOBS.LIST}
                className="px-5 py-3 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] hover:border-[var(--faeda-stroke-strong)] text-[var(--faeda-ink-soft)] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all"
              >
                <Briefcase className="w-4 h-4 text-[var(--faeda-brand-soft)]" />
                <span>{L("تصفح الوظائف", "Browse Jobs")}</span>
              </Link>
            </div>
          </div>

          {/* Glowing Emblem Hub + 4 Orbiting Feature Chips */}
          <div className="lg:col-span-6 relative flex items-center justify-center py-8 sm:py-10">
            <div className="relative w-full max-w-[440px] h-[280px] sm:h-[310px] flex items-center justify-center">
              <div className="absolute inset-8 rounded-full border border-[var(--faeda-stroke)]/60" />
              <div className="absolute inset-16 rounded-full border border-[var(--faeda-brand)]/25" />

              {/* Top Right / Start Floating Badge */}
              <Link
                to={ROUTES.TEAMS.LIST}
                className="absolute top-2 start-4 sm:start-10 faeda-card px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:border-[var(--faeda-stroke-strong)] transition-all"
              >
                <Users className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("فريق متكامل", "Integrated Team")}</span>
              </Link>

              {/* Top End Floating Badge */}
              <Link
                to={ROUTES.CANDIDATE.MARKET_VALUE}
                className="absolute top-6 end-0 sm:end-2 faeda-card px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:border-[var(--faeda-stroke-strong)] transition-all"
              >
                <TrendingUp className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("القيمة السوقية", "Market Value")}</span>
              </Link>

              {/* Center Official White Logo Card */}
              <div className="relative z-10 p-1 rounded-[24px] shadow-[0_0_60px_rgba(47,107,240,0.35)]">
                <FaedaBrandMark className="px-7 py-5" />
              </div>

              {/* Bottom Start Floating Badge */}
              <Link
                to="/meeting/demo-room"
                className="absolute bottom-6 start-2 sm:start-6 faeda-card px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:border-[var(--faeda-stroke-strong)] transition-all"
              >
                <Video className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("مقابلة مباشرة", "Live Interview")}</span>
              </Link>

              {/* Bottom End Floating Badge */}
              <Link
                to={ROUTES.POSTS.LIST}
                className="absolute bottom-2 end-2 sm:end-8 faeda-card px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-white hover:border-[var(--faeda-stroke-strong)] transition-all"
              >
                <Megaphone className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
                <span>{L("حملة إعلانية", "Ad Campaign")}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ── 3-Role Perspective Card & Switcher ── */}
        <FaedaCard className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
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
                  onClick={() => setActivePersona(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    active
                      ? "bg-white text-[#061329] shadow-md"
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
                <div
                  key={i}
                  className="rounded-2xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/85 p-5 flex items-start gap-3.5 hover:border-[var(--faeda-stroke-strong)] transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-[var(--faeda-surface)] border border-[var(--faeda-stroke)] flex items-center justify-center text-[var(--faeda-brand-soft)] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-white">{card.title}</h3>
                    <p className="text-xs text-[var(--faeda-ink-muted)] leading-relaxed">{card.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </FaedaCard>

        {/* ── How the Platform Works (4 Numbered Steps) ── */}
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

        {/* ── Bottom Gradient CTA Banner ── */}
        <section className="rounded-3xl bg-gradient-to-l from-[#1C4AC6] via-[#265DE0] to-[#3B7BFA] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[var(--faeda-shadow-glow)]">
          <div className="text-center sm:text-start space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {L("ابدأ ببناء فريقك اليوم", "Start Building Your Team Today")}
            </h2>
            <p className="text-xs sm:text-sm text-white/85">
              {L("أنشئ فريقاً وانشر أعمالكم أمام الشركات.", "Form a team and showcase your projects directly to verified employers.")}
            </p>
          </div>
          <Link
            to="/candidate/teams/create"
            className="px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs sm:text-sm font-extrabold whitespace-nowrap transition-all"
          >
            {L("أنشئ فريقك", "Create Your Team")}
          </Link>
        </section>
      </div>
    </div>
  )
}
