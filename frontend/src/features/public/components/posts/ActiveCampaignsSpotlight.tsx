/**
 * features/public/components/posts/ActiveCampaignsSpotlight.tsx
 *
 * Dedicated Hero Showcase for Enterprise Opportunity Campaigns, Hackathons,
 * and Seed Incubator Bounties. Replaces generic LinkedIn copy feeds with an
 * authentic, high-impact Saudi Vision 2030 opportunity hub.
 */
import { useState } from "react"
import { useTranslation } from "@/i18n"
import {
  Sparkles,
  Building2,
  Clock,
  Users,
  ChevronRight,
  ChevronLeft,
  PlusCircle,
  Award,
  Zap,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface ActiveCampaign {
  id: string
  title_ar: string
  title_en: string
  sponsor_ar: string
  sponsor_en: string
  sponsor_tier: "tier_1" | "growth" | "university"
  bounty_sar: string
  days_left: number
  participants_count: number
  tags: string[]
  description_ar: string
  description_en: string
  gradient: string
  badge_color: string
}

const FEATURED_CAMPAIGNS: ActiveCampaign[] = [
  {
    id: "camp-aramco-ai",
    title_ar: "ماراثون تسريع حلول الذكاء الاصطناعي التوليدي 2026",
    title_en: "Aramco Digital Generative AI Acceleration Sprint 2026",
    sponsor_ar: "أرامكو الرقمية (Aramco Digital)",
    sponsor_en: "Aramco Digital Solutions",
    sponsor_tier: "tier_1",
    bounty_sar: "85,000 SAR",
    days_left: 12,
    participants_count: 48,
    tags: ["ذكاء اصطناعي", "LLMs", "حوسبة سحابية", "رؤية 2030"],
    description_ar: "حملة مؤسسية لاستقطاب الكفاءات والفرق البرمجية لتطوير نماذج ذكاء اصطناعي محلية للقطاع الصناعي.",
    description_en: "Enterprise challenge inviting top engineering squads to build sovereign industrial AI models.",
    gradient: "from-emerald-950/80 via-slate-900 to-indigo-950/50",
    badge_color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  },
  {
    id: "camp-stc-cyber",
    title_ar: "تحدي الدفاع السيبراني وهندسة الثقة الصفرية (Zero Trust)",
    title_en: "STC Cyber Defense & Threat Intelligence Challenge",
    sponsor_ar: "إس تي سي حلول (STC Solutions)",
    sponsor_en: "STC Solutions",
    sponsor_tier: "tier_1",
    bounty_sar: "60,000 SAR",
    days_left: 18,
    participants_count: 32,
    tags: ["أمن سيبراني", "Zero Trust", "امتثال سدايا"],
    description_ar: "بناء أنظمة مراقبة واكتشاف التهديدات السيبرانية الاستباقية للبنى التحتية الحيوية بالمملكة.",
    description_en: "Proactive threat intelligence and zero-trust perimeter engineering challenge for national assets.",
    gradient: "from-indigo-950/80 via-slate-900 to-purple-950/50",
    badge_color: "bg-indigo-500/20 text-indigo-300 border-indigo-500/40",
  },
  {
    id: "camp-ksu-incubator",
    title_ar: "صندوق دعم المشاريع الريادية وحاضنات التخرج الجامعية",
    title_en: "King Saud University Incubator Venture Seed Fund",
    sponsor_ar: "جامعة الملك سعود ومسرعة سدايا",
    sponsor_en: "King Saud University & SDAIA Accelerator",
    sponsor_tier: "university",
    bounty_sar: "120,000 SAR",
    days_left: 25,
    participants_count: 24,
    tags: ["حاضنة أعمال", "مشاريع تخرج", "تمويل أولي"],
    description_ar: "منح تمويلية واحتضان رسمي لمشاريع تخرج طلاب هندسة البرمجيات والذكاء الاصطناعي لتحويلها لشركات واعدة.",
    description_en: "Seed capital and incubator acceleration for high-potential graduate engineering capstone startups.",
    gradient: "from-amber-950/80 via-slate-900 to-emerald-950/50",
    badge_color: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  },
]

interface ActiveCampaignsSpotlightProps {
  onOpenCreateCampaign: () => void
  onSelectCampaignTag: (tag: string) => void
}

export function ActiveCampaignsSpotlight({
  onOpenCreateCampaign,
  onSelectCampaignTag,
}: ActiveCampaignsSpotlightProps) {
  const { language, isRTL } = useTranslation()
  const [activeIndex, setActiveIndex] = useState(0)

  const current = FEATURED_CAMPAIGNS[activeIndex]
  const ChevronPrev = isRTL ? ChevronRight : ChevronLeft
  const ChevronNext = isRTL ? ChevronLeft : ChevronRight

  return (
    <div className="rounded-3xl bg-gradient-to-b from-white/10 to-white/5 border border-white/10 p-5 sm:p-6 backdrop-blur-2xl shadow-2xl relative overflow-hidden space-y-5">
      {/* Ambient background glows */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* ── Section Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4 relative z-10">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>
              {language === "ar"
                ? "حملات الفرص والابتكار المؤسسي"
                : "Active Opportunity & Innovation Campaigns"}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black font-heading text-white tracking-tight">
            {language === "ar"
              ? "مبادرات التوظيف والتحديات التقنية الكبرى"
              : "Enterprise Recruitment Drives & Tech Bounties"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {language === "ar"
              ? "فرص موثقة مدعومة من كبرى الشركات الوطنية؛ ليست منشورات عشوائية، بل حملات ذات ميزانيات وتأثير حقيقي."
              : "Direct enterprise challenges with verified budgets and market-moving impact — not generic social posts."}
          </p>
        </div>

        {/* Action Button: Create Campaign */}
        <Button
          onClick={onOpenCreateCampaign}
          className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-2xl shadow-lg shadow-emerald-500/25 border border-emerald-400/30 gap-2 shrink-0 transition-transform active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>
            {language === "ar"
              ? "إطلاق حملة مشاريع / توظيف"
              : "Launch an Opportunity Campaign"}
          </span>
        </Button>
      </div>

      {/* ── Active Featured Campaign Hero Card ── */}
      <div
        className={`rounded-2xl p-5 sm:p-6 bg-gradient-to-br ${current.gradient} border border-white/15 relative z-10 transition-all duration-300 shadow-xl`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            {/* Badges Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-extrabold border uppercase tracking-wider flex items-center gap-1.5 ${current.badge_color}`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>
                  {current.sponsor_tier === "tier_1"
                    ? language === "ar"
                      ? "جهة وطنية رائدة (Tier-1 Champion)"
                      : "Tier-1 National Champion"
                    : language === "ar"
                    ? "حاضنة أكاديمية معتمدة"
                    : "University Incubator"}
                </span>
              </span>

              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 text-white border border-white/15 flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-400" />
                <span>
                  {language === "ar"
                    ? `متبقي ${current.days_left} يوماً`
                    : `${current.days_left} Days Left`}
                </span>
              </span>

              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 text-white border border-white/15 flex items-center gap-1">
                <Users className="w-3 h-3 text-sky-400" />
                <span>
                  {language === "ar"
                    ? `${current.participants_count} فريق مشارك`
                    : `${current.participants_count} Squads Registered`}
                </span>
              </span>
            </div>

            {/* Campaign Title & Sponsor */}
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-black font-heading text-white leading-snug">
                {language === "ar" ? current.title_ar : current.title_en}
              </h3>
              <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>{language === "ar" ? current.sponsor_ar : current.sponsor_en}</span>
              </p>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {language === "ar" ? current.description_ar : current.description_en}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {current.tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onSelectCampaignTag(t)}
                  className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-[#07152E]/85 text-slate-300 border border-white/10 hover:border-emerald-500/40 hover:text-white transition-colors"
                >
                  #{t}
                </button>
              ))}
            </div>
          </div>

          {/* Right Card: Bounty & Fast Action */}
          <div className="p-4 sm:p-5 rounded-2xl bg-black/50 border border-white/10 flex flex-col justify-between gap-4 shrink-0 lg:w-72 text-center lg:text-start shadow-inner">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {language === "ar" ? "المكافأة / ميزانية الدعم" : "Bounty / Venture Grant"}
              </span>
              <span className="text-2xl sm:text-3xl font-black font-heading text-emerald-400 font-mono block mt-1">
                {current.bounty_sar}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {language === "ar"
                  ? "عقود مباشرة وفرص استقطاب فوري"
                  : "Direct Enterprise Contracting"}
              </span>
            </div>

            <Button
              onClick={() => onSelectCampaignTag(current.tags[0] || "ai")}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs py-2.5 rounded-xl shadow-md transition-all gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>
                {language === "ar" ? "استكشاف التحدي والتقديم" : "Inspect Challenge"}
              </span>
            </Button>
          </div>
        </div>

        {/* Carousel controls */}
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-white/10">
          <div className="flex items-center gap-1.5">
            {FEATURED_CAMPAIGNS.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  activeIndex === idx ? "w-8 bg-emerald-400" : "w-2 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev === 0 ? FEATURED_CAMPAIGNS.length - 1 : prev - 1))
              }
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ChevronPrev className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev === FEATURED_CAMPAIGNS.length - 1 ? 0 : prev + 1))
              }
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <ChevronNext className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
