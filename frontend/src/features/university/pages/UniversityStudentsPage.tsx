import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { tl, getLocalizedStudents } from "../utils/universityLocalization"
import { useUniversityStudents } from "../hooks/useUniversityStudents"
import { useUniversityActions } from "../hooks/useUniversityActions"
import { StudentAcademicCard } from "../components/StudentAcademicCard"
import { StandLeadsFeed } from "@/components/shared/StandLeadsFeed"
import { VerificationModal } from "../components/VerificationModal"
import { UniversityGraduatesPdfView } from "../components/UniversityGraduatesPdfView"
import type { UniversityStudentItem } from "../types/university.types"
import {
  Users,
  Search,
  Loader2,
  LayoutGrid,
  List,
} from "lucide-react"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function UniversityStudentsPage() {
  const { isRTL, language } = useTranslation()
  const [searchParams] = useSearchParams()
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"
  const [searchQuery, setSearchQuery] = useState("")
  const [departmentFilter, setDepartmentFilter] = useState("")
  const [qualificationFilter, setQualificationFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [verificationFilter, setVerificationFilter] = useState("")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showLegacyDirectory, setShowLegacyDirectory] = useState(false)

  const [verifyTarget, setVerifyTarget] = useState<UniversityStudentItem | null>(null)
  const { directVerifyStudent, isDirectVerifying } = useUniversityActions()

  const { data, isLoading } = useUniversityStudents({
    q: searchQuery || undefined,
    department: departmentFilter || undefined,
    qualification: qualificationFilter || undefined,
    status: statusFilter || undefined,
    verification_status: verificationFilter || undefined,
  })

  const handleConfirmDirectVerify = async (status: "verified" | "rejected", notes?: string) => {
    if (!verifyTarget) return
    if (status === "verified") {
      await directVerifyStudent({
        id: verifyTarget.id,
        payload: {
          degree: verifyTarget.educational_qualification,
          department: verifyTarget.department,
          graduation_year: verifyTarget.graduation_date,
          gpa: verifyTarget.gpa,
          notes,
        },
      })
    }
    setVerifyTarget(null)
  }

  const rawStudents = data?.students || []
  const students = getLocalizedStudents(rawStudents, language)

  return (
    <div className="space-y-6" dir={isRTL ? "rtl" : "ltr"}>
      {/* Primary PDF Page 43 View (Screen #39 — Graduate Tracking) */}
      <UniversityGraduatesPdfView
        useDemoMode={useDemoMode}
        isRTL={isRTL}
        language={language}
        students={students}
        isLoading={isLoading}
        onVerifyDirect={(t) => setVerifyTarget(t)}
      />

      {/* Collapse toggle preserving Live University Stand Feed & legacy cards */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setShowLegacyDirectory((v) => !v)}
          className="px-4 py-2 rounded-xl border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] text-xs font-bold text-[#8FB4FF] cursor-pointer transition-all"
        >
          {showLegacyDirectory
            ? tl(language, "إخفاء بطاقات الطلاب والستاند الجامعي", "Hide Detailed Cards & Smart Stand Feed", "विस्तृत छात्र कार्ड और स्मार्ट स्टैंड छुपाएं")
            : tl(language, "عرض بطاقات الطلاب التفصيلية والستاند الجامعي", "Show Detailed Student Cards & Smart Stand Feed", "विस्तृत छात्र कार्ड और स्मार्ट स्टैंड दिखाएं")}
        </button>
      </div>

      {showLegacyDirectory && (
        <div className="space-y-6">
          {/* Live University Stand Scanned Students Feed (SALES/HR localized) */}
          <StandLeadsFeed mode="university" />

          {/* Filter and Search Bar */}
      <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-4 md:p-6 backdrop-blur-xl shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className={`absolute top-1/2 -translate-y-1/2 ${
                isRTL ? "right-3.5" : "left-3.5"
              } w-4 h-4 text-muted-foreground`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tl(
                language,
                "ابحث باسم الطالب، التخصص، أو مجال العمل...",
                "Search by student name, major, skills...",
                "छात्र का नाम, मेजर या कौशल से खोजें..."
              )}
              className={`w-full ${
                isRTL ? "pr-10 pl-4" : "pl-10 pr-4"
              } py-2.5 rounded-2xl border border-[#1E3B75] bg-background text-white text-xs placeholder:text-muted-foreground focus:border-secondary focus:outline-none transition-colors`}
            />
          </div>

          {/* Department Filter */}
          <div className="w-full md:w-48">
            <input
              type="text"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              placeholder={tl(
                language,
                "تصفية بالتخصص...",
                "Filter by major...",
                "मेजर द्वारा फ़िल्टर करें..."
              )}
              className="w-full px-3.5 py-2.5 rounded-2xl border border-[#1E3B75] bg-background text-white text-xs placeholder:text-muted-foreground focus:border-secondary focus:outline-none transition-colors"
            />
          </div>

          {/* Qualification Filter */}
          <select
            value={qualificationFilter}
            onChange={(e) => setQualificationFilter(e.target.value)}
            className="w-full md:w-36 px-3 py-2.5 rounded-2xl border border-[#1E3B75] bg-background text-white text-xs focus:border-secondary focus:outline-none transition-colors"
          >
            <option value="">
              {tl(language, "جميع المؤهلات", "All Degrees", "सभी डिग्रियां")}
            </option>
            <option value="بكالوريوس">
              {tl(language, "بكالوريوس", "Bachelor", "बैचलर")}
            </option>
            <option value="ماجستير">
              {tl(language, "ماجستير", "Master", "मास्टर")}
            </option>
            <option value="دكتوراه">
              {tl(language, "دكتوراه", "PhD", "पीएचडी")}
            </option>
            <option value="دبلوم">
              {tl(language, "دبلوم", "Diploma", "डिप्लोमा")}
            </option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full md:w-36 px-3 py-2.5 rounded-2xl border border-[#1E3B75] bg-background text-white text-xs focus:border-secondary focus:outline-none transition-colors"
          >
            <option value="">
              {tl(language, "جميع الحالات", "All Status", "सभी स्थितियां")}
            </option>
            <option value="خريج">
              {tl(language, "خريج", "Graduate", "स्नातक")}
            </option>
            <option value="طالب">
              {tl(language, "طالب", "Student", "छात्र")}
            </option>
          </select>

          {/* Verification Status */}
          <select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            className="w-full md:w-36 px-3 py-2.5 rounded-2xl border border-[#1E3B75] bg-background text-white text-xs focus:border-secondary focus:outline-none transition-colors"
          >
            <option value="">
              {tl(language, "حالة التوثيق", "Verification", "सत्यापन स्थिति")}
            </option>
            <option value="verified">
              {tl(language, "موثق", "Verified", "सत्यापित")}
            </option>
            <option value="pending">
              {tl(language, "معلق", "Pending", "लंबित")}
            </option>
            <option value="unrequested">
              {tl(language, "غير موثق", "Unverified", "असत्यापित")}
            </option>
          </select>

          {/* View mode toggle */}
          <div className="flex items-center gap-1 bg-background rounded-2xl border border-[#1E3B75] p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-xl transition-all ${viewMode === "grid" ? "bg-primary text-white" : "text-muted-foreground hover:text-white"}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-xl transition-all ${viewMode === "list" ? "bg-primary text-white" : "text-muted-foreground hover:text-white"}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            {tl(language, `عرض ${students.length} نتيجة`, `Showing ${students.length} results`, `${students.length} परिणाम दिखा रहे हैं`)}
          </span>
          {(searchQuery || departmentFilter || qualificationFilter || statusFilter || verificationFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("")
                setDepartmentFilter("")
                setQualificationFilter("")
                setStatusFilter("")
                setVerificationFilter("")
              }}
              className="text-primary hover:text-primary/80 font-bold"
            >
              {tl(language, "مسح جميع المرشحات", "Clear All Filters", "सभी फ़िल्टर साफ़ करें")}
            </button>
          )}
        </div>
      </div>

      {/* Grid of Student Cards */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : students.length > 0 ? (
        <div className={viewMode === "grid" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
          {students.map((student) => (
            <StudentAcademicCard
              key={student.id}
              student={student}
              onVerifyDirect={(t) => setVerifyTarget(t)}
              isRtl={isRTL}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-12 text-center backdrop-blur-xl shadow-xl">
          <Users className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
          <h3 className="text-base font-bold text-white">
            {tl(
              language,
              "لم يتم العثور على نتائج مطابقة",
              "No students found",
              "कोई छात्र नहीं मिला"
            )}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
            {tl(
              language,
              "جرب تعديل معايير البحث أو تصفية التخصصات لعرض المزيد من الطلاب والخريجين.",
              "Try adjusting search criteria or clearing filters.",
              "अधिक छात्र देखने के लिए खोज मानदंड या फ़िल्टर समायोजित करें।"
            )}
          </p>
        </div>
      )}
        </div>
      )}

      {/* Verification Modal */}
      {verifyTarget && (
        <VerificationModal
          isOpen={Boolean(verifyTarget)}
          onClose={() => setVerifyTarget(null)}
          studentName={verifyTarget.fullname}
          degree={verifyTarget.educational_qualification}
          department={verifyTarget.department}
          graduationYear={verifyTarget.graduation_date}
          gpa={verifyTarget.gpa}
          onSubmit={handleConfirmDirectVerify}
          isLoading={isDirectVerifying}
          isRtl={isRTL}
        />
      )}
      <ContinueJourneyStrip
        items={[
          {
            title: tl(language, "التدريب التعاوني", "Co-op Training", "सहकारी प्रशिक्षण"),
            description: tl(language, "التدريب التعاوني: الطلاب والجهات والمشرفون والمواقع", "Students, employers, supervisors & locations", "छात्र, कंपनियां, पर्यवेक्षक और स्थान"),
            to: "/university/coop-supervision",
            accent: "cobalt",
          },
          {
            title: tl(language, "الابتكارات", "Innovations", "नवाचार"),
            description: tl(language, "ابتكارات الجامعة ومراحلها وربطها بالجهات", "University innovations & partner links", "विश्वविद्यालय के नवाचार और साझेदार"),
            to: "/university/incubator",
            accent: "sky",
          },
          {
            title: tl(language, "صفحة الجامعة", "University Profile", "विश्वविद्यालय प्रोफ़ाइल"),
            description: tl(language, "الصفحة العامة للجامعة", "Public university page", "सार्वजनिक विश्वविद्यालय पृष्ठ"),
            to: "/university/profile",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}

