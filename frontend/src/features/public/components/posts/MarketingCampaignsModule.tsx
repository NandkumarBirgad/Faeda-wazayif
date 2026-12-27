import React from "react"
import {
  Rocket,
  Plus,
  Target,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { useAuthStore } from "@/store/auth.store"
import toast from "react-hot-toast"

interface CampaignItem {
  id: string | number
  title: string
  organizationName: string
  organizationLogo?: string
  targetAudience: string
  targetMajors: string[]
  budgetOrBounty: string
  durationText: string
  status: "active" | "draft" | "reviewing" | "completed"
  impressions: number
  applicationsCount: number
  qualifiedCount: number
  conversionRate: string
  description: string
  isAuthorizedToManage: boolean
}

interface MarketingCampaignsModuleProps {
  onOpenCreateModal: () => void
}

export const MarketingCampaignsModule: React.FC<MarketingCampaignsModuleProps> = ({
  onOpenCreateModal,
}) => {
  const { tl } = useTrilingual()
  const { user } = useAuthStore()

  // Role permissions: company, university, admin can manage and create campaigns
  const userRole = user?.role
  const isAuthorizedOrg =
    userRole === "company" || userRole === "university" || userRole === "admin"


  const campaigns: CampaignItem[] = [
    {
      id: "camp-aramco-1",
      title: "تحدي تسريع الذكاء الاصطناعي وشبكات الطاقة الذكية (Aramco AI Acceleration Sprint)",
      organizationName: "شركة أرامكو السعودية الرقمية (Saudi Aramco)",
      targetAudience: "مهندسو برمجيات، باحثو ذكاء اصطناعي، وطلاب تدريب تعاوني متميزين",
      targetMajors: ["هندسة البرمجيات", "علوم الحاسب", "الذكاء الاصطناعي"],
      budgetOrBounty: "85,000 ر.س مكافآت وتمويل مشاريع",
      durationText: "متبقي 14 يوماً (15 نوفمبر - 30 ديسمبر 2026)",
      status: "active",
      impressions: 14250,
      applicationsCount: 86,
      qualifiedCount: 22,
      conversionRate: "25.6%",
      description:
        "حملة مؤسسية موجهة لاستقطاب كفاءات تخصصية في تحليل بيانات تدفق الطاقة وتطوير خوارزميات التنبؤ بالأحمال.",
      isAuthorizedToManage: userRole === "company" || userRole === "admin",
    },
    {
      id: "camp-stc-2",
      title: "تحدي الدفاع السيبراني والاستجابة للحوادث المتقدمة (stc Cyber Defense Bounty)",
      organizationName: "شركة solutions by stc",
      targetAudience: "محللو أمن سيبراني واختبار اختراق ومهندسو SOC",
      targetMajors: ["الأمن السيبراني", "التحري الرقمي", "شبكات الحاسب"],
      budgetOrBounty: "60,000 ر.س مكافآت وباقات توظيف فورية",
      durationText: "متبقي 21 يوماً (1 ديسمبر - 21 ديسمبر 2026)",
      status: "active",
      impressions: 11800,
      applicationsCount: 64,
      qualifiedCount: 18,
      conversionRate: "28.1%",
      description:
        "برنامج تقييم عملي واختبار جاهزية أمنية للمنظومات السحابية مع فرص توظيف مباشر في مركز العمليات السيبرانية.",
      isAuthorizedToManage: userRole === "company" || userRole === "admin",
    },
    {
      id: "camp-ksu-3",
      title: "صندوق تمويل مشاريع التخرج الابتكارية وحاضنة الأعمال (KSU Venture Seed Fund)",
      organizationName: "جامعة الملك فيصل • عمادة البحث والابتكار",
      targetAudience: "طلاب السنة النهائية، متدربو التدريب التعاوني، والفرق الريادية",
      targetMajors: ["تقنية المعلومات", "نظم المعلومات الإدارية", "الذكاء الاصطناعي"],
      budgetOrBounty: "120,000 ر.س تمويل تأسيسي لمشاريع الفرق",
      durationText: "متبقي 30 يوماً (مفتوح للتسجيل)",
      status: "active",
      impressions: 19400,
      applicationsCount: 112,
      qualifiedCount: 34,
      conversionRate: "30.3%",
      description:
        "مبادرة جامعية مشتركة لتمويل وتسريع تحويل مشاريع التخرج الممتازة إلى شركات تقنية ناشئة مسجلة رسمياً.",
      isAuthorizedToManage: userRole === "university" || userRole === "admin",
    },
  ]

  const handleCreateAttempt = () => {
    if (!isAuthorizedOrg) {
      toast.error(
        tl(
          "إنشاء الحملات التسويقية متاح حصرياً للجهات المعتمدة (الشركات والجامعات) وإدارة النظام.",
          "Campaign creation is restricted to verified organizations and administrators.",
          "अभियान निर्माण केवल अधिकृत संगठनों के लिए उपलब्ध है।"
        )
      )
      return
    }
    onOpenCreateModal()
  }

  return (
    <div className="space-y-6 text-start">
      {/* ── HEADER BANNER ── */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-indigo-950/80 via-[#0c1626]/90 to-[#070e1b]/95 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-secondary to-primary opacity-80" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                <Rocket className="w-3.5 h-3.5" />
                <span>{tl("وحدة مستقلة", "Dedicated Module", "स्वतंत्र मॉड्यूल")}</span>
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {tl("نظام الحملات المؤسسية", "Enterprise Campaigns & Bounties", "अभियान प्रणाली")}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white font-heading">
              {tl(
                "حملات التسويق المؤسسي واستقطاب المواهب",
                "Marketing & Advertising Campaigns",
                "विपणन और भर्ती अभियान"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {tl(
                "بيئة مخصصة ومستقلة لإدارة الحملات الموجهة، تحديد الجمهور المستهدف، رصد الأداء، وتوزيع الفرص التنافسية للجهات المرخصة.",
                "Isolated module for managing targeted opportunity campaigns, audience filters, performance analytics, and institutional bounties.",
                "लक्षित अभियानों, दर्शकों के फ़िल्टर और प्रदर्शन विश्लेषण के प्रबंधन के लिए समर्पित मॉड्यूल।"
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreateAttempt}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold shadow-xl transition-all ${
                isAuthorizedOrg
                  ? "bg-gradient-to-r from-primary to-secondary hover:brightness-110 text-white shadow-primary/25"
                  : "bg-white/10 text-slate-400 border border-white/10 hover:bg-white/15"
              }`}
            >
              {isAuthorizedOrg ? <Plus className="w-4 h-4" /> : <Lock className="w-4 h-4 text-amber-400" />}
              <span>{tl("إطلاق حملة جديدة", "Create Campaign", "नया अभियान बनाएं")}</span>
            </button>
          </div>
        </div>

        {/* Role permission status indicator */}
        <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {isAuthorizedOrg
                ? tl(
                    "حسابك مرخص لإدارة ونشر الحملات المؤسسية.",
                    "Your organization role is authorized to create and manage campaigns.",
                    "आपका खाता अभियान बनाने के लिए अधिकृत है।"
                  )
                : tl(
                    "وضع الاستعراض: متاح لك التقديم على التحديات والفرص. إنشاء الحملات مخصص للشركات والجامعات.",
                    "Candidate View: You can participate in active bounties. Creation requires an authorized organization account.",
                    "उम्मीदवार दृश्य: आप सक्रिय अभियानों में भाग ले सकते हैं।"
                  )}
            </span>
          </div>

          <span className="font-mono text-[11px] text-slate-500">
            {campaigns.length} {tl("حملات نشطة", "Active Campaigns", "सक्रिय अभियान")}
          </span>
        </div>
      </div>

      {/* ── CAMPAIGN CARDS LIST ── */}
      <div className="grid grid-cols-1 gap-5">
        {campaigns.map((camp) => (
          <div
            key={camp.id}
            className="rounded-3xl border border-white/10 bg-[#0c1626]/85 p-6 backdrop-blur-xl shadow-xl hover:border-indigo-500/40 transition-all space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>{tl("حملة نشطة معتمدة", "Active Verified", "सक्रिय")}</span>
                  </span>
                  <span className="text-xs text-slate-400 font-bold">{camp.organizationName}</span>
                </div>

                <h3 className="text-base font-bold text-white hover:text-indigo-300 transition-colors">
                  {camp.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">{camp.description}</p>
              </div>

              <div className="p-3 rounded-2xl bg-[#07152E]/85 border border-white/10 text-end">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                  {tl("المكافأة والتمويل", "Budget / Allocation", "बजट / आवंटन")}
                </span>
                <span className="text-sm font-black text-secondary font-mono">
                  {camp.budgetOrBounty}
                </span>
              </div>
            </div>

            {/* Target Audience & Target Majors */}
            <div className="p-3.5 rounded-2xl bg-[#07152E]/75 border border-white/5 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-indigo-400 flex items-center gap-1">
                  <Target className="w-3 h-3" />
                  <span>{tl("الجمهور المستهدف", "Target Audience", "लक्षित दर्शक")}</span>
                </span>
                <p className="text-slate-300 text-xs">{camp.targetAudience}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  {tl("التخصصات المستهدفة", "Target Majors", "लक्षित विशेषज्ञताएं")}
                </span>
                <div className="flex flex-wrap gap-1">
                  {camp.targetMajors.map((major, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-white/5 text-[11px] font-medium text-slate-200 border border-white/10"
                    >
                      {major}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Campaign Performance Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/5 text-center text-xs">
              <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] text-slate-400 block">{tl("المشاهدات", "Impressions", "दृश्य")}</span>
                <span className="text-sm font-bold text-white font-mono">{camp.impressions.toLocaleString()}</span>
              </div>
              <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] text-slate-400 block">{tl("المتقدمين", "Applications", "आवेदन")}</span>
                <span className="text-sm font-bold text-cyan-400 font-mono">{camp.applicationsCount}</span>
              </div>
              <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] text-slate-400 block">{tl("المرشحين المؤهلين", "Shortlisted", "चयनित")}</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">{camp.qualifiedCount}</span>
              </div>
              <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] text-slate-400 block">{tl("معدل التحويل", "Conversion", "रूपांतरण")}</span>
                <span className="text-sm font-bold text-secondary font-mono">{camp.conversionRate}</span>
              </div>
            </div>

            {/* Campaign footer */}
            <div className="flex items-center justify-between text-xs pt-1 text-slate-400">
              <div className="flex items-center gap-1.5 font-mono">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>{camp.durationText}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  toast.success(
                    tl(
                      "تم فتح بوابة التقديم على التحدي المؤسسي!",
                      "Opportunity details opened!",
                      "अवसर विवरण खोला गया!"
                    )
                  )
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 font-bold transition-all text-xs"
              >
                <span>{tl("تفاصيل الحملة والتقديم", "View Details & Apply", "विवरण देखें")}</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
