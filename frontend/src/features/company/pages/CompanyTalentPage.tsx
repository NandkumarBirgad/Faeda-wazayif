import { useState } from "react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { useCompanyTalent } from "../hooks/useCompanyTalent"
import { companyService } from "../services/company.service"
import { TalentCard } from "../components/TalentCard"
import { EmployerCandidateModal } from "../components/EmployerCandidateModal"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ROUTES } from "@/config/routes"
import type { CompanyTalentDetail } from "../types/company.types"
import {
  Search,
  Loader2,
  Users,
} from "lucide-react"

export function CompanyTalentPage() {
  const { isRTL, tl } = useTrilingual()
  const [searchQuery, setSearchQuery] = useState("")
  const [fieldFilter, setFieldFilter] = useState("")
  const [experienceFilter, setExperienceFilter] = useState("")
  const [selectedTalent, setSelectedTalent] = useState<CompanyTalentDetail | null>(null)

  const { data, isLoading, error } = useCompanyTalent({
    q: searchQuery || undefined,
    field: fieldFilter || undefined,
    experience: experienceFilter || undefined,
  })

  const handleViewTalent = async (cand: any) => {
    setSelectedTalent(cand as any)
    try {
      const fullDetail = await companyService.getTalentDetail(cand.userId || cand.id)
      if (fullDetail) {
        setSelectedTalent(fullDetail)
      }
    } catch {
      // Keep candidate snapshot
    }
  }

  return (
    <div className="space-y-8 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-white sm:text-2xl flex items-center gap-2">
            <Search className="h-7 w-7 text-[#8FB4FF]" />
            <span>{tl("سوق واستكشاف الكفاءات المهنية", "Talent Discovery Hub", "प्रतिभा खोज केंद्र")}</span>
          </h1>
          <p className="mt-1 text-xs text-[#A9BCDC]">
            {tl(
              "ابحث عن أفضل الكفاءات الوطنية الموثقة والمصنفة بحسب القيمة السوقية ومصفوفة المهارات",
              "Discover verified talent, benchmarked by market value and specialized capabilities",
              "बाजार मूल्य और विशेषज्ञ कौशल के आधार पर सत्यापित प्रतिभा खोजें"
            )}
          </p>
        </div>
      </div>

      {/* ── Search & Filter Bar ──────────────────────────────────────── */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 shadow-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Query input */}
          <div className="sm:col-span-1">
            <label className="block text-xs font-semibold text-[#A9BCDC] mb-1.5 flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-[#8FB4FF]" />
              <span>{tl("البحث بالاسم أو المهارة:", "Search Keywords:", "नाम या कौशल से खोजें:")}</span>
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tl("مثال: Kubernetes, React, مهندس سحابي...", "e.g. Python, DevOps...", "जैसे: Python, React, DevOps...")}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none"
            />
          </div>

          {/* Field Filter */}
          <div>
            <label className="block text-xs font-semibold text-[#A9BCDC] mb-1.5">
              {tl("المجال المهني:", "Professional Field:", "पेशेवर क्षेत्र:")}
            </label>
            <select
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-[#2F6BF0] focus:outline-none"
            >
              <option value="">{tl("جميع التخصصات والمجالات", "All Fields", "सभी क्षेत्र")}</option>
              <option value="هندسة البرمجيات">{tl("هندسة البرمجيات والتقنية", "Software Engineering & Tech", "सॉफ्टवेयर इंजीनियरिंग और तकनीक")}</option>
              <option value="الذكاء الاصطناعي">{tl("الذكاء الاصطناعي وعلم البيانات", "AI & Data Science", "एआई और डेटा साइंस")}</option>
              <option value="الأمن السيبراني">{tl("الأمن السيبراني", "Cybersecurity", "साइबर सुरक्षा")}</option>
              <option value="إدارة المشاريع">{tl("إدارة المشاريع والمنتجات", "Project & Product Management", "प्रोजेक्ट और प्रोडक्ट प्रबंधन")}</option>
              <option value="تصميم واجهات">{tl("تصميم تجربة وواجهات المستخدم", "UI/UX Design", "यूआई/यूएक्स डिज़ाइन")}</option>
            </select>
          </div>

          {/* Experience Filter */}
          <div>
            <label className="block text-xs font-semibold text-[#A9BCDC] mb-1.5">
              {tl("سنوات الخبرة:", "Experience Level:", "अनुभव स्तर:")}
            </label>
            <select
              value={experienceFilter}
              onChange={(e) => setExperienceFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs focus:border-[#2F6BF0] focus:outline-none"
            >
              <option value="">{tl("جميع مستويات الخبرة", "All Experience Levels", "सभी अनुभव स्तर")}</option>
              <option value="حديث تخرج">{tl("حديث تخرج (0-1 سنة)", "Fresh Graduate (0-1 yr)", "नव स्नातक (0-1 वर्ष)")}</option>
              <option value="1-3 سنوات">{tl("1-3 سنوات", "1-3 years", "1-3 वर्ष")}</option>
              <option value="4-7 سنوات">{tl("4-7 سنوات", "4-7 years", "4-7 वर्ष")}</option>
              <option value="أكثر من 8 سنوات">{tl("أكثر من 8 سنوات", "8+ years", "8+ वर्ष")}</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Talent Grid ──────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-[#A9BCDC]">
            <Loader2 className="h-8 w-8 animate-spin text-[#2F6BF0]" />
            <span className="text-xs font-semibold">
              {tl("جاري استكشاف الكفاءات المتاحة...", "Discovering Candidates...", "उपलब्ध प्रतिभाएं खोजी जा रही हैं...")}
            </span>
          </div>
        </div>
      ) : error || !data ? (
        <div className="rounded-2xl border border-rose-500/25 bg-[#0B1E42]/90 p-8 text-center text-rose-400 text-xs font-bold">
          {tl("تعذر تحميل قائمة الكفاءات", "Failed to load talent", "प्रतिभा सूची लोड नहीं हो सकी")}
        </div>
      ) : data.talent.length === 0 ? (
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-12 text-center text-[#A9BCDC] space-y-3">
          <Users className="mx-auto h-12 w-12 text-[#8FB4FF]/50" />
          <h3 className="text-sm font-bold text-white">
            {tl("لا توجد كفاءات مطابقة لمعايير البحث", "No candidates found", "कोई उम्मीदवार नहीं मिला")}
          </h3>
          <p className="text-xs text-[#A9BCDC] max-w-sm mx-auto">
            {tl(
              "يرجى تجربة كلمات بحث أخرى أو إزالة الفلاتر لعرض الكفاءات المهنية المتاحة.",
              "Try broadening your search terms or clearing filters.",
              "अन्य खोज शब्द आज़माएं या फ़िल्टर हटाएं।"
            )}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.talent.map((t) => (
            <TalentCard
              key={t.id}
              talent={t}
              onView={handleViewTalent}
              isRtl={isRTL}
            />
          ))}
        </div>
      )}

      {/* ── Full Candidate Profile Modal ─────────────────────────────── */}
      <EmployerCandidateModal
        isOpen={Boolean(selectedTalent)}
        onClose={() => setSelectedTalent(null)}
        candidate={selectedTalent}
        isRtl={isRTL}
      />

      <ContinueJourneyStrip
        items={[
          { title: tl("لوحة الشركة", "Company Dashboard", "कंपनी डैशबोर्ड"), description: tl("متابعة الطلبات والمقابلات", "Pipeline & interviews", "पाइपलाइन और साक्षात्कार"), to: ROUTES.COMPANY.DASHBOARD },
          { title: tl("استقطاب الفرق", "Team Sourcing", "टीम भर्ती"), description: tl("اكتشف فرقاً جاهزة", "Discover pre-built squads", "तैयार टीमें खोजें"), to: ROUTES.COMPANY.TEAMS },
          { title: tl("الوظائف", "Jobs", "नौकरियां"), description: tl("إدارة الوظائف المعلنة", "Manage open jobs", "खुली नौकरियां प्रबंधित करें"), to: ROUTES.COMPANY.JOBS },
        ]}
      />
    </div>
  )
}
