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
  Heart,
  Star,
  Lightbulb,
  Mail,
} from "lucide-react"
import { Link } from "react-router-dom"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { useTranslation } from "@/i18n"
import { localizeCodeLabel } from "@/lib/domain-labels"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { getAvatarInitial } from "@/lib/utils"
import toast from "react-hot-toast"
import { postsService } from "../../services/posts.service"
import type { PostArticle, PostComment, PostContributor } from "../../types/posts.types"
import { PostMediaCarousel } from "./PostMediaCarousel"
import { ContributorAttributionBadge } from "./ContributorAttributionBadge"

/** Known stock/placeholder avatar URLs — show crisp PDF circular initial badges instead of mismatched stock portraits. */
const STOCK_FACE_RE = /faeda_sample_man|images\.unsplash\.com\/photo-|pravatar|randomuser/i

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
  const [pickedReaction, setPickedReaction] = useState<string | null>(null)

  const commentsList: PostComment[] = post.comments || []
  const fmt = (n: number | string) =>
    language === "ar" ? toArabicIndicDigits(String(n)) : String(n)

  const acctType = post.accountType || post.author.accountType || "candidate"
  const isOrgAuthor = acctType === "company" || acctType === "university" || Boolean(post.teamAttribution)
  const rawAvatar = post.author.avatar || ""
  const hideStockAvatar = STOCK_FACE_RE.test(rawAvatar)
  const showImageAvatar = Boolean(rawAvatar) && !avatarFailed && !hideStockAvatar
  const cleanContent = (post.content || "").replace(/^#{1,6}\s+/gm, "")

  const roleBadgeLabel =
    acctType === "company"
      ? tl("شركة", "Company", "कंपनी")
      : acctType === "university"
      ? tl("جامعة", "University", "विश्वविद्यालय")
      : post.teamAttribution
      ? tl("فريق", "Team", "टीम")
      : tl("عضو", "Member", "सदस्य")

  const profileBtnLabel =
    acctType === "company"
      ? tl("صفحة الشركة", "Company Page", "कंपनी पेज")
      : acctType === "university"
      ? tl("صفحة الجامعة", "University Page", "विश्वविद्यालय पेज")
      : post.teamAttribution
      ? tl("صفحة الفريق ومشاريعه", "Team Profile", "टीम प्रोफ़ाइल")
      : isFollowed
      ? tl("مُتابَع", "Following", "फॉलोइंग")
      : tl("متابعة", "Follow", "फॉलो")

  const fallbackLetter =
    acctType === "company"
      ? language === "ar" ? "ش" : "C"
      : acctType === "university"
      ? language === "ar" ? "ج" : "U"
      : post.teamAttribution
      ? language === "ar" ? "ف" : "T"
      : language === "ar" ? "ع" : "M"

  const initialGlyph = getAvatarInitial(post.author.name, language) || fallbackLetter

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

  const baseLikes = post.likes || 0
  const reactions = [
    { id: "helpful", label: tl("مفيد", "Helpful", "उपयोगी"), count: Math.max(0, baseLikes) + (pickedReaction === "helpful" ? 1 : 0), icon: ThumbsUp },
    { id: "support", label: tl("دعم", "Support", "समर्थन"), count: Math.floor(baseLikes / 2) + (pickedReaction === "support" ? 1 : 0), icon: Heart },
    { id: "great", label: tl("رائع", "Great", "शानदार"), count: Math.floor(baseLikes / 3) + (pickedReaction === "great" ? 1 : 0), icon: Star },
    { id: "inspiring", label: tl("ملهم", "Inspiring", "प्रेरक"), count: (post.sharesCount || 0) + (pickedReaction === "inspiring" ? 1 : 0), icon: Lightbulb },
  ]

  const metaLine = [
    post.category ? localizeCodeLabel(post.category, language) : null,
    post.readTime ? post.readTime : null,
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 sm:p-5 shadow-lg hover:border-[#2F6BF0]/70 transition-colors space-y-3.5 text-start min-w-0"
    >
      {/* Post Header — Matches PDF Page 18 */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onOpenProfile?.(post.author)}
            className="w-11 h-11 rounded-full bg-[#132C5C] border border-[#2F6BF0]/50 flex items-center justify-center text-white font-black text-base shrink-0 overflow-hidden cursor-pointer hover:border-[#2F6BF0] transition-colors"
            title={post.author.name}
          >
            {showImageAvatar ? (
              <img
                src={rawAvatar}
                alt={post.author.name}
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : acctType === "company" ? (
              <span className="text-sm font-black text-[#8FB4FF]">{initialGlyph}</span>
            ) : acctType === "university" ? (
              <span className="text-sm font-black text-[#8FB4FF]">{initialGlyph}</span>
            ) : (
              <span>{initialGlyph}</span>
            )}
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenProfile?.(post.author)}
                className="font-extrabold text-white text-sm hover:text-[#8FB4FF] cursor-pointer transition-colors truncate max-w-[220px]"
              >
                {post.author.name}
              </button>
              {post.author.isVerified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
              )}
              <span className="px-2 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF] whitespace-nowrap">
                {roleBadgeLabel}
              </span>
            </div>
            <div className="text-[11px] text-[#A9BCDC] mt-0.5 flex items-center gap-1.5 flex-wrap" dir="auto">
              <span className="truncate max-w-[260px]">
                {metaLine || localizeCodeLabel(post.author.title, language)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isOrgAuthor || post.teamAttribution ? (
            <button
              type="button"
              onClick={() => onOpenProfile?.(post.author)}
              className="px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              {profileBtnLabel}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onToggleFollow(post.author.username)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors border whitespace-nowrap cursor-pointer ${
                isFollowed
                  ? "bg-[#091936] text-[#A9BCDC] border-[#1E3B75]"
                  : "bg-[#2F6BF0]/15 text-[#8FB4FF] border-[#2F6BF0]/40 hover:bg-[#2F6BF0]/25"
              }`}
            >
              {isFollowed ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  {tl("مُتابَع", "Following", "फॉलोइंग")}
                </span>
              ) : (
                <span>+ {tl("متابعة", "Follow", "फॉलो")}</span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyLink}
            className="p-1.5 rounded-lg text-[#7C95BC] hover:text-white hover:bg-[#091936] transition-colors cursor-pointer"
            title={tl("نسخ رابط المنشور", "Copy Link", "लिंक कॉपी करें")}
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Team Attribution Banner (if applicable) */}
      {post.teamAttribution && (
        <div className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <Link
            to={post.teamAttribution.teamId ? `/teams/${post.teamAttribution.teamId}` : "/teams"}
            className="inline-flex items-center gap-2 min-w-0 hover:text-[#8FB4FF]"
          >
            <span className="w-7 h-7 rounded-full bg-[#132C5C] border border-[#2F6BF0]/40 flex items-center justify-center text-[11px] font-black text-[#8FB4FF] shrink-0">
              {getAvatarInitial(post.teamAttribution.memberName || post.author.name, language) || "ف"}
            </span>
            <span className="min-w-0">
              <span className="font-bold text-white block truncate">
                {post.teamAttribution.memberName || post.author.name}
              </span>
              <span className="text-[10px] text-[#A9BCDC] block truncate">
                {localizeCodeLabel(post.teamAttribution.memberRole || post.author.title, language)}
              </span>
            </span>
          </Link>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#132C5C] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF] shrink-0">
            <Award className="w-3 h-3" />
            {post.teamAttribution.teamName}
          </span>
        </div>
      )}

      {/* Post Body */}
      <div className="space-y-1.5">
        {post.title && post.title !== post.content && (
          <h2 className="text-sm sm:text-base font-extrabold text-white leading-snug">
            {post.title}
          </h2>
        )}
        <p className="text-xs sm:text-[13px] text-[#D7E3F8] leading-relaxed whitespace-pre-wrap">
          {cleanContent}
        </p>
      </div>

      {/* Co-op 400h Artifact */}
      {post.coopDetails && (
        <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#2F6BF0]/20 text-[#8FB4FF]">
                <GraduationCap className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-white">
                  {tl("سجل ساعات التدريب التعاوني (400 ساعة)", "Verified 400h Co-op Dossier", "400h प्रशिक्षण विवरण")}
                </div>
                <div className="text-[10px] text-[#A9BCDC]">
                  {post.coopDetails.universityName} · {post.coopDetails.hostCompanyName}
                </div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[11px] font-bold text-[#8FB4FF]" dir="ltr">
              {post.coopDetails.completedHours} / {post.coopDetails.totalHours}h
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[#061329] overflow-hidden">
            <div
              className="h-full bg-[#2F6BF0]"
              style={{ width: `${Math.min(100, (post.coopDetails.completedHours / Math.max(1, post.coopDetails.totalHours)) * 100)}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="text-[#A9BCDC] inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#8FB4FF]" />
              {post.coopDetails.supervisorName}
            </span>
            <button
              type="button"
              onClick={() => onOpenDossier(post)}
              className="px-3 py-1 rounded-lg bg-[#2F6BF0]/20 hover:bg-[#2F6BF0]/30 text-[#8FB4FF] border border-[#2F6BF0]/40 font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Eye className="w-3 h-3" />
              {tl("معاينة السجل", "View Dossier", "विवरण देखें")}
            </button>
          </div>
        </div>
      )}

      {/* Market Valuation Artifact */}
      {post.marketDetails && (
        <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-[#2F6BF0]/20 text-[#8FB4FF]">
              <Briefcase className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs font-bold text-white">{post.marketDetails.readiness}</div>
              <div className="text-[11px] text-[#8FB4FF] font-bold" dir="auto">
                {post.marketDetails.valuationRange} · ATS {post.marketDetails.atsScore}%
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenCV(post)}
            className="px-3 py-1.5 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Eye className="w-3 h-3" />
            {tl("عرض السيرة", "View CV", "सीवी देखें")}
          </button>
        </div>
      )}

      {/* Doctor Directive Artifact */}
      {post.doctorDetails && (
        <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-[#2F6BF0]/20 text-[#8FB4FF]">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <div className="text-xs font-bold text-white">{post.doctorDetails.facultySeal}</div>
              <div className="text-[10px] text-[#A9BCDC]">
                {post.doctorDetails.department} · {fmt(post.doctorDetails.supervisedStudentsCount)} {tl("طالب", "trainees", "छात्र")}
              </div>
            </div>
          </div>
          <Link
            to="/university/chat"
            className="px-3 py-1.5 rounded-lg bg-[#132C5C] border border-[#2F6BF0]/40 text-[#8FB4FF] hover:text-white text-[11px] font-bold inline-flex items-center gap-1"
          >
            <MessageSquare className="w-3 h-3" />
            {tl("تواصل", "Contact", "संपर्क")}
          </Link>
        </div>
      )}

      {/* Company Group Job Artifact — PDF p.18 Style */}
      {post.companyDetails && (
        <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="p-1.5 rounded-lg bg-[#2F6BF0]/20 text-[#8FB4FF] shrink-0">
              <Building2 className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">{post.companyDetails.jobRole}</div>
              <div className="text-[11px] text-[#A9BCDC] truncate">
                {post.companyDetails.placementType} · {post.companyDetails.location}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenApply(post)}
            className="px-3.5 py-1.5 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Users className="w-3.5 h-3.5" />
            <span>{tl("تقدّم كفريق", "Apply as Team", "टीम आवेदन")}</span>
          </button>
        </div>
      )}

      {post.contributor && (
        <ContributorAttributionBadge
          contributor={post.contributor}
          onViewContributor={onViewContributor}
        />
      )}

      {/* Media Carousel / Cover Image */}
      {post.mediaSlides && post.mediaSlides.length > 0 ? (
        <PostMediaCarousel slides={post.mediaSlides} postTitle={post.title} />
      ) : post.coverImage && !coverFailed ? (
        <div className="rounded-xl overflow-hidden border border-[#1E3B75] bg-[#091936]">
          <img
            src={post.coverImage}
            alt={post.title}
            onError={() => setCoverFailed(true)}
            className="w-full max-h-72 object-cover"
          />
        </div>
      ) : null}

      {/* Hashtag Chips — Midnight Navy Cobalt Style */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {allTags.slice(0, 6).map((tag, idx) => {
            const cleanTag = tag.replace(/^#/, "")
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onTagClick?.(cleanTag)}
                className="text-[10px] font-bold text-[#8FB4FF] hover:text-white bg-[#091936] hover:bg-[#132C5C] px-2.5 py-0.5 rounded-full border border-[#1E3B75] transition-colors cursor-pointer"
              >
                {cleanTag}
              </button>
            )
          })}
        </div>
      )}

      {/* Reaction Summary Pills — Matches PDF Page 18 */}
      <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-[#1E3B75]/70">
        <div className="flex items-center flex-wrap gap-1.5">
          {reactions.map((rx) => {
            const Icon = rx.icon
            const active = pickedReaction === rx.id
            return (
              <button
                key={rx.id}
                type="button"
                onClick={() => {
                  setPickedReaction(active ? null : rx.id)
                  onToggleLike(post.id)
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2F6BF0]/25 border-[#2F6BF0] text-white"
                    : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:border-[#2F6BF0]/60 hover:text-white"
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{rx.label}</span>
                <span className="tabular-nums">{fmt(rx.count)}</span>
              </button>
            )
          })}
        </div>
        <span className="text-[10px] text-[#7C95BC] tabular-nums">
          {fmt(post.commentsCount || commentsList.length)} {tl("تعليقات", "comments", "टिप्पणियाँ")} · {fmt(post.sharesCount || 0)} {tl("إعادات نشر", "reposts", "रीपोस्ट")}
        </span>
      </div>

      {/* 5-Action Footer Bar — Matches PDF Page 18 */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 pt-1 text-[11px]">
        <button
          type="button"
          onClick={() => onToggleLike(post.id)}
          className={`flex items-center justify-center gap-1 py-2 rounded-xl border font-bold transition-colors cursor-pointer ${
            post.isLiked
              ? "bg-[#2F6BF0]/20 border-[#2F6BF0] text-[#8FB4FF]"
              : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
          }`}
        >
          <ThumbsUp className="w-3.5 h-3.5" />
          <span>{tl("تفاعل", "React", "प्रतिक्रिया")}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCommentsOpen(!isCommentsOpen)}
          className={`flex items-center justify-center gap-1 py-2 rounded-xl border font-bold transition-colors cursor-pointer ${
            isCommentsOpen
              ? "bg-[#2F6BF0]/20 border-[#2F6BF0] text-[#8FB4FF]"
              : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{tl("تعليق", "Comment", "टिप्पणी")}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            toast.success(tl("تمت إعادة مشاركة المنشور!", "Reposted to your feed!", "रीपोस्ट किया गया!"))
          }}
          className="flex items-center justify-center gap-1 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0] font-bold transition-colors cursor-pointer"
        >
          <Repeat2 className="w-3.5 h-3.5" />
          <span>{tl("إعادة نشر", "Repost", "रीपोस्ट")}</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenShareModal(post)}
          className="flex items-center justify-center gap-1 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0] font-bold transition-colors cursor-pointer"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>{tl("تواصل", "Contact", "संपर्क")}</span>
        </button>

        <button
          type="button"
          onClick={async () => {
            try {
              const res = await postsService.toggleSave(post.id)
              setIsSaved(Boolean(res?.isSaved))
              toast.success(
                res?.isSaved
                  ? tl("تم حفظ المنشور في المحفوظات", "Saved to bookmarks", "सेव किया गया")
                  : tl("تمت إزالة المنشور من المحفوظات", "Removed from bookmarks", "हटा दिया गया")
              )
            } catch (err: any) {
              if (err?.response?.status === 401) {
                toast.error(tl("سجّل الدخول لحفظ المنشورات.", "Sign in to save posts.", "पोस्ट सेव करने के लिए साइन इन करें।"))
              } else {
                setIsSaved((v) => !v)
              }
            }
          }}
          className={`flex items-center justify-center gap-1 py-2 rounded-xl border font-bold transition-colors cursor-pointer col-span-3 sm:col-span-1 ${
            isSaved
              ? "bg-[#2F6BF0]/20 border-[#2F6BF0] text-[#8FB4FF]"
              : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`} />
          <span>{tl("حفظ", "Save", "सेव")}</span>
        </button>
      </div>

      {/* Expandable Comments Section */}
      {isCommentsOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="pt-3 border-t border-[#1E3B75] space-y-3"
        >
          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={tl("اكتب تعليقاً مهنياً...", "Write a professional comment...", "टिप्पणी लिखें...")}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-white placeholder-[#7C95BC] text-xs focus:outline-none focus:border-[#2F6BF0]"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="px-3.5 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{tl("إرسال", "Send", "भेजें")}</span>
            </button>
          </form>

          {commentsList.length > 0 ? (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {commentsList.map((comm) => (
                <div key={comm.id} className="p-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-start gap-2.5 text-xs">
                  <span className="w-7 h-7 rounded-full bg-[#132C5C] border border-[#2F6BF0]/40 flex items-center justify-center text-[10px] font-black text-[#8FB4FF] shrink-0">
                    {getAvatarInitial(comm.author, language) || "ع"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white truncate">{comm.author}</span>
                      <span className="text-[10px] text-[#7C95BC] shrink-0">{comm.time}</span>
                    </div>
                    <p className="text-[#D7E3F8] mt-0.5 leading-relaxed">{comm.text}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-2 text-[11px] text-[#7C95BC]">
              {tl("كن أول من يعلق على هذا المنشور", "Be the first to comment", "पहले टिप्पणी करें")}
            </div>
          )}

          <div className="flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => onOpenCommentsModal(post)}
              className="text-[#8FB4FF] hover:text-white font-bold cursor-pointer"
            >
              {tl("فتح نافذة النقاش الكاملة", "Open full discussion", "पूर्ण चर्चा खोलें")} ←
            </button>
            <button
              type="button"
              onClick={() => onOpenShareModal(post)}
              className="inline-flex items-center gap-1 text-[#A9BCDC] hover:text-white cursor-pointer"
            >
              <Share2 className="w-3 h-3" />
              <span>{tl("مشاركة", "Share", "शेयर")}</span>
            </button>
          </div>
        </motion.div>
      )}
    </motion.article>
  )
}
