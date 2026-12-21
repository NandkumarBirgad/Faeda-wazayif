/**
 * features/public/pages/UniversitiesPage.tsx
 *
 * Dedicated Educational Institutions & Academic Talent Hub (/universities).
 * Displays strategic university icons (from Client CMS), accredited partner universities,
 * co-op training bridges, and direct paths to attract both Job Seekers and Companies.
 */
import { Link } from "react-router-dom"
import {
  GraduationCap,
  MapPin,
  BookOpen,
  Users,
  Rocket,
  Building2,
  Briefcase,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { CmsTargetHighlights } from "@/components/shared/CmsTargetHighlights"
import { EditableRegion } from "@/components/shared/EditableRegion"
import { useSitePreviewStore } from "@/store/sitePreview.store"

const PARTNER_UNIVERSITIES = [
  {
    id: 1,
    nameAr: "جامعة الملك فهد للبترول والمعادن",
    nameEn: "King Fahd University of Petroleum & Minerals (KFUPM)",
    cityAr: "الظهران",
    cityEn: "Dhahran",
    rank: "QS #101 Worldwide",
    graduates: "3,100+",
    focusAr: "الهندسة، الذكاء الاصطناعي، الأمن السيبراني",
    focusEn: "Engineering, AI, Cybersecurity & Energy",
  },
  {
    id: 2,
    nameAr: "جامعة الملك سعود",
    nameEn: "King Saud University (KSU)",
    cityAr: "الرياض",
    cityEn: "Riyadh",
    rank: "QS #143 Worldwide",
    graduates: "7,400+",
    focusAr: "علوم الحاسب، الإدارة المالية، الطب والتقنية",
    focusEn: "Computer Science, Finance, Health & Tech",
  },
  {
    id: 3,
    nameAr: "جامعة الملك فيصل",
    nameEn: "King Faisal University (KFU)",
    cityAr: "الأحساء",
    cityEn: "Al-Ahsa",
    rank: "Accredited Co-op Partner",
    graduates: "4,800+",
    focusAr: "التدريب التعاوني، نظم المعلومات، الابتكار",
    focusEn: "Co-op Supervision, Information Systems & Innovation",
  },
  {
    id: 4,
    nameAr: "جامعة الأميرة نورة بنت عبد الرحمن",
    nameEn: "Princess Nourah bint Abdulrahman University (PNU)",
    cityAr: "الرياض",
    cityEn: "Riyadh",
    rank: "Women Tech Leadership",
    graduates: "5,200+",
    focusAr: "القيادة الرقمية، التصميم، علوم البيانات",
    focusEn: "Digital Leadership, Design & Data Science",
  },
]

export function UniversitiesPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight
  const getCopy = useSitePreviewStore((s) => s.getCopy)
  const univBadge = getCopy("universities", "hero_badge", "بوابة الجامعات والمؤسسات التعليمية", "Educational Institutions & Universities Hub", language)
  const univTitle = getCopy("universities", "hero_title", "جسر مباشر بين الجامعات السعودية، الطلاب الباحثين عن عمل، والشركات الرائدة", "Connecting Saudi Universities, Ambitious Job Seekers, and Verified Employers", language)
  const univSub = getCopy("universities", "hero_subtitle", "نمنح المؤسسات التعليمية أيقونات ومسارات واضحة لجذب الطلبة والخريجين، ومتابعة ساعات التدريب التعاوني، وإبراز التصنيفات الأكاديمية مباشرة أمام مسؤولي التوظيف.", "Dedicated academic pathways designed to attract students and graduates, streamline co-op training, and showcase university excellence directly to hiring companies.", language)

  return (
    <div className="min-h-screen bg-transparent pt-24 pb-20 relative overflow-x-hidden text-start font-sans" dir={isRTL ? "rtl" : "ltr"}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl space-y-10">
        {/* Hero */}
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-7 sm:p-10 shadow-xl space-y-5">
          <EditableRegion
            pageKey="universities"
            sectionKey="hero_badge"
            label="شارة بوابة الجامعات"
            valueAr={univBadge}
            valueEn="Educational Institutions & Universities Hub"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-xs font-bold">
              <GraduationCap className="w-4 h-4 text-[#2F6BF0]" />
              <span>{univBadge}</span>
            </div>
          </EditableRegion>

          <EditableRegion
            pageKey="universities"
            sectionKey="hero_title"
            label="عنوان صفحة الجامعات"
            valueAr={univTitle}
            valueEn="Connecting Saudi Universities, Ambitious Job Seekers, and Verified Employers"
          >
            <h1 className="text-2xl sm:text-4xl font-extrabold font-heading text-white leading-tight max-w-4xl tracking-tight">
              {univTitle}
            </h1>
          </EditableRegion>

          <EditableRegion
            pageKey="universities"
            sectionKey="hero_subtitle"
            label="وصف صفحة الجامعات"
            valueAr={univSub}
            valueEn="Dedicated academic pathways designed to attract students and graduates, streamline co-op training, and showcase university excellence directly to hiring companies."
          >
            <p className="text-sm sm:text-base font-normal text-[#A9BCDC] leading-relaxed max-w-4xl">
              {univSub}
            </p>
          </EditableRegion>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to={ROUTES.JOBS.LIST}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs sm:text-sm font-bold transition-all"
            >
              <Briefcase className="w-4 h-4" />
              <span>{L("فرص الخريجين والتدريب التعاوني", "Graduate & Co-op Jobs")}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
            <Link
              to={ROUTES.COMPANIES.LIST}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-[#D7E3F8] hover:text-white text-xs sm:text-sm font-bold transition-all"
            >
              <Building2 className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("الشركات الشريكة في التوظيف", "Partner Hiring Companies")}</span>
            </Link>
          </div>
        </div>

        {/* Client-Editable University Target Group Icons Showcase */}
        <CmsTargetHighlights
          pageKey="universities"
          titleAr="أيقونات ومسارات المؤسسات التعليمية"
          titleEn="Strategic Pathways for Universities & Students"
          subtitleAr="أيقونات ومزايا تفاعلية مصممة لجذب الباحثين عن عمل وربطهم بالشركات — قابلة للتعديل والتطوير من لوحة التحكم"
          subtitleEn="Dedicated icons built to attract students, graduates, and hiring partners — directly editable from the Admin CMS"
        />

        {/* Partner Universities Directory */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white">
                {L("الجامعات والمؤسسات المعتمدة على المنصة", "Accredited Partner Universities")}
              </h2>
              <p className="text-xs sm:text-sm text-[#A9BCDC] mt-1 font-normal">
                {L("استعرض الأقسام الأكاديمية، مشاريع التخرج، وبرامج التدريب التعاوني لكل جامعة", "Explore academic departments, research initiatives, and co-op opportunities")}
              </p>
            </div>
            <Link
              to={ROUTES.AUTH.REGISTER}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] text-xs font-bold hover:text-white transition-all"
            >
              <Rocket className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("تسجيل مؤسسة تعليمية / طالب", "Join as University / Student")}</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {PARTNER_UNIVERSITIES.map((uni) => (
              <Link
                key={uni.id}
                to={ROUTES.UNIVERSITIES.DETAIL(uni.id)}
                className="group rounded-2xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] p-6 transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] shrink-0">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-[11px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#2F6BF0]" />
                      <span>{uni.rank}</span>
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold font-heading text-white group-hover:text-[#8FB4FF] transition-colors">
                    {language === "ar" ? uni.nameAr : uni.nameEn}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#A9BCDC] font-normal leading-relaxed">
                    {language === "ar" ? uni.focusAr : uni.focusEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#1E3B75] flex flex-wrap items-center justify-between gap-3 text-xs text-[#A9BCDC]">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#8FB4FF]" />
                      {language === "ar" ? uni.cityAr : uni.cityEn}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#8FB4FF]" />
                      {uni.graduates} {L("خريج سنوياً", "Graduates/yr")}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-bold text-[#8FB4FF] group-hover:text-white transition-colors">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{L("عرض البوابة الأكاديمية", "Open Academic Hub")}</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
