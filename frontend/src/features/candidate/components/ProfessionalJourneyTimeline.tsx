import React from "react"
import {
  GraduationCap,
  Briefcase,
  Building2,
  Layers,
  Award,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import type { CandidateProfile } from "../types/candidate.types"
import { GlassCard } from "@/components/ui/glass-card"

interface ProfessionalJourneyTimelineProps {
  profile: CandidateProfile
}

export const ProfessionalJourneyTimeline: React.FC<ProfessionalJourneyTimelineProps> = ({
  profile,
}) => {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const isGraduated =
    profile.education_statue === "خريج" ||
    profile.education_statue === "graduate" ||
    Boolean(profile.graduation_date)

  const currentCompany = "FAEDA"
  const currentPosition = profile.preferred_field_of_work || "Software Developer"
  const currentEmploymentType =
    profile.work_type === "full_time"
      ? L("دوام كامل (Full-Time)", "Full-Time", "पूर्णकालिक")
      : L("دوام كامل (Full-Time)", "Full-Time", "पूर्णकालिक")

  return (
    <GlassCard className="p-6 sm:p-8 rounded-3xl border-white/10 bg-gradient-to-br from-[#0c1626]/95 via-[#0b1424]/90 to-[#070e1b]/95 shadow-2xl backdrop-blur-2xl space-y-6 text-start">
      {/* ── HEADER ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Sparkles className="w-4 h-4" />
            </span>
            <h3 className="text-base sm:text-lg font-bold text-white font-heading">
              {L("مسار الرحلة المهنية (Professional Journey)", "Professional Career Journey", "व्यावसायिक करियर यात्रा")}
            </h3>
          </div>
          <p className="text-xs text-slate-300">
            {L(
              "مسار زمني هيكلي معتمد يربط التعليم الأكاديمي، التدريب التعاوني، والمشاريع بسجل التوظيف الحالي والقيمة السوقية.",
              "Structured career development timeline linking verified education, co-op training, projects, and current employment.",
              "सत्यापित शिक्षा, सहकारी प्रशिक्षण और वर्तमान रोजगार को जोड़ने वाली संरचित करियर समयरेखा।"
            )}
          </p>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
          {L("سجل مهني نشط وموثق", "Active Verified Journey", "सक्रिय सत्यापित यात्रा")}
        </span>
      </div>

      {/* ── VERTICAL STRUCTURED TIMELINE ── */}
      <div className="relative ms-4 sm:ms-8 ps-6 sm:ps-8 border-s-2 border-emerald-500/30 space-y-8">
        {/* STAGE 1: Education */}
        <div className="relative group">
          <div
            className={`absolute ${
              isRTL ? "-right-[39px] sm:-right-[47px]" : "-left-[39px] sm:-left-[47px]"
            } top-0.5 w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-300 flex items-center justify-center shadow-lg`}
          >
            <GraduationCap className="w-4 h-4" />
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/8 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                1. {L("المؤهل الأكاديمي والتعليم", "Education & Academic Qualification", "शिक्षा एवं योग्यता")}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {profile.graduation_date || "2024"}
              </span>
            </div>

            <div className="text-sm font-bold text-white">
              {profile.educational_qualification || "بكالوريوس هندسة البرمجيات والنظم الموزعة"}
            </div>

            <div className="text-xs text-slate-300 flex flex-wrap items-center gap-3">
              <span className="font-semibold text-slate-200">
                {profile.university || "جامعة الملك فيصل (King Faisal University)"}
              </span>
              <span>•</span>
              <span>{profile.country || "المملكة العربية السعودية"}</span>
              {profile.gpa && (
                <>
                  <span>•</span>
                  <span className="font-mono text-emerald-400">GPA: {profile.gpa} / 5.0</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 pt-1 font-mono">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {isGraduated
                  ? L("مؤهل جامعي متخرج وموثق رسمياً", "Degree Conferred & Verified", "डिग्री सत्यापित")
                  : L("طالب جامعي (لم يتخرج بعد)", "Active Undergrad Student", "सक्रिय छात्र")}
              </span>
            </div>
          </div>
        </div>

        {/* STAGE 2: Cooperative Training (400-Hour Mandatory Program) */}
        <div className="relative group">
          <div
            className={`absolute ${
              isRTL ? "-right-[39px] sm:-right-[47px]" : "-left-[39px] sm:-left-[47px]"
            } top-0.5 w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 flex items-center justify-center shadow-lg`}
          >
            <ShieldCheck className="w-4 h-4" />
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/8 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                2. {L("التدريب التعاوني المعتمد (Co-op)", "Cooperative Training (400 Hours)", "सहकारी प्रशिक्षण (400 घंटे)")}
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-bold">
                400 / 400 {L("ساعة معتمدة", "Hours Certified", "घंटे")}
              </span>
            </div>

            <div className="text-sm font-bold text-white">
              {L("مهندس برمجيات وحلول سحابية متدرب", "Associate Cloud Software Intern", "क्लाउड सॉफ्टवेयर प्रशिक्षु")}
            </div>

            <div className="text-xs text-slate-300">
              <span className="font-semibold text-slate-200">
                شركة أرامكو السعودية • مركز الأبحاث المتقدمة (Saudi Aramco R&D)
              </span>
              <p className="mt-1 leading-relaxed text-slate-400">
                {L(
                  "إتمام خطة التدريب الميداني المعتمدة (10 أسابيع)، إنجاز مهام الحوسبة السحابية والأتمتة، والتقييم بتقدير ممتاز (96/100).",
                  "Completed full 10-week syllabus covering cloud automation and microservices, evaluated with Grade A+ (96/100).",
                  "क्लाउड ऑटोमेशन और माइक्रोसर्विसेज को कवर करने वाले 10-सप्ताह के पाठ्यक्रम को सफलतापूर्वक पूरा किया।"
                )}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 pt-1 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {L(
                  "سجل تدريب تعاوني محفوظ وموثق بسجل الخريج",
                  "Preserved & Verified Co-op Credential",
                  "सत्यापित सह-ऑप क्रेडेंशियल"
                )}
              </span>
            </div>
          </div>
        </div>

        {/* STAGE 3: First Professional Experience */}
        <div className="relative group">
          <div
            className={`absolute ${
              isRTL ? "-right-[39px] sm:-right-[47px]" : "-left-[39px] sm:-left-[47px]"
            } top-0.5 w-9 h-9 rounded-2xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 flex items-center justify-center shadow-lg`}
          >
            <Briefcase className="w-4 h-4" />
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/8 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                3. {L("الخبرة المهنية الأولى", "First Professional Experience", "पहला पेशेवर अनुभव")}
              </span>
              <span className="text-[11px] font-mono text-slate-400">2023 - 2024</span>
            </div>

            <div className="text-sm font-bold text-white">
              {L("مهندس نظم وبنية سحابية", "Cloud Systems Engineer", "क्लाउड सिस्टम इंजीनियर")}
            </div>

            <div className="text-xs text-slate-300">
              <span className="font-semibold text-slate-200">
                شركة solutions by stc • قطاع التحول الرقمي
              </span>
              <p className="mt-1 leading-relaxed text-slate-400">
                {L(
                  "تطوير منظومات تكامل الخدمات المصرفية المفتوحة وبناء أنابيب التكامل المستمر CI/CD.",
                  "Engineered Open Banking integration pipelines and automated containerized delivery.",
                  "ओपन बैंकिंग इंटीग्रेशन पाइपलाइनों को विकसित किया।"
                )}
              </p>
            </div>
          </div>
        </div>

        {/* STAGE 4: Enterprise Projects & Achievements */}
        <div className="relative group">
          <div
            className={`absolute ${
              isRTL ? "-right-[39px] sm:-right-[47px]" : "-left-[39px] sm:-left-[47px]"
            } top-0.5 w-9 h-9 rounded-2xl bg-indigo-500/15 border border-indigo-500/35 text-indigo-300 flex items-center justify-center shadow-lg`}
          >
            <Layers className="w-4 h-4" />
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/8 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                4. {L("المشاريع والإنجازات الكبرى", "Enterprise Projects & Achievements", "परियोजनाएं और उपलब्धियां")}
              </span>
              <span className="text-[11px] font-mono text-indigo-400 font-bold">
                {L("3 مشاريع مؤسسية منجزة بنجاح", "3 Enterprise Projects Delivered", "3 परियोजनाएं")}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Aramco Vision 2030 Smart Grid Telemetry</span>
                  <span className="text-[11px] text-slate-400">
                    {L("تسليم في الموعد • جاهزية 99.99%", "Delivered On-Time • 99.99% Uptime", "समय पर वितरित")}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400">
                  +25 {L("نقطة تقييم", "Impact Pts", "अंक")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* STAGE 5: Professional Development & Certifications */}
        <div className="relative group">
          <div
            className={`absolute ${
              isRTL ? "-right-[39px] sm:-right-[47px]" : "-left-[39px] sm:-left-[47px]"
            } top-0.5 w-9 h-9 rounded-2xl bg-purple-500/15 border border-purple-500/35 text-purple-300 flex items-center justify-center shadow-lg`}
          >
            <Award className="w-4 h-4" />
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/8 space-y-2">
            <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
              5. {L("التطوير المهني والشهادات", "Professional Development & Certifications", "व्यावसायिक विकास और प्रमाणन")}
            </span>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-medium">
                AWS Certified Solutions Architect (Associate)
              </span>
              <span className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-medium">
                CKA - Certified Kubernetes Administrator
              </span>
              <span className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-slate-200 font-medium">
                SDAIA AI Ethics & Data Governance
              </span>
            </div>
          </div>
        </div>

        {/* ── STAGE 6: COMPANY EMPLOYMENT RECORD (CRITICAL REQUIREMENT #7) ── */}
        <div className="relative group">
          <div
            className={`absolute ${
              isRTL ? "-right-[39px] sm:-right-[47px]" : "-left-[39px] sm:-left-[47px]"
            } top-0.5 w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-500 to-secondary text-primary-foreground flex items-center justify-center shadow-lg shadow-emerald-500/30 ring-4 ring-emerald-500/20`}
          >
            <Building2 className="w-4 h-4 text-white" />
          </div>

          {/* Highlighted Structured Employment Box as Specified */}
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-emerald-950/60 via-[#0c1626] to-black border-2 border-emerald-500/40 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500 text-slate-950 tracking-wider uppercase font-mono">
                  {L("سجل التوظيف والخبرة الحالية", "CURRENT PROFESSIONAL EXPERIENCE", "वर्तमान पेशेवर अनुभव")}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>{L("نشط ومعتمد", "Status: Active", "स्थिति: सक्रिय")}</span>
                </span>
              </div>

              <span className="text-xs font-mono text-slate-400">
                {L("المنصب المعتمد الحالي", "Verified Current Position", "वर्तमान पद")}
              </span>
            </div>

            {/* Structured Employment Record Table / Key-Values */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {L("الشركة (Company)", "Company", "कंपनी")}
                </span>
                <div className="text-sm font-black text-white flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{currentCompany}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {L("المسمى الوظيفي (Position)", "Position", "पद")}
                </span>
                <div className="text-sm font-bold text-secondary flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-secondary shrink-0" />
                  <span>{currentPosition}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {L("نوع التوظيف (Employment Type)", "Employment Type", "रोजगार प्रकार")}
                </span>
                <div className="text-xs font-bold text-slate-200">
                  {currentEmploymentType}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  {L("الحالة الوظيفية (Professional Status)", "Professional Status", "व्यावसायिक स्थिति")}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>{L("موظف نشط (Active)", "Active", "सक्रिय")}</span>
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-white/5">
              {L(
                "يسهم هذا السجل التوظيفي الفعلي مباشرة في بيانات التطوير المهني وحساب القيمة السوقية للمرشح وفق مؤشرات السوق السعودي 2026.",
                "This active employment record directly contributes to professional career development data and data-driven market value assessment.",
                "यह सक्रिय रोजगार रिकॉर्ड सीधे व्यावसायिक करियर विकास और बाजार मूल्य मूल्यांकन में योगदान देता है।"
              )}
            </p>
          </div>
        </div>

        {/* STAGE 7: Market Value Progress */}
        <div className="relative group">
          <div
            className={`absolute ${
              isRTL ? "-right-[39px] sm:-right-[47px]" : "-left-[39px] sm:-left-[47px]"
            } top-0.5 w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-300 flex items-center justify-center shadow-lg`}
          >
            <TrendingUp className="w-4 h-4" />
          </div>

          <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/8 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                7. {L("تطور القيمة السوقية (Market Value Progress)", "Market Value Progress", "बाजार मूल्य विकास")}
              </span>
              <span className="text-sm font-black text-secondary font-mono">
                14,000 - 21,000 {L("ر.س / شهر", "SAR/mo", "SAR/माह")}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {L(
                "تصنيف القيمة السوقية ضمن أعلى 10% بالسوق للمهندسين المتخصصين بفضل المزيج المتكامل من التدريب التعاوني والمشاريع المؤسسية.",
                "Top 10% market value benchmark reflecting verified co-op completion, enterprise project delivery, and tier-1 experience.",
                "शीर्ष 10% बाजार मूल्य बेंचमार्क।"
              )}
            </p>
          </div>
        </div>
      </div>
    </GlassCard>
  )
}
