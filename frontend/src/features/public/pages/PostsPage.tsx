import { useState, useMemo } from "react"
import { Link } from "react-router-dom"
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
  ShieldCheck,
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
import { StoriesRibbon } from "../components/posts/StoriesRibbon"
import { PostFeedCard } from "../components/posts/PostFeedCard"
import { CrossRoleProfileModal, type CrossRoleProfileTarget } from "../components/posts/CrossRoleProfileModal"
import { CampaignShareModal } from "../components/CampaignShareModal"
import { CampaignCommentsModal } from "../components/CampaignCommentsModal"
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
  const {
    posts,
    followedAuthors,
    activePersonaRole,
    handleSwitchPersona,
    handleToggleLike,
    handleToggleFollow,
    handleAddComment,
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
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedCVPost, setSelectedCVPost] = useState<any | null>(null)
  const [selectedProfileTarget, setSelectedProfileTarget] = useState<CrossRoleProfileTarget | null>(null)
  const [selectedSharePost, setSelectedSharePost] = useState<PostArticle | null>(null)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [selectedCommentsPost, setSelectedCommentsPost] = useState<PostArticle | null>(null)
  const [isCommentsModalOpen, setIsCommentsModalOpen] = useState(false)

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

  const handleOpenStoryProfile = (story: any) => {
    setSelectedProfileTarget({
      name: story.authorName,
      title: story.authorRole,
      role: story.authorRole,
      avatar: story.authorAvatar,
      accountType: story.accountType,
      isVerified: story.isVerified,
      contributor: story.contributor,
      bio: story.contributor?.contributionSummary,
    })
  }

  return (
    <div className="min-h-screen bg-[#060d19] text-foreground pt-24 pb-20 relative selection:bg-emerald-500/30 font-cairo">
      {/* Background Ambient Radial Glows */}
      <div className="fixed top-0 left-0 w-[650px] h-[550px] bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed top-96 right-0 w-[550px] h-[450px] bg-secondary/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 left-1/3 w-[650px] h-[450px] bg-amber-500/8 rounded-full blur-[170px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10 space-y-6">
        {/* ── BREADCRUMB & BRAND BAR ────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-white/8 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-emerald-400 transition-colors">
              {tl("الرئيسية", "Home", "होम")}
            </Link>
            <span>/</span>
            <span className="text-emerald-400 font-bold font-mono">
              {tl(
                "الحملات والمحتوى والشبكة المهنية",
                "Campaigns, Content & Professional Network",
                "अभियान और सामग्री"
              )}
            </span>
            <span className="text-slate-600">•</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{tl("منظومة سيرة فائدة المهنية المعتمدة", "Verified FAEDA Professional Ecosystem", "सत्यापित फायदा सिस्टम")}</span>
            </span>
          </div>

          {/* Persona Switches for Simulation */}
          <div className="flex items-center gap-1.5 p-1 bg-black/50 rounded-2xl border border-white/10 text-xs font-bold shadow-inner">
            <span className="text-[11px] text-muted-foreground px-2 hidden md:inline">
              {tl("محاكاة الحساب:", "Switch Session:", "खाता बदलें:")}
            </span>
            <button
              type="button"
              onClick={() => handleSwitchPersona("university")}
              className={`px-3 py-1 rounded-xl transition-all flex items-center gap-1.5 text-xs ${
                activePersonaRole === "university"
                  ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{tl("جامعة", "University", "विश्वविद्यालय")}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPersona("company")}
              className={`px-3 py-1 rounded-xl transition-all flex items-center gap-1.5 text-xs ${
                activePersonaRole === "company"
                  ? "bg-indigo-500/25 text-indigo-300 border border-indigo-500/40 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{tl("شركة", "Company", "कंपनी")}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPersona("candidate")}
              className={`px-3 py-1 rounded-xl transition-all flex items-center gap-1.5 text-xs ${
                activePersonaRole === "candidate"
                  ? "bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{tl("باحث عن عمل / طالب", "Job Seeker / Student", "नौकरी चाहने वाले")}</span>
            </button>
          </div>
        </div>

        {/* ── HEADER BANNER ── */}
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#0c1a30]/95 via-[#0a1424]/90 to-[#070e1b]/95 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-secondary to-primary opacity-80" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl text-start">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{tl("الشبكة المهنية والحملات المؤسسية", "Professional Network & Campaigns", "व्यावसायिक नेटवर्क")}</span>
                </span>
                <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                  {tl("رؤية 2030 وسوق العمل السعودي", "Saudi Vision 2030 Aligned", "सऊदी विज़न 2030")}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
                {tl(
                  "الحملات والمحتوى والشبكة التفاعلية",
                  "Campaigns, Content & Interactive Network",
                  "अभियान और सामग्री"
                )}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {tl(
                  "منظومة تفاعلية متكاملة تجمع بين الجامعات، الشركات، الباحثين عن عمل، والفرق المتخصصة في شبكة احترافية غير جافة لعرض الحملات، القصص اليومية، والمشاريع.",
                  "Interactive network connecting universities, companies, job seekers, and specialized teams with multi-slide carousels, daily stories, and transparent attribution.",
                  "विश्वविद्यालयों, कंपनियों और उम्मीदवारों को जोड़ने वाला इंटरैक्टिव नेटवर्क।"
                )}
              </p>
            </div>

            {/* Quick Action: Register new milestone or campaign */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (activePersonaRole === "candidate") {
                    toast.success(
                      tl(
                        "يرجى تحديث خبراتك أو مشاريعك في صفحة ملفك المهني لتوثيق إنجاز جديد تلقائياً.",
                        "Update your experience or projects in your profile to post a verified milestone.",
                        "नया मील का पत्थर पोस्ट करने के लिए अपनी प्रोफ़ाइल अपडेट करें।"
                      )
                    )
                  } else {
                    setIsCreateModalOpen(true)
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-card/80 border border-white/10 hover:border-emerald-500/40 text-white text-xs font-bold transition-all shadow-md"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>
                  {activePersonaRole === "candidate"
                    ? tl("توثيق إنجاز مهني", "Add Milestone", "मील का पत्थर जोड़ें")
                    : tl("إطلاق حملة / منشور جديد", "Create Post / Campaign", "नया अभियान")}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ── TOP-LEVEL VIEW MODE TABS ── */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-2 rounded-2xl bg-[#0a1424]/90 border border-white/10 backdrop-blur-xl">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setViewMode("feed")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                viewMode === "feed"
                  ? "bg-gradient-to-r from-emerald-500 to-secondary text-white shadow-lg shadow-emerald-500/25"
                  : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{tl("شبكة المحتوى والحملات (Instagram-Style)", "Network Feed & Stories", "नेटवर्क फ़ीड")}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/40 font-mono">
                {networkFeedPosts.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("activities")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                viewMode === "activities"
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
                  : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>{tl("بطاقات الأنشطة المهنية", "Structured Activity Cards", "संरचित गतिविधि कार्ड")}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/40 font-mono">
                {STRUCTURED_ACTIVITIES.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("timeline")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                viewMode === "timeline"
                  ? "bg-secondary text-primary-foreground shadow-lg shadow-secondary/25"
                  : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>{tl("الجدول الزمني للأنشطة", "Career Activity Timeline", "करियर समयरेखा")}</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("campaigns")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                viewMode === "campaigns"
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                  : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}
            >
              <Rocket className="w-4 h-4 text-amber-300" />
              <span>{tl("حملات التسويق والفرص (وحدة مستقلة)", "Marketing Campaigns Module", "विपणन अभियान मॉड्यूल")}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-300 font-mono">
                3
              </span>
            </button>
          </div>
        </div>

        {/* ── ROUTING BASED ON ACTIVE VIEW MODE ── */}
        {viewMode === "feed" ? (
          /* ── 1. INSTAGRAM-STYLE PROFESSIONAL NETWORK FEED & STORIES ── */
          <div className="space-y-6">
            {/* Interactive Stories Ribbon */}
            <StoriesRibbon onOpenProfile={handleOpenStoryProfile} />

            {/* Audience Segment & Hashtag Filter Bar */}
            <div className="p-4 rounded-3xl bg-[#0c1626]/85 border border-white/10 backdrop-blur-xl shadow-xl space-y-3">
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Account Type Filters (Matches Screenshot 2) */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
                  <button
                    type="button"
                    onClick={() => setFeedAccountFilter("all")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      feedAccountFilter === "all"
                        ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                        : "bg-white/5 text-slate-300 hover:text-white"
                    }`}
                  >
                    {tl("جميع الفئات", "All Categories", "सभी श्रेणियां")}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedAccountFilter("university")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      feedAccountFilter === "university"
                        ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
                        : "bg-white/5 text-slate-300 hover:text-white"
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>{tl("الجامعات والأبحاث", "Universities & Research", "विश्वविद्यालय")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedAccountFilter("company")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      feedAccountFilter === "company"
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                        : "bg-white/5 text-slate-300 hover:text-white"
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{tl("الشركات والحملات", "Companies & Campaigns", "कंपनियां")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedAccountFilter("candidate")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                      feedAccountFilter === "candidate"
                        ? "bg-amber-600 text-white shadow-md shadow-amber-600/20"
                        : "bg-white/5 text-slate-300 hover:text-white"
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>{tl("الباحثون عن عمل", "Job Seekers", "नौकरी चाहने वाले")}</span>
                  </button>
                </div>

                {/* Real-time search */}
                <div className="relative min-w-[220px]">
                  <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-emerald-400" />
                  <input
                    type="text"
                    value={feedSearchQuery}
                    onChange={(e) => setFeedSearchQuery(e.target.value)}
                    placeholder={tl(
                      "ابحث بالمنشور، الكاتب، أو الوسم...",
                      "Search posts, authors, or hashtags...",
                      "खोजें..."
                    )}
                    className="w-full ps-9 pe-8 py-2 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-emerald-500/60"
                  />
                  {feedSearchQuery && (
                    <button
                      onClick={() => setFeedSearchQuery("")}
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Active Hashtag Filter Chip if present */}
              {activeHashtag && (
                <div className="flex items-center gap-2 pt-2 border-t border-white/5">
                  <span className="text-xs text-slate-400">{tl("تصفية بالوسم النشط:", "Filtered by hashtag:", "सक्रिय टैग:")}</span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold font-mono">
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

            {/* Posts Feed Cards List */}
            {networkFeedPosts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-card/40 border border-white/5 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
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
                  className="text-xs text-emerald-400 font-bold hover:underline"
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
        ) : viewMode === "campaigns" ? (
          /* ── 2. SEPARATE MARKETING & ADVERTISING CAMPAIGNS MODULE ── */
          <MarketingCampaignsModule
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
          />
        ) : (
          /* ── 3. STRUCTURED PROFESSIONAL ACTIVITY & CAREER DEVELOPMENT ── */
          <div className="space-y-6">
            {/* Search and Category Filter Bar */}
            <div className="flex flex-col md:flex-row gap-3 p-4 rounded-3xl bg-[#0c1626]/85 border border-white/10 backdrop-blur-xl shadow-xl">
              <div className="relative flex-1">
                <Search className="absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400" />
                <input
                  type="text"
                  value={activitySearchQuery}
                  onChange={(e) => setActivitySearchQuery(e.target.value)}
                  placeholder={tl(
                    "ابحث بالاسم، المنصب، الشركة، أو المشروع المنجز...",
                    "Search by employee name, position, company, or project...",
                    "कर्मचारी का नाम, पद, कंपनी या परियोजना से खोजें..."
                  )}
                  className="w-full ps-10 pe-4 py-2.5 rounded-2xl bg-black/40 border border-white/10 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-emerald-500/60 transition-colors"
                />
                {activitySearchQuery && (
                  <button
                    onClick={() => setActivitySearchQuery("")}
                    className="absolute end-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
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
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterType === "all"
                      ? "bg-emerald-500 text-white"
                      : "bg-white/5 text-slate-300 hover:text-white"
                  }`}
                >
                  {tl("جميع الأنشطة", "All Milestones", "सभी गतिविधियां")}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("positions")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterType === "positions"
                      ? "bg-emerald-500 text-white"
                      : "bg-white/5 text-slate-300 hover:text-white"
                  }`}
                >
                  {tl("التعيينات ومناصب العمل", "Positions & Roles", "भर्तियां एवं पद")}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("projects")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterType === "projects"
                      ? "bg-cyan-600 text-white"
                      : "bg-white/5 text-slate-300 hover:text-white"
                  }`}
                >
                  {tl("المشاريع المؤسسية", "Enterprise Projects", "उद्यम परियोजनाएं")}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("coop")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterType === "coop"
                      ? "bg-secondary text-primary-foreground"
                      : "bg-white/5 text-slate-300 hover:text-white"
                  }`}
                >
                  {tl("التدريب التعاوني (400 ساعة)", "Co-op Training (400h)", "सहकारी प्रशिक्षण")}
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("qualifications")}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    filterType === "qualifications"
                      ? "bg-purple-600 text-white"
                      : "bg-white/5 text-slate-300 hover:text-white"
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
                  <div className="p-12 text-center rounded-3xl bg-card/40 border border-white/5 space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
                    <h3 className="text-base font-bold text-white">
                      {tl("لا توجد أنشطة مهنية مطابقة لمعايير البحث", "No milestones match criteria", "कोई परिणाम नहीं")}
                    </h3>
                    <button
                      onClick={() => {
                        setFilterType("all")
                        setActivitySearchQuery("")
                      }}
                      className="text-xs text-emerald-400 font-bold hover:underline"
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
        <CampaignCreateWizardModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSuccess={() => {
            setIsCreateModalOpen(false)
            toast.success(
              tl("تم إطلاق ونشر الحملة المؤسسية بنجاح!", "Campaign published!", "अभियाن प्रकाशित!")
            )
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
      </div>
    </div>
  )
}
