import { useNavigate } from "react-router-dom"
import {
  Video,
  Mail,
  ShieldCheck,
  MapPin,
  Briefcase,
  Share2,
  UserPlus,
  Award,
  TrendingUp,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"

export function TalentProfileViewPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const certs = [
    { name: "OSCP · Offensive Security", year: "2023" },
    { name: "CEH v12 · EC-Council", year: "2022" },
    { name: "CompTIA Security+", year: "2021" },
  ]

  const experiences = [
    { role: "مهندس برمجيات سحابية أول", company: "شركة النطاق السحابي · الرياض", period: "2021 – الآن" },
    { role: "مهندس أمن تطبيقات", company: "مجموعة الحلول الرقمية · جدة", period: "2018 – 2021" },
    { role: "مهندس برمجيات", company: "شركة التقنية الحديثة · الخبر", period: "2016 – 2018" },
  ]

  const fitScores = [
    { label: L("المهارات المطلوبة", "Required Skills"), pct: 96 },
    { label: L("سنوات الخبرة", "Experience"), pct: 100 },
    { label: L("الشهادات", "Certifications"), pct: 92 },
    { label: L("الموقع والتوفر", "Location & Availability"), pct: 88 },
  ]

  const skills = [
    "الحوسبة السحابية",
    "اختبار الاختراق",
    "Kubernetes",
    "Terraform",
    "أمن التطبيقات",
    "Python",
    "معمارية الأنظمة",
  ]

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="text-xs text-[#A9BCDC]">
        {L("استقطاب الكفاءات / ملف كفاءة", "Talent Acquisition / Talent Profile")}
      </div>

      {/* Hero Banner */}
      <div className="faeda-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-[#132C5C] border-2 border-[#2F6BF0] flex items-center justify-center text-3xl font-black text-white shrink-0">
            ع
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-black">
                A+
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">
                {L("متاح خلال ٣٠ يوماً", "Available in 30 days")}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              {L("عمر بن خالد المنصور", "Omar Al-Mansour")}
            </h1>
            <p className="text-sm text-[#8FB4FF] font-bold">
              {L("مهندس برمجيات سحابية أول", "Senior Cloud Software Engineer")}
            </p>
            <div className="flex items-center gap-2 text-xs text-[#A9BCDC]">
              <MapPin className="w-3.5 h-3.5" />
              <span>{L("الرياض · المنطقة الوسطى · ١٠ سنوات خبرة · ماجستير هندسة برمجيات", "Riyadh · 10 yrs exp · MSc Software Engineering")}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div className="w-24 h-24 rounded-full border-4 border-[#2F6BF0] bg-[#091936] flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-white">96%</span>
            <span className="text-[10px] text-[#A9BCDC]">{L("توافق السيرة", "Match")}</span>
          </div>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => navigate("/company/interviews")}
              className="px-4 py-2.5 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              {L("دعوة لمقابلة فورية", "Invite to Interview")}
            </button>
            <button
              type="button"
              onClick={() => navigate("/company/mail/compose")}
              className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              {L("رسالة", "Message")}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Verified Certifications */}
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("الشهادات والاعتمادات المهنية الموثقة", "Verified Professional Certifications")}
            </h2>
            <div className="space-y-2.5">
              {certs.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#091936] border border-[#1E3B75]"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-[#132C5C] border border-[#2F6BF0]/40 flex items-center justify-center">
                      <Award className="w-4 h-4 text-[#8FB4FF]" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">{c.name}</div>
                      <div className="text-[11px] text-[#A9BCDC]">
                        {L("صادرة", "Issued")} {c.year}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-bold text-emerald-300">
                    <ShieldCheck className="w-3 h-3" />
                    {L("موثقة", "Verified")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Work Experience */}
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("الخبرات العملية", "Work Experience")}
            </h2>
            <div className="space-y-2.5">
              {experiences.map((exp, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-[#091936] border border-[#1E3B75]"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-[#132C5C] border border-[#1E3B75] flex items-center justify-center">
                      <Briefcase className="w-4 h-4 text-[#8FB4FF]" />
                    </span>
                    <div>
                      <div className="text-sm font-bold text-white">{exp.role}</div>
                      <div className="text-xs text-[#A9BCDC]">{exp.company}</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#D7E3F8] bg-[#0C1F44] px-2.5 py-1 rounded-full border border-[#1E3B75]">
                    {exp.period}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div className="faeda-card p-6 space-y-3">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("المهارات", "Skills")}
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <span
                  key={s}
                  className="px-3 py-1.5 rounded-full bg-[#091936] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="faeda-card p-6 text-center space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#A9BCDC]">
              {L("القيمة السوقية التقديرية", "Estimated Market Value")}
            </span>
            <div className="text-3xl font-black text-white">200 – 250</div>
            <div className="text-xs text-[#A9BCDC]">{L("ألف ريال في السنة", "K SAR / year")}</div>
            <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-emerald-300 font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              {L("أعلى من ٧٨٪ من أقرانه في تخصصه", "Top 22% among peers in domain")}
            </div>
          </div>

          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("ملاءمته لوظيفتك", "Role Fit Breakdown")}
            </h2>
            <div className="space-y-3">
              {fitScores.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#D7E3F8] font-bold">{item.label}</span>
                    <span className="text-white font-black">{item.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2F6BF0]"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="faeda-card p-6 space-y-2.5">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("إجراءات سريعة", "Quick Actions")}
            </h2>
            <button
              type="button"
              onClick={() => navigate("/meeting/talent-review")}
              className="w-full py-2.5 px-3 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] flex items-center gap-2 cursor-pointer"
            >
              <Video className="w-4 h-4 text-[#8FB4FF]" />
              {L("مقابلة فيديو مباشرة", "Start Video Interview")}
            </button>
            <button
              type="button"
              onClick={() => toast.success(L("تم نسخ رابط بطاقة الكفاءة", "Talent card link copied"))}
              className="w-full py-2.5 px-3 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] flex items-center gap-2 cursor-pointer"
            >
              <Share2 className="w-4 h-4 text-[#8FB4FF]" />
              {L("مشاركة بطاقة الكفاءة", "Share Talent Card")}
            </button>
            <button
              type="button"
              onClick={() => toast.success(L("تمت الإضافة إلى قائمة التوظيف", "Added to hiring pipeline"))}
              className="w-full py-2.5 px-3 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#8FB4FF]" />
              {L("إضافة لفريق التوظيف", "Add to Hiring Team")}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
