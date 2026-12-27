import { useState, useMemo, useEffect } from "react"
import { portalService } from "@/shared/services/portal.service"
import { Link } from "react-router-dom"
import {
  Briefcase,
  Building2,
  Clock,
  Eye,
  Plus,
  Trash2,
  CheckCircle2,
  FolderKanban,
  ArrowLeft,
  TrendingUp,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import toast from "react-hot-toast"

type ExperienceType = "job" | "coop" | "freelance" | "volunteer"

interface ExperienceEntry {
  id: string
  company: string
  title: string
  fromYear: string
  toYear: string
  type: ExperienceType
  projectName: string
  impact: string
}

const INITIAL_EXPERIENCES: ExperienceEntry[] = [
  {
    id: "exp-1",
    company: "شركة النطاق السحابي المتقدمة",
    title: "مطور برمجيات أول",
    fromYear: "2023",
    toYear: "حتى الآن",
    type: "job",
    projectName: "منصة إدارة الطلبات",
    impact: "قدت فريقاً من 4 مطورين وخفضت زمن المعالجة بنسبة 38%.",
  },
  {
    id: "exp-2",
    company: "مجموعة الحلول الرقمية",
    title: "مطور برمجيات",
    fromYear: "2021",
    toYear: "2023",
    type: "job",
    projectName: "نظام الفواتير الإلكترونية",
    impact: "بنيت وحدة الفوترة وربطتها بالنظام المحاسبي وزدات الدقة.",
  },
  {
    id: "exp-3",
    company: "مركز الابتكار التقني",
    title: "متدرب تعاوني",
    fromYear: "2020",
    toYear: "2021",
    type: "coop",
    projectName: "لوحة متابعة المشاريع",
    impact: "صممت لوحة المؤشرات خلال التدريب التعاوني لمتابعة الإنجاز.",
  },
]

export function CandidateExperiencePage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [entries, setEntries] = useState<ExperienceEntry[]>(INITIAL_EXPERIENCES)

  useEffect(() => {
    portalService
      .getExperience()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setEntries(data)
      })
      .catch(() => {})
  }, [])
  const [company, setCompany] = useState("")
  const [title, setTitle] = useState("")
  const [fromYear, setFromYear] = useState("")
  const [toYear, setToYear] = useState("")
  const [type, setType] = useState<ExperienceType>("job")
  const [projectName, setProjectName] = useState("")
  const [impact, setImpact] = useState("")

  const typeLabels: Record<ExperienceType, string> = {
    job: L("وظيفة", "Full-time"),
    coop: L("تدريب تعاوني", "Co-op Training"),
    freelance: L("عمل حر", "Freelance"),
    volunteer: L("تطوع", "Volunteer"),
  }

  const totalYears = useMemo(() => {
    const currentYear = new Date().getFullYear()
    return entries.reduce((sum, item) => {
      const start = parseInt(item.fromYear, 10)
      const end =
        item.toYear.includes("الآن") || item.toYear.toLowerCase().includes("present")
          ? currentYear
          : parseInt(item.toYear, 10)
      if (!isNaN(start) && !isNaN(end) && end >= start) {
        return sum + Math.max(1, end - start)
      }
      return sum
    }, 0)
  }, [entries])

  const uniqueCompanies = useMemo(
    () => new Set(entries.map((e) => e.company.trim())).size,
    [entries]
  )

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!company.trim() || !title.trim() || !fromYear.trim()) {
      toast.error(L("يرجى إدخال اسم الجهة والمسمى وسنة البدء", "Please enter company, title and start year"))
      return
    }
    const newItem: ExperienceEntry = {
      id: `exp-${Date.now()}`,
      company: company.trim(),
      title: title.trim(),
      fromYear: fromYear.trim(),
      toYear: toYear.trim() || L("حتى الآن", "Present"),
      type,
      projectName: projectName.trim() || L("مشروع داخلي", "Internal Project"),
      impact: impact.trim() || L("مساهمة فعالة في إنجاز المشروع", "Key contribution to project delivery"),
    }
    setEntries((prev) => [newItem, ...prev])
    portalService.addExperience({ ...newItem }).catch(() => {})
    setCompany("")
    setTitle("")
    setFromYear("")
    setToYear("")
    setProjectName("")
    setImpact("")
    toast.success(L("تمت إضافة الخبرة إلى مسيرتك المهنية", "Experience added to your career timeline"))
  }

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id))
    portalService.deleteExperience(id).catch(() => {})
    toast.success(L("تم حذف الخبرة", "Experience removed"))
  }

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {L("الخبرات والمشاريع", "Experience & Projects")}
          </h1>
          <p className="text-sm text-[#A9BCDC] mt-1">
            {L(
              "أضف جهات عملك ومسماك والتدرج الوظيفي ومشاريعك، فتراها الشركات عند زيارة ملفك.",
              "Add your employers, roles, career progression and projects visible to hiring companies."
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/candidate/market-value"
            className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] inline-flex items-center gap-1.5 transition-colors"
          >
            <TrendingUp className="w-3.5 h-3.5 text-[#8FB4FF]" />
            {L("القيمة السوقية", "Market Value")}
          </Link>
          <Link
            to="/candidate/profile"
            className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center gap-1.5"
          >
            {L("ملفي", "My Profile")}
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            icon: Building2,
            label: L("الجهات", "Employers"),
            value: uniqueCompanies,
            sub: L("عملت فيها", "worked at"),
          },
          {
            icon: FolderKanban,
            label: L("المشاريع", "Projects"),
            value: entries.length,
            sub: L("أضفتها لخبراتك", "added to profile"),
          },
          {
            icon: Clock,
            label: L("سنوات الخبرة", "Years of Exp."),
            value: totalYears,
            sub: L("مجموع مدد العمل", "total experience"),
          },
          {
            icon: Eye,
            label: L("تُرى من الشركات", "Company Views"),
            value: 125,
            sub: L("مرات ظهور ملفك", "profile impressions"),
          },
        ].map((kpi, idx) => (
          <div key={idx} className="faeda-card p-5 space-y-2">
            <div className="flex items-center justify-between text-[#A9BCDC]">
              <span className="text-xs font-bold">{kpi.label}</span>
              <span className="w-8 h-8 rounded-lg bg-[#091936] border border-[#1E3B75] flex items-center justify-center">
                <kpi.icon className="w-4 h-4 text-[#8FB4FF]" />
              </span>
            </div>
            <div className="text-3xl font-black text-white">{kpi.value}</div>
            <div className="text-[11px] text-[#7C95BC]">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* PDF Screen #20: Career Progression Chain & Next-Step Readiness */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="faeda-card p-5 space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-white">
                {L("تسلسل مساري المهني", "Career Progression Sequence")}
              </h2>
              <p className="text-xs text-[#A9BCDC]">
                {L("كل خطوة تقود إلى التالية مع حالة التوثيق.", "Every role builds toward the next verified step.")}
              </p>
            </div>
            <Link
              to="/candidate/verification"
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/20"
            >
              {L("طلب توثيق خبرة", "Request Verification")}
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { year: "2020", role: L("متدرب تعاوني", "Co-op Trainee"), status: L("موثّق", "Verified"), ok: true },
              { year: "2021", role: L("مطور برمجيات", "Software Dev"), status: L("موثّق", "Verified"), ok: true },
              { year: "2023", role: L("مطور برمجيات أول", "Senior Dev"), status: L("ترقية · موثّق", "Promoted"), ok: true },
              { year: L("التالي", "Next"), role: L("مدير هندسة", "Eng. Manager"), status: L("الخطوة التالية", "Target Role"), ok: false },
            ].map((s, i) => (
              <div
                key={i}
                className={`rounded-xl border p-3.5 text-xs ${
                  s.ok
                    ? "border-[#1E3B75] bg-[#091936]"
                    : "border-[#2F6BF0]/50 bg-[#2F6BF0]/10"
                }`}
              >
                <p className="font-mono text-[10px] text-[#8FB4FF]">{s.year}</p>
                <p className="mt-1 font-extrabold text-white">{s.role}</p>
                <span
                  className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    s.ok ? "bg-emerald-500/15 text-emerald-300" : "bg-blue-500/20 text-blue-300"
                  }`}
                >
                  {s.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="faeda-card p-5 space-y-3 lg:col-span-4">
          <h2 className="text-base font-extrabold text-white">
            {L("الدور التالي في مسارك", "Next Role Readiness")}
          </h2>
          <p className="text-xs text-[#A9BCDC]">
            {L("جاهزيتك لدور «مدير هندسة» بناءً على السوق:", "Readiness for Engineering Manager:")}
          </p>
          <div className="space-y-2 text-xs">
            {[
              { skill: L("قيادة الفريق", "Team Leadership"), ready: true, meta: L("متوفرة", "Met") },
              { skill: L("البنية السحابية", "Cloud Architecture"), ready: true, meta: L("متوفرة", "Met") },
              { skill: L("إدارة الميزانيات", "Budget Management"), ready: false, meta: L("مطلوبة في 68%", "In 68% of ads") },
            ].map((r) => (
              <div key={r.skill} className="flex items-center justify-between rounded-xl bg-[#091936] px-3 py-2.5 border border-[#1E3B75]">
                <span className="font-bold text-white">{r.skill}</span>
                <span className={r.ready ? "text-emerald-300 font-bold text-[10px]" : "text-amber-300 font-bold text-[10px]"}>
                  {r.meta}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form + Timeline */}
        <div className="lg:col-span-8 space-y-5">
          {/* Add Experience Form */}
          <form onSubmit={handleAdd} className="faeda-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 flex items-center justify-center">
                <Plus className="w-4 h-4 text-[#8FB4FF]" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-white">
                  {L("أضف خبرتك", "Add Experience")}
                </h2>
                <p className="text-xs text-[#A9BCDC]">
                  {L("الجهة والمسمى والمدة والمشروع", "Company, title, duration and project")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder={L("اسم الجهة", "Company Name")}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
              <input
                type="text"
                placeholder={L("المسمى الوظيفي", "Job Title")}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
              <input
                type="text"
                placeholder={L("من (سنة) مثال: 2023", "From (year) e.g. 2023")}
                value={fromYear}
                onChange={(e) => setFromYear(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
              <input
                type="text"
                placeholder={L("إلى (سنة أو: حتى الآن)", "To (year or Present)")}
                value={toYear}
                onChange={(e) => setToYear(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
            </div>

            {/* Type Pills */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#D7E3F8]">{L("النوع", "Type")}</label>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(typeLabels) as ExperienceType[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setType(key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition-colors ${
                      type === key
                        ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                        : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                    }`}
                  >
                    {typeLabels[key]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                placeholder={L("اسم المشروع الذي أنجزته", "Project Name")}
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
              <textarea
                rows={3}
                placeholder={L("دورك في المشروع وأثره", "Your role and measurable impact")}
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0] resize-none"
              />
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl faeda-btn-primary text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {L("إضافة إلى مسيرتي", "Add to Timeline")}
              </button>
            </div>
          </form>

          {/* Timeline */}
          <div className="faeda-card p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <Briefcase className="w-5 h-5 text-[#8FB4FF]" />
              <div>
                <h2 className="text-base font-extrabold text-white">
                  {L("مسيرتي المهنية", "Career Timeline")}
                </h2>
                <p className="text-xs text-[#A9BCDC]">
                  {L("التدرج الوظيفي من الأحدث إلى الأقدم", "Ordered from newest to oldest")}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {entries.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                      <div>
                        <h3 className="text-sm font-black text-white">{item.title}</h3>
                        <p className="text-xs text-[#A9BCDC]">
                          {item.company} · {item.fromYear} – {item.toYear}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-full bg-[#132C5C] border border-[#1E3B75] text-[11px] font-bold text-[#8FB4FF]">
                        {typeLabels[item.type]}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                        title={L("حذف", "Delete")}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#0C1F44] border border-[#1E3B75]/70 space-y-1">
                    <div className="text-[11px] font-bold text-[#7C95BC]">
                      {L("المشروع", "Project")}
                    </div>
                    <div className="text-sm font-bold text-white">{item.projectName}</div>
                    <div className="text-xs text-[#D7E3F8]">{item.impact}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side Preview Card: What the Company Sees */}
        <aside className="lg:col-span-4 faeda-card p-6 space-y-4 sticky top-20">
          <h2 className="text-base font-extrabold text-white faeda-section-title">
            {L("ما تراه الشركة", "What Companies See")}
          </h2>
          <p className="text-xs text-[#A9BCDC]">
            {L("عند زيارة ملفك للتواصل:", "When an employer reviews your profile:")}
          </p>
          <ul className="space-y-2.5 text-xs text-[#D7E3F8]">
            {[
              L("الجهات والمسميات بالترتيب الزمني", "Employers & titles in chronological order"),
              L("المشاريع وأثرها القابل للقياس", "Projects & measurable impact"),
              L("سنوات الخبرة الإجمالية", "Total verified years of experience"),
              L("الكلية والقسم ورئيس القسم", "College, department & academic chair"),
            ].map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#8FB4FF] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {entries[0] && (
            <div className="pt-4 border-t border-[#1E3B75] space-y-1">
              <div className="text-[11px] text-[#7C95BC]">{L("آخر جهة", "Latest Employer")}</div>
              <div className="text-sm font-bold text-white">{entries[0].company}</div>
              <div className="text-xs text-[#A9BCDC]">{entries[0].title}</div>
            </div>
          )}
        </aside>
      </div>
      {/* Sample Notice & Continue Your Journey (PDF p.27 / Screen 23) */}
      <p className="text-[11px] text-[#A9BCDC] text-start">
        {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
      </p>
      <ContinueJourneyStrip
        items={[
          {
            title: L("القيمة السوقية", "Market Value"),
            description: L("حاسبة مبنية على الإثباتات: المؤهل والتدرج الوظيفي والمشاريع", "Proof-based salary calculator"),
            to: "/candidate/market-value",
          },
          {
            title: L("الباقات والدفع", "Plans & Payment"),
            description: L("ثلاث باقات وطرق دفع وملخص الطلب", "Upgrade your visibility plan"),
            to: "/plans",
            accent: "sky",
          },
          {
            title: L("مركز التوثيق", "Verification Center"),
            description: L("توثيق الخبرات والمؤهلات والشهادات الدولية", "Verify roles & credentials"),
            to: "/candidate/verification",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
