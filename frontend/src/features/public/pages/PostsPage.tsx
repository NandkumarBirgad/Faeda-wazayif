/**
 * features/public/pages/PostsPage.tsx
 *
 * Professional Career & Academic Social Feed (/posts).
 * Elevated from SEERAT FAEDA into WAZAYIF FAEDA with full brand harmony:
 * - SEERAT Faeda News Feed Layout (Breadcrumb, Search, Quick Composer, Feed Stream, Right Sidebar)
 * - Distinct luxury identity (Deep Navy #09152C, Saudi Emerald #10B981, Gold Accents, Glassmorphic Panels)
 * - Beyond LinkedIn clone: High Dwell-Time Interactive Artifacts (400h Co-op Progress Bar, Supervisor Badges, Market Valuation)
 * - Persona & Role Lenses:
 *     1. Co-op Trainee Student (Undergraduates with 400h requirement, linked to Supervisor & Company)
 *     2. Job Seeker / Graduate (Single Standalone State, Market Valuation, ATS Score)
 *     3. Academic Doctor / University (Faculty Supervision, Directives, Research)
 *     4. Verified Companies (Hiring Drives, Co-op Sponsorships)
 * - Interactive Modal Drawers:
 *     1. 400h Co-op Training Dossier Modal (Breakdown of hours, evaluation, signatures)
 *     2. Candidate CV & Market Value Modal (ATS score, radar skills, instant interview invite)
 *     3. 1-Click Fast Apply Modal (Pre-filled instant application to company drives)
 * - Direct 1-Click Chat Connection with Academic Supervisor (Dr. Khalid Sulaiman) & Mentors
 * - Trilingual Localization: Arabic (RTL), English (LTR), and Hindi (LTR)
 */
import { useState, useEffect, useMemo } from "react"
import { Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Search,
  BookOpen,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  X,
  Eye,
  GraduationCap,
  Building2,
  UserCheck,
  Award,
  Globe,
  FileText,
  Bookmark,
  ThumbsUp,
  MessageSquare,
  Repeat2,
  Send,
  MoreHorizontal,
  Image as ImageIcon,
  BarChart2,
  Share2,
  Check,
  Briefcase,
  ShieldCheck,
  MessageCircle,
  Download,
  Calendar,
} from "lucide-react"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import { postsService } from "../services/posts.service"
import { CampaignCreateWizardModal } from "../components/CampaignCreateWizardModal"
import { CampaignShareModal } from "../components/CampaignShareModal"
import { CampaignAnalyticsModal } from "../components/CampaignAnalyticsModal"
import { CampaignCommentsModal } from "../components/CampaignCommentsModal"
import { useAuthStore } from "@/store/auth.store"
import {
  type PostArticle,
  type CreatePostDTO,
  type PostComment,
} from "../types/posts.types"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"

export function PostsPage() {
  const { language } = useTranslation()
  const { user, login } = useAuthStore()

  // Detected Account Persona (University, Company, Job Seeker)
  const userRole = user?.role
  const initialRole: "university" | "company" | "candidate" =
    userRole === "university" ? "university" : userRole === "candidate" ? "candidate" : "company"
  const [activePersonaRole, setActivePersonaRole] = useState<"university" | "company" | "candidate">(initialRole)

  const [posts, setPosts] = useState<PostArticle[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Role Lens Filter (All, Co-op Trainees, Job Seekers, Academic Doctors, Companies)
  const [selectedLens, setSelectedLens] = useState<"all" | "coop" | "jobseeker" | "doctor" | "company">("all")

  // Interactive Detailed Inspection Modals (Dwell Time Multipliers)
  const [selectedDossierPost, setSelectedDossierPost] = useState<PostArticle | null>(null)
  const [selectedCVPost, setSelectedCVPost] = useState<PostArticle | null>(null)
  const [selectedApplyPost, setSelectedApplyPost] = useState<PostArticle | null>(null)

  // Standard Social Modals
  const [shareModalPost, setShareModalPost] = useState<PostArticle | null>(null)
  const [commentsModalPost, setCommentsModalPost] = useState<PostArticle | null>(null)
  const [analyticsModalPost, setAnalyticsModalPost] = useState<PostArticle | null>(null)

  // Search & Sorting
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "likes">("newest")

  // Create Campaign Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  // Quick Composer State (Matching SEERAT Faeda CreatePostCard)
  const [quickPostContent, setQuickPostContent] = useState("")
  const [quickMediaUrl, setQuickMediaUrl] = useState("")
  const [isComposerExpanded, setIsComposerExpanded] = useState(false)
  const [quickPostType, setQuickPostType] = useState<"general" | "coop" | "job" | "poll">("general")

  // Followed Authors Set
  const [followedAuthors, setFollowedAuthors] = useState<Record<string, boolean>>({
    "ahmed-alfarsi": false,
    "dr-khalid-sulaiman": true,
    "omar-almansour": false,
    "aramco-digital": true,
  })

  // In-Card Expanded Comments State: Map of postId -> boolean
  const [expandedComments, setExpandedComments] = useState<Record<number, boolean>>({})
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({})

  // Newsletter subscription
  const [newsletterEmail, setNewsletterEmail] = useState("")
  const [isSubscribed, setIsSubscribed] = useState(false)

  // Trilingual translation helper
  const tl = (ar: string, en: string, hi: string) => {
    return language === "ar" ? ar : language === "hi" ? hi : en
  }

  // 1-Click Persona Simulator
  const handleSwitchPersona = (role: "university" | "company" | "candidate") => {
    setActivePersonaRole(role)
    if (role === "university") {
      login(
        { id: "1", email: "kfu@kfu.edu.sa", name: "جامعة الملك فيصل", role: "university" },
        "demo-university-token"
      )
    } else if (role === "company") {
      login(
        { id: "2", email: "contact@aramcodigital.com", name: "أرامكو الرقمية (Aramco Digital)", role: "company" },
        "demo-company-token"
      )
    } else {
      login(
        { id: "1", email: "ahmed@example.com", name: "أحمد بن خالد المنصور", role: "candidate" },
        "demo-candidate-token"
      )
    }
    toast.success(
      language === "ar"
        ? `تم التحويل وتفعيل حساب: ${
            role === "university"
              ? "جامعة الملك فيصل (جامعة)"
              : role === "company"
              ? "أرامكو الرقمية (شركة)"
              : "أحمد المنصور (باحث عن عمل / طالب متدرب)"
          }`
        : `Switched active account to: ${role}`
    )
  }

  // Load feed posts
  useEffect(() => {
    let isMounted = true
    async function loadData() {
      setIsLoading(true)
      try {
        const res = await postsService.getPosts({
          search: searchQuery,
          sort: sortBy,
        })
        if (isMounted) {
          setPosts(res.posts || [])
        }
      } catch {
        if (isMounted) setPosts([])
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }
    loadData()
    return () => {
      isMounted = false
    }
  }, [searchQuery, sortBy])

  // Handle Quick Post Publishing (Matching SEERAT Faeda)
  const handlePublishQuickPost = () => {
    if (!quickPostContent.trim() && !quickMediaUrl) return

    const newPost: PostArticle = {
      id: Date.now(),
      title: quickPostContent.slice(0, 70) + (quickPostContent.length > 70 ? "..." : ""),
      slug: `user-post-${Date.now()}`,
      summary: quickPostContent.slice(0, 120),
      content: quickPostContent,
      category: quickPostType === "coop" ? "التدريب التعاوني" : quickPostType === "job" ? "وظائف" : "تحديثات مهنية",
      accountType: activePersonaRole,
      postType: quickPostType === "coop" ? "coop_seeking" : "career_tips",
      tags: ["منصة_فائدة", "تحديث_مهني", "سوق_العمل_السعودي"],
      coverImage: quickMediaUrl || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=600&fit=crop",
      publishedAt: new Date().toISOString(),
      readTime: "Just now",
      views: 12,
      likes: 1,
      commentsCount: 0,
      sharesCount: 0,
      savesCount: 0,
      isLiked: true,
      author: {
        name: user?.name || "عمر بن خالد المنصور",
        title:
          activePersonaRole === "candidate"
            ? "طالب متدرب تعاوني (400 ساعة) • مهندس برمجيات"
            : activePersonaRole === "university"
            ? "المشرف الأكاديمي • جامعة الملك فيصل"
            : "مسؤول استقطاب المواهب • أرامكو الرقمية",
        avatar:
          activePersonaRole === "university"
            ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop"
            : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
        isVerified: true,
        username: "current-user",
        accountType: activePersonaRole,
        badge:
          activePersonaRole === "candidate"
            ? "🎓 طالب متدرب تعاوني (400 ساعة)"
            : activePersonaRole === "university"
            ? "🏛️ المشرف الأكاديمي المعتمد"
            : "🏢 شريك موثق",
      },
      coopDetails:
        activePersonaRole === "candidate"
          ? {
              completedHours: 310,
              totalHours: 400,
              supervisorName: "د. خالد بن إبراهيم السليمان",
              supervisorTitle: "أستاذ مشارك - المشرف الأكاديمي للتدريب التعاوني",
              supervisorDepartment: "كلية علوم الحاسب وتقنية المعلومات",
              universityName: "جامعة الملك فيصل",
              hostCompanyName: "أرامكو السعودية (مركز الابتكار)",
            }
          : undefined,
      comments: [],
    }

    setPosts((prev) => [newPost, ...prev])
    setQuickPostContent("")
    setQuickMediaUrl("")
    setIsComposerExpanded(false)
    toast.success(
      language === "ar"
        ? "تم نشر تحديثك المهني بنجاح عبر منصة فائدة! 🚀"
        : "Your post has been published to Faeda Feed successfully! 🚀"
    )
  }

  // Handle In-Card Like Toggle with micro-interaction
  const handleToggleLike = (postId: number) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId) {
          const isLiked = !post.isLiked
          const likes = isLiked ? post.likes + 1 : Math.max(0, post.likes - 1)
          return { ...post, isLiked, likes }
        }
        return post
      })
    )
  }

  // Handle Author Follow Toggle
  const handleToggleFollow = (username: string) => {
    setFollowedAuthors((prev) => {
      const current = Boolean(prev[username])
      const next = !current
      toast.success(
        next
          ? tl(`تمت متابعة ${username} بنجاح! ⭐`, `Followed ${username} successfully! ⭐`, `सफलतापूर्वक फॉलो किया गया! ⭐`)
          : tl(`تم إلغاء متابعة ${username}`, `Unfollowed ${username}`, `अनफॉलो किया गया`)
      )
      return { ...prev, [username]: next }
    })
  }

  // Handle Comment Form Submission
  const handleAddComment = (postId: number) => {
    const text = commentInputs[postId]?.trim()
    if (!text) return

    const newComment: PostComment = {
      id: Date.now(),
      author: user?.name || "عمر المنصور",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
      text,
      time: "Just now",
      createdAt: new Date().toISOString(),
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const updatedComments = [...(p.comments || []), newComment]
          return {
            ...p,
            comments: updatedComments,
            commentsCount: (p.commentsCount || 0) + 1,
          }
        }
        return p
      })
    )

    setCommentInputs((prev) => ({ ...prev, [postId]: "" }))
    toast.success(tl("تمت إضافة تعليقك المهني بنجاح!", "Comment added successfully!", "टिप्पणी जोड़ी गई!"))
  }

  // Handle Campaign Created from Modal
  const handleCampaignCreated = (newPostDto: CreatePostDTO) => {
    postsService.createPost(newPostDto).then((res) => {
      setPosts((prev) => [res.post, ...prev])
      setIsCreateModalOpen(false)
      toast.success(tl("تم إطلاق الحملة ونشرها بنجاح!", "Campaign launched successfully!", "अभियान प्रकाशित हुआ!"))
    })
  }

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsletterEmail || !newsletterEmail.includes("@")) return
    setIsSubscribed(true)
    toast.success(
      language === "ar"
        ? "شكراً لاشتراكك! ستصلك أحدث المقالات والفرص أسبوعياً."
        : "Thank you for subscribing to Faeda Digest!"
    )
    setNewsletterEmail("")
  }

  // Filter posts based on Lens (All, Co-op, Job Seeker, Doctor, Company)
  const filteredPosts = useMemo(() => {
    let list = posts
    if (selectedLens === "coop") {
      list = list.filter((p) => p.postType === "coop_seeking" || Boolean(p.coopDetails) || p.tags.includes("التدريب_التعاوني"))
    } else if (selectedLens === "jobseeker") {
      list = list.filter((p) => p.accountType === "candidate" && p.postType !== "coop_seeking")
    } else if (selectedLens === "doctor") {
      list = list.filter((p) => p.accountType === "university" || Boolean(p.doctorDetails))
    } else if (selectedLens === "company") {
      list = list.filter((p) => p.accountType === "company" || Boolean(p.companyDetails))
    }
    return list
  }, [posts, selectedLens])

  // Counts for role lenses
  const counts = useMemo(() => {
    return {
      all: posts.length,
      coop: posts.filter((p) => p.postType === "coop_seeking" || Boolean(p.coopDetails) || p.tags.includes("التدريب_التعاوني")).length,
      jobseeker: posts.filter((p) => p.accountType === "candidate" && p.postType !== "coop_seeking").length,
      doctor: posts.filter((p) => p.accountType === "university" || Boolean(p.doctorDetails)).length,
      company: posts.filter((p) => p.accountType === "company" || Boolean(p.companyDetails)).length,
    }
  }, [posts])

  return (
    <div className="min-h-screen bg-[#060d19] text-foreground pt-24 pb-20 relative selection:bg-emerald-500/30 font-cairo">
      {/* Background Ambient Radial Glows (SEERAT Faeda Emerald & Wazayif Royal Navy Harmony) */}
      <div className="fixed top-0 left-0 w-[650px] h-[550px] bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed top-96 right-0 w-[550px] h-[450px] bg-secondary/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 left-1/3 w-[650px] h-[450px] bg-amber-500/8 rounded-full blur-[170px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10 space-y-6">

        {/* ── SEERAT FAEDA BREADCRUMB & BRAND BAR ────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-white/8 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-emerald-400 transition-colors">
              {tl("الرئيسية", "Home", "होम")}
            </Link>
            <span>/</span>
            <span className="text-emerald-400 font-bold font-mono">
              {tl("News • الأخبار والمنشورات المهنية", "News & Professional Stream", "समाचार व पोस्ट्स")}
            </span>
            <span className="text-slate-600">•</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{tl("هوية سيرة فائدة ووظائف فائدة الموحدة", "Unified Faeda Career Ecosystem", "एकीकृत फ़ायदा इकोसिस्टम")}</span>
            </span>
          </div>

          {/* Quick Simulation Switches (University, Company, Job Seeker) */}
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

        {/* ── MAIN RESPONSIVE GRID (Feed on Left/Center, Insights Sidebar on Right) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* MAIN STREAM COLUMN (8 COLS) */}
          <div className="lg:col-span-8 space-y-6">

            {/* 1. SEERAT FAEDA SEARCH BAR (ابحث عن المنشورات، الأشخاص، الشركات...) */}
            <div className="relative group">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400 pointer-events-none group-focus-within:text-emerald-300 transition-colors" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tl(
                  "ابحث عن المنشورات، الأشخاص، الشركات، أو فرص التدريب التعاوني...",
                  "Search posts, people, companies, or co-op training...",
                  "पोस्ट, लोग, कंपनियां या सहकारी प्रशिक्षण खोजें..."
                )}
                className="w-full ps-11 pe-10 py-3.5 rounded-2xl bg-[#0c1626]/85 border border-white/10 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 shadow-xl backdrop-blur-xl transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* 2. SEERAT FAEDA QUICK COMPOSE CARD (CreatePostCard) */}
            <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#0c1626]/95 via-[#0a1322]/90 to-[#081120]/95 border border-white/10 shadow-2xl backdrop-blur-2xl transition-all hover:border-emerald-500/35">
              <div className="flex items-start gap-4">
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-500/50 ring-4 ring-emerald-500/10 shadow-lg">
                    <img
                      src={
                        activePersonaRole === "university"
                          ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop"
                          : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop"
                      }
                      alt="User Avatar"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#0c1626] animate-pulse" />
                </div>

                <div className="flex-1 space-y-3 min-w-0">
                  <div
                    onClick={() => setIsComposerExpanded(true)}
                    className="relative cursor-text"
                  >
                    <textarea
                      value={quickPostContent}
                      onChange={(e) => setQuickPostContent(e.target.value)}
                      onFocus={() => setIsComposerExpanded(true)}
                      rows={isComposerExpanded ? 3 : 2}
                      placeholder={
                        quickPostType === "coop"
                          ? tl(
                              "وثق تقدمك الأسبوعي في التدريب التعاوني (400 ساعة)، المشروع الميداني، أو تقييم المشرف...",
                              "Document your weekly 400h co-op progress, field project, or supervisor review...",
                              "400 घंटे के प्रशिक्षण की प्रगति दर्ज करें..."
                            )
                          : tl(
                              "شارك تحديثاتك المهنية، إنجازات التدريب التعاوني (400 ساعة)، أو مشاريعك...",
                              "Share your professional updates, 400h co-op milestones, or projects...",
                              "अपने पेशेवर अपडेट, 400 घंटे के प्रशिक्षण की प्रगति या प्रोजेक्ट साझा करें..."
                            )
                      }
                      className="w-full p-3.5 rounded-2xl bg-black/45 border border-white/10 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30 transition-all resize-none shadow-inner"
                    />
                  </div>

                  {isComposerExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5"
                    >
                      {/* Media URL optional prompt */}
                      <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                        <input
                          type="text"
                          value={quickMediaUrl}
                          onChange={(e) => setQuickMediaUrl(e.target.value)}
                          placeholder={tl("رابط صورة أو مشروع اختياري (URL)...", "Optional Image or Project URL...", "वैकल्पिक छवि URL...")}
                          className="w-full px-3.5 py-2 rounded-xl bg-black/35 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/40"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsComposerExpanded(false)
                            setQuickPostContent("")
                            setQuickMediaUrl("")
                            setQuickPostType("general")
                          }}
                          className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                        >
                          {tl("إلغاء", "Cancel", "रद्द करें")}
                        </button>
                        <Button
                          onClick={handlePublishQuickPost}
                          disabled={!quickPostContent.trim()}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{tl("نشر التحديث", "Publish Post", "पोस्ट प्रकाशित करें")}</span>
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  {/* SEERAT Faeda Action Buttons: انشر وظيفة, استطلاع, مستند, فيديو, صورة */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      {/* 1. Post Job / Campaign (انشر وظيفة) */}
                      <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/35 text-xs font-bold transition-all transform hover:scale-[1.02] shadow-sm"
                      >
                        <Send className="w-3.5 h-3.5 rotate-45" />
                        <span>{tl("انشر وظيفة / حملة", "Post Job / Drive", "नौकरी पोस्ट करें")}</span>
                      </button>

                      {/* 2. Co-op Training Showcase Shortcut */}
                      <button
                        type="button"
                        onClick={() => {
                          setQuickPostType("coop")
                          setIsComposerExpanded(true)
                          setQuickPostContent(
                            "🎓 تقرير التدريب التعاوني (400 ساعة):\nتم بحمد الله اعتماد إنجاز ساعات هذا الأسبوع بمقر الشركة تحت إشراف سعادة المشرف الأكاديمي، وتم الانتهاء من تطوير النموذج الأولي لمشروع التخرج الميداني."
                          )
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary/15 hover:bg-secondary/25 text-secondary border border-secondary/30 text-xs font-bold transition-all transform hover:scale-[1.02]"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>{tl("إنجاز تعاوني (400h)", "Co-op 400h Milestone", "सहकारी 400h")}</span>
                      </button>

                      {/* 3. Poll (استطلاع) */}
                      <button
                        type="button"
                        onClick={() => {
                          setQuickPostType("poll")
                          setIsComposerExpanded(true)
                          setQuickPostContent("📊 استطلاع رأي لسوق العمل السعودي: ما هي أهم مهارة تقنية تبحث عنها الشركات في 2026؟\n1. هندسة الذكاء الاصطناعي (LLMOps)\n2. الحوسبة السحابية (AWS/Azure)\n3. الأمن السيبراني واختبار الاختراق")
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 text-xs font-semibold transition-all"
                      >
                        <BarChart2 className="w-3.5 h-3.5" />
                        <span>{tl("استطلاع", "Poll", "पोल")}</span>
                      </button>

                      {/* 4. Document (مستند) */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsComposerExpanded(true)
                          setQuickPostContent("📄 تقرير التدريب التعاوني المعتمد: تم توثيق إنجاز الساعات الميدانية بنجاح.")
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-xs font-semibold transition-all"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{tl("مستند", "Document", "दस्तावेज़")}</span>
                      </button>

                      {/* 5. Photo (صورة) */}
                      <button
                        type="button"
                        onClick={() => {
                          setIsComposerExpanded(true)
                          setQuickMediaUrl("https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&h=600&fit=crop")
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 text-xs font-semibold transition-all"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>{tl("صورة", "Photo", "फोटो")}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsCreateModalOpen(true)}
                      className="text-xs text-secondary font-bold hover:underline flex items-center gap-1"
                    >
                      <span>{tl("المعالج المتقدم", "Advanced Wizard", "उन्नत विज़ार्ड")}</span>
                      <Sparkles className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. ROLE-DRIVEN LENSES & SORTING BAR (ترتيب حسب: RECENT / الأحدث) */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-3xl bg-[#0a1424]/90 border border-white/10 shadow-xl backdrop-blur-xl">
              {/* Role Lenses with counts */}
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={() => setSelectedLens("all")}
                  className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                    selectedLens === "all"
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
                      : "bg-white/5 text-slate-300 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{tl("الكل", "All", "सभी")}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-mono">
                    {counts.all}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedLens("coop")}
                  className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                    selectedLens === "coop"
                      ? "bg-secondary text-primary-foreground shadow-lg shadow-secondary/25"
                      : "bg-secondary/10 text-secondary hover:bg-secondary/20"
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{tl("🎓 طالب متدرب (400 ساعة)", "Co-op Trainees (400h)", "सहकारी छात्र (400h)")}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-mono">
                    {counts.coop}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedLens("jobseeker")}
                  className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                    selectedLens === "jobseeker"
                      ? "bg-amber-500 text-black shadow-lg shadow-amber-500/25"
                      : "bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>{tl("💼 باحث عن عمل مستقل", "Graduates (Single State)", "स्नातक")}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-mono">
                    {counts.jobseeker}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedLens("doctor")}
                  className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                    selectedLens === "doctor"
                      ? "bg-purple-500 text-white shadow-lg shadow-purple-500/25"
                      : "bg-purple-500/10 text-purple-300 hover:bg-purple-500/20"
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{tl("🏛️ المشرف الأكاديمي", "Faculty Doctors", "पर्यवेक्षक")}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-mono">
                    {counts.doctor}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedLens("company")}
                  className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                    selectedLens === "company"
                      ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/25"
                      : "bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20"
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{tl("🏢 الشركات والفرص", "Companies", "कंपनियां")}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/30 font-mono">
                    {counts.company}
                  </span>
                </button>
              </div>

              {/* Sorting Selector (ترتيب حسب: RECENT) */}
              <div className="flex items-center gap-2 text-xs shrink-0">
                <span className="text-muted-foreground font-bold hidden sm:inline">
                  {tl("ترتيب حسب:", "Sort by:", "क्रमबद्ध करें:")}
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3.5 py-1.5 rounded-xl bg-black/50 border border-white/10 text-emerald-400 font-mono text-xs font-bold focus:outline-none focus:border-emerald-500"
                >
                  <option value="newest">RECENT • {tl("الأحدث", "Newest", "नवीनतम")}</option>
                  <option value="popular">{tl("الأكثر مشاهدة", "Most Viewed", "सर्वाधिक देखे गए")}</option>
                  <option value="likes">{tl("الأكثر تفاعلاً", "Most Liked", "सर्वाधिक पसंद")}</option>
                </select>
              </div>
            </div>

            {/* 4. FEED STREAM CARDS */}
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-6 rounded-3xl bg-card/40 border border-white/5 animate-pulse space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-white/10" />
                      <div className="space-y-1.5 flex-1">
                        <div className="w-36 h-4 bg-white/10 rounded" />
                        <div className="w-24 h-3 bg-white/5 rounded" />
                      </div>
                    </div>
                    <div className="w-full h-20 bg-white/5 rounded-2xl" />
                  </div>
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-card/30 border border-white/5 space-y-3">
                <BookOpen className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
                <h3 className="text-base font-bold text-white">
                  {tl("لا توجد منشورات مطابقة للتصفية الحالية", "No posts match current lens", "कोई पोस्ट नहीं मिली")}
                </h3>
                <button
                  onClick={() => {
                    setSelectedLens("all")
                    setSearchQuery("")
                  }}
                  className="text-xs text-emerald-400 font-bold hover:underline"
                >
                  {tl("عرض جميع المنشورات", "View All Posts", "सभी पोस्ट देखें")}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredPosts.map((post) => {
                  const isFollowed = Boolean(followedAuthors[post.author.username])
                  const isCommentsOpen = Boolean(expandedComments[post.id])
                  const commentsList = post.comments || []

                  return (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28 }}
                      className="p-6 sm:p-7 rounded-[28px] bg-gradient-to-br from-[#0c1626]/95 via-[#0b1424]/90 to-[#09121f]/95 border border-white/10 shadow-2xl backdrop-blur-2xl hover:border-emerald-500/35 transition-all space-y-4 group"
                    >
                      {/* Post Header: Avatar, Name, Verified, Role, Time, Follow Button */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="relative shrink-0">
                            <img
                              src={post.author.avatar}
                              alt={post.author.name}
                              className="w-13 h-13 rounded-full object-cover ring-2 ring-emerald-500/30 border-2 border-white/10 shadow-md"
                            />
                            <div className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#0c1626]" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-black text-white text-sm sm:text-base hover:text-emerald-400 cursor-pointer transition-colors">
                                {post.author.name}
                              </span>
                              {post.author.isVerified && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              )}
                              <span className="text-slate-500 text-xs mx-0.5">•</span>
                              <span className="text-slate-400 text-xs font-mono">{post.readTime || "2h ago"}</span>
                            </div>

                            <p className="text-xs text-slate-300 truncate max-w-lg mt-0.5 font-medium">
                              {post.author.title}
                            </p>

                            {/* Role Badge Indicator */}
                            {post.author.badge && (
                              <span className="inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                                {post.author.badge}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Top-Right Actions: Follow Button & Menu */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleFollow(post.author.username)}
                            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border ${
                              isFollowed
                                ? "bg-white/10 text-slate-300 border-white/20"
                                : "bg-emerald-500/15 text-emerald-400 border-emerald-500/35 hover:bg-emerald-500/25 shadow-sm hover:scale-[1.02]"
                            }`}
                          >
                            {isFollowed ? (
                              <span className="flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" />
                                <span>{tl("مُتابَع", "Following", "फॉलो कर रहे हैं")}</span>
                              </span>
                            ) : (
                              <span>+ {tl("متابعة", "Follow", "फॉलो")}</span>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(window.location.origin + `/posts/${post.id}`)
                              toast.success(tl("تم نسخ رابط المنشور بنجاح!", "Post link copied!", "लिंक कॉपी हो गया!"))
                            }}
                            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                            title={tl("خيارات المنشور", "Post Options", "विकल्प")}
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Post Body Content */}
                      <div className="space-y-2">
                        {post.title && post.title !== post.content && (
                          <h2 className="text-base sm:text-lg font-black text-white font-heading leading-snug">
                            {post.title}
                          </h2>
                        )}
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">
                          {post.content}
                        </p>
                      </div>

                      {/* ── HIGH DWELL-TIME ARTIFACT 1: CO-OP TRAINEE 400H PROGRESS CARD ── */}
                      {post.coopDetails && (
                        <div className="p-5 rounded-2xl bg-gradient-to-r from-secondary/15 via-[#0b1c36] to-card border border-secondary/40 shadow-xl space-y-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="p-2 rounded-xl bg-secondary/20 text-secondary border border-secondary/30">
                                <GraduationCap className="w-5 h-5" />
                              </span>
                              <div>
                                <span className="text-xs sm:text-sm font-black text-white block">
                                  {tl("سجل ساعات التدريب التعاوني المعتمد (400 ساعة)", "Verified 400h Co-op Training Dossier", "सहकारी 400h प्रशिक्षण विवरण")}
                                </span>
                                <span className="text-[11px] text-secondary font-bold block mt-0.5">
                                  {post.coopDetails.universityName} • {post.coopDetails.hostCompanyName}
                                </span>
                              </div>
                            </div>

                            <span className="text-xs sm:text-sm font-mono font-bold text-white px-3 py-1 rounded-full bg-secondary/25 border border-secondary/50 shadow-sm">
                              {post.coopDetails.completedHours} / {post.coopDetails.totalHours}h ({Math.round((post.coopDetails.completedHours / post.coopDetails.totalHours) * 100)}%)
                            </span>
                          </div>

                          {/* Glowing Animated Progress bar */}
                          <div className="w-full h-2.5 rounded-full bg-background border border-white/10 overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-secondary via-teal-400 to-emerald-400 rounded-full transition-all duration-700 shadow-md shadow-secondary/40"
                              style={{ width: `${(post.coopDetails.completedHours / post.coopDetails.totalHours) * 100}%` }}
                            />
                          </div>

                          {/* Doctor Supervision Note & Direct Chat Action */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5 text-xs">
                            <div className="flex items-center gap-2 text-slate-300">
                              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                              <span className="text-muted-foreground">{tl("المشرف الأكاديمي:", "Faculty Doctor:", "पर्यवेक्षक:")}</span>
                              <span className="font-bold text-white">{post.coopDetails.supervisorName}</span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {/* Direct 1-Click Chat with Academic Doctor Button */}
                              <Link
                                to="/chat?conversationId=5"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all shadow-md transform hover:scale-[1.02]"
                              >
                                <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                                <span>{tl("تواصل مع المشرف والطالب (الشات)", "Chat with Supervisor", "चैट करें")}</span>
                              </Link>

                              {/* Open Interactive Co-op Dossier Modal */}
                              <button
                                type="button"
                                onClick={() => setSelectedDossierPost(post)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-secondary/20 hover:bg-secondary/30 text-secondary border border-secondary/35 text-xs font-bold transition-all"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>{tl("معاينة سجل الـ 400 ساعة", "Inspect 400h Dossier", "400h डोज़ियर देखें")}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* ── HIGH DWELL-TIME ARTIFACT 2: JOB SEEKER SINGLE STATE MARKET VALUATION ── */}
                      {post.marketDetails && (
                        <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#1a160f] to-card border border-amber-500/35 shadow-xl space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                <Briefcase className="w-5 h-5" />
                              </span>
                              <div>
                                <span className="text-xs sm:text-sm font-black text-white block">
                                  {tl("جاهزية التوظيف المباشر والقيمة السوقية التقديرية", "Market Valuation & Career Readiness", "बाजार मूल्यांकन")}
                                </span>
                                <span className="text-[11px] text-amber-300 font-bold block mt-0.5">
                                  {post.marketDetails.readiness}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-xs sm:text-sm font-mono font-bold text-amber-300 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 shadow-sm">
                                {post.marketDetails.valuationRange}
                              </span>
                              <span className="text-xs sm:text-sm font-mono font-bold text-emerald-400 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 shadow-sm">
                                ATS {post.marketDetails.atsScore}%
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 text-xs">
                            <span className="text-muted-foreground text-[11px]">
                              {tl("تم تقييم واعتماد الكفاءة عبر حاسبة القيمة السوقية لمنصة فائدة", "Certified via Faeda Market Valuation Engine", "फ़ायदा द्वारा सत्यापित")}
                            </span>
                            <button
                              type="button"
                              onClick={() => setSelectedCVPost(post)}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 text-amber-200 border border-amber-500/40 text-xs font-bold transition-all transform hover:scale-[1.02]"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{tl("معاينة السيرة الذاتية والملف الكامل", "Inspect CV & Skills", "सीवी देखें")}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* ── HIGH DWELL-TIME ARTIFACT 3: ACADEMIC DOCTOR DIRECTIVE ── */}
                      {post.doctorDetails && (
                        <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-500/15 via-[#18102a] to-card border border-purple-500/35 shadow-xl flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                              <ShieldCheck className="w-5 h-5 text-purple-300" />
                            </span>
                            <div>
                              <span className="text-xs sm:text-sm font-black text-white block">
                                {post.doctorDetails.facultySeal}
                              </span>
                              <span className="text-[11px] text-purple-300 block mt-0.5">
                                {post.doctorDetails.department} • {post.doctorDetails.supervisedStudentsCount} {tl("طلاب متدربين في كبرى الشركات", "Supervised Trainees", "छात्र")}
                              </span>
                            </div>
                          </div>

                          <Link
                            to="/chat?conversationId=5"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/25 hover:bg-purple-500/35 text-purple-200 border border-purple-500/45 text-xs font-bold transition-all transform hover:scale-[1.02]"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span>{tl("تواصل مع الدكتور المشرف (الشات)", "Chat with Professor", "प्रोफेसर से चैट करें")}</span>
                          </Link>
                        </div>
                      )}

                      {/* ── HIGH DWELL-TIME ARTIFACT 4: COMPANY CO-OP RECRUITMENT ── */}
                      {post.companyDetails && (
                        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-[#0a221b] to-card border border-emerald-500/35 shadow-xl flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              <Building2 className="w-5 h-5 text-emerald-400" />
                            </span>
                            <div>
                              <span className="text-xs sm:text-sm font-black text-white block">
                                {post.companyDetails.jobRole}
                              </span>
                              <span className="text-[11px] text-emerald-300 block mt-0.5">
                                {post.companyDetails.placementType} • 📍 {post.companyDetails.location}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedApplyPost(post)}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black shadow-lg shadow-emerald-500/25 transition-all transform hover:scale-[1.02]"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{tl("تقديم فوري بضغطة زر (1-Click Apply)", "1-Click Apply", "1-क्लिक आवेदन")}</span>
                          </button>
                        </div>
                      )}

                      {/* Post Cover Media (if present) */}
                      {post.coverImage && (
                        <div className="rounded-2xl overflow-hidden border border-white/10 max-h-96 relative group-hover:border-emerald-500/35 transition-colors shadow-lg">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover max-h-80 group-hover:scale-[1.01] transition-transform duration-500"
                          />
                        </div>
                      )}

                      {/* Tags */}
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {post.tags.map((tag, idx) => (
                            <span
                              key={idx}
                              onClick={() => setSearchQuery(tag)}
                              className="text-[11px] font-mono text-emerald-400/90 hover:underline cursor-pointer bg-emerald-500/5 px-2 py-0.5 rounded-md border border-emerald-500/10"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* ── SOCIAL ACTION BUTTONS BAR (Like, Comment, Repost, Share, Save) ── */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                        <div className="flex items-center gap-1 sm:gap-2">
                          {/* Like Button with animated burst */}
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleToggleLike(post.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
                              post.isLiked
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/35 shadow-sm"
                                : "text-slate-300 hover:text-white hover:bg-white/5"
                            }`}
                          >
                            <ThumbsUp className={`w-4 h-4 ${post.isLiked ? "fill-current text-emerald-400" : ""}`} />
                            <span>{post.likes}</span>
                            <span className="hidden sm:inline">{tl("إعجاب", "Like", "पसंद")}</span>
                          </motion.button>

                          {/* Comment Toggle Button */}
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedComments((prev) => ({
                                ...prev,
                                [post.id]: !prev[post.id],
                              }))
                            }
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all ${
                              isCommentsOpen
                                ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                                : "text-slate-300 hover:text-white hover:bg-white/5"
                            }`}
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>{post.commentsCount || commentsList.length}</span>
                            <span className="hidden sm:inline">{tl("تعليق", "Comment", "टिप्पणी")}</span>
                          </button>

                          {/* Repost Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setPosts((prev) =>
                                prev.map((p) =>
                                  p.id === post.id ? { ...p, sharesCount: (p.sharesCount || 0) + 1 } : p
                                )
                              )
                              toast.success(tl("تمت إعادة النشر في شبكتك المهنية!", "Reposted to your network!", "पुनः पोस्ट किया गया!"))
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-slate-300 hover:text-purple-400 hover:bg-purple-500/10 transition-all"
                          >
                            <Repeat2 className="w-4 h-4" />
                            <span>{post.sharesCount || 0}</span>
                            <span className="hidden sm:inline">{tl("إعادة نشر", "Repost", "रीपोस्ट")}</span>
                          </button>

                          {/* Share Modal Trigger */}
                          <button
                            type="button"
                            onClick={() => setShareModalPost(post)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-slate-300 hover:text-secondary hover:bg-secondary/10 transition-all"
                          >
                            <Share2 className="w-4 h-4" />
                            <span className="hidden sm:inline">{tl("مشاركة", "Share", "शेयर")}</span>
                          </button>
                        </div>

                        {/* Bookmark Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setPosts((prev) =>
                              prev.map((p) =>
                                p.id === post.id ? { ...p, isSaved: !p.isSaved } : p
                              )
                            )
                            toast.success(
                              post.isSaved
                                ? tl("تمت إزالة المنشور من المحفوظات", "Removed from bookmarks", "हटाया गया")
                                : tl("تم حفظ المنشور في إشاراتك المرجعية ⭐", "Post saved to bookmarks ⭐", "सहेजा गया ⭐")
                            )
                          }}
                          className={`p-2 rounded-xl transition-colors ${
                            post.isSaved
                              ? "text-amber-400 bg-amber-500/15 border border-amber-500/30"
                              : "text-slate-400 hover:text-white hover:bg-white/5"
                          }`}
                          title={tl("حفظ المنشور", "Bookmark Post", "सहेजें")}
                        >
                          <Bookmark className={`w-4 h-4 ${post.isSaved ? "fill-current" : ""}`} />
                        </button>
                      </div>

                      {/* ── EXPANDABLE INLINE COMMENTS SECTION ── */}
                      <AnimatePresence>
                        {isCommentsOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="pt-3 border-t border-white/5 space-y-3"
                          >
                            {/* Comment Input */}
                            <div className="flex items-center gap-2">
                              <img
                                src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop"
                                alt="Me"
                                className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-white/20"
                              />
                              <input
                                type="text"
                                value={commentInputs[post.id] || ""}
                                onChange={(e) =>
                                  setCommentInputs((prev) => ({
                                    ...prev,
                                    [post.id]: e.target.value,
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleAddComment(post.id)
                                }}
                                placeholder={tl("اكتب تعليقك المهني أو استفسارك...", "Write your comment or question...", "अपनी टिप्पणी लिखें...")}
                                className="flex-1 px-3.5 py-2 rounded-xl bg-black/45 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/60"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddComment(post.id)}
                                disabled={!commentInputs[post.id]?.trim()}
                                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1 shrink-0"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>{tl("إرسال", "Send", "भेजें")}</span>
                              </button>
                            </div>

                            {/* Comments List */}
                            {commentsList.length > 0 && (
                              <div className="space-y-2 pt-2">
                                {commentsList.map((c) => (
                                  <div
                                    key={c.id}
                                    className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex items-start gap-2.5 text-xs"
                                  >
                                    <img
                                      src={c.avatar}
                                      alt={c.author}
                                      className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-white/10"
                                    />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center justify-between">
                                        <span className="font-bold text-white text-xs">{c.author}</span>
                                        <span className="text-[10px] text-slate-500 font-mono">{c.time}</span>
                                      </div>
                                      <p className="text-slate-300 mt-1 leading-relaxed">{c.text}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )
                })}
              </div>
            )}

          </div>

          {/* ── RIGHT SIDEBAR (4 COLS): TRENDS, ACADEMIC DOCTORS, IDENTITY WIDGET ── */}
          <div className="lg:col-span-4 space-y-6">

            {/* 1. SEERAT FAEDA IDENTITY & HIGH DWELL-TIME IMPACT CARD */}
            <div className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-br from-[#0c182c] via-[#09152a] to-[#071120] border border-emerald-500/35 shadow-2xl space-y-4">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-secondary to-primary" />

              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-inner">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white font-heading">
                    {tl("هوية فائدة المهنية والأكاديمية", "Faeda Professional Impact", "फ़ायदा पेशेवर प्रभाव")}
                  </h3>
                  <span className="text-[11px] text-emerald-400 font-bold block mt-0.5">
                    {tl("ليست مجرد شبكة كـ LinkedIn، بل أثر حقيقي", "Beyond LinkedIn: Real Impact & Hours", "वास्तविक प्रभाव")}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {tl(
                  "ما يميز فائدة هو التوثيق الميداني المعتمد: ساعات التدريب التعاوني (400 ساعة)، الإشراف المباشر من دكاترة الجامعات، وحساب القيمة السوقية الحقيقية لكل كفاءة.",
                  "Faeda stands apart through verified graduation training hours (400h), direct faculty supervision, and market valuation.",
                  "फ़ायदा वास्तविक 400 घंटे के प्रशिक्षण और विश्वविद्यालय पर्यवेक्षण द्वारा संचालित है।"
                )}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1 text-center">
                <div className="p-3 rounded-2xl bg-black/45 border border-white/5">
                  <div className="text-lg font-black text-emerald-400 font-mono">400h</div>
                  <span className="text-[10px] text-slate-400">{tl("تدريب معتمد", "Co-op Credit", "प्रशिक्षण")}</span>
                </div>
                <div className="p-3 rounded-2xl bg-black/45 border border-white/5">
                  <div className="text-lg font-black text-secondary font-mono">100%</div>
                  <span className="text-[10px] text-slate-400">{tl("إشراف أكاديمي", "Faculty Led", "पर्यवेक्षित")}</span>
                </div>
              </div>
            </div>

            {/* 2. TRENDING CAREER TOPICS IN SAUDI ARABIA (الأكثر تداولاً) */}
            <GlassCard className="p-6 bg-[#0b1524]/90 border-white/10 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-white font-bold text-sm">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  <span>{tl("الأكثر تداولاً في سوق العمل", "Trending Career Topics", "ट्रेंडिंग विषय")}</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/25">
                  {tl("السعودية 🇸🇦", "Saudi Market 🇸🇦", "सऊदी 🇸🇦")}
                </span>
              </div>

              <div className="space-y-2.5">
                {[
                  { tag: "التدريب_التعاوني_400_ساعة", count: "3.4k", desc: "جامعة الملك فيصل وأرامكو" },
                  { tag: "الذكاء_الاصطناعي_السعودي", count: "8.1k", desc: "مشاريع التخرج والوظائف" },
                  { tag: "رؤية_2030_والكفاءات", count: "12.6k", desc: "مبادرات التوطين القيادي" },
                  { tag: "أمن_المعلومات_NCA", count: "4.8k", desc: "شهادات OSCP والامتثال" },
                  { tag: "مهندسو_السحابة_DevOps", count: "2.9k", desc: "وظائف الحوسبة والمنصات" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSearchQuery(item.tag)}
                    className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <span className="text-xs font-bold text-white group-hover:text-emerald-400 block font-mono transition-colors">
                        #{item.tag}
                      </span>
                      <span className="text-[10px] text-muted-foreground block mt-0.5">{item.desc}</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-secondary">{item.count}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* 3. SUGGESTED CONNECTIONS (Doctors, Companies, Verified Talent) */}
            <GlassCard className="p-6 bg-[#0b1524]/90 border-white/10 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Award className="w-4 h-4 text-secondary" />
                <span>{tl("نخب مقترحة للمتابعة والتواصل", "Suggested Connections", "सुझाए गए संपर्क")}</span>
              </div>

              <div className="space-y-3">
                {[
                  {
                    name: "د. خالد بن إبراهيم السليمان",
                    role: "المشرف الأكاديمي للتدريب التعاوني • جامعة الملك فيصل",
                    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
                    chatId: 5,
                    isDoctor: true,
                  },
                  {
                    name: "أرامكو الرقمية (Aramco Digital)",
                    role: "شريك توظيف وتدريب تعاوني وطني",
                    avatar: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
                    chatId: 1,
                    isDoctor: false,
                  },
                  {
                    name: "ريناد الدوسري",
                    role: "مهندسة أمن سيبراني معتمدة (OSCP) • باحثة مستقلة",
                    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
                    chatId: 4,
                    isDoctor: false,
                  },
                ].map((author, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <img
                      src={author.avatar}
                      alt={author.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/30"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-white truncate block">{author.name}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      </div>
                      <span className="text-[10px] text-muted-foreground block truncate">{author.role}</span>
                    </div>

                    <Link
                      to={`/chat?conversationId=${author.chatId}`}
                      className="p-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition-all shrink-0"
                      title={tl("مراسلة في الشات", "Open Chat", "चैट खोलें")}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </Link>
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* 4. NEWSLETTER & FAEDA DIGEST */}
            <GlassCard className="p-6 bg-[#0b1524]/90 border-white/10 rounded-3xl space-y-3">
              <h4 className="text-sm font-bold text-white">
                {tl("نشرة فائدة المهنية والأكاديمية", "Faeda Professional Digest", "फ़ायदा न्यूज़लेटर")}
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {tl(
                  "احصل على ملخص أسبوعي بأهم أبحاث الجامعات، شواغر التدريب التعاوني، ومواعيد الزيارات الميدانية.",
                  "Receive weekly breakdowns of verified 400h co-op placements, university directives, and hiring drives.",
                  "सत्यापित प्रशिक्षण अवसरों और विश्वविद्यालय समाचारों का साप्ताहिक सारांश प्राप्त करें।"
                )}
              </p>

              {isSubscribed ? (
                <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{tl("أنت مشترك الآن بنجاح!", "Subscribed successfully!", "सफलतापूर्वक सदस्यता ली गई!")}</span>
                </div>
              ) : (
                <form onSubmit={handleNewsletterSubmit} className="space-y-2 pt-1">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <Button
                    type="submit"
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white text-xs font-bold py-2.5 shadow-md shadow-emerald-500/25 transition-all"
                  >
                    {tl("اشتراك مجاني", "Subscribe for Free", "मुफ़्त सदस्यता लें")}
                  </Button>
                </form>
              )}
            </GlassCard>

          </div>

        </div>

      </div>

      {/* ── MODAL 1: INTERACTIVE 400H CO-OP TRAINING DOSSIER INSPECTOR ── */}
      <AnimatePresence>
        {selectedDossierPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#091424] border border-secondary/40 shadow-2xl p-6 sm:p-8 space-y-6 text-start"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-secondary/20 text-secondary border border-secondary/35">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white font-heading">
                      {tl("سجل ساعات التدريب التعاوني المعتمد (400 ساعة)", "Accredited 400h Co-op Training Dossier", "400 घंटे का प्रशिक्षण रिकॉर्ड")}
                    </h3>
                    <p className="text-xs text-secondary font-bold mt-0.5">
                      {selectedDossierPost.coopDetails?.universityName} • {selectedDossierPost.coopDetails?.hostCompanyName}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedDossierPost(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Verified Metrics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-card/60 border border-white/10 text-center">
                  <span className="text-[10px] text-muted-foreground block">{tl("الساعات المنجزة", "Logged Hours", "घंटे")}</span>
                  <span className="text-lg font-black text-emerald-400 font-mono mt-0.5 block">
                    {selectedDossierPost.coopDetails?.completedHours} / {selectedDossierPost.coopDetails?.totalHours}h
                  </span>
                </div>
                <div className="p-3.5 rounded-2xl bg-card/60 border border-white/10 text-center">
                  <span className="text-[10px] text-muted-foreground block">{tl("نسبة الإنجاز", "Completion", "प्रतिशत")}</span>
                  <span className="text-lg font-black text-secondary font-mono mt-0.5 block">78%</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-card/60 border border-white/10 text-center">
                  <span className="text-[10px] text-muted-foreground block">{tl("التقييم النصفي", "Midterm Score", "मिडटर्म")}</span>
                  <span className="text-lg font-black text-amber-400 font-mono mt-0.5 block">28 / 30</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-card/60 border border-white/10 text-center">
                  <span className="text-[10px] text-muted-foreground block">{tl("حالة الاعتماد", "Accreditation", "स्थिति")}</span>
                  <span className="text-xs font-bold text-emerald-400 mt-1 block">نشط ومعتمد ✅</span>
                </div>
              </div>

              {/* Week-by-Week Milestone Breakdown */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-secondary" />
                  <span>{tl("سجل الأسابيع الميدانية والمهام المنجزة", "Weekly Logbook & Field Milestones", "साप्ताहिक विवरण")}</span>
                </h4>

                <div className="space-y-2 text-xs">
                  {[
                    { week: "الأسبوع 1 - 2", title: "التهيئة وهندسة البيئة السحابية للشركة", hours: "80h", status: "معتمد من المشرفين ✅" },
                    { week: "الأسبوع 3 - 4", title: "بناء واجهات الحاويات والخدمات المصغرة Docker", hours: "80h", status: "معتمد من المشرفين ✅" },
                    { week: "الأسبوع 5 - 6", title: "أتمتة خطوط الاختبار والتكامل المستمر CI/CD", hours: "80h", status: "معتمد من المشرفين ✅" },
                    { week: "الأسبوع 7 - 8", title: "مراقبة واختبار أمان البنية التحتية", hours: "70h", status: "معتمد من المشرفين ✅" },
                    { week: "الأسبوع 9 - 10", title: "مشروع التخرج الميداني النهائي (قيد الإنجاز)", hours: "90h", status: "جاري التنفيذ ⏳" },
                  ].map((row, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="font-bold text-white block">{row.week}: {row.title}</span>
                        <span className="text-[10px] text-muted-foreground mt-0.5 block">{row.status}</span>
                      </div>
                      <span className="font-mono font-bold text-secondary text-xs">{row.hours}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Signatures & Official Faculty Seal */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground block text-[10px]">{tl("المشرف الأكاديمي المعتمد:", "Faculty Supervisor:", "पर्यवेक्षक:")}</span>
                  <span className="font-bold text-white block mt-0.5">{selectedDossierPost.coopDetails?.supervisorName}</span>
                  <span className="text-[10px] text-slate-400">{selectedDossierPost.coopDetails?.supervisorTitle}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to="/chat?conversationId=5"
                    onClick={() => setSelectedDossierPost(null)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all shadow-md"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                    <span>{tl("مراسلة الدكتور في الشات", "Message Doctor", "चैट करें")}</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      toast.success(tl("جاري تصدير وتحميل تقرير الاعتماد الأكاديمي المعتمد (PDF)...", "Downloading official accreditation report...", "रिपोर्ट डाउनलोड हो रही है..."))
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/90 text-primary-foreground text-xs font-black transition-all shadow-md"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{tl("تحميل التقرير (PDF)", "Download Report", "डाउनलोड")}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL 2: CANDIDATE CV & MARKET VALUE INSPECTION DRAWER ── */}
      <AnimatePresence>
        {selectedCVPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#091424] border border-amber-500/40 shadow-2xl p-6 sm:p-8 space-y-6 text-start"
            >
              {/* Header */}
              <div className="flex items-start justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedCVPost.author.avatar}
                    alt={selectedCVPost.author.name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-500/40"
                  />
                  <div>
                    <h3 className="text-base font-black text-white font-heading">
                      {selectedCVPost.author.name}
                    </h3>
                    <p className="text-xs text-amber-300 font-bold mt-0.5">
                      {selectedCVPost.author.title}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCVPost(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Market Value & ATS Score Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-center">
                  <span className="text-[10px] text-muted-foreground block">{tl("القيمة السوقية التقديرية", "Market Valuation", "बाजार मूल्यांकन")}</span>
                  <span className="text-base font-mono font-black text-amber-300 mt-1 block">
                    {selectedCVPost.marketDetails?.valuationRange || "20,000 - 25,000 SAR"}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-center">
                  <span className="text-[10px] text-muted-foreground block">{tl("توافق السيرة الذاتية الذكية (ATS)", "ATS Score", "एटीएस स्कोर")}</span>
                  <span className="text-base font-mono font-black text-emerald-400 mt-1 block">
                    96% {tl("تطابق استثنائي", "Exceptional", "उत्कृष्ट")}
                  </span>
                </div>
              </div>

              {/* Verified Credentials */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-black text-white uppercase tracking-wider">
                  {tl("الشهادات والاعتمادات الاحترافية الموثقة", "Verified Certifications", "प्रमाणपत्र")}
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <span className="font-bold text-white">OSCP (Offensive Security Certified Professional)</span>
                    <span className="text-emerald-400 font-bold">موثق ✅</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <span className="font-bold text-white">CEH (Certified Ethical Hacker v12)</span>
                    <span className="text-emerald-400 font-bold">موثق ✅</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                    <span className="font-bold text-white">CompTIA Security+ Certified</span>
                    <span className="text-emerald-400 font-bold">موثق ✅</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    toast.success(tl("تم إرسال دعوة المقابلة الفورية بنجاح! 📅", "Interview invitation sent successfully! 📅", "साक्षात्कार आमंत्रण भेजा गया! 📅"))
                    setSelectedCVPost(null)
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black shadow-lg shadow-emerald-500/25 transition-all transform hover:scale-[1.02]"
                >
                  {tl("دعوة فورية لمقابلة عمل (1-Click Invite)", "1-Click Interview Invite", "1-क्लिक आमंत्रण")}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── MODAL 3: FAST 1-CLICK APPLY MODAL (PRE-FILLED FOR CANDIDATE) ── */}
      <AnimatePresence>
        {selectedApplyPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg rounded-3xl bg-[#0a1526] border border-emerald-500/40 shadow-2xl p-6 sm:p-8 space-y-5 text-start"
            >
              <div className="flex items-start justify-between pb-3 border-b border-white/10">
                <div>
                  <h3 className="text-base font-black text-white font-heading">
                    {tl("التقديم السريع المباشر (1-Click Fast Apply)", "Fast Application", "त्वरित आवेदन")}
                  </h3>
                  <p className="text-xs text-emerald-400 font-bold mt-0.5">
                    {selectedApplyPost.companyDetails?.jobRole || selectedApplyPost.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedApplyPost(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{tl("المتقدم:", "Applicant:", "आवेदक:")}</span>
                  <span className="font-bold text-white">{user?.name || "عمر بن خالد المنصور"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{tl("المسار:", "Track:", "ट्रैक:")}</span>
                  <span className="font-bold text-secondary">{tl("تدريب تعاوني 400 ساعة معتمد", "400h Co-op Program", "सहकारी 400h")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{tl("السيرة الذاتية الذكية:", "Smart ATS CV:", "सीवी:")}</span>
                  <span className="font-mono text-emerald-400 font-bold">Omar_Almansour_2026.pdf (ATS 96%)</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedApplyPost(null)}
                  className="px-4 py-2 text-xs text-slate-400 hover:text-white"
                >
                  {tl("إلغاء", "Cancel", "रद्द करें")}
                </button>
                <Button
                  onClick={() => {
                    toast.success(tl("تم إرسال طلب التقديم المباشر بنجاح إلى شركة أرامكو الرقمية! 🎉", "Application dispatched to Aramco Digital! 🎉", "आवेदन भेजा गया! 🎉"))
                    setSelectedApplyPost(null)
                  }}
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{tl("تأكيد وإرسال التقديم الفوري", "Confirm & Submit", "पुष्टि करें")}</span>
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Smart Campaign Launch Wizard Modal ── */}
      <CampaignCreateWizardModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        initialAccountType={activePersonaRole}
        onSuccess={handleCampaignCreated}
      />

      {/* ── Share / Repost Modal ── */}
      <CampaignShareModal
        isOpen={Boolean(shareModalPost)}
        onClose={() => setShareModalPost(null)}
        post={shareModalPost}
        onShared={(postId, count) => {
          setPosts((prev) =>
            prev.map((p) => (p.id === postId ? { ...p, sharesCount: count } : p))
          )
        }}
      />

      {/* ── Threaded Comments & Discussion Modal ── */}
      <CampaignCommentsModal
        isOpen={Boolean(commentsModalPost)}
        onClose={() => setCommentsModalPost(null)}
        post={commentsModalPost}
        onCommentsUpdated={(postId, count) => {
          setPosts((prev) =>
            prev.map((p) => (p.id === postId ? { ...p, commentsCount: count } : p))
          )
        }}
      />

      {/* ── Social Analytics Modal (Owner / Admin) ── */}
      <CampaignAnalyticsModal
        isOpen={Boolean(analyticsModalPost)}
        onClose={() => setAnalyticsModalPost(null)}
        campaignId={analyticsModalPost?.id || 0}
        campaignTitle={analyticsModalPost?.title}
      />

    </div>
  )
}

export default PostsPage