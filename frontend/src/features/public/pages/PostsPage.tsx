import { useState, useMemo, useEffect } from "react"
import { useSearchParams, Link } from "react-router-dom"
import {
  Search,
  Sparkles,
  X,
  GraduationCap,
  Building2,
  UserCheck,
  LayoutGrid,
  Calendar,
  Rocket,
  CheckCircle2,
  Plus,
  Hash,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { ProfessionalActivityItem, PostArticle, PostContributor } from "../types/posts.types"
import { usePostsFeed } from "../hooks/usePostsFeed"
import { ProfessionalActivityCard } from "../components/posts/ProfessionalActivityCard"
import { ProfessionalActivityTimeline } from "../components/posts/ProfessionalActivityTimeline"
import { MarketingCampaignsModule } from "../components/posts/MarketingCampaignsModule"
import { CampaignCreateWizardModal } from "../components/CampaignCreateWizardModal"
import { CandidateCVModal } from "../components/posts/CandidateCVModal"
import { PostFeedCard } from "../components/posts/PostFeedCard"
import { CrossRoleProfileModal, type CrossRoleProfileTarget } from "../components/posts/CrossRoleProfileModal"
import { CampaignShareModal } from "../components/CampaignShareModal"
import { CampaignCommentsModal } from "../components/CampaignCommentsModal"
import { NetworkPostStudioModal } from "../components/posts/NetworkPostStudioModal"
import { NetworkSidebarsShell } from "../components/posts/NetworkSidebarsShell"
import { EditableRegion } from "@/components/shared/EditableRegion"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { useSitePreviewStore } from "@/store/sitePreview.store"
import { useAuthStore } from "@/store/auth.store"
import toast from "react-hot-toast"

const STRUCTURED_ACTIVITIES: ProfessionalActivityItem[] = [
  {
    id: "act-1",
    type: "professional_milestone",
    badgeLabel: {
      ar: "إنجاز مهني",
      en: "Professional Milestone",
      hi: "व्यावसायिक मील का पत्थर",
    },
    employeeName: "Nandkumar Birgad",
    employeeRole: "Software Developer",
    currentPosition: "Software Developer",
    companyName: "FAEDA (فائدة)",
    companyTier: "Tier-1 Enterprise Ecosystem",
    isVerified: true,
    statusText: {
      ar: "تم تحديث الخبرة المهنية واعتمادها",
      en: "Professional experience updated",
      hi: "व्यावसायिक अनुभव अपडेट किया गया",
    },
    timestamp: "منذ يوم واحد",
    dateFormatted: "12 نوفمبر 2026",
    details: {
      description:
        "المساهمة في تطوير هيكلية منظومة فائدة المهنية، حوسبة مسار القيمة السوقية، وربط التدريب التعاوني بالتوظيف المباشر في سوق العمل السعودي.",
      skills: ["React 19", "TypeScript", "Python / Flask", "Enterprise Architecture", "DevOps"],
      verifiedBy: "معتمد من إدارة المنظومة التقنية • FAEDA Enterprise",
    },
  },
  {
    id: "act-2",
    type: "completed_project",
    badgeLabel: {
      ar: "إنجاز مشروع مؤسسي",
      en: "Completed Professional Project",
      hi: "पूर्ण पेशेवर परियोजना",
    },
    employeeName: "عمر بن خالد المنصور",
    employeeRole: "Cloud Systems & DevOps Engineer",
    currentPosition: "مهندس برمجيات سحابية أول",
    companyName: "شركة أرامكو السعودية (Saudi Aramco)",
    companyTier: "National Champion (Tier-1)",
    isVerified: true,
    statusText: {
      ar: "تسليم ونشر منصة شبكات الطاقة الذكية بنجاح",
      en: "Enterprise production delivery on-time",
      hi: "समय पर उत्पादन वितरण",
    },
    timestamp: "منذ يومين",
    dateFormatted: "11 نوفمبر 2026",
    details: {
      description:
        "إنجاز منصة مراقبة شبكات الطاقة الذكية (Smart Grid Analytics Platform) وربط 4 محطات إقليمية بنسبة جاهزية 99.99% واستهلاك منخفض للذاكرة.",
      projectScale: "Enterprise (Vision 2030)",
      projectOutcome: "Delivered On-Time with 99.99% Availability",
      skills: ["Kubernetes", "Terraform", "AWS Cloud", "Go", "Prometheus"],
      verifiedBy: "معتمد من مركز الأبحاث المتقدمة والابتكار • أرامكو السعودية",
    },
  },
  {
    id: "act-3",
    type: "completed_coop",
    badgeLabel: {
      ar: "إتمام التدريب التعاوني",
      en: "Completed Cooperative Training",
      hi: "सहकारी प्रशिक्षण पूरा किया",
    },
    employeeName: "سارة بنت منصور العتيبي",
    employeeRole: "AI & Data Science Specialist",
    currentPosition: "باحثة ذكاء اصطناعي وتنقيب بيانات",
    companyName: "شركة علم (Elm)",
    companyTier: "National Tech Champion",
    isVerified: true,
    statusText: {
      ar: "إتمام 400 ساعة تدريبية وتثبيت التوظيف الكامل",
      en: "Completed 400h Co-op & Hired Full-time",
      hi: "400 घंटे पूरा किया और पूर्णकालिक नौकरी मिली",
    },
    timestamp: "منذ 3 أيام",
    dateFormatted: "10 نوفمبر 2026",
    details: {
      description:
        "استكمال كافة متطلبات التدريب التعاوني بنجاح، تسليم نموذج استرجاع معزز بالتوليد (RAG)، وتلقي عرض وظيفي رسمي للانضمام لفريق الأبحاث الدائم.",
      coopHours: 400,
      skills: ["Python", "PyTorch", "RAG Pipeline", "Vector DB", "SDAIA AI Ethics"],
      verifiedBy: "معتمد أكاديمياً من جامعة الملك فيصل وميدانياً من شركة علم",
    },
  },
  {
    id: "act-4",
    type: "added_qualification",
    badgeLabel: {
      ar: "مؤهل أكاديمي وتخرج",
      en: "Added Academic Qualification",
      hi: "नई शैक्षणिक योग्यता",
    },
    employeeName: "ريم بنت فهد الحليبي",
    employeeRole: "Cybersecurity Analyst",
    currentPosition: "محللة أمن سيبراني واختبار اختراق",
    companyName: "جامعة الملك فيصل • كلية علوم الحاسب",
    companyTier: "Accredited University",
    isVerified: true,
    statusText: {
      ar: "تخرجت بمرتبة الشرف الأولى مع توثيق الشهادة",
      en: "Graduated with First Honors (Verified)",
      hi: "प्रथम सम्मान के साथ स्नातक (सत्यापित)",
    },
    timestamp: "منذ 4 أيام",
    dateFormatted: "9 نوفمبر 2026",
    details: {
      description:
        "الحصول على درجة البكالوريوس في الأمن السيبراني والتحري الرقمي بمعدل تراكمي 4.88 / 5.0 وإصدار ختم التوثيق الأكاديمي الرقمي المباشر.",
      degreeOrCertName: "B.Sc. Cybersecurity & Digital Forensics",
      skills: ["Digital Forensics", "Network Security", "Penetration Testing", "ISO 27001"],
      verifiedBy: "موثق رسمياً برقم جامعي 220109981 • عمادة القبول والتسجيل",
    },
  },
  {
    id: "act-5",
    type: "completed_certification",
    badgeLabel: {
      ar: "شهادة مهنية دولية معتمدة",
      en: "Completed Certification",
      hi: "प्रमाणन पूरा किया",
    },
    employeeName: "م. تركي بن سعد العتيبي",
    employeeRole: "SOC & Security Operations Lead",
    currentPosition: "مدير مركز العمليات الأمنية (SOC Manager)",
    companyName: "شركة solutions by stc",
    companyTier: "Enterprise Leader",
    isVerified: true,
    statusText: {
      ar: "اعتماد شهادة CISSP وإضافتها للقيمة السوقية",
      en: "CISSP Credential Verified & Linked to Market Value",
      hi: "सीआईएसएसपी क्रेडेंशियल सत्यापित",
    },
    timestamp: "منذ 5 أيام",
    dateFormatted: "8 نوفمبر 2026",
    details: {
      description:
        "اجتياز الاعتماد الدولي التخصصي في أمن نظم المعلومات (CISSP) مما رفع القيمة السوقية المقدرة بمقدار +3,200 ر.س شهرياً.",
      degreeOrCertName: "Certified Information Systems Security Professional (CISSP)",
      skills: ["SOC Management", "Incident Response", "SIEM Architecture", "Threat Hunting"],
      verifiedBy: "معتمد من مؤسسة (ISC)² ومنظومة سيرة فائدة",
    },
  },
  {
    id: "act-6",
    type: "started_position",
    badgeLabel: {
      ar: "تعيين وظيفي جديد",
      en: "Started a New Position",
      hi: "नया पद शुरू किया",
    },
    employeeName: "أحمد بن عبد الرحمن الملحم",
    employeeRole: "ERP & Supply Chain Specialist",
    currentPosition: "أخصائي أتمتة نظم ERP وسلاسل إمداد",
    companyName: "شركة المراعي (Almarai)",
    companyTier: "Corporate Enterprise",
    isVerified: true,
    statusText: {
      ar: "مباشرة العمل بدوام كامل في قطاع سلاسل الإمداد",
      en: "Full-Time Active Employment",
      hi: "सक्रिय पूर्णकालिक रोजगार",
    },
    timestamp: "منذ أسبوع",
    dateFormatted: "6 نوفمبر 2026",
    details: {
      description:
        "الانضمام لفريق الأتمتة والتحول الرقمي لإدارة عمليات سلاسل الإمداد المبرد والخدمات اللوجستية في المنطقة الصناعية الأولى.",
      skills: ["SAP ERP", "Supply Chain Optimization", "Warehouse Management", "SQL"],
      verifiedBy: "معتمد من إدارة الموارد البشرية • شركة المراعي",
    },
  },
]

export function PostsPage() {
  const { tl } = useTrilingual()
  const { isAuthenticated, user } = useAuthStore()
  const userRole = user?.role
  const [searchParams] = useSearchParams()
  const initialTeamId = searchParams.get("teamId") || undefined
  const getCopy = useSitePreviewStore((s) => s.getCopy)
  const networkTitle = getCopy("posts", "hero_title", "الشبكة المهنية", "Professional Network", "ar")
  const networkSubtitle = getCopy("posts", "hero_subtitle", "منشورات الفرق والأعضاء، فرص التعاون، وبناء العلاقات المهنية عبر فائدة", "Team & member showcases, collaborative opportunities, and verified network connections", "ar")

  const {
    posts,
    followedAuthors,
    activePersonaRole,
    handleSwitchPersona,
    handleToggleLike,
    handleToggleFollow,
    handleAddComment,
    handleCampaignCreated,
    updatePostShares,
    updatePostCommentsCount,
  } = usePostsFeed()

  // Main Page View Mode: Professional Network Feed (Instagram-Style) | Structured Activities | Career Timeline | Advertising Campaigns
  const [viewMode, setViewMode] = useState<"feed" | "activities" | "timeline" | "campaigns">("feed")
  const [feedAccountFilter, setFeedAccountFilter] = useState<"all" | "university" | "company" | "candidate">("all")
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null)
  const [feedSearchQuery, setFeedSearchQuery] = useState("")

  // Filter structured activities
  const [activitySearchQuery, setActivitySearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(Boolean(initialTeamId))

  useEffect(() => {
    if (initialTeamId) {
      setIsCreateModalOpen(true)
    }
  }, [initialTeamId])
  const [selectedCVPost, setSelectedCVPost] = useState<any | null>(null)
  const [selectedProfileTarget, setSelectedProfileTarget] = useState<CrossRoleProfileTarget | null>(null)
  const [selectedSharePost, setSelectedSharePost] = useState<PostArticle | null>(null)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [selectedCommentsPost, setSelectedCommentsPost] = useState<PostArticle | null>(null)
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false)
  const [isNetworkPostStudioOpen, setIsNetworkPostStudioOpen] = useState(false)

  // Network Feed Posts Filter (Account Type, Hashtags, Search)
  const networkFeedPosts = useMemo(() => {
    let list = posts
    if (feedAccountFilter !== "all") {
      list = list.filter((p) => p.accountType === feedAccountFilter)
    }
    if (activeHashtag) {
      const cleanH = activeHashtag.toLowerCase().replace(/^#/, "")
      list = list.filter((p) => {
        const inTags = p.tags?.some((t) => t.toLowerCase().includes(cleanH))
        const inHashtags = p.hashtags?.some((h) => h.toLowerCase().includes(cleanH))
        const inContent = p.content?.toLowerCase().includes(cleanH)
        return inTags || inHashtags || inContent
      })
    }
    if (feedSearchQuery.trim()) {
      const q = feedSearchQuery.toLowerCase()
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.content?.toLowerCase().includes(q) ||
          p.author?.name?.toLowerCase().includes(q) ||
          p.contributor?.name?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      )
    }
    return list
  }, [posts, feedAccountFilter, activeHashtag, feedSearchQuery])

  // Filter structured activities
  const filteredActivities = STRUCTURED_ACTIVITIES.filter((act) => {
    const matchesSearch =
      activitySearchQuery === "" ||
      act.employeeName.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
      act.currentPosition.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
      act.companyName.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
      (act.details?.description &&
        act.details.description.toLowerCase().includes(activitySearchQuery.toLowerCase()))

    const matchesFilter =
      filterType === "all" ||
      (filterType === "positions" &&
        (act.type === "started_position" || act.type === "joined_company" || act.type === "professional_milestone")) ||
      (filterType === "projects" && act.type === "completed_project") ||
      (filterType === "coop" && act.type === "completed_coop") ||
      (filterType === "qualifications" &&
        (act.type === "added_qualification" || act.type === "completed_certification"))

    return matchesSearch && matchesFilter
  })

  // Handlers for 360° Profile inspection
  const handleOpenAuthorProfile = (author: any) => {
    setSelectedProfileTarget({
      name: author.name,
      title: author.title,
      role: author.title,
      avatar: author.avatar,
      accountType: author.accountType || "company",
      isVerified: author.isVerified,
      bio: author.bio,
      organizationName: author.organizationName,
      department: author.department,
      followersCount: author.followersCount,
      postsCount: author.postsCount,
    })
  }

  const handleOpenContributorProfile = (contributor: PostContributor) => {
    setSelectedProfileTarget({
      name: contributor.name,
      title: contributor.role,
      role: contributor.role,
      avatar: contributor.avatar,
      accountType: "team",
      isVerified: true,
      bio: contributor.contributionSummary,
      department: contributor.department,
      skills: contributor.skills,
      contributor,
    })
  }

  return (
    <div className={`min-h-screen bg-transparent text-foreground ${isAuthenticated ? "pt-4 pb-16" : "pt-24 pb-20"} relative selection:bg-[#2F6BF0]/30 font-sans`}>
      {/* Subtle Cobalt Ambient Glow */}
      <div className="fixed top-0 left-0 w-[650px] h-[550px] bg-[#2F6BF0]/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed top-96 right-0 w-[550px] h-[450px] bg-[#1E3B75]/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10 space-y-5">
        {/* ── COMPACT NETWORK HEADER BAR matching Screenshot #22 ── */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-b border-[#1E3B75]">
          <div className="space-y-1">
            <EditableRegion
              pageKey="posts"
              sectionKey="hero_title"
              label="عنوان الشبكة المهنية"
              valueAr={networkTitle}
              valueEn="Professional Network"
            >
              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                {networkTitle}
              </h1>
            </EditableRegion>
            <EditableRegion
              pageKey="posts"
              sectionKey="hero_subtitle"
              label="وصف الشبكة المهنية"
              valueAr={networkSubtitle}
              valueEn="Team & member showcases, collaborative opportunities, and verified network connections"
            >
              <p className="text-xs text-[#A9BCDC] mt-0.5">
                {networkSubtitle}
              </p>
            </EditableRegion>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Compact Persona Switcher */}
            <div className="flex items-center gap-1 p-1 bg-[#091936] rounded-xl border border-[#1E3B75] text-[11px] font-bold">
              <button
                type="button"
                onClick={() => handleSwitchPersona("university")}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  activePersonaRole === "university" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                }`}
              >
                {tl("جامعة", "University")}
              </button>
              <button
                type="button"
                onClick={() => handleSwitchPersona("company")}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  activePersonaRole === "company" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                }`}
              >
                {tl("شركة", "Company")}
              </button>
              <button
                type="button"
                onClick={() => handleSwitchPersona("candidate")}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  activePersonaRole === "candidate" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                }`}
              >
                {tl("باحث", "Talent")}
              </button>
            </div>

            <Link
              to="/posts/create"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{tl("منشور جديد (5 عناصر)", "New Post")}</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] text-xs font-bold transition-all cursor-pointer"
            >
              <Rocket className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span>{tl("حملة", "Campaign")}</span>
            </button>
          </div>
        </div>

        {/* ── TOP-LEVEL VIEW MODE TABS ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-[#0C1F44] border border-[#1E3B75]">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setViewMode("feed")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === "feed"
                  ? "bg-[#2F6BF0] text-white"
                  : "text-[#A9BCDC] hover:text-white hover:bg-[#091936]"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{tl("الشبكة المهنية والمنشورات", "Professional Network Feed", "नेटवर्क फ़ीड")}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#07152E]/75 font-mono">
                {networkFeedPosts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("activities")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === "activities"
                  ? "bg-[#2F6BF0] text-white"
                  : "text-[#A9BCDC] hover:text-white hover:bg-[#091936]"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>{tl("بطاقات الأنشطة المهنية", "Structured Activity Cards", "संरचित गतिविधि कार्ड")}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#07152E]/75 font-mono">
                {STRUCTURED_ACTIVITIES.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === "timeline"
                  ? "bg-[#2F6BF0] text-white"
                  : "text-[#A9BCDC] hover:text-white hover:bg-[#091936]"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>{tl("الجدول الزمني للأنشطة", "Career Activity Timeline", "करियर समयरेखा")}</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("campaigns")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                viewMode === "campaigns"
                  ? "bg-[#2F6BF0] text-white"
                  : "text-[#A9BCDC] hover:text-white hover:bg-[#091936]"
              }`}
            >
              <Rocket className="w-4 h-4" />
              <span>{tl("حملات التسويق والفرص (وحدة مستقلة)", "Marketing Campaigns Module", "विपणन अभियान मॉड्यूल")}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#091936] text-[#8FB4FF] font-mono">
                3
              </span>
            </button>
          </div>
        </div>

        {/* ── ROUTING BASED ON ACTIVE VIEW MODE ── */}
        {viewMode === "feed" ? (
          /* ── 1. PDF PAGE 2 3-COLUMN PROFESSIONAL NETWORK FEED ── */
          <div className="space-y-6">
            {/* Audience Segment & Hashtag Filter Bar */}
            <div className="p-4 rounded-2xl bg-[#0C1F44] border border-[#1E3B75] shadow-xl space-y-3">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Account Type Filters (Matches PDF p.18) */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
                  <button
                    type="button"
                    onClick={() => setFeedAccountFilter("all")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      feedAccountFilter === "all"
                        ? "bg-[#2F6BF0] text-white shadow-md shadow-[#2F6BF0]/25"
                        : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white hover:border-[#2F6BF0]"
                    }`}
                  >
                    {tl("جميع الفئات", "All Categories", "सभी श्रेणियां")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedAccountFilter("university")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      feedAccountFilter === "university"
                        ? "bg-[#2F6BF0] text-white shadow-md shadow-[#2F6BF0]/25"
                        : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white hover:border-[#2F6BF0]"
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>{tl("الجامعات والأبحاث", "Universities & Research", "विश्वविद्यालय")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedAccountFilter("company")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      feedAccountFilter === "company"
                        ? "bg-[#2F6BF0] text-white shadow-md shadow-[#2F6BF0]/25"
                        : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white hover:border-[#2F6BF0]"
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{tl("الشركات والحملات", "Companies & Campaigns", "कंपनियां")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedAccountFilter("candidate")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      feedAccountFilter === "candidate"
                        ? "bg-[#2F6BF0] text-white shadow-md shadow-[#2F6BF0]/25"
                        : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white hover:border-[#2F6BF0]"
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{tl("الباحثون عن عمل", "Job Seekers", "नौकरी चाहने वाले")}</span>
                  </button>
                </div>

                {/* Real-time search */}
                <div className="relative min-w-[220px]">
                  <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8FB4FF]" />
                  <input
                    type="text"
                    value={feedSearchQuery}
                    onChange={(e) => setFeedSearchQuery(e.target.value)}
                    placeholder={tl(
                      "ابحث بالمنشور، الكاتب، أو الوسم...",
                      "Search posts, authors, or hashtags...",
                      "खोजें..."
                    )}
                    className="w-full ps-9 pe-8 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-white placeholder-[#7C95BC] text-xs focus:outline-none focus:border-[#2F6BF0]"
                  />
                  {feedSearchQuery && (
                    <button
                      onClick={() => setFeedSearchQuery("")}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#A9BCDC] hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Active Hashtag Filter Chip if present */}
              {activeHashtag && (
                <div className="flex items-center gap-2 pt-2 border-t border-[#1E3B75]">
                  <span className="text-xs text-[#A9BCDC]">{tl("تصفية بالوسم النشط:", "Filtered by hashtag:", "सक्रिय टैग:")}</span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/50 text-[#8FB4FF] text-xs font-bold font-mono">
                    <Hash className="w-3 h-3" />
                    <span>{activeHashtag}</span>
                    <button
                      type="button"
                      onClick={() => setActiveHashtag(null)}
                      className="p-0.5 rounded-full hover:bg-white/20 text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                </div>
              )}
            </div>

            {/* PDF Page 18 — 3-Column Network Workspace (Right Team Identity + Center Feed + Left Suggestions) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Right Column (3 cols in RTL start): Team Summary, Activity, Profile Completion, Market Skills, Role-Safe Shortcuts */}
              <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20 space-y-4">
                <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-[#2F6BF0] mx-auto flex items-center justify-center text-white font-black text-lg">ف</div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">{tl("فريق فائدة", "Faeda Squad")}</h3>
                    <p className="text-[11px] text-[#A9BCDC]">{tl("تطوير المواقع · الرياض", "Web Dev · Riyadh")}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1E3B75] text-xs">
                    <div><div className="font-black text-white">240</div><div className="text-[10px] text-[#A9BCDC]">{tl("متابع", "Followers")}</div></div>
                    <div><div className="font-black text-white">14</div><div className="text-[10px] text-[#A9BCDC]">{tl("فرصة", "Opportunities")}</div></div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2 text-xs">
                  <div className="font-extrabold text-white mb-1">{tl("مهارات يطلبها السوق", "In-Demand Skills")}</div>
                  {[
                    { name: tl("تطوير الواجهات", "Frontend"), pct: "92%" },
                    { name: tl("تحليل البيانات", "Data Analytics"), pct: "87%" },
                    { name: tl("الأمن السيبراني", "Cybersecurity"), pct: "79%" },
                  ].map((s) => (
                    <div key={s.name} className="space-y-1">
                      <div className="flex justify-between text-[11px]"><span className="text-[#D7E3F8]">{s.name}</span><span className="text-[#8FB4FF] font-bold">{s.pct}</span></div>
                      <div className="h-1.5 rounded-full bg-[#091936] overflow-hidden"><div className="h-full bg-[#2F6BF0]" style={{ width: s.pct }} /></div>
                    </div>
                  ))}
                </div>

                {/* PDF p.18 — Weekly Activity & Profile Completion */}
                <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2 text-xs">
                  <div className="font-extrabold text-white">{tl("نشاطك هذا الأسبوع", "Activity This Week")}</div>
                  {[
                    { label: tl("مشاهدات الملف", "Profile views"), value: "384" },
                    { label: tl("طلبات متابعة", "Follow requests"), value: "23" },
                    { label: tl("رسائل جديدة", "New messages"), value: "9" },
                    { label: tl("طلبات استقطاب", "Invites"), value: "4" },
                  ].map((stat) => (
                    <div key={stat.label} className="flex items-center justify-between text-[11px]">
                      <span className="text-[#A9BCDC]">{stat.label}</span>
                      <span className="font-bold text-white">{stat.value}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-white">{tl("اكتمال ملف الفريق", "Profile Completion")}</span>
                    <span className="rounded-full bg-[#2F6BF0]/20 px-2 py-0.5 font-bold text-[#8FB4FF]">92%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#091936] overflow-hidden">
                    <div className="h-full w-[92%] bg-[#2F6BF0]" />
                  </div>
                  <p className="text-[10px] leading-relaxed text-[#A9BCDC]">
                    {tl("بيانات البطاقات الجانبية توضيحية للعرض فقط.", "Sidebar figures are illustrative sample data.")}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2 text-xs">
                  <div className="font-extrabold text-white">{tl("اختصارات سريعة", "Quick Actions")}</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Link to="/posts/create" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-white">+ {tl("منشور", "Post")}</Link>
                    {userRole === "company" ? (
                      <>
                        <Link to="/company/teams" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#8FB4FF]">{tl("استقطاب الفرق", "Teams")}</Link>
                        <Link to="/company/campaigns" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#D7E3F8]">{tl("الحملات", "Campaigns")}</Link>
                        <Link to="/company/dashboard" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#D7E3F8]">{tl("لوحة الشركة", "Dashboard")}</Link>
                      </>
                    ) : userRole === "university" ? (
                      <>
                        <Link to="/university/students" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#8FB4FF]">{tl("الخريجون", "Graduates")}</Link>
                        <Link to="/university/campaigns" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#D7E3F8]">{tl("الحملات", "Campaigns")}</Link>
                        <Link to="/university/dashboard" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#D7E3F8]">{tl("لوحة الجامعة", "Dashboard")}</Link>
                      </>
                    ) : userRole === "admin" ? (
                      <>
                        <Link to="/admin/marketing" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#8FB4FF]">{tl("التسويق", "Marketing")}</Link>
                        <Link to="/admin/reports" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#D7E3F8]">{tl("التقارير", "Reports")}</Link>
                        <Link to="/admin/dashboard" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#D7E3F8]">{tl("لوحة التحكم", "Dashboard")}</Link>
                      </>
                    ) : (
                      <>
                        <Link to="/candidate/teams/create" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#8FB4FF]">{tl("فريق جديد", "New Team")}</Link>
                        <Link to="/candidate/campaigns" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#D7E3F8]">{tl("حملة", "Campaign")}</Link>
                        <Link to="/candidate/reports" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[11px] font-bold text-[#D7E3F8]">{tl("تقاريري", "Reports")}</Link>
                      </>
                    )}
                  </div>
                </div>
              </aside>

              {/* Center Column (6 cols): Composer + Network Posts Feed */}
              <div className="lg:col-span-6 space-y-6">
                {/* Inline Quick Post Box */}
                <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-[#2F6BF0] px-3 py-1 text-[11px] font-bold text-white">
                      {tl("منشور جديد • حتى 5 منشورات وعناصر دفعة واحدة", "New Post • Up to 5 media elements", "नई पोस्ट")}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsNetworkPostStudioOpen(true)}
                      className="text-xs font-bold text-[#8FB4FF] hover:text-white cursor-pointer"
                    >
                      {tl("فتح الاستوديو الكامل", "Open Studio", "खोलें")}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsNetworkPostStudioOpen(true)}
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 text-start text-xs text-[#A9BCDC] hover:border-[#2F6BF0] transition-colors cursor-pointer"
                  >
                    {tl("شارك إنجاز الفريق، مشروعاً جديداً، أو فرصة تعاون مع الشركات...", "Share team achievement, new release, or employer update...")}
                  </button>
                </div>

                {/* Posts Feed Cards List */}
                {networkFeedPosts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-[#0C1F44] border border-[#1E3B75] space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#8FB4FF] mx-auto opacity-70" />
                <h3 className="text-base font-bold text-white">
                  {tl("لا توجد منشورات مطابقة لمعايير البحث الحالية", "No posts match current filters", "कोई परिणाम नहीं")}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setFeedAccountFilter("all")
                    setActiveHashtag(null)
                    setFeedSearchQuery("")
                  }}
                  className="text-xs text-[#8FB4FF] font-bold hover:underline cursor-pointer"
                >
                  {tl("إعادة ضبط الفلاتر وعرض الكل", "Reset Filters & Show All", "फ़िल्टर रीसेट करें")}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {networkFeedPosts.map((post) => (
                  <PostFeedCard
                    key={post.id}
                    post={post}
                    isFollowed={Boolean(followedAuthors[post.author.username])}
                    onToggleFollow={handleToggleFollow}
                    onToggleLike={handleToggleLike}
                    onAddComment={handleAddComment}
                    onOpenDossier={(p) => setSelectedCVPost(p)}
                    onOpenCV={(p) => setSelectedCVPost(p)}
                    onOpenApply={() => {
                      toast.success(
                        tl(
                          "تم استلام طلب التقديم المباشر بنجاح! سيتم التواصل معك عبر المنصة.",
                          "1-Click Application received successfully!",
                          "आवेदन प्राप्त हुआ!"
                        )
                      )
                    }}
                    onOpenShareModal={(p) => {
                      setSelectedSharePost(p)
                      setIsShareModalOpen(true)
                    }}
                    onOpenCommentsModal={(p) => {
                      setSelectedCommentsPost(p)
                      setIsCommentsModalOpen(true)
                    }}
                    onTagClick={(tag) => {
                      setActiveHashtag(tag === activeHashtag ? null : tag)
                    }}
                    onOpenProfile={handleOpenAuthorProfile}
                    onViewContributor={handleOpenContributorProfile}
                  />
                ))}
              </div>
            )}
              </div>

              {/* Left Column (3 cols in RTL end): Network Sidebar (Jobs Accepting Teams, Invitations & Suggested Teams) */}
              <div className="lg:col-span-3 lg:sticky lg:top-20">
                <NetworkSidebarsShell isRtl={tl("1", "0") === "1"} />
              </div>
            </div>
          </div>
        ) : viewMode === "campaigns" ? (
          /* ── 2. SEPARATE MARKETING & ADVERTISING CAMPAIGNS MODULE ── */
          <MarketingCampaignsModule
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
          />
        ) : (
          /* ── 3. STRUCTURED PROFESSIONAL ACTIVITY & CAREER DEVELOPMENT ── */
          <div className="space-y-6">
            {/* Search and Category Filter Bar */}
            <div className="flex flex-col md:flex-row gap-3 p-4 rounded-2xl bg-[#0C1F44] border border-[#1E3B75] shadow-xl">
              <div className="relative flex-1">
                <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8FB4FF]" />
                <input
                  type="text"
                  value={activitySearchQuery}
                  onChange={(e) => setActivitySearchQuery(e.target.value)}
                  placeholder={tl(
                    "ابحث بالاسم، المنصب، الشركة، أو المشروع المنجز...",
                    "Search by employee name, position, company, or project...",
                    "कर्मचारी का नाम, पद, कंपनी या परियोजना से खोजें..."
                  )}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-white placeholder-[#7C95BC] text-xs focus:outline-none focus:border-[#2F6BF0] transition-colors"
                />
                {activitySearchQuery && (
                  <button
                    onClick={() => setActivitySearchQuery("")}
                    className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[#A9BCDC] hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Activity Filter Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setFilterType("all")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    filterType === "all"
                      ? "bg-[#2F6BF0] text-white"
                      : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {tl("جميع الأنشطة", "All Milestones", "सभी गतिविधियां")}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("positions")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    filterType === "positions"
                      ? "bg-[#2F6BF0] text-white"
                      : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {tl("التعيينات ومناصب العمل", "Positions & Roles", "भर्तियां एवं पद")}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("projects")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    filterType === "projects"
                      ? "bg-[#2F6BF0] text-white"
                      : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {tl("المشاريع المؤسسية", "Enterprise Projects", "उद्यम परियोजनाएं")}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("coop")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    filterType === "coop"
                      ? "bg-[#2F6BF0] text-white"
                      : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {tl("التدريب التعاوني (400 ساعة)", "Co-op Training (400h)", "सहकारी प्रशिक्षण")}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("qualifications")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    filterType === "qualifications"
                      ? "bg-[#2F6BF0] text-white"
                      : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {tl("المؤهلات والشهادات", "Degrees & Certs", "डिग्री एवं प्रमाणन")}
                </button>
              </div>
            </div>

            {/* Render viewMode activities or timeline */}
            {viewMode === "activities" ? (
              <div className="space-y-4">
                {filteredActivities.length === 0 ? (
                  <div className="p-12 text-center rounded-3xl bg-[#091936]/70 border border-white/5 space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
                    <h3 className="text-base font-bold text-white">
                      {tl("لا توجد أنشطة مهنية مطابقة لمعايير البحث", "No milestones match criteria", "कोई परिणाम नहीं")}
                    </h3>
                    <button
                      onClick={() => {
                        setFilterType("all")
                        setActivitySearchQuery("")
                      }}
                      className="text-xs text-[#8FB4FF] font-bold hover:underline cursor-pointer"
                    >
                      {tl("إعادة ضبط الفلاتر", "Reset Filters", "फ़िल्टर रीसेट करें")}
                    </button>
                  </div>
                ) : (
                  filteredActivities.map((activity) => (
                    <ProfessionalActivityCard
                      key={activity.id}
                      activity={activity}
                      onViewProfile={(act) => {
                        setSelectedCVPost({
                          author: {
                            name: act.employeeName,
                            title: act.currentPosition,
                            organizationName: act.companyName,
                            avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
                            isVerified: act.isVerified,
                          },
                        })
                      }}
                    />
                  ))
                )}
              </div>
            ) : (
              /* Structured Vertical Timeline */
              <ProfessionalActivityTimeline
                activities={filteredActivities}
                onSelectActivity={(act) => {
                  toast.success(
                    tl(
                      `تم تحديد إنجاز: ${act.employeeName} (${act.currentPosition} في ${act.companyName})`,
                      `Selected: ${act.employeeName} - ${act.currentPosition}`,
                      `चयनित: ${act.employeeName}`
                    )
                  )
                }}
              />
            )}
          </div>
        )}

        {/* ── MODALS ── */}
        <NetworkPostStudioModal
          isOpen={isNetworkPostStudioOpen}
          onClose={() => setIsNetworkPostStudioOpen(false)}
          isRtl={tl("1", "0") === "1"}
        />

        <CampaignCreateWizardModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          initialTeamId={initialTeamId}
          onSuccess={(dto) => {
            handleCampaignCreated(dto)
            setIsCreateModalOpen(false)
          }}
        />

        {/* 360° Cross-Role Profile Inspection Modal */}
        {selectedProfileTarget && (
          <CrossRoleProfileModal
            target={selectedProfileTarget}
            onClose={() => setSelectedProfileTarget(null)}
          />
        )}

        {/* Share & Repost Modal */}
        <CampaignShareModal
          isOpen={isShareModalOpen}
          onClose={() => {
            setIsShareModalOpen(false)
            setSelectedSharePost(null)
          }}
          post={selectedSharePost}
          onShared={updatePostShares}
        />

        {/* Comments Modal */}
        <CampaignCommentsModal
          isOpen={isCommentsModalOpen}
          onClose={() => {
            setIsCommentsModalOpen(false)
            setSelectedCommentsPost(null)
          }}
          post={selectedCommentsPost}
          onCommentsUpdated={updatePostCommentsCount}
        />

        {selectedCVPost && (
          <CandidateCVModal
            post={selectedCVPost}
            onClose={() => setSelectedCVPost(null)}
          />
        )}

        {/* Sample Notice & Continue Your Journey (PDF p.18 / Screen 14) */}
        <p className="text-[11px] text-[#A9BCDC] text-start pt-2">
          {tl("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
        </p>
        <ContinueJourneyStrip
          items={[
            {
              title: tl("إنشاء فريق", "Create a Team"),
              description: tl("معالج إنشاء الفريق: الهوية والأعمال والأعضاء والهيكلة", "Guided team studio wizard"),
              to: "/candidate/teams/create",
            },
            {
              title: tl("اختيار أعضاء الفريق", "Choose Team Members"),
              description: tl("اختر الأعضاء من الكفاءات المعتمدة مع التوفر والقيمة السوقية", "Certified A+ & A talent directory"),
              to: "/candidate/teams/select-members",
              accent: "sky",
            },
            {
              title: tl("ملف الفريق", "Team Profile"),
              description: tl("الملف العام للفريق: الأعضاء والتخصصات والمشاريع", "Public team profile & projects"),
              to: "/candidate/teams",
              accent: "emerald",
            },
          ]}
        />
      </div>
    </div>
  )
}
