import React, { useState } from "react"
import { motion } from "framer-motion"
import {
  X,
  CheckCircle2,
  Briefcase,
  MessageSquare,
  Palette,
  Share2,
} from "lucide-react"
import { Link } from "react-router-dom"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import toast from "react-hot-toast"
import type { PostContributor } from "../../types/posts.types"

export interface CrossRoleProfileTarget {
  name: string
  title?: string
  role?: string
  avatar?: string
  accountType?: "university" | "company" | "candidate" | "team"
  isVerified?: boolean
  bio?: string
  location?: string
  department?: string
  organizationName?: string
  marketValuation?: string
  atsScore?: number
  coopProgress?: { completed: number; total: number }
  contributor?: PostContributor
  skills?: string[]
  postsCount?: number
  followersCount?: number
  followingCount?: number
}

interface CrossRoleProfileModalProps {
  target: CrossRoleProfileTarget
  onClose: () => void
}

export const CrossRoleProfileModal: React.FC<CrossRoleProfileModalProps> = ({
  target,
  onClose,
}) => {
  const { tl } = useTrilingual()
  const [isFollowing, setIsFollowing] = useState(false)

  const role = target.accountType || "company"

  const handleFollowToggle = () => {
    setIsFollowing((prev) => {
      const next = !prev
      toast.success(
        next
          ? tl(`أصبحت تتابع ${target.name} الآن! ⭐`, `Now following ${target.name}! ⭐`, `फॉलो किया गया! ⭐`)
          : tl(`تم إلغاء متابعة ${target.name}`, `Unfollowed ${target.name}`, `अनफॉलो किया गया`)
      )
      return next
    })
  }

  const handleCopyProfile = () => {
    navigator.clipboard?.writeText(window.location.href)
    toast.success(tl("تم نسخ رابط الملف المهني بنجاح!", "Profile link copied!", "लिंक कॉपी हो गया!"))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-3 sm:p-6 select-none overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ duration: 0.22 }}
        className="relative w-full max-w-2xl rounded-[32px] bg-gradient-to-br from-[#0c1626] via-[#09121f] to-[#070e1b] border border-white/15 shadow-2xl overflow-hidden text-start my-auto"
      >
        {/* Top Gradient Banner */}
        <div className="relative h-28 sm:h-36 w-full bg-gradient-to-r from-emerald-600 via-secondary to-indigo-700 overflow-hidden">
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px]" />
          <div className="absolute top-0 inset-x-0 h-1 bg-white/40" />

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 end-4 z-20 p-2 rounded-full bg-black/50 hover:bg-black/75 text-white backdrop-blur-md transition-all shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Content Body */}
        <div className="p-6 sm:p-8 pt-0 relative space-y-6">
          {/* Avatar & Header Row */}
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-14 sm:-mt-16">
            <div className="relative">
              <img
                src={target.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop"}
                alt={target.name}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover ring-4 ring-[#0c1626] border-2 border-white/20 shadow-2xl"
              />
              <div className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-[#0c1626] flex items-center justify-center shadow">
                <CheckCircle2 className="w-4 h-4 text-black" />
              </div>
            </div>

            {/* Follow / Connect & Share Actions */}
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={handleFollowToggle}
                className={`px-5 py-2 rounded-2xl text-xs font-bold transition-all shadow-md ${
                  isFollowing
                    ? "bg-white/10 text-white border border-white/20"
                    : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/25"
                }`}
              >
                {isFollowing ? tl("مُتابَع", "Following", "फॉलो कर रहे हैं") : `+ ${tl("متابعة", "Follow", "फॉलो")}`}
              </button>

              <Link
                to="/chat?conversationId=5"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-secondary/20 hover:bg-secondary/30 text-secondary border border-secondary/35 text-xs font-bold transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{tl("مراسلة (شات)", "Chat", "संदेश")}</span>
              </Link>

              <button
                type="button"
                onClick={handleCopyProfile}
                className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 transition-colors"
                title={tl("نسخ الرابط", "Copy Link", "कॉपी")}
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Identity & Bio */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl sm:text-2xl font-black text-white font-heading">
                {target.name}
              </h2>
              {target.isVerified && (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              )}
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                {role === "university"
                  ? tl("جامعة ومؤسسة أكاديمية", "Academic University", "विश्वविद्यालय")
                  : role === "company"
                  ? tl("منشأة وشركة معتمدة", "Enterprise Company", "कंपनी")
                  : role === "team"
                  ? tl("فريق متخصص • سبيشال كواد", "Specialized Squad", "टीम")
                  : tl("باحث عن عمل / طالب متدرب", "Candidate / Trainee", "उम्मीदवार")}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              {target.title || target.role || "Professional Member"}
            </p>

            {target.department && (
              <p className="text-xs text-slate-400 flex items-center gap-1">
                <span>📍 {target.location || "المملكة العربية السعودية"}</span>
                <span>•</span>
                <span>{target.department}</span>
              </p>
            )}

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed pt-1">
              {target.bio ||
                tl(
                  "عضو فعال في منظومة سيرة فائدة المهنية، يساهم في ربط مخرجات التعليم وسوق العمل عبر الابتكار الرقمي والتطوير المستمر.",
                  "Active contributor to FAEDA ecosystem, bridging education and industry through digital innovation.",
                  "फ़ायदा सिस्टम में सक्रिय योगदानकर्ता।"
                )}
            </p>
          </div>

          {/* Metrics / High Dwell Stats Bar */}
          <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[#07152E]/85 border border-white/5 text-center text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">{tl("المنشورات", "Posts", "पोस्ट")}</span>
              <span className="text-sm font-black text-white font-mono">{target.postsCount || 18}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">{tl("المتابعون", "Followers", "फॉलोअर्स")}</span>
              <span className="text-sm font-black text-emerald-400 font-mono">
                {(target.followersCount || 1420).toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">{tl("يتابع", "Following", "फॉलोइंग")}</span>
              <span className="text-sm font-black text-secondary font-mono">{target.followingCount || 248}</span>
            </div>
          </div>

          {/* Conditional Role Specializations */}
          {/* Candidate Market Valuation & Coop 400h Progress */}
          {role === "candidate" && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#181206] to-card border border-amber-500/30 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4" />
                  <span>{tl("جاهزية التوظيف والقيمة السوقية التقديرية", "Market Valuation Readiness", "बाजार मूल्यांकन")}</span>
                </span>
                <span className="font-mono font-bold text-emerald-400 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30">
                  ATS {target.atsScore || 96}%
                </span>
              </div>
              <p className="text-base font-black text-white font-mono">
                {target.marketValuation || "18,000 - 24,000 ر.س / شهرياً"}
              </p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                <span>{tl("ساعات التدريب التعاوني المعتمدة:", "Verified Co-op Hours:", "सहकारी घंटे:")}</span>
                <span className="font-mono font-bold text-secondary">310 / 400 ساعة (78%)</span>
              </div>
            </div>
          )}

          {/* Contributor Spotlight if Zaid / Team member */}
          {(target.contributor || target.name.includes("زيد") || role === "team") && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-[#0a221b] to-card border border-emerald-500/35 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                <Palette className="w-4 h-4" />
                <span>{tl("الفريق الإبداعي • زيد التميمي (UI/UX Designer)", "Creative Squad • Zaid Al-Tamimi", "रचनात्मक टीम")}</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {tl(
                  "المسؤول عن تصميم واجهات المستخدم وتجربة العميل المتناسقة مع معايير واجهات التطبيقات الرقمية غير الجافة.",
                  "Led the UI/UX design and interaction standards ensuring dynamic, non-dry customer engagement.",
                  "यूआई/यूएक्स डिज़ाइन और इंटरैक्शन का नेतृत्व।"
                )}
              </p>
              <div className="flex flex-wrap gap-1 pt-1">
                {["Figma", "Design System", "UI/UX", "Micro-interactions", "Next.js", "Tailwind"].map((s) => (
                  <span key={s} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-slate-300 font-mono">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Skills Badges */}
          {target.skills && target.skills.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                {tl("المهارات والتقنيات المعتمدة", "Verified Skills & Tech", "कौशल")}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {target.skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-xs font-medium text-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}
