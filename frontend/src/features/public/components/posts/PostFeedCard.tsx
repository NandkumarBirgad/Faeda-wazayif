import React, { useState } from "react"
import { motion } from "framer-motion"
import {
  CheckCircle2,
  Check,
  MoreHorizontal,
  GraduationCap,
  ShieldCheck,
  MessageSquare,
  Eye,
  Briefcase,
  Building2,
  Send,
  ThumbsUp,
  Repeat2,
  Share2,
  Bookmark,
  Users,
  Award,
} from "lucide-react"
import { Link } from "react-router-dom"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { useTranslation } from "@/i18n"
import { localizeCodeLabel } from "@/lib/domain-labels"
import toast from "react-hot-toast"
import type { PostArticle, PostComment, PostContributor } from "../../types/posts.types"
import { PostMediaCarousel } from "./PostMediaCarousel"
import { ContributorAttributionBadge } from "./ContributorAttributionBadge"

interface PostFeedCardProps {
  post: PostArticle
  isFollowed: boolean
  onToggleFollow: (username: string) => void
  onToggleLike: (postId: number) => void
  onAddComment: (postId: number, text: string) => void
  onOpenDossier: (post: PostArticle) => void
  onOpenCV: (post: PostArticle) => void
  onOpenApply: (post: PostArticle) => void
  onOpenShareModal: (post: PostArticle) => void
  onOpenCommentsModal: (post: PostArticle) => void
  onTagClick?: (tag: string) => void
  onOpenProfile?: (author: any) => void
  onViewContributor?: (contributor: PostContributor) => void
}

export const PostFeedCard: React.FC<PostFeedCardProps> = ({
  post,
  isFollowed,
  onToggleFollow,
  onToggleLike,
  onAddComment,
  onOpenDossier,
  onOpenCV,
  onOpenApply,
  onOpenShareModal,
  onOpenCommentsModal,
  onTagClick,
  onOpenProfile,
  onViewContributor,
}) => {
  const { tl } = useTrilingual()
  const { language } = useTranslation()
  const [isCommentsOpen, setIsCommentsOpen] = useState(false)
  const [commentText, setCommentText] = useState("")
  const [isSaved, setIsSaved] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const [coverFailed, setCoverFailed] = useState(false)

  const commentsList: PostComment[] = post.comments || []

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentText.trim()) return
    onAddComment(post.id, commentText.trim())
    setCommentText("")
  }

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.origin + `/posts/${post.id}`)
    toast.success(tl("تم نسخ رابط المنشور بنجاح!", "Post link copied!", "लिंक कॉपी हो गया!"))
  }

  const allTags = Array.from(new Set([...(post.tags || []), ...(post.hashtags || [])]))

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="p-6 sm:p-7 rounded-[28px] bg-gradient-to-br from-[#0c1626]/95 via-[#0b1424]/90 to-[#09121f]/95 border border-white/10 shadow-2xl backdrop-blur-2xl hover:border-emerald-500/35 transition-all space-y-4 group text-start"
    >
      {/* Team Achievement Header (Team Logo & Underlined Team Name on top, Member Name + Title below) */}
      {post.teamAttribution && (
        <div className="rounded-2xl border border-[#22C7F2]/25 bg-[#081326]/90 p-3.5 space-y-2.5">
          {/* Top Line: Team Logo + Team Name with Underline */}
          <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-white/15">
            <Link
              to={post.teamAttribution.teamId ? `/teams/${post.teamAttribution.teamId}` : "/teams"}
              className="inline-flex items-center gap-2.5 group/team min-w-0"
            >
              {post.teamAttribution.teamLogo ? (
                <img
                  src={post.teamAttribution.teamLogo}
                  alt={post.teamAttribution.teamName}
                  className="w-8 h-8 rounded-lg object-cover border border-[#22C7F2]/35 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-[#124BC9]/30 border border-[#22C7F2]/40 flex items-center justify-center text-[#22C7F2] shrink-0">
                  <Users className="w-4 h-4" />
                </div>
              )}
              <span className="text-sm font-extrabold text-white underline underline-offset-4 decoration-[#22C7F2]/80 group-hover/team:text-[#22C7F2] transition-colors truncate">
                {post.teamAttribution.teamName}
              </span>
            </Link>

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold whitespace-nowrap shrink-0">
              <Award className="w-3 h-3" />
              <span>{tl("إنجاز فريق", "Team Achievement", "टीम उपलब्धि")}</span>
            </span>
          </div>

          {/* Below: Member Name, Role, Published Post & Achievement */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap text-slate-200">
              <span className="font-extrabold text-white">
                {post.teamAttribution.memberName || post.author.name}
              </span>
              <span className="text-slate-400">•</span>
              <span className="font-bold text-[#22C7F2]">
                {localizeCodeLabel(post.teamAttribution.memberRole || post.author.title, language)}
              </span>
              <span className="text-slate-300">
                {tl("نشر منشوراً وإنجازاً", "published a post and an achievement", "ने एक पोस्ट और उपलब्धि प्रकाशित की")}
              </span>
            </div>

            <span className="px-2 py-0.5 rounded-md bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-[10px] font-mono font-bold whitespace-nowrap">
              {localizeCodeLabel(post.teamAttribution.memberRole || post.author.title, language)}
            </span>
          </div>
        </div>
      )}

      {/* Post Header: Avatar, Name, Verified, Role, Time, Follow Button */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5 min-w-0">
          <div
            onClick={() => onOpenProfile?.(post.author)}
            className="relative shrink-0 cursor-pointer group/avatar"
          >
            {!avatarFailed && post.author.avatar ? (
              <img
                src={post.author.avatar}
                alt={post.author.name}
                onError={() => setAvatarFailed(true)}
                className="w-13 h-13 rounded-full object-cover ring-2 ring-emerald-500/30 border-2 border-white/10 shadow-md group-hover/avatar:ring-emerald-400 group-hover/avatar:scale-105 transition-all"
              />
            ) : (
              <div className="w-13 h-13 rounded-full bg-[#124BC9]/40 border border-[#2F6BF0]/50 flex items-center justify-center text-white font-black text-base shadow-md">
                {(post.author.name || "ف").charAt(0)}
              </div>
            )}
            <div className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#0c1626]" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                onClick={() => onOpenProfile?.(post.author)}
                className="font-bold text-white text-sm sm:text-base hover:text-emerald-400 cursor-pointer transition-colors"
              >
                {post.author.name}
              </span>
              {post.author.isVerified && (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              )}
              <span className="text-slate-500 text-xs mx-0.5">•</span>
              <span className="text-slate-400 text-xs font-mono">{post.readTime || "2h ago"}</span>
            </div>

            <p className="text-xs text-slate-300 truncate max-w-lg mt-0.5 font-medium">
              {localizeCodeLabel(post.author.title, language)}
            </p>

            {/* Author Bio Snippet if available */}
            {post.author.bio && (
              <p className="text-[11px] text-slate-400 truncate max-w-md mt-0.5 font-normal">
                {localizeCodeLabel(post.author.bio, language)}
              </p>
            )}

            {/* Role Badge Indicator */}
            {post.author.badge && (
              <span className="inline-block mt-1 text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                {localizeCodeLabel(post.author.badge, language)}
              </span>
            )}
          </div>
        </div>

        {/* Top-Right Actions: Follow Button & Menu */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onToggleFollow(post.author.username)}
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
            onClick={handleCopyLink}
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

          <div className="w-full h-2.5 rounded-full bg-background border border-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-secondary via-teal-400 to-emerald-400 rounded-full transition-all duration-700 shadow-md shadow-secondary/40"
              style={{ width: `${(post.coopDetails.completedHours / post.coopDetails.totalHours) * 100}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="text-muted-foreground">{tl("المشرف الأكاديمي:", "Faculty Doctor:", "पर्यवेक्षक:")}</span>
              <span className="font-bold text-white">{post.coopDetails.supervisorName}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/chat?conversationId=5"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all shadow-md transform hover:scale-[1.02]"
              >
                <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                <span>{tl("تواصل مع المشرف والطالب (الشات)", "Chat with Supervisor", "चैट करें")}</span>
              </Link>

              <button
                type="button"
                onClick={() => onOpenDossier(post)}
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
              onClick={() => onOpenCV(post)}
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
            onClick={() => onOpenApply(post)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black shadow-lg shadow-emerald-500/25 transition-all transform hover:scale-[1.02]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{tl("تقديم فوري بضغطة زر (1-Click Apply)", "1-Click Apply", "1-क्लिक आवेदन")}</span>
          </button>
        </div>
      )}

      {/* ── CONTRIBUTOR ATTRIBUTION (e.g. Zaid - UI Designer from Creative Squad) ── */}
      {post.contributor && (
        <ContributorAttributionBadge
          contributor={post.contributor}
          onViewContributor={onViewContributor}
        />
      )}

      {/* ── MULTI-MEDIA CAROUSEL (Instagram-Style 2 to 5 slides) OR SINGLE COVER ── */}
      {post.mediaSlides && post.mediaSlides.length > 0 ? (
        <PostMediaCarousel slides={post.mediaSlides} postTitle={post.title} />
      ) : post.coverImage && !coverFailed ? (
        <div className="rounded-2xl overflow-hidden border border-[#1E3B75] max-h-96 relative group-hover:border-[#2F6BF0]/60 transition-colors shadow-lg">
          <img
            src={post.coverImage}
            alt={post.title}
            onError={() => setCoverFailed(true)}
            className="w-full h-full object-cover max-h-80 group-hover:scale-[1.01] transition-transform duration-500"
          />
        </div>
      ) : post.coverImage ? (
        <div className="rounded-2xl border border-[#1E3B75] bg-gradient-to-br from-[#0D2149] via-[#132E62] to-[#091936] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-[#8FB4FF] uppercase tracking-wide">
              {tl("معاينة المنشور المرفق", "Attached Showcase")}
            </span>
            <p className="text-sm font-extrabold text-white line-clamp-2">{post.title}</p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#2F6BF0]/25 border border-[#2F6BF0]/40 text-xs font-bold text-[#8FB4FF] shrink-0">
            {tl("مرفق مهني", "Portfolio")}
          </span>
        </div>
      ) : null}

      {/* ── CLICKABLE HASHTAGS & TOPIC PILLS ── */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {allTags.map((tag, idx) => {
            const cleanTag = tag.replace(/^#/, "")
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onTagClick?.(cleanTag)}
                className="text-[11px] font-mono font-medium text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-500/20 px-2.5 py-1 rounded-lg border border-emerald-500/20 transition-all cursor-pointer shadow-sm hover:scale-[1.02]"
              >
                #{cleanTag}
              </button>
            )
          })}
        </div>
      )}

      {/* ── SOCIAL ACTION BUTTONS BAR ── */}
      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
        <div className="flex items-center gap-1 sm:gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => onToggleLike(post.id)}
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

          <button
            type="button"
            onClick={() => setIsCommentsOpen(!isCommentsOpen)}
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

          <button
            type="button"
            onClick={() => {
              toast.success(tl("تم إعادة مشاركة المنشور في صفحتك المهنية!", "Reposted to your professional profile!", "पुनः पोस्ट किया गया!"))
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 font-bold transition-all"
          >
            <Repeat2 className="w-4 h-4" />
            <span>{post.sharesCount || 0}</span>
            <span className="hidden sm:inline">{tl("إعادة نشر", "Repost", "रीपोस्ट")}</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onOpenShareModal(post)}
            className="p-2 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
            title={tl("مشاركة", "Share", "शेयर")}
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setIsSaved(!isSaved)
              toast.success(
                !isSaved
                  ? tl("تم حفظ المنشور في مراجعك المهنية 🔖", "Post saved to your bookmarks 🔖", "सेव किया गया 🔖")
                  : tl("تمت إزالة المنشور من المحفوظات", "Removed from bookmarks", "हटा दिया गया")
              )
            }}
            className={`p-2 rounded-xl transition-colors ${
              isSaved
                ? "text-amber-400 bg-amber-500/10"
                : "text-slate-400 hover:text-amber-400 hover:bg-white/5"
            }`}
            title={tl("حفظ المنشور", "Save Post", "सेव करें")}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
        </div>
      </div>

      {/* ── EXPANDABLE IN-CARD COMMENTS SECTION ── */}
      {isCommentsOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="pt-3 border-t border-white/10 space-y-3"
        >
          {/* Quick Comment Input Form */}
          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={tl("اكتب تعليقاً مهنياً أو استفساراً...", "Write a professional comment...", "टिप्पणी लिखें...")}
              className="flex-1 px-4 py-2 rounded-xl bg-[#07152E]/85 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{tl("إرسال", "Send", "भेजें")}</span>
            </button>
          </form>

          {/* Existing Comments List */}
          {commentsList.length > 0 ? (
            <div className="space-y-2 pt-1 max-h-56 overflow-y-auto scrollbar-thin">
              {commentsList.map((comm) => (
                <div key={comm.id} className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-start gap-3 text-xs">
                  <img
                    src={comm.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop"}
                    alt={comm.author}
                    className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-white/10"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">{comm.author}</span>
                      <span className="text-[10px] text-muted-foreground">{comm.time}</span>
                    </div>
                    <p className="text-slate-300 mt-1 leading-relaxed">{comm.text}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-2 text-xs text-muted-foreground">
              {tl("كن أول من يعلق ويشارك في الحوار المهني ✨", "Be the first to comment ✨", "पहले टिप्पणी करें ✨")}
            </div>
          )}

          {/* Deep Discussion Button */}
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => onOpenCommentsModal(post)}
              className="text-xs text-secondary hover:underline font-bold"
            >
              {tl("فتح نافذة النقاش الكاملة والردود المتقدمة", "Open full discussion modal", "पूर्ण चर्चा खोलें")} →
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
