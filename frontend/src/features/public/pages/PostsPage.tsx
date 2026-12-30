import { useState, useMemo, useEffect } from "react"
import { useSearchParams, Link } from "react-router-dom"
import {
  Search,
  X,
  CheckCircle2,
  Paperclip,
  Send,
  Users,
  Briefcase,
  TrendingUp,
  Video,
  Mail,
  Code2,
  Palette,
  BarChart3,
  Megaphone,
  Bookmark,
  Plus,
  ChevronDown,
  ArrowLeft,
  ArrowRight,
  Hash,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { getAvatarInitial } from "@/lib/utils"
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
import { apiClient } from "@/lib/api-client"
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
  const { language, isRTL } = useTranslation()
  const { isAuthenticated, user } = useAuthStore()
  const userRole = user?.role
  const [searchParams] = useSearchParams()
  const initialTeamId = searchParams.get("teamId") || undefined
  const getCopy = useSitePreviewStore((s) => s.getCopy)
  const networkTitle = getCopy("posts", "hero_title", "الشبكة المهنية", "Professional Network", language)
  const networkSubtitle = getCopy(
    "posts",
    "hero_subtitle",
    "منشورات الفرق والشركات والجامعات في مكان واحد",
    "Posts from teams, companies, and universities in one place",
    language
  )

  const fmt = (s: string | number) => (language === "ar" ? toArabicIndicDigits(String(s)) : String(s))
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight

  const {
    posts,
    followedAuthors,
    handlePublishQuickPost,
    handleToggleLike,
    handleToggleFollow,
    handleAddComment,
    handleCampaignCreated,
    updatePostShares,
    updatePostCommentsCount,
  } = usePostsFeed()

  const [viewMode, setViewMode] = useState<"feed" | "activities" | "timeline" | "campaigns">("feed")
  const [feedFilter, setFeedFilter] = useState<"all" | "teams" | "company" | "university" | "jobs" | "innovations">("all")
  const [activeHashtag, setActiveHashtag] = useState<string | null>(null)
  const [feedSearchQuery, setFeedSearchQuery] = useState("")
  const [showSearch, setShowSearch] = useState(false)
  const [visibleCount, setVisibleCount] = useState(4)

  // Inline Composer (PDF p.18)
  const [composerIdentity, setComposerIdentity] = useState<"team" | "university" | "personal">(
    userRole === "university" ? "university" : userRole === "candidate" ? "personal" : "team"
  )
  const [composerText, setComposerText] = useState("")
  const [composerType, setComposerType] = useState<"post" | "project" | "innovation" | "achievement">("post")
  const [isPublishing, setIsPublishing] = useState(false)
  const [liveJobsCount, setLiveJobsCount] = useState<number | null>(null)
  const [liveTeamsCount, setLiveTeamsCount] = useState<number | null>(null)

  useEffect(() => {
    apiClient
      .get("/api/v1/public/stats")
      .then(({ data }) => {
        if (typeof data?.stats?.jobs === "number") setLiveJobsCount(data.stats.jobs)
        if (typeof data?.stats?.teams === "number") setLiveTeamsCount(data.stats.teams)
      })
      .catch(() => {})
  }, [])

  // Structured activities filters
  const [activitySearchQuery, setActivitySearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string>("all")

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(Boolean(initialTeamId))
  useEffect(() => {
    if (initialTeamId) setIsCreateModalOpen(true)
  }, [initialTeamId])
  const [selectedCVPost, setSelectedCVPost] = useState<any | null>(null)
  const [selectedProfileTarget, setSelectedProfileTarget] = useState<CrossRoleProfileTarget | null>(null)
  const [selectedSharePost, setSelectedSharePost] = useState<PostArticle | null>(null)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [selectedCommentsPost, setSelectedCommentsPost] = useState<PostArticle | null>(null)
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false)
  const [isNetworkPostStudioOpen, setIsNetworkPostStudioOpen] = useState(false)

  const handleInlinePublish = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isPublishing) return
    if (!composerText.trim()) {
      toast.error(tl("اكتب محتوى المنشور أولاً", "Write something before publishing", "पहले कुछ लिखें"))
      return
    }
    setIsPublishing(true)
    const ok = await handlePublishQuickPost(composerText.trim(), undefined, composerType)
    setIsPublishing(false)
    if (ok) setComposerText("")
  }

  const networkFeedPosts = useMemo(() => {
    let list = posts
    if (feedFilter === "teams") {
      list = list.filter((p) => Boolean(p.teamAttribution) || p.accountType === "candidate")
    } else if (feedFilter === "company") {
      list = list.filter((p) => p.accountType === "company")
    } else if (feedFilter === "university") {
      list = list.filter((p) => p.accountType === "university")
    } else if (feedFilter === "jobs") {
      list = list.filter((p) => Boolean(p.companyDetails) || /وظيف|توظيف|استقطاب|hiring|job/i.test(`${p.title} ${p.content}`))
    } else if (feedFilter === "innovations") {
      list = list.filter((p) => Boolean(p.coopDetails) || Boolean(p.doctorDetails) || /ابتكار|بحث|مشروع|innovation|research/i.test(`${p.title} ${p.content}`))
    }
    if (activeHashtag) {
      const cleanH = activeHashtag.toLowerCase().replace(/^#/, "")
      list = list.filter(
        (p) =>
          p.tags?.some((t) => t.toLowerCase().includes(cleanH)) ||
          p.hashtags?.some((h) => h.toLowerCase().includes(cleanH)) ||
          p.content?.toLowerCase().includes(cleanH)
      )
    }
    if (feedSearchQuery.trim()) {
      const q = feedSearchQuery.toLowerCase()
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.content?.toLowerCase().includes(q) ||
          p.author?.name?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      )
    }
    return list
  }, [posts, feedFilter, activeHashtag, feedSearchQuery])

  const filteredActivities = STRUCTURED_ACTIVITIES.filter((act) => {
    const matchesSearch =
      activitySearchQuery === "" ||
      act.employeeName.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
      act.currentPosition.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
      act.companyName.toLowerCase().includes(activitySearchQuery.toLowerCase()) ||
      (act.details?.description && act.details.description.toLowerCase().includes(activitySearchQuery.toLowerCase()))
    const matchesFilter =
      filterType === "all" ||
      (filterType === "positions" &&
        (act.type === "started_position" || act.type === "joined_company" || act.type === "professional_milestone")) ||
      (filterType === "projects" && act.type === "completed_project") ||
      (filterType === "coop" && act.type === "completed_coop") ||
      (filterType === "qualifications" && (act.type === "added_qualification" || act.type === "completed_certification"))
    return matchesSearch && matchesFilter
  })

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

  // Role-safe navigation links
  const teamHref = userRole === "company" ? "/company/teams" : userRole === "university" ? "/university/students" : userRole === "admin" ? "/admin/dashboard" : "/candidate/teams"
  const jobsHref = userRole === "company" ? "/company/jobs" : userRole === "admin" ? "/admin/jobs" : "/jobs"
  const marketHref = userRole === "candidate" ? "/candidate/market-value" : "/market-trends"
  const interviewsHref = userRole === "company" ? "/company/interviews" : userRole === "university" ? "/university/coop-supervision" : userRole === "admin" ? "/admin/interviews" : "/candidate/interviews"
  const mailHref = userRole === "company" ? "/company/mail" : userRole === "university" ? "/university/mail" : userRole === "admin" ? "/admin/mail" : "/candidate/mail"
  const profileHref = userRole === "company" ? "/company/profile" : userRole === "university" ? "/university/profile" : userRole === "admin" ? "/admin/settings" : "/candidate/profile"
  const newTeamHref = userRole === "company" ? "/company/teams" : userRole === "university" ? "/university/incubator" : userRole === "admin" ? "/admin/tasks" : "/candidate/teams/create"
  const campaignHref = userRole === "company" ? "/company/campaigns" : userRole === "university" ? "/university/campaigns" : userRole === "admin" ? "/admin/marketing" : "/candidate/campaigns"
  const reportsHref = userRole === "university" ? "/university/coop-reports" : userRole === "admin" ? "/admin/reports" : userRole === "company" ? "/company/dashboard" : "/candidate/reports"

  const identityCardName = user?.name || tl("فريق فائدة", "Faeda Team", "फ़ायदा टीम")
  const identityCardSub =
    userRole === "company"
      ? tl("حساب شركة موثق", "Verified Company", "सत्यापित कंपनी")
      : userRole === "university"
      ? tl("جهة تعليمية معتمدة", "Accredited University", "मान्यता प्राप्त विश्वविद्यालय")
      : tl("تطوير المواقع · الرياض", "Web Dev · Riyadh", "वेब विकास · रियाद")
  const identityGlyph = getAvatarInitial(identityCardName, language) || (language === "ar" ? "ف" : "F")

  const displayedPosts = networkFeedPosts.slice(0, visibleCount)
  const hasMorePosts = networkFeedPosts.length > visibleCount

  // SVG circular completion ring (92%)
  const pct = 92
  const ringR = 22
  const ringC = 2 * Math.PI * ringR
  const ringOffset = ringC - (pct / 100) * ringC

  const journeyItems =
    userRole === "company"
      ? [
          { title: tl("استقطاب الفرق", "Team Sourcing", "टीम सोर्सिंग"), description: tl("تصفح الفرق الجاهزة للتعاقد", "Discover ready-made squads"), to: "/company/teams" },
          { title: tl("نشر وظيفة جماعية", "Post Group Job", "ग्रुप जॉब"), description: tl("إعلان موجه للفرق المهنية", "Targeted squad opportunity"), to: "/company/jobs/publish-team", accent: "sky" as const },
          { title: tl("لوحة الشركة", "Company Dashboard", "कंपनी डैशबोर्ड"), description: tl("مؤشرات التوظيف والمقابلات", "Hiring funnel & interviews"), to: "/company/dashboard", accent: "emerald" as const },
        ]
      : userRole === "university"
      ? [
          { title: tl("حاضنة الابتكارات", "Innovations Hub", "नवाचार केंद्र"), description: tl("إدارة ابتكارات الطلاب والأبحاث", "Track campus innovations"), to: "/university/incubator" },
          { title: tl("تتبع الخريجين", "Graduate Tracking", "स्नातक ट्रैकिंग"), description: tl("جاهزية التوظيف والشراكات", "Employment readiness"), to: "/university/students", accent: "sky" as const },
          { title: tl("لوحة الجامعة", "University Dashboard", "यूनिवर्सिटी डैशबोर्ड"), description: tl("مؤشرات الأداء والتقارير", "KPIs & reports"), to: "/university/dashboard", accent: "emerald" as const },
        ]
      : userRole === "admin"
      ? [
          { title: tl("استوديو التسويق", "Marketing Studio", "मार्केटिंग स्टूडियो"), description: tl("تصميم وإدارة الحملات", "Design & approve campaigns"), to: "/admin/marketing" },
          { title: tl("التقارير", "Reports", "रिपोर्ट"), description: tl("تقارير الأقسام والمؤشرات", "Department reports"), to: "/admin/reports", accent: "sky" as const },
          { title: tl("لوحة التحكم", "Control Dashboard", "डैशबोर्ड"), description: tl("مؤشرات المنصة المباشرة", "Live platform stats"), to: "/admin/dashboard", accent: "emerald" as const },
        ]
      : [
          { title: tl("إنشاء فريق", "Create a Team", "टीम बनाएं"), description: tl("معالج إنشاء الفريق: الهوية والأعمال والأعضاء والهيكلة", "Guided team creation wizard"), to: "/candidate/teams/create" },
          { title: tl("اختيار أعضاء الفريق", "Choose Team Members", "सदस्य चुनें"), description: tl("اختر الأعضاء من الكفاءات المعتمدة مع التوفر والقيمة السوقية", "Certified talent directory"), to: "/candidate/teams/select-members", accent: "sky" as const },
          { title: tl("ملف الفريق", "Team Profile", "टीम प्रोफ़ाइल"), description: tl("الملف العام للفريق: الأعضاء والتخصصات والمشاريع", "Public team profile & projects"), to: "/candidate/teams", accent: "emerald" as const },
        ]

  return (
    <div
      className={`w-full overflow-x-hidden text-foreground ${isAuthenticated ? "pt-2 pb-20" : "pt-8 pb-24"} relative font-sans`}
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="mx-auto w-full max-w-[1260px] px-2 sm:px-4 relative z-10 space-y-5 min-w-0">
        {/* ── Clean PDF Page 18 Centered Header ── */}
        <header className="text-center space-y-1.5 py-2">
          <EditableRegion
            pageKey="posts"
            sectionKey="hero_title"
            label="عنوان الشبكة المهنية"
            valueAr={networkTitle}
            valueEn="Professional Network"
          >
            <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">{networkTitle}</h1>
          </EditableRegion>
          <EditableRegion
            pageKey="posts"
            sectionKey="hero_subtitle"
            label="وصف الشبكة المهنية"
            valueAr={networkSubtitle}
            valueEn="Posts from teams, companies, and universities in one place"
          >
            <p className="text-xs sm:text-sm text-[#A9BCDC]">{networkSubtitle}</p>
          </EditableRegion>

          {/* Subtle single-line view toggle (keeps Activities/Timeline/Campaigns reachable without wide clutter bars) */}
          <div className="flex items-center justify-center flex-wrap gap-1 pt-1">
            {[
              { id: "feed" as const, label: tl("الشبكة", "Feed", "फ़ीड") },
              { id: "activities" as const, label: tl("الأنشطة المهنية", "Activities", "गतिविधियाँ") },
              { id: "timeline" as const, label: tl("الجدول الزمني", "Timeline", "समयरेखा") },
              { id: "campaigns" as const, label: tl("الحملات", "Campaigns", "अभियान") },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                  viewMode === tab.id
                    ? "bg-[#2F6BF0]/20 text-[#8FB4FF] border border-[#2F6BF0]/40"
                    : "text-[#7C95BC] hover:text-white border border-transparent"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        {viewMode === "feed" ? (
          /* ── Exact PDF Page 18 3-Column Network Workspace ── */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 xl:gap-5 items-start min-w-0">
            {/* ── RIGHT COLUMN (3 cols in RTL start) ── */}
            <aside className="hidden lg:block lg:col-span-3 space-y-4 min-w-0">
              {/* 1. Identity Card + 5 Vertical Links */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#2F6BF0] mx-auto flex items-center justify-center text-white font-black text-lg">
                    {identityGlyph}
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-white truncate">{identityCardName}</h3>
                    <p className="text-[11px] text-[#A9BCDC] truncate">{identityCardSub}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1E3B75] text-xs">
                    <div>
                      <div className="font-black text-white tabular-nums">{fmt(liveTeamsCount ?? 56)}</div>
                      <div className="text-[10px] text-[#A9BCDC]">{tl("فريق مسجل", "Teams", "टीमें")}</div>
                    </div>
                    <div>
                      <div className="font-black text-white tabular-nums">{fmt(liveJobsCount ?? 14)}</div>
                      <div className="text-[10px] text-[#A9BCDC]">{tl("فرصة", "Opportunities", "अवसर")}</div>
                    </div>
                  </div>
                </div>
                <nav className="pt-2 border-t border-[#1E3B75] space-y-1 text-xs">
                  {[
                    { to: teamHref, icon: Users, label: tl("فريقي", "My Team", "मेरी टीम") },
                    { to: jobsHref, icon: Briefcase, label: tl("الوظائف", "Jobs", "नौकरियां") },
                    { to: marketHref, icon: TrendingUp, label: tl("القيمة السوقية", "Market Value", "बाज़ार मूल्य") },
                    { to: interviewsHref, icon: Video, label: tl("المقابلات", "Interviews", "साक्षात्कार") },
                    { to: mailHref, icon: Mail, label: tl("البريد", "Mail", "मेल") },
                  ].map((nav) => (
                    <Link
                      key={nav.label}
                      to={nav.to}
                      className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-[#D7E3F8] hover:bg-[#091936] hover:text-white transition-colors font-semibold"
                    >
                      <nav.icon className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                      <span className="truncate">{nav.label}</span>
                    </Link>
                  ))}
                </nav>
              </div>

              {/* 2. مجموعاتي */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5">
                <h3 className="text-xs font-extrabold text-white">{tl("مجموعاتي", "My Groups", "मेरे समूह")}</h3>
                <div className="space-y-2">
                  {[
                    { icon: Code2, name: tl("مجموعة التطوير", "Dev Guild", "डेवलपमेंट"), meta: tl("٣ أعضاء", "3 members", "3 सदस्य") },
                    { icon: Palette, name: tl("مجموعة التصميم", "Design Guild", "डिज़ाइन"), meta: tl("٢ عضوان", "2 members", "2 सदस्य") },
                    { icon: BarChart3, name: tl("مجموعة الجودة", "QA Guild", "गुणवत्ता"), meta: tl("٢ عضوان", "2 members", "2 सदस्य") },
                  ].map((g) => (
                    <Link
                      key={g.name}
                      to={teamHref}
                      className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 hover:border-[#2F6BF0] transition-colors"
                    >
                      <g.icon className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-white truncate">{g.name}</div>
                        <div className="text-[10px] text-[#7C95BC]">{g.meta}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* 3. مهارات يطلبها السوق */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5">
                <h3 className="text-xs font-extrabold text-white">{tl("مهارات يطلبها السوق", "In-Demand Skills", "मांग में कौशल")}</h3>
                {[
                  { name: tl("تطوير الواجهات", "Frontend Dev", "फ़्रंटएंड"), pct: 92 },
                  { name: tl("تحليل البيانات", "Data Analytics", "डेटा विश्लेषण"), pct: 87 },
                  { name: tl("الأمن السيبراني", "Cybersecurity", "साइबर सुरक्षा"), pct: 79 },
                  { name: tl("إدارة المشاريع", "Project Mgmt", "प्रोजेक्ट प्रबंधन"), pct: 70 },
                ].map((s) => (
                  <div key={s.name} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#D7E3F8] truncate">{s.name}</span>
                      <span className="text-[#8FB4FF] font-bold tabular-nums shrink-0" dir="ltr">
                        {fmt(s.pct)}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#091936] overflow-hidden">
                      <div className="h-full bg-[#2F6BF0]" style={{ width: `${s.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* 4. نشاطك هذا الأسبوع */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2">
                <h3 className="text-xs font-extrabold text-white">{tl("نشاطك هذا الأسبوع", "Activity This Week", "इस सप्ताह की गतिविधि")}</h3>
                {[
                  { label: tl("مشاهدات الملف", "Profile views", "प्रोफ़ाइल व्यूज़"), value: 384 },
                  { label: tl("طلبات متابعة", "Follow requests", "फ़ॉलो अनुरोध"), value: 23 },
                  { label: tl("رسائل جديدة", "New messages", "नए संदेश"), value: 9 },
                  { label: tl("طلبات استقطاب", "Invites", "आमंत्रण"), value: 4 },
                ].map((st) => (
                  <div key={st.label} className="flex items-center justify-between text-[11px] gap-2">
                    <span className="text-[#A9BCDC] truncate">{st.label}</span>
                    <span className="font-bold text-white tabular-nums shrink-0">{fmt(st.value)}</span>
                  </div>
                ))}
              </div>

              {/* 5. اختصارات */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2">
                <h3 className="text-xs font-extrabold text-white">{tl("اختصارات", "Shortcuts", "शॉर्टकट")}</h3>
                <div className="grid grid-cols-2 gap-1.5">
                  <Link to="/posts/create" className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[10px] font-bold text-white truncate">
                    + {tl("منشور جديد", "New Post", "नई पोस्ट")}
                  </Link>
                  <Link to={newTeamHref} className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[10px] font-bold text-[#8FB4FF] truncate">
                    {tl("فريق جديد", "New Team", "नई टीम")}
                  </Link>
                  <Link to={campaignHref} className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[10px] font-bold text-[#D7E3F8] truncate">
                    {tl("حملة", "Campaign", "अभियान")}
                  </Link>
                  <Link to={reportsHref} className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] p-2 text-center text-[10px] font-bold text-[#D7E3F8] truncate">
                    {tl("تقاريري", "Reports", "रिपोर्ट")}
                  </Link>
                </div>
              </div>

              {/* 6. اكتمال ملف الفريق — REAL Circular Ring (92%) */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
                <h3 className="text-xs font-extrabold text-white">{tl("اكتمال ملف الفريق", "Profile Completion", "प्रोफ़ाइल पूर्णता")}</h3>
                <div className="flex items-center gap-3">
                  <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                    <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                      <circle cx="28" cy="28" r={ringR} fill="none" stroke="#1E3B75" strokeWidth="4.5" />
                      <circle
                        cx="28"
                        cy="28"
                        r={ringR}
                        fill="none"
                        stroke="#2F6BF0"
                        strokeWidth="4.5"
                        strokeLinecap="round"
                        strokeDasharray={ringC}
                        strokeDashoffset={ringOffset}
                      />
                    </svg>
                    <span className="absolute text-xs font-black text-white tabular-nums" dir="ltr">
                      {fmt(pct)}%
                    </span>
                  </div>
                  <p className="text-[10px] text-[#A9BCDC] leading-relaxed">
                    {tl("أضف عملاً رابعاً لترفع ظهور الفريق أمام الشركات.", "Add a 4th showcase item to boost employer visibility.", "बेहतर दृश्यता के लिए एक और प्रोजेक्ट जोड़ें।")}
                  </p>
                </div>
                <Link
                  to={profileHref}
                  className="w-full py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{tl("أكمل الملف", "Complete Profile", "प्रोफ़ाइल पूरी करें")}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* 7. حملة تعريف بفريقك CTA Card */}
              <div className="rounded-2xl border border-[#2F6BF0]/50 bg-gradient-to-br from-[#163675] to-[#0C1F44] p-4 space-y-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#2F6BF0]/30 flex items-center justify-center text-[#8FB4FF]">
                  <Megaphone className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-extrabold text-white">{tl("حملة تعريف بفريقك", "Promote Your Team", "अपनी टीम का प्रचार करें")}</h3>
                <p className="text-[10px] text-[#D7E3F8] leading-relaxed">
                  {tl("اعرض فريقك على الشركات المناسبة لتخصصه.", "Showcase your squad to matching employers.", "सही कंपनियों तक अपनी टीम पहुँचाएँ।")}
                </p>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="w-full py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>{tl("أنشئ حملة", "Create Campaign", "अभियान बनाएँ")}</span>
                  <ArrowIcon className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 8. المحفوظات */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2">
                <h3 className="text-xs font-extrabold text-white">{tl("المحفوظات", "Saved Items", "सहेजी गई सामग्री")}</h3>
                {[
                  tl("وثيقة تقديم الفريق", "Team Proposal Doc", "टीम प्रस्ताव"),
                  tl("وظيفة فريق ويب", "Web Squad Role", "वेब टीम जॉब"),
                  tl("ابتكار قيد المتابعة", "Tracked Innovation", "ट्रैक किया गया नवाचार"),
                ].map((saved) => (
                  <div key={saved} className="flex items-center gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-[11px] font-bold text-[#D7E3F8]">
                    <Bookmark className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                    <span className="truncate">{saved}</span>
                  </div>
                ))}
              </div>
            </aside>

            {/* ── CENTER COLUMN (6 cols): Inline Composer + 1 Slim Filter Bar + Feed ── */}
            <div className="lg:col-span-6 space-y-4 min-w-0">
              {/* Exact PDF p.18 Inline Composer Card */}
              <form onSubmit={handleInlinePublish} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-[#A9BCDC]">{tl("انشر باسم", "Post as", "इस रूप में पोस्ट करें")}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "team" as const, label: tl("فريق الإبداع · مطور مواقع", "Creative Squad · Web Dev", "क्रिएटिव टीम · वेब") },
                      { id: "university" as const, label: tl("جامعة — نموذج · مركز الابتكار", "University · Innovation Hub", "विश्वविद्यालय · नवाचार") },
                      { id: "personal" as const, label: tl("باسمي · باحث عن عمل", "Personal · Job Seeker", "व्यक्तिगत · उम्मीदवार") },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setComposerIdentity(opt.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                          composerIdentity === opt.id
                            ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                            : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={3}
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  placeholder={tl("شارك أعمال فريقك أو مشروعاً أنجزته...", "Share your team work or latest project...", "अपनी टीम का कार्य या प्रोजेक्ट साझा करें...")}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2.5 text-xs text-white placeholder-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none resize-none"
                />

                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-[#A9BCDC]">{tl("نوع المنشور", "Post type", "पोस्ट प्रकार")}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "post" as const, label: tl("منشور", "Post", "पोस्ट") },
                      { id: "project" as const, label: tl("مشروع", "Project", "प्रोजेक्ट") },
                      { id: "innovation" as const, label: tl("ابتكار", "Innovation", "नवाचार") },
                      { id: "achievement" as const, label: tl("إنجاز", "Achievement", "उपलब्धि") },
                    ].map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setComposerType(pt.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                          composerType === pt.id
                            ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                            : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                        }`}
                      >
                        {pt.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setIsNetworkPostStudioOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border border-[#1E3B75] bg-[#091936] text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer"
                    >
                      <Paperclip className="w-3 h-3 text-[#8FB4FF]" />
                      <span>{tl("إرفاق ملف المنشور", "Attach file", "फ़ाइल संलग्न करें")}</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#1E3B75]/70">
                  <Link
                    to="/posts/create"
                    className="text-[11px] text-[#A9BCDC] hover:text-[#8FB4FF] inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>{tl("حتى ٥ عناصر في المنشور · المحرر المتقدم", "Up to 5 items · Advanced editor", "5 आइटम तक · उन्नत संपादक")}</span>
                  </Link>
                  <button
                    type="submit"
                    disabled={isPublishing}
                    className="px-4 py-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isPublishing ? tl("جارٍ النشر...", "Publishing...", "प्रकाशित हो रहा है...") : tl("نشر", "Publish", "प्रकाशित करें")}</span>
                  </button>
                </div>
              </form>

              {/* ONE Slim PDF p.18 Filter Pill Row + Discreet Search Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                  {[
                    { id: "all" as const, label: tl("الكل", "All", "सभी") },
                    { id: "teams" as const, label: tl("الفرق", "Teams", "टीमें") },
                    { id: "company" as const, label: tl("الشركات", "Companies", "कंपनियां") },
                    { id: "university" as const, label: tl("الجامعات", "Universities", "विश्वविद्यालय") },
                    { id: "jobs" as const, label: tl("الوظائف", "Jobs", "नौकरियां") },
                    { id: "innovations" as const, label: tl("الابتكارات", "Innovations", "नवाचार") },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setFeedFilter(f.id)
                        setVisibleCount(4)
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        feedFilter === f.id
                          ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                          : "bg-[#0C1F44] border-[#1E3B75] text-[#A9BCDC] hover:text-white hover:border-[#2F6BF0]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setShowSearch((v) => !v)}
                  aria-label={tl("بحث", "Search", "खोजें")}
                  className="p-1.5 rounded-full bg-[#0C1F44] border border-[#1E3B75] text-[#8FB4FF] hover:border-[#2F6BF0] cursor-pointer shrink-0"
                >
                  <Search className="w-3.5 h-3.5" />
                </button>
              </div>

              {(showSearch || feedSearchQuery || activeHashtag) && (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8FB4FF]" />
                    <input
                      type="text"
                      value={feedSearchQuery}
                      onChange={(e) => setFeedSearchQuery(e.target.value)}
                      placeholder={tl("ابحث بالمنشور، الكاتب، أو الوسم...", "Search posts, authors, or hashtags...", "खोजें...")}
                      className="w-full ps-9 pe-8 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-white placeholder-[#7C95BC] text-xs focus:outline-none focus:border-[#2F6BF0]"
                    />
                    {feedSearchQuery && (
                      <button type="button" onClick={() => setFeedSearchQuery("")} className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#A9BCDC] hover:text-white cursor-pointer">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  {activeHashtag && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[#8FB4FF] text-[11px] font-bold">
                      <Hash className="w-3 h-3" />
                      <span>{activeHashtag}</span>
                      <button type="button" onClick={() => setActiveHashtag(null)} className="hover:text-white cursor-pointer">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                </div>
              )}

              {/* Feed Post Cards */}
              {displayedPosts.length === 0 ? (
                <div className="p-10 text-center rounded-2xl bg-[#0C1F44] border border-[#1E3B75] space-y-2.5">
                  <CheckCircle2 className="w-8 h-8 text-[#8FB4FF] mx-auto opacity-80" />
                  <h3 className="text-sm font-bold text-white">{tl("لا توجد منشورات مطابقة للفلاتر الحالية", "No posts match current filters", "कोई परिणाम नहीं")}</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setFeedFilter("all")
                      setActiveHashtag(null)
                      setFeedSearchQuery("")
                    }}
                    className="text-xs text-[#8FB4FF] font-bold hover:underline cursor-pointer"
                  >
                    {tl("إعادة ضبط الفلاتر", "Reset filters", "फ़िल्टर रीसेट करें")}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {displayedPosts.map((post) => (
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
                        toast.success(tl("تم استلام طلب التقديم المباشر بنجاح!", "Application received!", "आवेदन प्राप्त हुआ!"))
                      }}
                      onOpenShareModal={(p) => {
                        setSelectedSharePost(p)
                        setIsShareModalOpen(true)
                      }}
                      onOpenCommentsModal={(p) => {
                        setSelectedCommentsPost(p)
                        setIsCommentsModalOpen(true)
                      }}
                      onTagClick={(tag) => setActiveHashtag(tag === activeHashtag ? null : tag)}
                      onOpenProfile={handleOpenAuthorProfile}
                      onViewContributor={handleOpenContributorProfile}
                    />
                  ))}

                  {hasMorePosts && (
                    <div className="text-center pt-1">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((n) => n + 6)}
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer transition-colors"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>{tl("عرض منشورات أكثر", "Load More Posts", "और पोस्ट दिखाएँ")}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ── LEFT COLUMN (3 cols in RTL end): Exact 9-card PDF p.18 Sidebar ── */}
            <aside className="lg:col-span-3 min-w-0">
              <NetworkSidebarsShell isRtl={isRTL} />
            </aside>
          </div>
        ) : viewMode === "campaigns" ? (
          <MarketingCampaignsModule onOpenCreateModal={() => setIsCreateModalOpen(true)} />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3 p-4 rounded-2xl bg-[#0C1F44] border border-[#1E3B75]">
              <div className="relative flex-1">
                <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8FB4FF]" />
                <input
                  type="text"
                  value={activitySearchQuery}
                  onChange={(e) => setActivitySearchQuery(e.target.value)}
                  placeholder={tl("ابحث بالاسم، المنصب، الشركة، أو المشروع...", "Search by name, role, company, or project...", "खोजें...")}
                  className="w-full ps-9 pe-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-white placeholder-[#7C95BC] text-xs focus:outline-none focus:border-[#2F6BF0]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: tl("الكل", "All", "सभी") },
                  { id: "positions", label: tl("المناصب", "Roles", "पद") },
                  { id: "projects", label: tl("المشاريع", "Projects", "प्रोजेक्ट") },
                  { id: "coop", label: tl("التدريب", "Co-op", "प्रशिक्षण") },
                  { id: "qualifications", label: tl("الشهادات", "Certs", "प्रमाणन") },
                ].map((bt) => (
                  <button
                    key={bt.id}
                    type="button"
                    onClick={() => setFilterType(bt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      filterType === bt.id ? "bg-[#2F6BF0] text-white" : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC]"
                    }`}
                  >
                    {bt.label}
                  </button>
                ))}
              </div>
            </div>

            {viewMode === "activities" ? (
              <div className="space-y-4">
                {filteredActivities.map((activity) => (
                  <ProfessionalActivityCard
                    key={activity.id}
                    activity={activity}
                    onViewProfile={(act) => {
                      setSelectedCVPost({
                        author: {
                          name: act.employeeName,
                          title: act.currentPosition,
                          organizationName: act.companyName,
                          isVerified: act.isVerified,
                        },
                      })
                    }}
                  />
                ))}
              </div>
            ) : (
              <ProfessionalActivityTimeline
                activities={filteredActivities}
                onSelectActivity={(act) => {
                  toast.success(tl(`تم تحديد إنجاز: ${act.employeeName}`, `Selected: ${act.employeeName}`, `चयनित: ${act.employeeName}`))
                }}
              />
            )}
          </div>
        )}

        {/* ── MODALS ── */}
        <NetworkPostStudioModal
          isOpen={isNetworkPostStudioOpen}
          onClose={() => setIsNetworkPostStudioOpen(false)}
          isRtl={isRTL}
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

        {selectedProfileTarget && (
          <CrossRoleProfileModal
            target={selectedProfileTarget}
            onClose={() => setSelectedProfileTarget(null)}
          />
        )}

        <CampaignShareModal
          isOpen={isShareModalOpen}
          onClose={() => {
            setIsShareModalOpen(false)
            setSelectedSharePost(null)
          }}
          post={selectedSharePost}
          onShared={updatePostShares}
        />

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

        <ContinueJourneyStrip items={journeyItems} />
      </div>
    </div>
  )
}
