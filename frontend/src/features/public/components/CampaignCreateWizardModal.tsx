/**
 * features/public/components/CampaignCreateWizardModal.tsx
 *
 * Persona-driven Campaign Creation & Publishing Wizard:
 * 1. Checks & validates account type (University, Company, Job Seeker)
 * 2. Dynamically loads account-specific campaign categories:
 *    - University: Research Paper, Job Fair, Achievement, Innovation, International Awards
 *    - Company: General Hiring, Specific Field (AI/Data), Brand Image, Talent Community, Team Spotlight, Innovation, Scientific Message
 *    - Job Seeker: Portfolio Showcase, Open to Work, Capstone Project, Specialized Skills
 * 3. Content + Image/Video Media + Call To Action (CTA)
 * 4. Target Audience Engine (Roles, Specializations, Locations)
 * 5. Instant Publishing with live preview
 */
import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  X,
  Sparkles,
  GraduationCap,
  Building2,
  UserCheck,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Image as ImageIcon,
  Video,
  FileText,
  UploadCloud,
  Loader2,
  Target,
  Rocket,
  ExternalLink,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Briefcase,
  ShieldCheck,
  Award,
  BookOpen,
  Users,
  Calendar,
  RotateCcw,
} from "lucide-react"
import {
  ACCOUNT_POST_TYPES,
  type CreatePostDTO,
  type CampaignAudience,
  type BudgetType,
} from "../types/posts.types"
import { useTranslation } from "@/i18n"
import { useAuthStore } from "@/store/auth.store"
import toast from "react-hot-toast"

interface CampaignCreateWizardModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: (newPost: any) => void
  initialAccountType?: "university" | "company" | "candidate"
  initialCandidateMode?: "coop_trainee" | "graduate"
  initialCompanyMode?: "graduate_hiring" | "coop_programs"
  initialTeamId?: string
}

// Preset banner images for quick selection
const PRESET_BANNERS = [
  {
    title: "AI & Tech",
    url: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=600&fit=crop",
  },
  {
    title: "Career & Business",
    url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=600&fit=crop",
  },
  {
    title: "Research & Academic",
    url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&h=600&fit=crop",
  },
  {
    title: "Innovation & Future",
    url: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=600&fit=crop",
  },
]

const TARGET_SPECIALIZATIONS = [
  {
    key: "ai_software",
    ar: "الذكاء الاصطناعي وهندسة البرمجيات",
    en: "AI & Software Engineering",
    hi: "एआई और सॉफ्टवेयर इंजीनियरिंग",
  },
  {
    key: "cybersecurity",
    ar: "الأمن السيبراني",
    en: "Cybersecurity",
    hi: "साइबर सुरक्षा",
  },
  {
    key: "data_cloud",
    ar: "علم البيانات والحوسبة السحابية",
    en: "Data Science & Cloud Computing",
    hi: "डेटा विज्ञान और क्लाउड कंप्यूटिंग",
  },
  {
    key: "business_marketing",
    ar: "إدارة الأعمال والتسويق",
    en: "Business & Marketing",
    hi: "व्यवसाय और विपणन",
  },
  {
    key: "engineering",
    ar: "الهندسة الكهربائية والميكانيكية",
    en: "Electrical & Mechanical Engineering",
    hi: "इंजीनियरिंग",
  },
  {
    key: "agtech",
    ar: "التقنية الحيوية والزراعية",
    en: "Biotech & AgTech",
    hi: "बायोटेक और एगटेक",
  },
  {
    key: "all",
    ar: "جميع التخصصات",
    en: "All Specializations",
    hi: "सभी विशेषज्ञता",
  },
]

const TARGET_LOCATIONS = [
  {
    key: "riyadh",
    ar: "الرياض",
    en: "Riyadh",
    hi: "रियाद",
  },
  {
    key: "eastern",
    ar: "المنطقة الشرقية (الدمام والخبر والأحساء)",
    en: "Eastern Province (Dammam, Khobar, Al-Ahsa)",
    hi: "पूर्वी प्रांत (दम्माम, खोबार, अल-अहसा)",
  },
  {
    key: "makkah_jeddah",
    ar: "مكة المكرمة وجدة",
    en: "Makkah & Jeddah",
    hi: "मक्का और जेद्दा",
  },
  {
    key: "remote",
    ar: "عن بُعد (Remote)",
    en: "Remote",
    hi: "रिमोट",
  },
  {
    key: "all_saudi",
    ar: "جميع مناطق المملكة",
    en: "All Saudi Regions",
    hi: "सभी सऊदी क्षेत्र",
  },
]

export function CampaignCreateWizardModal({
  isOpen,
  onClose,
  onSuccess,
  initialAccountType,
  initialCandidateMode,
  initialCompanyMode,
  initialTeamId,
}: CampaignCreateWizardModalProps) {
  const { language } = useTranslation()
  const { user } = useAuthStore()

  const tl = (ar: string, en: string, hi?: string) => {
    if (language === "ar") return ar
    if (language === "hi") return hi || en
    return en
  }

  // Detect account type from logged-in session, with option to test/switch personas
  const userRole = user?.role
  const detectedRole: "university" | "company" | "candidate" =
    userRole === "university" ? "university" : userRole === "candidate" ? "candidate" : "company"
  const [accountType, setAccountType] = useState<"university" | "company" | "candidate">(
    initialAccountType || detectedRole
  )

  // Sub-persona modes for Candidate and Company
  // Candidate: "coop_trainee" (لم يتخرج بعد • متطلب تخرج) vs "graduate" (خريج • باحث عن عمل)
  const [candidateMode, setCandidateMode] = useState<"coop_trainee" | "graduate">(
    initialCandidateMode || "coop_trainee"
  )
  // Company: "graduate_hiring" (توظيف دوام كامل) vs "coop_programs" (برامج تدريب تعاوني للطلاب)
  const [companyMode, setCompanyMode] = useState<"graduate_hiring" | "coop_programs">(
    initialCompanyMode || "graduate_hiring"
  )
  const [showAccountSwitchMenu, setShowAccountSwitchMenu] = useState(false)

  // Current wizard step (1 to 6)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1)

  // Form State
  const [selectedPostType, setSelectedPostType] = useState<string>(
    accountType === "university"
      ? "research_paper"
      : accountType === "company"
      ? "hiring_general"
      : "coop_seeking"
  )
  const [title, setTitle] = useState("")
  const [summary, setSummary] = useState("")
  const [content, setContent] = useState("")
  const [tagsInput, setTagsInput] = useState("")
  const [ctaText, setCtaText] = useState("")
  const [ctaUrl, setCtaUrl] = useState("")

  // Team Attribution State (Optional — publishes under Team Logo + Underlined Name above Member Title)
  const [availableTeams, setAvailableTeams] = useState<{ id: string; name: string; logoUrl?: string | null }[]>([])
  const [selectedTeamId, setSelectedTeamId] = useState<string>(initialTeamId || "")
  const [teamMemberRole, setTeamMemberRole] = useState<string>("Software Developer")
  const [teamMemberName, setTeamMemberName] = useState<string>(user?.name || "")

  useEffect(() => {
    if (initialTeamId) {
      setSelectedTeamId(initialTeamId)
      setAccountType("candidate")
      setSelectedPostType("portfolio_showcase")
    }
  }, [initialTeamId])

  useEffect(() => {
    if (!isOpen) return
    let active = true
    fetch("/api/v1/teams?page_size=25")
      .then((r) => r.json())
      .then((res) => {
        if (active && Array.isArray(res?.teams)) {
          setAvailableTeams(res.teams)
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [isOpen])

  // Media State
  const [mediaType, setMediaType] = useState<"image" | "video" | "document">("image")
  const [coverImage, setCoverImage] = useState(PRESET_BANNERS[0].url)
  const [videoUrl, setVideoUrl] = useState("")
  const [documentUrl, setDocumentUrl] = useState("")
  const [documentTitle, setDocumentTitle] = useState("")
  const [isUploadingDoc, setIsUploadingDoc] = useState(false)

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploadingDoc(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      const res = await fetch("/api/v1/campaigns/upload-document", {
        method: "POST",
        body: formData,
      })
      const data = await res.json()
      if (data.file_url) {
        setDocumentUrl(data.file_url)
        if (!documentTitle) setDocumentTitle(file.name.replace(/\.[^/.]+$/, ""))
        toast.success(tl("تم رفع ملف الـ PDF بنجاح!", "PDF uploaded successfully!", "पीडीएफ सफलतापूर्वक अपलोड किया गया!"))
      } else {
        toast.error(data.error || "Upload failed")
      }
    } catch {
      toast.error(tl("تعذر رفع الملف", "Failed to upload file", "फ़ाइल अपलोड करने में विफल"))
    } finally {
      setIsUploadingDoc(false)
    }
  }

  // Target Audience State
  const [targetRoles, setTargetRoles] = useState<("candidate" | "company" | "university")[]>([
    accountType === "university"
      ? "candidate"
      : accountType === "company"
      ? "candidate"
      : "company",
  ])
  const [selectedSpecializations, setSelectedSpecializations] = useState<string[]>([
    "الذكاء الاصطناعي وهندسة البرمجيات",
  ])
  const [selectedLocations, setSelectedLocations] = useState<string[]>([
    "الرياض",
    "جميع مناطق المملكة",
  ])

  // ── Budget State ──
  const [budgetType, setBudgetType] = useState<BudgetType>("free")
  const [totalBudget, setTotalBudget] = useState<string>("")
  const [dailyBudget, setDailyBudget] = useState<string>("")
  const [currency] = useState("SAR")
  const [durationDays, setDurationDays] = useState<string>("7")

  // Derived: estimated proposed reach (never guaranteed)
  const computedReach = (() => {
    const tb = parseFloat(totalBudget) || 0
    const db = parseFloat(dailyBudget) || 0
    const days = parseInt(durationDays) || 1
    const numRoles = targetRoles.length
    const numLocs = selectedLocations.length
    const breadth = Math.max(1, (numRoles + numLocs) * 0.5)
    const effective = tb + db * days
    const mult = effective > 0 ? 1 + effective / 500 : 1
    const est = Math.round(5000 * breadth * mult)
    return { min: Math.max(100, Math.round(est * 0.7)), max: Math.round(est * 1.4) }
  })()

  const [isSubmitting, setIsSubmitting] = useState(false)

  // When account type switches, adjust default sub-type
  const handleAccountTypeChange = (acc: "university" | "company" | "candidate") => {
    setAccountType(acc)
    if (acc === "university") {
      setSelectedPostType("research_paper")
      setTargetRoles(["candidate", "company"])
      setCtaText(tl("تحميل الورقة العلمية", "Download Research Paper", "शोध पत्र डाउनलोड करें"))
      setTitle(tl("بحث علمي رائد في تقنيات الطاقة النظيفة والذكاء الاصطناعي 2026", "Pioneering Research Paper in AI 2026", "एआई 2026 में अग्रणी शोध पत्र"))
    } else if (acc === "company") {
      setSelectedPostType(companyMode === "coop_programs" ? "coop_opportunity" : "hiring_general")
      setTargetRoles(["candidate"])
      setCtaText(
        companyMode === "coop_programs"
          ? tl("التقديم على برنامج التدريب التعاوني", "Apply for Co-op Program", "सहकारी प्रशिक्षण कार्यक्रम के लिए आवेदन करें")
          : tl("تقديم طلب التوظيف", "Apply for Job", "नौकरी के लिए आवेदन करें")
      )
      setTitle(
        companyMode === "coop_programs"
          ? tl("فتح باب التقديم لبرنامج التدريب التعاوني لطلاب الجامعات قبل التخرج 2026", "University Co-op Training Program 2026", "विश्वविद्यालय सहकारी प्रशिक्षण कार्यक्रम 2026")
          : tl("حملة استقطاب وتوظيف الكفاءات التقنية المتخصصة 2026", "Specialized Tech Talent Hiring Drive 2026", "विशेष तकनीकी प्रतिभा भर्ती अभियान 2026")
      )
    } else {
      if (candidateMode === "coop_trainee") {
        setSelectedPostType("coop_seeking")
        setTargetRoles(["company"])
        setCtaText(tl("تقديم طلب تدريب تعاوني", "Apply for Co-op Placement", "सहकारी प्रशिक्षण के लिए आवेदन करें"))
        setTitle(
          tl(
            "طالب قيد التخرج - أبحث عن فرصة تدريب تعاوني معتمدة لإتمام متطلبات البكالوريوس (400 ساعة)",
            "Undergraduate Senior Seeking Verified Co-op Internship for Graduation",
            "स्नातक अंतिम वर्ष का छात्र - स्नातक के लिए 400 घंटे का सहकारी प्रशिक्षण"
          )
        )
      } else {
        setSelectedPostType("portfolio_showcase")
        setTargetRoles(["company"])
        setCtaText(tl("استعراض ملف الأعمال والسيرة الذاتية", "View Portfolio & CV", "पोर्टफोलियो और सीवी देखें"))
        setTitle(
          tl(
            "مهندس برمجيات ونظم سحابية - متاح لفرص العمل والتوظيف الفوري",
            "Software & Cloud Engineer - Available for Full-Time Roles",
            "सॉफ्टवेयर और क्लाउड इंजीनियर - पूर्णकालिक भूमिकाओं के लिए उपलब्ध"
          )
        )
      }
    }
  }

  const handleCandidateModeChange = (mode: "coop_trainee" | "graduate") => {
    setCandidateMode(mode)
    if (mode === "coop_trainee") {
      setSelectedPostType("coop_seeking")
      setTargetRoles(["company"])
      setCtaText(tl("تقديم طلب تدريب تعاوني", "Apply for Co-op Placement", "सहकारी प्रशिक्षण के लिए आवेदन करें"))
      setTitle(
        tl(
          "طالب قيد التخرج - أبحث عن فرصة تدريب تعاوني معتمدة لإتمام متطلبات البكالوريوس (400 ساعة)",
          "Undergraduate Senior Seeking Verified Co-op Internship for Graduation",
          "स्नातक अंतिम वर्ष का छात्र - स्नातक के लिए 400 घंटे का सहकारी प्रशिक्षण"
        )
      )
    } else {
      setSelectedPostType("portfolio_showcase")
      setTargetRoles(["company"])
      setCtaText(tl("استعراض ملف الأعمال والسيرة الذاتية", "View Portfolio & CV", "पोर्टफोलियो और सीवी देखें"))
      setTitle(
        tl(
          "مهندس برمجيات ونظم سحابية - متاح لفرص العمل والتوظيف الفوري",
          "Software & Cloud Engineer - Available for Full-Time Roles",
          "सॉफ्टवेयर और क्लाउड इंजीनियर - पूर्णकालिक भूमिकाओं के लिए उपलब्ध"
        )
      )
    }
  }

  const handleCompanyModeChange = (mode: "graduate_hiring" | "coop_programs") => {
    setCompanyMode(mode)
    if (mode === "coop_programs") {
      setSelectedPostType("coop_opportunity")
      setTargetRoles(["candidate"])
      setCtaText(tl("التقديم على برنامج التدريب التعاوني", "Apply for Co-op Program", "सहकारी प्रशिक्षण कार्यक्रम के लिए आवेदन करें"))
      setTitle(
        tl(
          "فتح باب التقديم لبرنامج التدريب التعاوني لطلاب الجامعات قبل التخرج 2026",
          "Announcing University Co-op Training Program for Undergraduates 2026",
          "अंडरग्रेजुएट छात्रों के लिए विश्वविद्यालय सहकारी प्रशिक्षण कार्यक्रम 2026"
        )
      )
    } else {
      setSelectedPostType("hiring_general")
      setTargetRoles(["candidate"])
      setCtaText(tl("تقديم طلب التوظيف", "Apply for Job", "नौकरी के लिए आवेदन करें"))
      setTitle(
        tl(
          "حملة استقطاب وتوظيف الكفاءات التقنية المتخصصة 2026",
          "Specialized Technical Talent Hiring Drive 2026",
          "विशेष तकनीकी प्रतिभा भर्ती अभियान 2026"
        )
      )
    }
  }

  const toggleTargetRole = (role: "candidate" | "company" | "university") => {
    if (targetRoles.includes(role)) {
      if (targetRoles.length > 1) {
        setTargetRoles(targetRoles.filter((r) => r !== role))
      }
    } else {
      setTargetRoles([...targetRoles, role])
    }
  }

  const toggleSpecialization = (spec: string) => {
    if (selectedSpecializations.includes(spec)) {
      if (selectedSpecializations.length > 1) {
        setSelectedSpecializations(selectedSpecializations.filter((s) => s !== spec))
      }
    } else {
      setSelectedSpecializations([...selectedSpecializations, spec])
    }
  }

  const toggleLocation = (loc: string) => {
    if (selectedLocations.includes(loc)) {
      if (selectedLocations.length > 1) {
        setSelectedLocations(selectedLocations.filter((l) => l !== loc))
      }
    } else {
      setSelectedLocations([...selectedLocations, loc])
    }
  }

  const handleNext = () => {
    if (currentStep === 1 && !selectedPostType) {
      toast.error(tl("يرجى اختيار تصنيف الحملة", "Please select a campaign category", "कृपया अभियान श्रेणी चुनें"))
      return
    }
    if (currentStep === 2 && (!title.trim() || !content.trim())) {
      toast.error(
        tl(
          "يرجى إدخال عنوان الحملة ومحتواها",
          "Please enter campaign title and content",
          "कृपया अभियान शीर्षक और सामग्री दर्ज करें"
        )
      )
      return
    }
    // Budget validation for non-free budgets
    if (currentStep === 5) {
      if (budgetType === "total" && (!totalBudget || parseFloat(totalBudget) <= 0)) {
        toast.error(tl("يرجى إدخال إجمالي الميزانية", "Please enter a valid total budget", "कृपया एक वैध कुल बजट दर्ज करें"))
        return
      }
      if (budgetType === "daily" && (!dailyBudget || parseFloat(dailyBudget) <= 0)) {
        toast.error(tl("يرجى إدخال الميزانية اليومية", "Please enter a valid daily budget", "कृपया एक वैध दैनिक बजट दर्ज करें"))
        return
      }
    }
    if (currentStep < 6) {
      setCurrentStep((prev) => (prev + 1) as any)
    }
  }

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => (prev - 1) as any)
    }
  }

  const handlePublish = async () => {
    if (!title.trim() || !content.trim()) {
      toast.error(tl("العنوان والمحتوى مطلوبان", "Title and content are required", "शीर्षक और सामग्री आवश्यक हैं"))
      return
    }

    setIsSubmitting(true)
    try {
      const parsedTags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)

      const targetAudience: CampaignAudience = {
        roles: targetRoles,
        targetSpecializations: selectedSpecializations,
        targetLocations: selectedLocations,
      }

      const chosenTeam = availableTeams.find((t) => String(t.id) === String(selectedTeamId))
      const resolvedAuthorName =
        (selectedTeamId && teamMemberName.trim()) ||
        user?.name ||
        (accountType === "university"
          ? tl("جامعة الملك فيصل", "King Faisal University", "किंग फैसल विश्वविद्यालय")
          : accountType === "company"
          ? tl("شركة وطنية رائدة", "Leading National Enterprise", "अग्रणी राष्ट्रीय उद्यम")
          : (candidateMode === "coop_trainee" ? tl("طالب متدرب تعاوني", "Co-op Trainee Student", "सहकारी प्रशिक्षु छात्र") : tl("مهندس برمجيات متميز", "Professional Engineer", "पेशेवर इंजीनियर")))

      const dto: CreatePostDTO = {
        title: title.trim(),
        summary: summary.trim() || content.trim().slice(0, 140) + "...",
        content: content.trim(),
        category:
          accountType === "university"
            ? tl("الأبحاث والابتكار", "Research & Innovation", "अनुसंधान और नवाचार")
            : accountType === "company"
            ? (companyMode === "coop_programs" ? tl("برامج التدريب التعاوني", "Co-op Programs", "सहकारी प्रशिक्षण") : tl("استقطاب كفاءات", "Talent Acquisition", "प्रतिभा भर्ती"))
            : (candidateMode === "coop_trainee" ? tl("التدريب التعاوني وتخرج", "Co-op & Capstone", "सहकारी प्रशिक्षण") : tl("المشاريع والأعمال", "Portfolio & Projects", "परियोजनाएं")),
        accountType,
        postType: selectedPostType,
        coverImage: mediaType === "image" ? coverImage : (mediaType === "document" ? "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&h=600&fit=crop" : undefined),
        mediaType,
        videoUrl: mediaType === "video" ? videoUrl : undefined,
        documentUrl: mediaType === "document" ? (documentUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf") : undefined,
        documentTitle: mediaType === "document" ? (documentTitle || title.trim()) : undefined,
        ctaText: ctaText.trim() || undefined,
        ctaUrl: ctaUrl.trim() || undefined,
        targetAudience,
        tags: parsedTags.length > 0 ? parsedTags : [title.trim().split(" ")[0]],
        authorName: resolvedAuthorName,
        authorTitle: selectedTeamId ? teamMemberRole.trim() || "Software Developer" : undefined,
        teamId: selectedTeamId || undefined,
        teamName: chosenTeam?.name,
        teamLogo: chosenTeam?.logoUrl || undefined,
        teamMemberRole: selectedTeamId ? teamMemberRole.trim() || "Software Developer" : undefined,
        // ── Budget fields ──
        budgetType,
        totalBudget: budgetType !== "free" && totalBudget ? parseFloat(totalBudget) : null,
        dailyBudget: budgetType === "daily" && dailyBudget ? parseFloat(dailyBudget) : null,
        currency,
        durationDays: durationDays ? parseInt(durationDays) : null,
      }

      onSuccess(dto)
      toast.success(
        tl(
          "تم إطلاق ونشر الحملة بنجاح وستظهر للمستخدمين المستهدفين!",
          "Campaign published successfully and targeted to relevant users!",
          "अभियान सफलतापूर्वक प्रकाशित हुआ और लक्षित उपयोगकर्ताओं को दिखाई देगा!"
        )
      )
      onClose()
    } catch {
      toast.error(tl("تعذر نشر الحملة", "Failed to publish campaign", "अभियान प्रकाशित करने में विफल"))
    } finally {
      setIsSubmitting(false)
    }
  }

  const availableCategories = useMemo(() => {
    if (accountType === "university") {
      return ACCOUNT_POST_TYPES.university || []
    }
    if (accountType === "company") {
      if (companyMode === "coop_programs") {
        return (ACCOUNT_POST_TYPES.company || []).filter((c) =>
          ["coop_opportunity", "talent_pool", "company_innovation", "brand_image"].includes(c.key)
        )
      }
      return ACCOUNT_POST_TYPES.company || []
    }
    // Candidate
    if (candidateMode === "coop_trainee") {
      return (ACCOUNT_POST_TYPES.candidate || []).filter((c) =>
        ["coop_seeking", "capstone_project", "academic_skills", "supervisor_endorsement"].includes(c.key)
      )
    }
    return (ACCOUNT_POST_TYPES.candidate || []).filter((c) =>
      ["portfolio_showcase", "seeking_work", "certifications", "career_tips"].includes(c.key)
    )
  }, [accountType, candidateMode, companyMode])

  if (!isOpen) return null

  const getCatIcon = (key: string) => {
    switch (key) {
      case "coop_seeking":
      case "coop_opportunity":
      case "coop_partnerships":
        return GraduationCap
      case "capstone_project":
        return Rocket
      case "academic_skills":
        return Award
      case "supervisor_endorsement":
        return BookOpen
      case "portfolio_showcase":
        return Briefcase
      case "seeking_work":
        return UserCheck
      case "certifications":
        return ShieldCheck
      case "career_tips":
        return TrendingUp
      case "hiring_general":
        return Users
      case "hiring_specialized":
        return Target
      case "research_paper":
        return FileText
      case "job_fair":
        return Calendar
      default:
        return Sparkles
    }
  }

  const activeCategoryObj = availableCategories.find((c) => c.key === selectedPostType)

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-3xl bg-[#09152C] border border-white/10 rounded-3xl p-5 sm:p-7 shadow-2xl relative text-start max-h-[92vh] flex flex-col"
        >
          {/* Top Bar with Close */}
          <button
            onClick={onClose}
            className="absolute top-5 end-5 p-2 rounded-xl text-muted-foreground hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Modal Header & Persona Verification Badge */}
          <div className="space-y-3 pb-4 border-b border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-3 pe-8">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary/20 text-secondary border border-primary/30">
                  <Rocket className="w-3.5 h-3.5" />
                  <span>
                    {tl("إطلاق ونشر حملة موجهة", "Create & Publish Targeted Campaign", "लक्षित अभियान बनाएं और प्रकाशित करें")}
                  </span>
                </span>
                <h3 className="text-xl sm:text-2xl font-black font-heading text-white mt-1">
                  {tl("معالج إطلاق الحملات الذكية", "Smart Campaign Launch Wizard", "स्मार्ट अभियान लॉन्च विज़ार्ड")}
                </h3>
              </div>

              {/* Account Role & Sub-Persona Selector */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                {accountType === "candidate" ? (
                  <div className="flex items-center gap-1 p-1 bg-black/50 rounded-2xl border border-white/10 shadow-lg">
                    {/* Co-op Trainee (Undergraduate - لم يتخرج بعد) */}
                    <button
                      type="button"
                      onClick={() => handleCandidateModeChange("coop_trainee")}
                      className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                        candidateMode === "coop_trainee"
                          ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 text-white shadow-lg shadow-emerald-950/60 border border-emerald-400/50"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <GraduationCap className="w-4 h-4 text-emerald-300 shrink-0" />
                      <div className="text-start leading-tight">
                        <div className="flex items-center gap-1.5">
                          <span>{tl("طالب متدرب تعاوني", "Co-op Trainee", "सहकारी प्रशिक्षु छात्र")}</span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-950/90 text-emerald-300 border border-emerald-500/30 font-semibold">
                            {tl("لم يتخرج بعد", "Undergrad", "अंडरग्रेजुएट")}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Job Seeker (Graduated Professional - خريج) */}
                    <button
                      type="button"
                      onClick={() => handleCandidateModeChange("graduate")}
                      className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                        candidateMode === "graduate"
                          ? "bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-500 text-white shadow-lg shadow-amber-950/60 border border-amber-400/50"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <Briefcase className="w-4 h-4 text-amber-200 shrink-0" />
                      <div className="text-start leading-tight">
                        <div className="flex items-center gap-1.5">
                          <span>{tl("باحث عن عمل (خريج)", "Graduated Job Seeker", "स्नातक नौकरी चाहने वाले")}</span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-950/90 text-amber-300 border border-amber-500/30 font-semibold">
                            {tl("خريج معتمد", "Graduated", "प्रमाणित स्नातक")}
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                ) : accountType === "company" ? (
                  <div className="flex items-center gap-1 p-1 bg-black/50 rounded-2xl border border-white/10 shadow-lg">
                    {/* Graduate Hiring */}
                    <button
                      type="button"
                      onClick={() => handleCompanyModeChange("graduate_hiring")}
                      className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                        companyMode === "graduate_hiring"
                          ? "bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-500 text-white shadow-lg border border-indigo-400/50"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <Building2 className="w-4 h-4 text-indigo-300 shrink-0" />
                      <div className="text-start leading-tight">
                        <div className="flex items-center gap-1.5">
                          <span>{tl("توظيف كفاءات وخريجين", "Graduate Hiring", "स्नातक प्रतिभा भर्ती")}</span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-indigo-950/90 text-indigo-300 border border-indigo-500/30 font-semibold">
                            {tl("دوام كامل", "Full-Time", "पूर्णकालिक")}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Co-op Training for Students */}
                    <button
                      type="button"
                      onClick={() => handleCompanyModeChange("coop_programs")}
                      className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                        companyMode === "coop_programs"
                          ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 text-white shadow-lg border border-emerald-400/50"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <GraduationCap className="w-4 h-4 text-emerald-300 shrink-0" />
                      <div className="text-start leading-tight">
                        <div className="flex items-center gap-1.5">
                          <span>{tl("برامج تدريب تعاوني", "Co-op Programs", "सहकारी प्रशिक्षण कार्यक्रम")}</span>
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-emerald-950/90 text-emerald-300 border border-emerald-500/30 font-semibold">
                            {tl("للطلاب قبل التخرج", "Undergrad", "अंडरग्रेजुएट छात्रों के लिए")}
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-emerald-300 text-xs font-bold">
                    <GraduationCap className="w-4 h-4" />
                    <span>{tl("حساب الجامعة الأكاديمي", "University Research Portal", "विश्वविद्यालय अनुसंधान पोर्टल")}</span>
                  </div>
                )}

                {/* Subtle Preview Switcher for dev/admin */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowAccountSwitchMenu(!showAccountSwitchMenu)}
                    className="text-[10px] text-slate-400 hover:text-white px-2 py-1.5 rounded-xl border border-white/5 hover:border-white/20 bg-white/5 flex items-center gap-1.5 transition-colors cursor-pointer"
                    title={tl("تبديل الحساب لأغراض المعاينة", "Switch Account Role for Preview", "पूर्वावलोकन हेतु भूमिका बदलें")}
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span className="hidden md:inline">{tl("تبديل الحساب", "Switch Role", "भूमिका बदलें")}</span>
                  </button>
                  {showAccountSwitchMenu && (
                    <div className="absolute top-full end-0 mt-1 w-40 bg-slate-900 border border-slate-700 rounded-2xl p-1.5 shadow-2xl z-30 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          handleAccountTypeChange("candidate")
                          setShowAccountSwitchMenu(false)
                        }}
                        className="w-full text-start px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                        <span>{tl("مرشح / طالب", "Candidate / Student", "उम्मीदवार / छात्र")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleAccountTypeChange("company")
                          setShowAccountSwitchMenu(false)
                        }}
                        className="w-full text-start px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer"
                      >
                        <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                        <span>{tl("منشأة / شركة", "Company / Employer", "कंपनी / नियोक्ता")}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          handleAccountTypeChange("university")
                          setShowAccountSwitchMenu(false)
                        }}
                        className="w-full text-start px-2.5 py-1.5 rounded-xl text-xs hover:bg-white/10 text-slate-300 hover:text-white flex items-center gap-2 cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{tl("صرح جامعي", "University", "विश्वविद्यालय")}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Stepper Wizard Bar */}
            <div className="grid grid-cols-6 gap-2 pt-2">
              {[
                { step: 1, label: tl("التصنيف", "Category", "श्रेणी") },
                { step: 2, label: tl("المحتوى", "Content", "सामग्री") },
                { step: 3, label: tl("الوسائط", "Media", "मीडिया") },
                { step: 4, label: tl("الجمهور", "Audience", "दर्शक") },
                { step: 5, label: tl("الميزانية", "Budget", "बजट") },
                { step: 6, label: tl("النشر", "Publish", "प्रकाशित") },
              ].map((s) => (
                <div
                  key={s.step}
                  onClick={() => s.step < currentStep && setCurrentStep(s.step as any)}
                  className={`flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    currentStep === s.step
                      ? "text-primary"
                      : s.step < currentStep
                      ? "text-emerald-400"
                      : "text-muted-foreground/60"
                  }`}
                >
                  <div
                    className={`h-1.5 w-full rounded-full transition-all ${
                      currentStep === s.step
                        ? "bg-primary"
                        : s.step < currentStep
                        ? "bg-emerald-500"
                        : "bg-white/10"
                    }`}
                  />
                  <span className="text-[10px] font-bold truncate">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Wizard Content Body */}
          <div className="flex-1 overflow-y-auto py-5 space-y-5 pe-1">
            {/* ── STEP 1: Account Category & Objective ── */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900/95 via-slate-800/80 to-slate-900/95 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl backdrop-blur-md">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-2xl border ${
                      accountType === "candidate" && candidateMode === "coop_trainee"
                        ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                        : accountType === "candidate"
                        ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                        : accountType === "company" && companyMode === "coop_programs"
                        ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                        : "bg-primary/20 border-primary/40 text-secondary"
                    }`}>
                      {accountType === "candidate" && candidateMode === "coop_trainee" ? (
                        <GraduationCap className="w-5 h-5 text-emerald-400" />
                      ) : accountType === "candidate" ? (
                        <Briefcase className="w-5 h-5 text-amber-400" />
                      ) : accountType === "company" && companyMode === "coop_programs" ? (
                        <GraduationCap className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Target className="w-5 h-5 text-indigo-400" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-2">
                        <span>
                          {accountType === "candidate"
                            ? candidateMode === "coop_trainee"
                              ? tl(
                                  "مسار متدربي التدريب التعاوني (للطلاب الذين لم يتخرجوا بعد)",
                                  "Co-op Trainee Track (Undergraduates - Not Graduated)",
                                  "सहकारी प्रशिक्षु ट्रैक (अंडरग्रेजुएट छात्र)"
                                )
                              : tl(
                                  "مسار الخريجين والباحثين عن عمل (كفاءات معتمدة)",
                                  "Graduated Job Seeker Track (Full-Time Careers)",
                                  "स्नातक एवं नौकरी चाहने वाले (प्रमाणित)"
                                )
                            : accountType === "company"
                            ? companyMode === "coop_programs"
                              ? tl(
                                  "طرح ورعاية برامج التدريب التعاوني لطلاب الجامعات",
                                  "University Co-op Training Programs",
                                  "विश्वविद्यालय सहकारी प्रशिक्षण कार्यक्रम"
                                )
                              : tl(
                                  "تصنيفات استقطاب الكفاءات والتوظيف الوظيفي",
                                  "Talent Hiring & Career Campaigns",
                                  "प्रतिभा भर्ती और करियर अभियान"
                                )
                            : tl(
                                "تصنيفات الأبحاث الأكاديمية والشراكات الجامعية",
                                "Academic Research & University Partnerships",
                                "शैक्षणिक अनुसंधान एवं विश्वविद्यालय भागीदारी"
                              )}
                        </span>
                      </h4>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed max-w-xl">
                        {accountType === "candidate"
                          ? candidateMode === "coop_trainee"
                            ? tl(
                                "تم تصميم هذه الحملات لطلاب الجامعات قيد التخرج لإتمام الساعات الميدانية المطلوبة رسمياً وعرض مشروع التخرج للتخرج الأكاديمي.",
                                "Designed for college students who have not graduated yet to fulfill graduation credit & showcase capstone work.",
                                "यह अभियान उन कॉलेज छात्रों के लिए डिज़ाइन किया गया है जिन्होंने अभी स्नातक नहीं किया है ताकि वे क्रेडिट पूरा कर सकें।"
                              )
                            : tl(
                                "تم تخصيص هذه الحملات للخريجين وأصحاب الخبرات لإعلان الجاهزية للتوظيف المباشر واستعراض القيمة السوقية ومحفظة المشاريع.",
                                "Designed for graduated job seekers ready for full-time employment, market valuation, and verified portfolio.",
                                "यह अभियान पूर्णकालिक रोजगार के लिए तैयार स्नातकों के लिए समर्पित है।"
                              )
                          : tl(
                              "تم فلترة التصنيفات آلياً لتناسب أهداف مؤسستك وجمهورك المستهدف.",
                              "Categories are automatically tuned to your active campaign objective.",
                              "श्रेणियों को आपके अभियान के उद्देश्य के अनुसार स्वतः फ़िल्टर किया गया है।"
                            )}
                      </p>
                    </div>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-[11px] font-bold border font-mono shrink-0 hidden sm:inline-flex items-center gap-1.5 shadow-sm ${
                    accountType === "candidate" && candidateMode === "coop_trainee"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      : accountType === "candidate"
                      ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      : "bg-primary/15 text-primary border-primary/30"
                  }`}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    <span>
                      {accountType === "candidate" && candidateMode === "coop_trainee"
                        ? "COOP-TRAINEE"
                        : accountType === "candidate"
                        ? "JOB-SEEKER"
                        : accountType.toUpperCase()}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {availableCategories.map((cat) => {
                    const isSelected = selectedPostType === cat.key
                    const label = cat.labels[language] || cat.labels.en
                    const desc = cat.description ? (cat.description[language] || cat.description.en) : ""
                    const IconComponent = getCatIcon(cat.key)
                    const isCoopCat = ["coop_seeking", "capstone_project", "academic_skills", "supervisor_endorsement", "coop_opportunity", "coop_partnerships"].includes(cat.key)

                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => setSelectedPostType(cat.key)}
                        className={`p-4 rounded-2xl border text-start transition-all relative flex flex-col justify-between cursor-pointer group ${
                          isSelected
                            ? isCoopCat
                              ? "bg-emerald-500/20 border-emerald-400 text-white shadow-xl shadow-emerald-950/40"
                              : "bg-primary/20 border-primary text-white shadow-xl shadow-primary/20"
                            : "bg-card/40 border-white/5 text-muted-foreground hover:border-white/20 hover:text-slate-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-xl border transition-colors ${
                              isSelected
                                ? isCoopCat
                                  ? "bg-emerald-500/30 border-emerald-300/40 text-emerald-300"
                                  : "bg-primary/30 border-primary/50 text-secondary"
                                : "bg-white/5 border-white/10 text-slate-400 group-hover:text-white"
                            }`}>
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-xs sm:text-sm text-white">
                              {label}
                            </span>
                          </div>
                          {isSelected && (
                            <span className="h-5 w-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed ps-1">
                          {desc}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── STEP 2: Content & Details ── */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {tl("عنوان الحملة الرئيسي *", "Campaign Title *", "मुख्य अभियान शीर्षक *")}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={
                      accountType === "university"
                        ? tl("مثال: بحث علمي رائد في تقنيات الطاقة النظيفة والذكاء الاصطناعي 2026", "E.g. Clean Energy AI Research Paper 2026", "उदा. स्वच्छ ऊर्जा एआई शोध पत्र 2026")
                        : accountType === "company"
                        ? (companyMode === "coop_programs"
                            ? tl("مثال: فتح باب التقديم لبرنامج التدريب التعاوني الهندسي والتقني لصيف 2026", "E.g. Engineering & Tech Co-op Training Program 2026", "उदा. इंजीनियरिंग और टेक सहकारी प्रशिक्षण कार्यक्रम 2026")
                            : tl("مثال: فتح باب التقديم لبرنامج استقطاب نخبة مهندسي الذكاء الاصطناعي", "E.g. Senior AI Engineers Hiring Campaign", "उदा. वरिष्ठ एआई इंजीनियर्स भर्ती अभियान"))
                        : candidateMode === "coop_trainee"
                        ? tl("مثال: طالب نظم معلومات (قيد التخرج) - أبحث عن تدريب تعاوني 400 ساعة", "E.g. CS Senior seeking accredited 400-hr co-op internship", "उदा. सीएस वरिष्ठ छात्र - 400 घंटे का सहकारी प्रशिक्षण खोज रहा हूँ")
                        : tl("مثال: مهندس حلول سحابية وبرمجيات متقدمة - متاح للفرص الوظيفية", "E.g. Senior Software Engineer - Available for Hire", "उदा. वरिष्ठ सॉफ्टवेयर इंजीनियर - नौकरी के लिए उपलब्ध")
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs sm:text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {tl("الملخص أو الشعار التسويقي (Tagline)", "Summary / Tagline", "सारांश / टैगलाइन")}
                  </label>
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder={
                      candidateMode === "coop_trainee" && accountType === "candidate"
                        ? tl("مثال: طالب بكالوريوس في الفصل الأخير بمعدل 4.8/5، أبحث عن تدريب تطبيقي لمتطلبات التخرج", "E.g. Final-year undergraduate seeking university-accredited training", "उदा. अंतिम वर्ष का स्नातक छात्र - विश्वविद्यालय द्वारा मान्यता प्राप्त प्रशिक्षण की तलाश")
                        : tl("نبذة سريعة تظهر في ملخص بطاقة الحملة", "Short catchy summary for campaign card", "अभियान कार्ड के लिए संक्षिप्त सारांश")
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs sm:text-sm focus:outline-none focus:border-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {tl("محتوى وتفاصيل الحملة الكاملة *", "Campaign Content *", "अभियान सामग्री विवरण *")}
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={
                      candidateMode === "coop_trainee" && accountType === "candidate"
                        ? tl(
                            "اشرح خلفيتك الأكاديمية، الجامعة، عدد ساعات التدريب المطلوبة (مثلاً 400 ساعة)، مشروع التخرج، والأهداف التعليمية...",
                            "Detail your university, degree requirements, co-op training hours needed, capstone project, and learning goals...",
                            "अपनी शैक्षणिक पृष्ठभूमि, विश्वविद्यालय, आवश्यक प्रशिक्षण घंटे (उदा. 400 घंटे) और सीखने के लक्ष्यों का विवरण दें..."
                          )
                        : tl(
                            "اشرح بالتفصيل أهداف الحملة، الشروط، المخرجات، أو كيفية التقديم...",
                            "Detail the campaign objectives, eligibility, and steps...",
                            "अभियान के उद्देश्यों, पात्रता और आवेदन के चरणों का विवरण दें..."
                          )
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs sm:text-sm focus:outline-none focus:border-primary resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">
                      {tl("نص زر الإجراء (Call to Action)", "CTA Button Label", "सीटीए बटन लेबल")}
                    </label>
                    <input
                      type="text"
                      value={ctaText}
                      onChange={(e) => setCtaText(e.target.value)}
                      placeholder={
                        accountType === "university"
                          ? tl("تحميل البحث / التسجيل", "Download / Register", "डाउनलोड / पंजीकरण")
                          : accountType === "company"
                          ? (companyMode === "coop_programs"
                              ? tl("التقديم على برنامج التدريب", "Apply for Co-op", "प्रशिक्षण के लिए आवेदन")
                              : tl("التقديم الفوري على الوظيفة", "Apply Now", "अभी आवेदन करें"))
                          : candidateMode === "coop_trainee"
                          ? tl("التقديم على التدريب التعاوني / معاينة المشروع", "Apply for Co-op / View Project", "आवेदन करें / प्रोजेक्ट देखें")
                          : tl("استعراض ملف الأعمال والسيرة الذاتية", "View Portfolio & CV", "पोर्टफोलियो और सीवी देखें")
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">
                      {tl("رابط الإجراء (CTA Link)", "CTA Action Link", "कार्रवाई लिंक")}
                    </label>
                    <input
                      type="text"
                      value={ctaUrl}
                      onChange={(e) => setCtaUrl(e.target.value)}
                      placeholder={
                        candidateMode === "coop_trainee" && accountType === "candidate"
                          ? tl("/candidate/coop-training أو رابط مشروع التخرج GitHub", "/candidate/coop-training or project link", "/candidate/coop-training या प्रोजेक्ट लिंक")
                          : tl("/jobs أو رابط خارجي https://...", "/jobs or external URL https://...", "/jobs या बाहरी लिंक")
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">
                    {tl("الوسوم والكلمات المفتاحية (مفصولة بفاصلة)", "Tags (comma separated)", "टैग (अल्पविराम से अलग)")}
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder={
                      candidateMode === "coop_trainee" && accountType === "candidate"
                        ? tl("تدريب تعاوني, لم يتخرج بعد, مشروع تخرج, ساعات معتمدة", "co-op, undergraduate, capstone, accredited hours", "सहकारी प्रशिक्षण, अंडरग्रेजुएट, कैपस्टोन, घंटे")
                        : tl("ذكاء اصطناعي, توظيف فوري, الرياض, كفاءات تقنية", "AI, hiring, Riyadh, tech talent", "एआई, भर्ती, तकनीकी प्रतिभा")
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs focus:outline-none focus:border-primary"
                  />
                </div>

                {/* Team Achievement Attribution Box */}
                <div className="rounded-2xl border border-[#22C7F2]/30 bg-[#081326]/90 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#22C7F2]">
                      <Users className="w-3.5 h-3.5" />
                      <span>{tl("نشر المنشور / الإنجاز باسم فريق (اختياري)", "Publish Under Team Attribution (Optional)", "टीम के नाम से प्रकाशित करें")}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">
                        {tl("اختر الفريق", "Select Team", "टीम चुनें")}
                      </label>
                      <select
                        value={selectedTeamId}
                        onChange={(e) => setSelectedTeamId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white text-xs focus:outline-none focus:border-[#22C7F2]"
                      >
                        <option value="">{tl("— منشور شخصي / مؤسسي —", "— Personal / Organization Post —")}</option>
                        {availableTeams.map((tm) => (
                          <option key={tm.id} value={tm.id}>
                            {tm.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">
                        {tl("اسم العضو الناشر", "Member Name", "सदस्य का नाम")}
                      </label>
                      <input
                        type="text"
                        value={teamMemberName}
                        onChange={(e) => setTeamMemberName(e.target.value)}
                        placeholder={tl("مثال: علي", "e.g. Ali")}
                        disabled={!selectedTeamId}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white text-xs placeholder-slate-500 disabled:opacity-40 focus:outline-none focus:border-[#22C7F2]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">
                        {tl("المسمى / الصفة داخل الفريق", "Member Title / Role", "पद / भूमिका")}
                      </label>
                      <input
                        type="text"
                        value={teamMemberRole}
                        onChange={(e) => setTeamMemberRole(e.target.value)}
                        placeholder="Software Developer"
                        disabled={!selectedTeamId}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white text-xs placeholder-slate-500 disabled:opacity-40 focus:outline-none focus:border-[#22C7F2]"
                      />
                    </div>
                  </div>

                  {selectedTeamId && (
                    <div className="rounded-xl border border-white/10 bg-black/35 p-3 text-xs space-y-1.5">
                      <div className="font-extrabold text-white underline underline-offset-4 decoration-[#22C7F2] pb-1 border-b border-white/10">
                        {availableTeams.find((t) => String(t.id) === String(selectedTeamId))?.name || "Team"}
                      </div>
                      <div className="text-slate-200">
                        <b className="text-white">{teamMemberName || user?.name || "Ali"}</b>,{" "}
                        <span className="text-[#22C7F2] font-bold">{teamMemberRole || "Software Developer"}</span>{" "}
                        {tl("نشر منشوراً وإنجازاً", "published a post and an achievement")} •{" "}
                        <span className="text-indigo-200 font-mono">{teamMemberRole || "Software Developer"}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── STEP 3: Media (Image Banner or Video) ── */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 p-1.5 bg-[#07152E]/85 rounded-2xl border border-white/10 w-fit">
                  <button
                    type="button"
                    onClick={() => setMediaType("image")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                      mediaType === "image"
                        ? "bg-primary text-white shadow-md shadow-primary/25"
                        : "text-muted-foreground hover:text-white"
                    }`}
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>{tl("صورة غلاف (Banner Image)", "Banner Image", "बैनर छवि")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMediaType("video")}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                      mediaType === "video"
                        ? "bg-primary text-white shadow-md shadow-primary/25"
                        : "text-muted-foreground hover:text-white"
                    }`}
                  >
                    <Video className="w-4 h-4" />
                    <span>{tl("فيديو ترويجي (Video Campaign)", "Video Campaign", "वीडियो अभियान")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMediaType("document")
                      if (!documentUrl) {
                        setDocumentUrl("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf")
                        setDocumentTitle(title || tl("كتيب ومستند الحملة التعريفي", "Campaign Career Brochure", "अभियान विवरणिका"))
                      }
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                      mediaType === "document"
                        ? "bg-amber-500 text-white shadow-md shadow-amber-500/25"
                        : "text-muted-foreground hover:text-white"
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    <span>{tl("ملف / كتيب PDF (PDF Post)", "PDF Document / Post", "पीडीएफ दस्तावेज़ / पोस्ट")}</span>
                  </button>
                </div>

                {mediaType === "image" ? (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        {tl("رابط الصورة (Image URL)", "Image URL", "छवि यूआरएल")}
                      </label>
                      <input
                        type="url"
                        value={coverImage}
                        onChange={(e) => setCoverImage(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs focus:outline-none focus:border-primary"
                      />
                    </div>

                    <div>
                      <span className="text-[11px] text-muted-foreground block mb-2">
                        {tl("أو اختر غلافاً جاهزاً عالي الدقة:", "Or select a curated cover:", "या एक तैयार कवर चुनें:")}
                      </span>
                      <div className="grid grid-cols-4 gap-2">
                        {PRESET_BANNERS.map((preset) => (
                          <div
                            key={preset.title}
                            onClick={() => setCoverImage(preset.url)}
                            className={`relative h-16 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                              coverImage === preset.url ? "border-primary scale-[1.03]" : "border-white/10 opacity-70 hover:opacity-100"
                            }`}
                          >
                            <img src={preset.url} alt={preset.title} className="w-full h-full object-cover" />
                            <span className="absolute inset-x-0 bottom-0 bg-black/70 text-[9px] text-white text-center py-0.5 font-bold truncate">
                              {preset.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Preview Image */}
                    {coverImage && (
                      <div className="rounded-2xl overflow-hidden border border-white/10 h-44 relative mt-2">
                        <img src={coverImage} alt="Banner Preview" className="w-full h-full object-cover" />
                        <span className="absolute top-2 start-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-black/60 text-white backdrop-blur-md">
                          {tl("معاينة الغلاف", "Cover Preview", "कवर पूर्वावलोकन")}
                        </span>
                      </div>
                    )}
                  </div>
                ) : mediaType === "video" ? (
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        {tl("رابط الفيديو (YouTube / MP4 / Vimeo)", "Video URL", "वीडियो यूआरएल")}
                      </label>
                      <input
                        type="url"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center space-y-2">
                      <Video className="w-8 h-8 text-primary mx-auto" />
                      <p className="text-xs text-muted-foreground">
                        {tl(
                          "سيتم تضمين الفيديو مباشرة في بطاقة الحملة مع زر تشغيل تفاعلي للمستخدمين المستهدفين.",
                          "The video will be seamlessly embedded with an interactive play button in user feeds.",
                          "वीडियो को उपयोगकर्ता फ़ीड में एक इंटरैक्टिव प्ले बटन के साथ शामिल किया जाएगा।"
                        )}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* ── Document / PDF Upload Section ── */
                  <div className="space-y-4">
                    {/* File upload box */}
                    <div className="p-5 rounded-2xl border-2 border-dashed border-white/15 bg-card/40 hover:border-amber-500/50 transition-colors text-center space-y-3">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto">
                        {isUploadingDoc ? <Loader2 className="w-6 h-6 animate-spin" /> : <UploadCloud className="w-6 h-6" />}
                      </div>
                      <div>
                        <h5 className="text-xs sm:text-sm font-bold text-white">
                          {tl("رفع ملف PDF للحملة", "Upload Campaign PDF Document", "अभियान पीडीएफ दस्तावेज़ अपलोड करें")}
                        </h5>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {tl(
                            "انقر لاختيار كتيب التوظيف، البحث الأكاديمي، أو ملف العرض (PDF)",
                            "Click to select a career brochure, research paper, or presentation (PDF)",
                            "करियर ब्रोशर, शोध पत्र या प्रेजेंटेशन (PDF) चुनने के लिए क्लिक करें"
                          )}
                        </p>
                      </div>
                      <label className="inline-block cursor-pointer">
                        <span className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all shadow-md shadow-amber-500/20">
                          {tl("اختيار ملف من جهازك", "Browse PDF from Computer", "कंप्यूटर से पीडीएफ चुनें")}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300 block">
                        {tl("عنوان المستند (Document Title)", "Document Title", "दस्तावेज़ शीर्षक")}
                      </label>
                      <input
                        type="text"
                        value={documentTitle}
                        onChange={(e) => setDocumentTitle(e.target.value)}
                        placeholder={tl("مثال: الكتيب الرسمي لبرنامج تدريب واستقطاب الكفاءات", "e.g. Official Talent Acquisition Brochure", "उदा. आधिकारिक प्रतिभा विवरणिका")}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300 block">
                        {tl("رابط ملف الـ PDF (أو مسار الملف)", "PDF URL / Path", "पीडीएफ यूआरएल")}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={documentUrl}
                          onChange={(e) => setDocumentUrl(e.target.value)}
                          placeholder="https://.../brochure.pdf"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-muted-foreground text-xs focus:outline-none focus:border-amber-400 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setDocumentUrl("https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf")
                            if (!documentTitle) setDocumentTitle(tl("كتيب ومستند الحملة الرسمي", "Official Campaign Brochure", "आधिकारिक विवरणिका"))
                          }}
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-bold text-slate-300 shrink-0"
                        >
                          {tl("تجربة ملف افتراضي", "Use Sample PDF", "नमूना पीडीएफ")}
                        </button>
                      </div>
                    </div>

                    {/* PDF Preview Card */}
                    {documentUrl && (
                      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-white block truncate">
                              {documentTitle || tl("مستند PDF مرفق بالحملة", "Attached PDF Document", "संलग्न पीडीएफ दस्तावेज़")}
                            </span>
                            <span className="text-[10px] text-amber-300/80 font-mono truncate block">
                              {documentUrl}
                            </span>
                          </div>
                        </div>
                        <a
                          href={documentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1 shrink-0 border border-amber-500/30"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{tl("معاينة", "Preview", "पूर्वावलोकन")}</span>
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── STEP 4: Target Audience Definition (Targeting Engine) ── */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-primary/10 border border-primary/20 space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-secondary" />
                    <span>{tl("محرك الاستهداف الذكي (Audience Match)", "Audience Match Engine", "लक्षित दर्शक इंजन")}</span>
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    {tl(
                      "ستظهر هذه الحملة تلقائياً في صفحة 'موجه لك' للمستخدمين الذين يطابقون هذه المعايير.",
                      "This campaign will auto-feed into the personalized stream of matching users.",
                      "यह अभियान स्वतः इन मानदंडों से मेल खाने वाले उपयोगकर्ताओं को दिखाई देगा।"
                    )}
                  </p>
                </div>

                {/* 1. Target Role */}
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-2">
                    {tl("1. من هم المستخدمون المستهدفون؟ (الفئة المستهدفة) *", "1. Who should see this campaign? *", "1. लक्षित उपयोगकर्ता कौन हैं? *")}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { role: "candidate" as const, label: tl("باحثون عن عمل وخريجون", "Job Seekers & Grads", "नौकरी चाहने वाले और स्नातक"), icon: UserCheck },
                      { role: "company" as const, label: tl("شركات ومسؤولو توظيف", "Companies & Recruiters", "कंपनियां और भर्तीकर्ता"), icon: Building2 },
                      { role: "university" as const, label: tl("جامعات وباحثون أكاديميون", "Universities & Faculty", "विश्वविद्यालय और संकाय"), icon: GraduationCap },
                    ].map((item) => {
                      const isSelected = targetRoles.includes(item.role)
                      const Icon = item.icon
                      return (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => toggleTargetRole(item.role)}
                          className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                            isSelected
                              ? "bg-primary/20 border-primary text-white shadow-md shadow-primary/20"
                              : "bg-white/5 border-white/5 text-muted-foreground hover:text-white"
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <Icon className="w-4 h-4 text-secondary" />
                            {item.label}
                          </span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* 2. Target Specialization */}
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-2">
                    {tl("2. التخصصات والمجالات المستهدفة:", "2. Target Fields & Specializations:", "2. लक्षित क्षेत्र और विशेषज्ञता:")}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TARGET_SPECIALIZATIONS.map((spec) => {
                      const isSelected = selectedSpecializations.includes(spec.ar) || selectedSpecializations.includes(spec.key)
                      return (
                        <button
                          key={spec.key}
                          type="button"
                          onClick={() => toggleSpecialization(spec.ar)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                            isSelected
                              ? "bg-secondary/25 border border-secondary text-secondary"
                              : "bg-white/5 border border-white/10 text-muted-foreground hover:text-white"
                          }`}
                        >
                          {tl(spec.ar, spec.en, spec.hi)}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* 3. Target Region */}
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-2">
                    {tl("3. المنطقة الجغرافية المستهدفة:", "3. Target Location:", "3. लक्षित स्थान:")}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {TARGET_LOCATIONS.map((loc) => {
                      const isSelected = selectedLocations.includes(loc.ar) || selectedLocations.includes(loc.key)
                      return (
                        <button
                          key={loc.key}
                          type="button"
                          onClick={() => toggleLocation(loc.ar)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                            isSelected
                              ? "bg-emerald-500/25 border border-emerald-500 text-emerald-300"
                              : "bg-white/5 border border-white/10 text-muted-foreground hover:text-white"
                          }`}
                        >
                          {tl(loc.ar, loc.en, loc.hi)}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 5: Budget & Proposed Reach ── */}
            {currentStep === 5 && (
              <div className="space-y-5">
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-amber-400" />
                    <span>{tl("الميزانية والوصول المقدر", "Budget & Estimated Reach", "बजट और अनुमानित पहुंच")}</span>
                  </h4>
                  <p className="text-[11px] text-amber-200/70">
                    {tl(
                      "الميزانية اختيارية. الوصول المعروض تقديري فقط وليس مضموناً.",
                      "Budget is optional. Displayed reach is an estimate only — not guaranteed.",
                      "बजट वैकल्पिक है। दिखाई गई पहुंच केवल अनुमानित है - गारंटीकृत नहीं।"
                    )}
                  </p>
                </div>

                {/* Budget Type */}
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-2">
                    {tl("نوع الميزانية", "Budget Type", "बजट प्रकार")}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { key: "free", label: tl("بدون ميزانية", "No Budget", "कोई बजट नहीं"), desc: tl("نشر مجاني", "Free publish", "निःशुल्क प्रकाशन") },
                      { key: "total", label: tl("ميزانية إجمالية", "Total Budget", "कुल बजट"), desc: tl("مبلغ ثابت", "Fixed amount", "निश्चित राशि") },
                      { key: "daily", label: tl("ميزانية يومية", "Daily Budget", "दैनिक बजट"), desc: tl("يومياً × المدة", "Per day × duration", "प्रति दिन × अवधि") },
                    ] as { key: BudgetType; label: string; desc: string }[]).map((bt) => (
                      <button
                        key={bt.key}
                        type="button"
                        onClick={() => setBudgetType(bt.key)}
                        className={`p-3 rounded-xl border text-start text-xs transition-all ${
                          budgetType === bt.key
                            ? "bg-amber-500/20 border-amber-500 text-white"
                            : "bg-white/5 border-white/5 text-muted-foreground hover:text-white"
                        }`}
                      >
                        <span className="font-bold block">{bt.label}</span>
                        <span className="text-[10px] opacity-70">{bt.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Budget Amount inputs */}
                {budgetType !== "free" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {budgetType === "total" && (
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">
                          {tl("إجمالي الميزانية (SAR) *", "Total Budget (SAR) *", "कुल बजट (SAR) *")}
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={totalBudget}
                          onChange={(e) => setTotalBudget(e.target.value)}
                          placeholder="1000"
                          className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                        />
                      </div>
                    )}
                    {budgetType === "daily" && (
                      <>
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">
                            {tl("الميزانية اليومية (SAR) *", "Daily Budget (SAR) *", "दैनिक बजट (SAR) *")}
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={dailyBudget}
                            onChange={(e) => setDailyBudget(e.target.value)}
                            placeholder="100"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">
                            {tl("مدة الحملة (أيام)", "Duration (days)", "अवधि (दिन)")}
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="90"
                            value={durationDays}
                            onChange={(e) => setDurationDays(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl bg-[#07152E]/85 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400"
                          />
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Proposed Reach Card (always labeled as ESTIMATE) */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-amber-400" />
                      {tl("الوصول المقدر / المتوقع", "Estimated / Proposed Reach", "अनुमानित पहुंच")}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">
                      {tl("تقديري", "Estimate", "अनुमानित")}
                    </span>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-amber-200 font-mono">
                    {computedReach.min.toLocaleString()} — {computedReach.max.toLocaleString()}
                    <span className="text-xs font-normal text-amber-200/60 ms-2">
                      {tl("مستخدم", "users", "उपयोगकर्ता")}
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-200/60">
                      {tl(
                        "الأرقام تقديرية تحسب من الميزانية وعدد الفئات والمناطق المستهدفة. الوصول الفعلي يختلف ويُقاس بعد النشر.",
                        "Numbers are estimates calculated from budget, target roles & locations. Actual reach is measured post-publish.",
                        "आंकड़े बजट और लक्षित श्रेणियों के आधार पर अनुमानित हैं। वास्तविक पहुंच प्रकाशन के बाद मापी जाती है।"
                      )}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 6: Live Preview & Publish ── */}
            {currentStep === 6 && (
              <div className="space-y-4">
                <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {tl(
                      "اكتملت إعدادات الحملة بنجاح! هكذا ستبدو للمستخدمين في الصفحة الرئيسية وموجز الفيد.",
                      "Campaign configured! This is how targeted users will see it in their feed.",
                      "अभियान सेटिंग्स पूरी हुईं! लक्षित उपयोगकर्ताओं को यह फ़ीड में ऐसे दिखाई देगा।"
                    )}
                  </span>
                </div>

                {/* Preview Card */}
                <div className="rounded-3xl border border-white/15 bg-card/60 overflow-hidden shadow-2xl space-y-4 p-5 backdrop-blur-xl">
                  {/* Card Media */}
                  {mediaType === "document" ? (
                    <div className="p-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                          <FileText className="w-6 h-6" />
                        </div>
                        <div className="min-w-0">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase block w-fit mb-1">
                            PDF Document Post 📄
                          </span>
                          <h4 className="text-sm font-bold text-white truncate">
                            {documentTitle || title || tl("كتيب ومستند الحملة", "Campaign Brochure & Document", "अभियान विवरणिका व दस्तावेज़")}
                          </h4>
                          <span className="text-[11px] text-muted-foreground">{tl("ملف PDF مرفق مع المنشور", "PDF Document Attached", "पीडीएफ दस्तावेज़ संलग्न")}</span>
                        </div>
                      </div>
                      <a
                        href={documentUrl || "#"}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 rounded-xl bg-amber-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{tl("تحميل وقراءة الكتيب", "Read / Download PDF", "पीडीएफ डाउनलोड करें")}</span>
                      </a>
                    </div>
                  ) : coverImage ? (
                    <div className="relative h-44 rounded-2xl overflow-hidden border border-white/10">
                      <img src={coverImage} alt={title} className="w-full h-full object-cover" />
                      {mediaType === "video" && (
                        <div className="absolute inset-0 bg-[#07152E]/85 flex items-center justify-center">
                          <div className="p-3 rounded-full bg-primary text-white shadow-xl">
                            <Video className="w-6 h-6" />
                          </div>
                        </div>
                      )}
                      <div className="absolute top-3 start-3 flex flex-wrap gap-2">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold backdrop-blur-md border ${
                          accountType === "candidate" && candidateMode === "coop_trainee"
                            ? "bg-emerald-950/85 text-emerald-300 border-emerald-500/40"
                            : accountType === "candidate"
                            ? "bg-amber-950/85 text-amber-300 border-amber-500/40"
                            : "bg-black/70 text-white border-white/15"
                        }`}>
                          {accountType === "university"
                            ? tl("🏛️ جامعة وباحث أكاديمي", "🏛️ University & Researcher", "🏛️ विश्वविद्यालय और शोधकर्ता")
                            : accountType === "company"
                            ? (companyMode === "coop_programs"
                                ? tl("🏢 شركة • برامج تدريب تعاوني", "🏢 Company • Co-op Programs", "🏢 कंपनी • सहकारी प्रशिक्षण")
                                : tl("🏢 شركة • استقطاب كفاءات", "🏢 Company • Talent Hiring", "🏢 कंपनी • प्रतिभा भर्ती"))
                            : (candidateMode === "coop_trainee"
                                ? tl("🎓 طالب متدرب تعاوني (لم يتخرج بعد)", "🎓 Co-op Trainee (Undergraduate)", "🎓 सहकारी प्रशिक्षु (अंडरग्रेजुएट)")
                                : tl("💼 باحث عن عمل (خريج معتمد)", "💼 Graduated Job Seeker", "💼 स्नातक नौकरी चाहने वाले"))}
                        </span>
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-primary/85 text-white backdrop-blur-md border border-white/10">
                          {activeCategoryObj?.labels[language] || activeCategoryObj?.labels.en}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-white/10">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                        accountType === "candidate" && candidateMode === "coop_trainee"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : accountType === "candidate"
                          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                          : "bg-primary/15 text-primary border-primary/30"
                      }`}>
                        {accountType === "university"
                          ? tl("🏛️ جامعة وباحث أكاديمي", "🏛️ University & Researcher", "🏛️ विश्वविद्यालय और शोधकर्ता")
                          : accountType === "company"
                          ? (companyMode === "coop_programs"
                              ? tl("🏢 شركة • برامج تدريب تعاوني", "🏢 Company • Co-op Programs", "🏢 कंपनी • सहकारी प्रशिक्षण")
                              : tl("🏢 شركة • استقطاب كفاءات", "🏢 Company • Talent Hiring", "🏢 कंपनी • प्रतिभा भर्ती"))
                          : (candidateMode === "coop_trainee"
                              ? tl("🎓 طالب متدرب تعاوني (لم يتخرج بعد)", "🎓 Co-op Trainee (Undergraduate)", "🎓 सहकारी प्रशिक्षु (अंडरग्रेजुएट)")
                              : tl("💼 باحث عن عمل (خريج معتمد)", "💼 Graduated Job Seeker", "💼 स्नातक नौकरी चाहने वाले"))}
                      </span>
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/5 text-slate-300 border border-white/10">
                        {activeCategoryObj?.labels[language] || activeCategoryObj?.labels.en}
                      </span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <h3 className="text-lg font-black text-white">{title || tl("عنوان الحملة التجريبي", "Sample Campaign Title", "नमूना अभियान शीर्षक")}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {summary || content || tl("ملخص الحملة الترويجي...", "Campaign promotional summary...", "अभियान प्रचार सारांश...")}
                    </p>
                  </div>

                  {/* Targeting tags preview */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground pt-1 border-t border-white/5">
                    <span className="flex items-center gap-1 text-secondary font-bold">
                      <Target className="w-3.5 h-3.5" />
                      <span>{tl("موجه إلى:", "Target:", "लक्षित:")}</span>
                    </span>
                    {targetRoles.map((r) => (
                      <span key={r} className="px-2 py-0.5 rounded-md bg-white/5 text-slate-300 text-[10px]">
                        {r === "candidate"
                          ? tl("الباحثين عن عمل", "Job Seekers", "नौकरी चाहने वाले")
                          : r === "company"
                          ? tl("الشركات", "Companies", "कंपनियां")
                          : tl("الجامعات", "Universities", "विश्वविद्यालय")}
                      </span>
                    ))}
                    {selectedLocations.slice(0, 2).map((l) => {
                      const locObj = TARGET_LOCATIONS.find((tlItem) => tlItem.key === l || tlItem.ar === l)
                      return (
                        <span key={l} className="px-2 py-0.5 rounded-md bg-white/5 text-emerald-400 text-[10px]">
                          📍 {locObj ? tl(locObj.ar, locObj.en, locObj.hi) : l}
                        </span>
                      )
                    })}
                  </div>

                  {ctaText && (
                    <div className="pt-2">
                      <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20">
                        <span>{ctaText}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  )}

                  {/* Budget & Estimated Reach summary in preview */}
                  <div className="pt-2 border-t border-white/5 flex flex-wrap items-center gap-2">
                    {budgetType !== "free" && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/20">
                        💰 {budgetType === "total"
                          ? `${parseFloat(totalBudget || "0").toLocaleString()} ${currency}`
                          : `${parseFloat(dailyBudget || "0").toLocaleString()} ${currency}/${tl("يوم", "day", "दिन")} × ${durationDays} ${tl("يوم", "days", "दिन")}`}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/15">
                      📊 {tl("الوصول المقدر (تقديري):", "Est. Reach:", "अनुमानित पहुंच:")} {computedReach.min.toLocaleString()}–{computedReach.max.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer Controls */}
          <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
            <div>
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                  <span>{tl("السابق", "Back", "पिछला")}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-muted-foreground hover:text-white text-xs font-bold transition-all"
              >
                {tl("إلغاء", "Cancel", "रद्द करें")}
              </button>

              {currentStep < 6 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold transition-all shadow-md shadow-primary/20 flex items-center gap-1.5"
                >
                  <span>{tl("التالي", "Next", "अगला")}</span>
                  <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary via-emerald-500 to-secondary text-white text-xs font-black transition-all shadow-lg shadow-primary/30 flex items-center gap-2 transform hover:scale-[1.02]"
                >
                  <Rocket className="w-4 h-4" />
                  <span>
                    {isSubmitting
                      ? tl("جاري النشر...", "Publishing...", "प्रकाशित किया जा रहा है...")
                      : tl("إطلاق ونشر الحملة الآن 🚀", "Launch Campaign Now 🚀", "अभियान शुरू करें 🚀")}
                  </span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
