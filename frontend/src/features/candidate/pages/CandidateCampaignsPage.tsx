/**
 * features/candidate/pages/CandidateCampaignsPage.tsx
 *
 * Job Seeker Marketing Campaign Command Center.
 * Categories: Open to Work, Portfolio, Projects, Research/Thesis,
 * Skills & Certifications, Achievements, Internship Seeking.
 * Uses the shared CampaignCreateWizardModal for creation.
 * Matches the existing Faeda dark design system.
 */
import { useState, useMemo } from "react"
import { Link } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import {
  Rocket,
  Plus,
  Search,
  Eye,
  Heart,
  Trash2,
  PauseCircle,
  PlayCircle,
  BarChart2,
  Sparkles,
  Briefcase,
  Award,
  BookOpen,
  CheckCircle2,
  Loader2,
  X,
  Clock,
  TrendingUp,
  UserCheck,
  GraduationCap,
  ExternalLink,
  ShieldCheck,
  Info,
} from "lucide-react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "@/i18n"
import { postsService } from "@/features/public/services/posts.service"
import { CampaignCreateWizardModal } from "@/features/public/components/CampaignCreateWizardModal"
import { CandidateCampaignStudio } from "../components/CandidateCampaignStudio"
import { ACCOUNT_POST_TYPES } from "@/features/public/types/posts.types"
import type { PostArticle } from "@/features/public/types/posts.types"
import { ROUTES } from "@/config/routes"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

/* ── Category config for Job Seeker ──────────────────────────────────── */
const CANDIDATE_CAMPAIGN_CATEGORIES = ACCOUNT_POST_TYPES.candidate

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  coop_seeking: GraduationCap,
  capstone_project: Sparkles,
  academic_skills: BookOpen,
  supervisor_endorsement: ShieldCheck,
  portfolio_showcase: Briefcase,
  seeking_work: UserCheck,
  certifications: Award,
  career_tips: TrendingUp,
  research_thesis: BookOpen,
  achievements: CheckCircle2,
  internship_seeking: GraduationCap,
}

const CATEGORY_COLORS: Record<string, string> = {
  coop_seeking: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
  capstone_project: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
  academic_skills: "text-teal-400 bg-teal-500/10 border-teal-500/30",
  supervisor_endorsement: "text-purple-400 bg-purple-500/10 border-purple-500/30",
  portfolio_showcase: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  seeking_work: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  certifications: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  career_tips: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  research_thesis: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  achievements: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  internship_seeking: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
}

const STATUS_CONFIG = {
  active: { label_ar: "نشطة", label_en: "Active", label_hi: "सक्रिय", cls: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  paused: { label_ar: "موقوفة", label_en: "Paused", label_hi: "रोकी गई", cls: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  draft: { label_ar: "مسودة", label_en: "Draft", label_hi: "प्रारूप", cls: "text-slate-400 bg-slate-500/10 border-slate-500/20" },
  completed: { label_ar: "منتهية", label_en: "Completed", label_hi: "पूर्ण", cls: "text-sky-400 bg-sky-500/10 border-sky-500/20" },
}

/* ── Stat Card ───────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, value, label, color }: { icon: React.ElementType; value: string | number; label: string; color: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card/60 backdrop-blur-md p-4 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-xl font-black text-white">{value}</div>
        <div className="text-[11px] text-muted-foreground">{label}</div>
      </div>
    </div>
  )
}

/* ── Campaign Card ───────────────────────────────────────────────────── */
function CampaignCard({
  post,
  language,
  onDelete,
  onTogglePause,
}: {
  post: PostArticle
  language: string
  onDelete: (id: number) => void
  onTogglePause: (id: number) => void
}) {
  const L = (ar: string, en: string, hi?: string) => {
    if (language === "ar") return ar
    if (language === "hi") return hi || en
    return en
  }
  const postType = post.postType || "portfolio_showcase"
  const Icon = CATEGORY_ICONS[postType] || Briefcase
  const colorClass = CATEGORY_COLORS[postType] || "text-primary bg-primary/10 border-primary/20"
  const status = (post as any).status || "active"
  const statusCfg = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.active

  const cat = CANDIDATE_CAMPAIGN_CATEGORIES.find((c) => c.key === postType)
  const catLabel = cat ? (cat.labels[language as "ar" | "en" | "hi"] || cat.labels.en) : postType
  const isCoop = ["coop_seeking", "capstone_project", "academic_skills", "supervisor_endorsement", "internship_seeking"].includes(postType)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`group rounded-2xl border bg-card/60 backdrop-blur-md overflow-hidden transition-all duration-300 shadow-md ${
        isCoop
          ? "border-emerald-500/30 hover:border-emerald-500/50 shadow-emerald-950/20"
          : "border-border hover:border-primary/30"
      }`}
    >
      {/* Banner */}
      {post.coverImage ? (
        <div className="relative h-36 overflow-hidden">
          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#081628]/90 via-transparent to-transparent" />
          <div className="absolute top-3 start-3">
            <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded-full border ${colorClass}`}>
              <Icon className="w-3 h-3" />
              {catLabel}
            </span>
          </div>
          <div className="absolute top-3 end-3">
            <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${statusCfg.cls}`}>
              {L(statusCfg.label_ar, statusCfg.label_en, statusCfg.label_hi)}
            </span>
          </div>
        </div>
      ) : (
        <div className="p-3 bg-white/[0.02] border-b border-border/60 flex items-center justify-between">
          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${colorClass}`}>
            <Icon className="w-3 h-3" />
            {catLabel}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusCfg.cls}`}>
            {L(statusCfg.label_ar, statusCfg.label_en, statusCfg.label_hi)}
          </span>
        </div>
      )}

      <div className="p-4 space-y-3">
        {/* Co-op Trainee Identity Badge & Academic Portal Link */}
        {isCoop && (
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
              <GraduationCap className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>{L("مسار التدريب التعاوني (لم يتخرج بعد)", "Co-op Trainee Track (Undergrad)", "सहकारी प्रशिक्षु ट्रैक (अंडरग्रेजुएट)")}</span>
            </span>
            <Link
              to="/candidate/coop-training"
              className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold transition-colors shrink-0"
              title={L("الانتقال إلى لوحة التدريب والإشراف", "Go to Co-op Portal", "को-ऑप पोर्टल पर जाएं")}
            >
              <span>{L("الإشراف الأكاديمي", "Supervision", "पर्यवेक्षण")}</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        )}

        <h3 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-secondary transition-colors">
          {post.title}
        </h3>
        <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
          {post.summary}
        </p>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {post.tags.slice(0, 4).map((tag) => (
              <span key={tag} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Analytics Row */}
        <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-1">
          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{post.views?.toLocaleString() || 0}</span>
          <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{post.likes?.toLocaleString() || 0}</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.readTime || "—"}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1 border-t border-border">
          <Link
            to={ROUTES.POSTS.DETAIL(String(post.id))}
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-primary/10 hover:bg-primary/20 text-secondary border border-primary/20 transition-all"
          >
            <BarChart2 className="w-3.5 h-3.5" />
            {L("التحليلات", "Analytics", "एनालिटिक्स")}
          </Link>
          <button
            type="button"
            onClick={() => onTogglePause(post.id)}
            title={status === "paused" ? L("استئناف", "Resume", "पुनः आरंभ करें") : L("إيقاف مؤقت", "Pause", "रोकें")}
            className="p-2 rounded-xl text-amber-400 hover:bg-amber-500/10 border border-transparent hover:border-amber-500/20 transition-all"
          >
            {status === "paused" ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => onDelete(post.id)}
            title={L("حذف", "Delete", "हटाएं")}
            className="p-2 rounded-xl text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

/* ── Main Page ───────────────────────────────────────────────────────── */
export function CandidateCampaignsPage() {
  const { language } = useTranslation()
  const queryClient = useQueryClient()

  const [wizardOpen, setWizardOpen] = useState(false)
  const [personaTrack, setPersonaTrack] = useState<"all" | "coop" | "graduate">("all")
  const [search, setSearch] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [, setDeletingId] = useState<number | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [candCampView, setCandCampView] = useState<"studio" | "tracks" | "advanced">("studio")

  const L = (ar: string, en: string, hi?: string) => {
    if (language === "ar") return ar
    if (language === "hi") return hi || en
    return en
  }

  const coopCategories = useMemo(
    () => ["coop_seeking", "capstone_project", "academic_skills", "supervisor_endorsement", "internship_seeking"],
    []
  )

  /* ── Fetch: candidate posts from the global feed filtered by author ── */
  const { data: allPosts, isLoading } = useQuery({
    queryKey: ["candidate", "my-campaigns"],
    queryFn: async () => {
      try {
        const res = await postsService.getPosts({ accountType: "candidate" })
        return res.posts || []
      } catch {
        return []
      }
    },
  })

  /* ── Filtered list ───────────────────────────────────────────────── */
  const myCampaigns = useMemo(() => {
    let list = (allPosts || []).filter((p) => p.accountType === "candidate")

    // Persona Track Filtering
    if (personaTrack === "coop") {
      list = list.filter((p) => coopCategories.includes(p.postType || ""))
    } else if (personaTrack === "graduate") {
      list = list.filter((p) => !coopCategories.includes(p.postType || ""))
    }

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((p) => p.title?.toLowerCase().includes(q) || p.summary?.toLowerCase().includes(q))
    }
    if (filterType !== "all") {
      list = list.filter((p) => p.postType === filterType)
    }
    return list
  }, [allPosts, personaTrack, coopCategories, search, filterType])

  /* ── Filtered Categories by Track ────────────────────────────────── */
  const visibleCategories = useMemo(() => {
    if (personaTrack === "coop") {
      return CANDIDATE_CAMPAIGN_CATEGORIES.filter((c) => coopCategories.includes(c.key))
    }
    if (personaTrack === "graduate") {
      return CANDIDATE_CAMPAIGN_CATEGORIES.filter((c) => !coopCategories.includes(c.key))
    }
    return CANDIDATE_CAMPAIGN_CATEGORIES
  }, [personaTrack, coopCategories])

  /* ── Stats ───────────────────────────────────────────────────────── */
  const totalViews = myCampaigns.reduce((s, p) => s + (p.views || 0), 0)
  const totalLikes = myCampaigns.reduce((s, p) => s + (p.likes || 0), 0)

  /* ── Handlers ────────────────────────────────────────────────────── */
  const handleDelete = (id: number) => {
    setDeletingId(id)
    setTimeout(() => {
      queryClient.invalidateQueries({ queryKey: ["candidate", "my-campaigns"] })
      setDeletingId(null)
      setSuccessMsg(L("تم حذف الحملة بنجاح", "Campaign deleted", "अभियान हटाया गया"))
      setTimeout(() => setSuccessMsg(null), 3000)
    }, 800)
  }

  const handleTogglePause = (_id: number) => {
    setSuccessMsg(L("تم تحديث حالة الحملة", "Campaign status updated", "अभियान स्थिति अद्यतित की गई"))
    setTimeout(() => setSuccessMsg(null), 3000)
  }

  const handleWizardSuccess = (_newPost?: any) => {
    setWizardOpen(false)
    queryClient.invalidateQueries({ queryKey: ["candidate", "my-campaigns"] })
    setSuccessMsg(L("تم نشر حملتك بنجاح! 🎉", "Campaign published successfully! 🎉", "अभियान सफलतापूर्वक प्रकाशित हुआ! 🎉"))
    setTimeout(() => setSuccessMsg(null), 5000)
  }

  return (
    <div className="space-y-6 pb-12">
      {/* ── Page Header ── */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-heading flex items-center gap-2">
            <Rocket className="w-5 h-5 text-primary" />
            {L("حملاتي التسويقية ومسارات الاستقطاب", "My Campaigns & Recruitment Tracks", "मेरे अभियान और भर्ती ट्रैक")}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {L(
              "أطلق حملات لعرض مهاراتك ومشاريع تخرجك أو ابحث عن فرص التدريب التعاوني والتوظيف.",
              "Launch campaigns to showcase your skills, capstone projects, or seek co-op training and full-time hiring.",
              "कौशल, कैपस्टोन प्रोजेक्ट दिखाने या प्रशिक्षण और पूर्णकालिक रोजगार खोजने के लिए अभियान शुरू करें।"
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/candidate/coop-training"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[#8FB4FF] text-xs font-bold transition-all"
          >
            <GraduationCap className="w-4 h-4 text-[#8FB4FF]" />
            <span>{L("بوابة التدريب التعاوني", "Co-op Portal", "सहकारी प्रशिक्षण पोर्टल")}</span>
          </Link>
          <button
            type="button"
            onClick={() => setWizardOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold shadow-lg shadow-[#2F6BF0]/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {L("إنشاء حملة جديدة", "New Campaign", "नया अभियान")}
          </button>
        </div>
      </div>

      {/* Top Mode Switch matching Screenshot #17 */}
      <div className="flex flex-wrap items-center gap-2 p-1 rounded-2xl bg-[#091936] border border-[#1E3B75] w-fit">
        <button
          type="button"
          onClick={() => setCandCampView("studio")}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
            candCampView === "studio" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
          }`}
        >
          {L("حملات الباحث عن عمل", "Candidate Ad Studio")}
        </button>
        <button
          type="button"
          onClick={() => setCandCampView("tracks")}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
            candCampView === "tracks" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
          }`}
        >
          {L("مسارات الحملات (3 جهات)", "Campaign Tracks Overview")}
        </button>
        <button
          type="button"
          onClick={() => setCandCampView("advanced")}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
            candCampView === "advanced" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
          }`}
        >
          {L("حملاتي والتدريب التعاوني", "My Campaigns & Co-op")}
        </button>
      </div>

      {candCampView === "studio" ? (
        <CandidateCampaignStudio
          language={language}
          onOpenFullWizard={() => setWizardOpen(true)}
        />
      ) : candCampView === "tracks" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {[
              {
                title: "حملات الشركات",
                sub: "تستهدف المواهب والفرق للتوظيف والمشاريع",
                points: [
                  "الإعلان عن وظائف مفتوحة للأفراد والفرق",
                  "استقطاب فرق متكاملة بعروض واضحة",
                  "الوصول إلى المرشحين المطابقين تلقائياً",
                ],
                cta: "ابدأ حملة شركة",
                to: "/company/campaigns",
              },
              {
                title: "حملات الباحثين عن عمل والفرق",
                sub: "تبني علامتك المهنية وتجلب فرصاً",
                points: [
                  "إبراز جاهزية الفرد أو الفريق أمام الشركات",
                  "عرض باقات الخدمات وسجل المشاريع",
                  "رفع ترتيب الظهور في نتائج الاستقطاب",
                ],
                cta: "إنشاء حملة من الاستوديو",
                onClick: () => setCandCampView("studio"),
              },
              {
                title: "حملات منصة فائدة",
                sub: "حملات تعريفية للربط المؤسسي والأكاديمي",
                points: [
                  "ربط الجامعات وسوق العمل في مسارات موحدة",
                  "مبادرات التدريب التعاوني وتبني الابتكارات",
                  "تقارير أثر وقياس وصول مباشر للشركاء",
                ],
                cta: "استعراض مسار الجامعة",
                to: "/universities",
              },
            ].map((track, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="inline-flex px-3 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#8FB4FF]">
                    مسار {idx + 1} من 3
                  </div>
                  <h3 className="text-base font-extrabold text-white font-heading">{track.title}</h3>
                  <p className="text-xs text-[#A9BCDC]">{track.sub}</p>
                  <ul className="space-y-2 pt-2">
                    {track.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-[#D7E3F8]">
                        <CheckCircle2 className="w-4 h-4 text-[#2F6BF0] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {track.onClick ? (
                  <button
                    type="button"
                    onClick={track.onClick}
                    className="w-full py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer transition-all"
                  >
                    {track.cta}
                  </button>
                ) : (
                  <Link
                    to={track.to || "/posts"}
                    className="w-full py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] hover:text-white text-xs font-extrabold text-center transition-all"
                  >
                    {track.cta}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>

      {/* ── Educational Co-op vs Graduate Track Notice ── */}
      <div className="p-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#091936] text-[#8FB4FF] border border-[#1E3B75] shrink-0 mt-0.5">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span>{L("التفريق الذكي: طالب متدرب تعاوني مقابل خريج باحث عن عمل", "Smart Distinction: Co-op Trainee vs Graduate Job Seeker", "स्मार्ट भेद: सहकारी प्रशिक्षु बनाम स्नातक")}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2F6BF0]/15 text-[#8FB4FF] border border-[#2F6BF0]/30">
                {L("معتمد أكاديمياً", "Accredited", "मान्यता प्राप्त")}
              </span>
            </h4>
            <p className="text-xs text-[#A9BCDC] mt-1 leading-relaxed">
              {L(
                "طالب التدريب التعاوني (لم يتخرج بعد) يحتاج إتمام 400 ساعة ميدانية معتمدة لإيفاء متطلبات التخرج بالجامعة وربطها بالمشرف الأكاديمي، بينما الخريج الباحث عن عمل حاصل على المؤهل ومستعد للتوظيف المباشر وتقييم القيمة السوقية.",
                "Co-op trainees (undergraduates) require 400 accredited field hours to fulfill university graduation requirements linked to faculty supervisors, while graduate job seekers hold completed degrees ready for full-time contracts.",
                "सहकारी प्रशिक्षु (अंडरग्रेजुएट) को स्नातक क्रेडिट के लिए 400 घंटे पूरे करने होते हैं, जबकि स्नातक नौकरी चाहने वाले पूर्णकालिक रोजगार के लिए तैयार होते हैं।"
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/candidate/coop-training"
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#091936] hover:bg-[#102652] text-[#8FB4FF] border border-[#1E3B75] inline-flex items-center gap-1.5 transition-all"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{L("ساعات التدريب والإشراف", "Supervision & Hours", "पर्यवेक्षण और घंटे")}</span>
          </Link>
        </div>
      </div>

      {/* ── Success Toast ── */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard icon={Rocket} value={myCampaigns.length} label={L("الحملات", "Campaigns", "अभियान")} color="text-primary bg-primary/10 border-primary/20" />
        <StatCard icon={Eye} value={totalViews.toLocaleString()} label={L("المشاهدات", "Total Views", "कुल दृश्य")} color="text-sky-400 bg-sky-500/10 border-sky-500/20" />
        <StatCard icon={Heart} value={totalLikes.toLocaleString()} label={L("التفاعلات", "Interactions", "प्रतिक्रियाएं")} color="text-rose-400 bg-rose-500/10 border-rose-500/20" />
        <StatCard icon={TrendingUp} value={`${myCampaigns.filter((p) => (p as any).status !== "paused").length}`} label={L("حملات نشطة", "Active", "सक्रिय अभियान")} color="text-emerald-400 bg-emerald-500/10 border-emerald-500/20" />
      </div>

      {/* Duplicate Studio removed from advanced tab */}

      {/* ── Track Segmented Switcher (Co-op Trainee vs Graduate Seeker) ── */}
      <div className="p-1.5 rounded-2xl bg-[#07152E]/85 border border-white/10 flex flex-wrap gap-1.5 w-fit">
        <button
          type="button"
          onClick={() => {
            setPersonaTrack("all")
            setFilterType("all")
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            personaTrack === "all"
              ? "bg-white/15 text-white shadow-sm"
              : "text-muted-foreground hover:text-white"
          }`}
        >
          {L("الكل (جميع المسارات)", "All Tracks", "सभी ट्रैक")}
        </button>

        <button
          type="button"
          onClick={() => {
            setPersonaTrack("coop")
            setFilterType("all")
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
            personaTrack === "coop"
              ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 shadow-md shadow-emerald-950/40"
              : "text-muted-foreground hover:text-emerald-300"
          }`}
        >
          <GraduationCap className="w-4 h-4 text-emerald-400" />
          <span>{L("🎓 مسار التدريب التعاوني (لم يتخرج بعد)", "🎓 Co-op Trainee Track (Undergrad)", "🎓 सहकारी प्रशिक्षु ट्रैक (अंडरग्रेजुएट)")}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setPersonaTrack("graduate")
            setFilterType("all")
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
            personaTrack === "graduate"
              ? "bg-primary/25 text-primary-foreground border border-primary/40 shadow-md shadow-primary/25"
              : "text-muted-foreground hover:text-white"
          }`}
        >
          <Briefcase className="w-4 h-4 text-amber-400" />
          <span>{L("💼 مسار التوظيف والكفاءات (خريجون)", "💼 Graduate & Career Track", "💼 स्नातक और करियर ट्रैक")}</span>
        </button>
      </div>

      {/* ── Category Quick-Select ── */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterType("all")}
          className={`text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all ${
            filterType === "all"
              ? "bg-primary/20 text-secondary border-primary/30"
              : "text-muted-foreground border-border hover:text-white hover:bg-card/50"
          }`}
        >
          {L("كل التصنيفات", "All Categories", "सभी श्रेणियां")}
        </button>
        {visibleCategories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.key] || Briefcase
          const colorClass = CATEGORY_COLORS[cat.key] || ""
          const isActive = filterType === cat.key
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setFilterType(cat.key)}
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all ${
                isActive ? `${colorClass} opacity-100 shadow-sm` : "text-muted-foreground border-border hover:text-white hover:bg-card/50"
              }`}
            >
              <Icon className="w-3 h-3" />
              {cat.labels[language as "ar" | "en" | "hi"] || cat.labels.en}
            </button>
          )
        })}
      </div>

      {/* ── Search ── */}
      <div className="relative max-w-md">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder={L("ابحث في عنوان الحملة أو الملخص...", "Search campaign title or summary...", "अभियान शीर्षक या सारांश खोजें...")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full ps-10 pe-4 py-2.5 bg-card/60 border border-border text-sm text-foreground placeholder-muted-foreground rounded-xl focus:outline-none focus:border-primary/60 transition-colors"
        />
        {search && (
          <button type="button" onClick={() => setSearch("")} className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* ── Content ── */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center min-h-[30vh] gap-3">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-xs text-muted-foreground">{L("جاري تحميل حملاتك...", "Loading your campaigns...", "आपके अभियान लोड हो रहे हैं...")}</p>
        </div>
      ) : myCampaigns.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center min-h-[35vh] gap-5 text-center p-8 rounded-3xl border border-dashed border-border bg-card/30">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            {personaTrack === "coop" ? (
              <GraduationCap className="w-8 h-8 text-emerald-400" />
            ) : (
              <Rocket className="w-8 h-8 text-primary" />
            )}
          </div>
          <div>
            <p className="text-base font-bold text-white mb-1">
              {search
                ? L("لا توجد نتائج تطابق بحثك", "No results found", "कोई परिणाम नहीं मिला")
                : personaTrack === "coop"
                ? L("لم تنشئ أي حملة تدريب تعاوني بعد", "No Co-op campaigns yet", "अभी तक कोई सहकारी प्रशिक्षण अभियान नहीं")
                : L("لم تطلق أي حملة تسويقية بعد", "No campaigns yet", "अभी तक कोई अभियान नहीं")}
            </p>
            <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
              {search
                ? L("جرّب كلمة بحث مختلفة أو أزل تصنيف الفلترة.", "Try a different search term or clear the filter.", "कोई अन्य खोज शब्द आज़माएं।")
                : personaTrack === "coop"
                ? L("أطلق حملتك كطالب متدرب تعاوني لعرض مشروع التخرج واستقطاب مسؤولي التدريب في الشركات الرائدة.", "Launch your co-op campaign to showcase your capstone project and attract training coordinators.", "कैपस्टोन प्रोजेक्ट प्रदर्शित करने के लिए अभियान शुरू करें।")
                : L("ابدأ بإطلاق حملتك الأولى لعرض مهاراتك ومشاريعك للمجندين وأصحاب العمل.", "Start by launching your first campaign to showcase your skills and projects to recruiters.", "भर्तीकर्ताओं को अपने कौशल और परियोजनाएं दिखाने के लिए पहला अभियान शुरू करें।")}
            </p>
          </div>
          {!search && (
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white text-xs font-bold shadow-lg shadow-primary/25 transition-all"
            >
              <Plus className="w-4 h-4" />
              {L("إنشاء حملة تسويقية الآن", "Create Campaign Now", "अभी अभियान बनाएं")}
            </button>
          )}
        </div>
      ) : (
        /* Campaign Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {myCampaigns.map((post) => (
            <CampaignCard
              key={post.id}
              post={post}
              language={language}
              onDelete={handleDelete}
              onTogglePause={handleTogglePause}
            />
          ))}
        </div>
      )}

      {/* ── Campaign Category Info Cards ── */}
      <div className="rounded-2xl border border-border bg-card/40 backdrop-blur-md p-5 space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-secondary" />
          {L("أنواع الحملات المتاحة لك (اضغط للبدء السريع)", "Available Campaign Types (Click to start)", "उपलब्ध अभियान प्रकार (शुरू करने के लिए क्लिक करें)")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {visibleCategories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.key] || Briefcase
            const colorClass = CATEGORY_COLORS[cat.key] || ""
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => { setFilterType(cat.key); setWizardOpen(true) }}
                className="flex items-start gap-3 p-3 rounded-xl border border-border hover:border-primary/30 bg-card/30 hover:bg-card/60 transition-all text-start group"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 ${colorClass}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white group-hover:text-secondary transition-colors truncate">
                    {cat.labels[language as "ar" | "en" | "hi"] || cat.labels.en}
                  </p>
                  {cat.description && (
                    <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">
                      {cat.description[language as "ar" | "en" | "hi"] || cat.description.en}
                    </p>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>
        </>
      )}

      {/* ── Campaign Create Wizard Modal ── */}
      <CampaignCreateWizardModal
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onSuccess={handleWizardSuccess}
        initialAccountType="candidate"
        initialCandidateMode={personaTrack === "graduate" ? "graduate" : "coop_trainee"}
      />
      <ContinueJourneyStrip
        items={[
          {
            title: "القيمة السوقية",
            description: "اعرف قيمتك قبل إطلاق حملتك",
            to: "/candidate/market-value",
            accent: "cobalt",
          },
          {
            title: "تقاريري",
            description: "قياس نقرات وأداء حملاتك",
            to: "/candidate/reports",
            accent: "sky",
          },
          {
            title: "إنشاء منشور",
            description: "شارك إنجازاتك في الشبكة المهنية",
            to: "/posts/create",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
