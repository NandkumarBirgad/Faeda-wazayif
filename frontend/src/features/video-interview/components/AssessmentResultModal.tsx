import { motion } from "framer-motion"
import {
  Trophy,
  TrendingUp,
  Award,
  ArrowRight,
  Share2,
  Sparkles,
  ShieldCheck,
} from "lucide-react"
import { Link } from "react-router-dom"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { VideoAssessmentResult } from "../types/video-interview.types"
import toast from "react-hot-toast"

interface AssessmentResultModalProps {
  result: VideoAssessmentResult
  onClose: () => void
}

export const AssessmentResultModal: React.FC<AssessmentResultModalProps> = ({
  result,
  onClose,
}) => {
  const { tl } = useTrilingual()

  const handleShareResult = () => {
    navigator.clipboard?.writeText(window.location.href)
    toast.success(
      tl(
        "تم نسخ بطاقة اعتماد المقابلة المهنية لمشاركتها مع جهات التوظيف!",
        "Interview badge link copied!",
        "लिंक कॉपी हो गया!"
      )
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-xl p-3 sm:p-6 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-lg rounded-[32px] bg-gradient-to-br from-[#0c1626] via-[#09121f] to-[#070e1b] border border-emerald-500/30 p-6 sm:p-8 shadow-2xl text-center space-y-6 my-auto"
      >
        {/* Celebration Header Icon */}
        <div className="relative mx-auto w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-xl shadow-emerald-500/25 flex items-center justify-center">
          <div className="w-full h-full bg-[#0c1626] rounded-3xl flex items-center justify-center">
            <Trophy className="w-10 h-10 text-emerald-400" />
          </div>
          <div className="absolute -top-1 -end-1 p-1 rounded-full bg-amber-400 text-black">
            <Sparkles className="w-4 h-4 fill-current" />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{tl("اعتماد رسمي من منظومة فائدة", "Verified FAEDA Assessment", "सत्यापित परिणाम")}</span>
          </span>

          <h2 className="text-2xl sm:text-3xl font-black text-white font-heading">
            {tl("تهانينا! اكتملت المقابلة والتقييم بنجاح", "Interview Assessment Completed!", "बधाई हो!")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            {result.candidateName} • {result.trackTitle}
          </p>
        </div>

        {/* Score & Market Valuation Impact Hero Card */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-[#0b1c28] to-card border border-emerald-500/35 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              {tl("الدرجة التخصصية الإجمالية", "Overall Score", "कुल स्कोर")}
            </span>
            <span className="text-2xl font-black text-emerald-400 font-mono">
              {result.overallScore}%
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-300 rounded-full transition-all duration-1000"
              style={{ width: `${result.overallScore}%` }}
            />
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-secondary" />
              <span>{tl("أثر التقييم على القيمة السوقية:", "Market Valuation Boost:", "मूल्यांकन वृद्धि:")}</span>
            </span>
            <span className="font-mono font-bold text-secondary text-sm">
              {result.marketValuationBoost}
            </span>
          </div>
        </div>

        {/* Sub-Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5 text-xs text-start">
          <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <span className="text-[10px] text-slate-400 block">{tl("وضوح الإلقاء والتواصل", "Clarity & Delivery", "स्पष्टता")}</span>
            <span className="text-sm font-bold text-white font-mono">{result.performanceMetrics.clarityAndDelivery}%</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <span className="text-[10px] text-slate-400 block">{tl("العمق التقني والمعرفي", "Technical Depth", "तकनीकी गहराई")}</span>
            <span className="text-sm font-bold text-cyan-400 font-mono">{result.performanceMetrics.technicalDepth}%</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <span className="text-[10px] text-slate-400 block">{tl("التوافق الثقافي المؤسسي", "Cultural Fit", "सांस्कृतिक संरेखण")}</span>
            <span className="text-sm font-bold text-emerald-400 font-mono">{result.performanceMetrics.culturalAlignment}%</span>
          </div>

          <div className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-1">
            <span className="text-[10px] text-slate-400 block">{tl("جاهزية أنظمة ATS", "ATS Readiness", "एटीएस स्कोर")}</span>
            <span className="text-sm font-bold text-secondary font-mono">{result.performanceMetrics.atsReadiness}%</span>
          </div>
        </div>

        {/* Verified Badge Pill */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-2.5 text-xs font-bold text-amber-300 text-start">
          <Award className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{result.verifiedBadge}</span>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
          <Link
            to="/candidate/market-value"
            onClick={onClose}
            className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 transition-all"
          >
            <span>{tl("عرض القيمة السوقية المحدثة", "View Market Valuation", "मूल्यांकन देखें")}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>

          <button
            type="button"
            onClick={handleShareResult}
            className="w-full sm:w-auto py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 border border-white/15 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>{tl("مشاركة النتيجة", "Share", "शेयर")}</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
