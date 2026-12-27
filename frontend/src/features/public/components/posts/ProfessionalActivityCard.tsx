import React from "react"
import { motion } from "framer-motion"
import {
  Briefcase,
  Building2,
  CheckCircle2,
  GraduationCap,
  Award,
  ShieldCheck,
  Sparkles,
  Share2,
  ThumbsUp,
  Clock,
  Layers,
  ChevronRight,
  ChevronLeft,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { ProfessionalActivityItem } from "../../types/posts.types"
import toast from "react-hot-toast"

interface ProfessionalActivityCardProps {
  activity: ProfessionalActivityItem
  onViewProfile?: (activity: ProfessionalActivityItem) => void
  onEndorse?: (activity: ProfessionalActivityItem) => void
}

export const ProfessionalActivityCard: React.FC<ProfessionalActivityCardProps> = ({
  activity,
  onViewProfile,
  onEndorse,
}) => {
  const { tl, language, isRTL } = useTrilingual()
  const [endorsed, setEndorsed] = React.useState(false)
  const [endorseCount, setEndorseCount] = React.useState(18)

  const handleEndorseClick = () => {
    if (!endorsed) {
      setEndorsed(true)
      setEndorseCount((prev) => prev + 1)
      toast.success(
        tl(
          "تم تسجيل تهنئتك واعتماد الإنجاز المهني بنجاح!",
          "Milestone endorsed successfully!",
          "उपलब्धि का सफलतापूर्वक समर्थन किया गया!"
        )
      )
      onEndorse?.(activity)
    }
  }

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.origin + `/activity/${activity.id}`)
    toast.success(
      tl(
        "تم نسخ رابط الإنجاز المهني المعتمد!",
        "Verified career milestone link copied!",
        "लिंक कॉपी हो गया!"
      )
    )
  }

  // Activity type icon and color scheme
  const getActivityMeta = (type: ProfessionalActivityItem["type"]) => {
    switch (type) {
      case "completed_project":
        return {
          icon: Layers,
          colorClass: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30",
          tagBg: "from-cyan-500/20 to-blue-500/10",
        }
      case "completed_coop":
        return {
          icon: GraduationCap,
          colorClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
          tagBg: "from-emerald-500/20 to-teal-500/10",
        }
      case "added_qualification":
        return {
          icon: Award,
          colorClass: "text-amber-400 bg-amber-500/10 border-amber-500/30",
          tagBg: "from-amber-500/20 to-orange-500/10",
        }
      case "completed_certification":
        return {
          icon: ShieldCheck,
          colorClass: "text-purple-400 bg-purple-500/10 border-purple-500/30",
          tagBg: "from-purple-500/20 to-indigo-500/10",
        }
      case "started_position":
      case "joined_company":
        return {
          icon: Building2,
          colorClass: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
          tagBg: "from-indigo-500/20 to-blue-500/10",
        }
      case "professional_milestone":
      case "added_experience":
      default:
        return {
          icon: Sparkles,
          colorClass: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
          tagBg: "from-emerald-500/20 to-primary/10",
        }
    }
  }

  const meta = getActivityMeta(activity.type)
  const TypeIcon = meta.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c1626]/95 via-[#0b1424]/90 to-[#070e1b]/95 p-6 sm:p-7 shadow-2xl backdrop-blur-2xl hover:border-emerald-500/35 transition-all space-y-5 text-start relative overflow-hidden group"
    >
      {/* Top Ambient Glow subtle accent */}
      <div
        className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${meta.tagBg} opacity-80`}
      />

      {/* ── CARD HEADER: Activity Badge & Timestamp ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${meta.colorClass}`}
          >
            <TypeIcon className="w-3.5 h-3.5" />
            <span>
              {language === "ar"
                ? activity.badgeLabel.ar
                : language === "hi"
                ? activity.badgeLabel.hi || activity.badgeLabel.en
                : activity.badgeLabel.en}
            </span>
          </span>

          {activity.companyTier && (
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              <span>{activity.companyTier}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 text-slate-400 text-xs font-mono">
          <Clock className="w-3 h-3 text-slate-500" />
          <span>{activity.timestamp}</span>
        </div>
      </div>

      {/* ── STRUCTURED PROFESSIONAL DETAILS GRID ── */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/8 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* 1. Employee / Professional */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              {tl("الموظف / المهني", "Employee", "कर्मचारी")}
            </span>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                {activity.employeeName.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 font-bold text-white text-xs truncate">
                  <span>{activity.employeeName}</span>
                  {activity.isVerified && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 2. Current Position */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              {tl("المنصب الحالي", "Current Position", "वर्तमान पद")}
            </span>
            <div className="flex items-center gap-1.5 font-bold text-white">
              <Briefcase className="w-3.5 h-3.5 text-secondary shrink-0" />
              <span className="truncate">{activity.currentPosition}</span>
            </div>
          </div>

          {/* 3. Company / Organization */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              {tl("الشركة / المنشأة", "Company", "कंपनी")}
            </span>
            <div className="flex items-center gap-1.5 font-bold text-white">
              <Building2 className="w-3.5 h-3.5 text-primary shrink-0" />
              <span className="truncate">{activity.companyName}</span>
            </div>
          </div>

          {/* 4. Professional Status */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              {tl("حالة النشاط المهني", "Status", "स्थिति")}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span className="truncate">
                {language === "ar"
                  ? activity.statusText.ar
                  : language === "hi"
                  ? activity.statusText.hi || activity.statusText.en
                  : activity.statusText.en}
              </span>
            </span>
          </div>
        </div>

        {/* Narrative / Milestone description */}
        {activity.details?.description && (
          <p className="text-xs text-slate-300 leading-relaxed pt-2 border-t border-white/5">
            {activity.details.description}
          </p>
        )}

        {/* Skills or Project Tags */}
        {activity.details?.skills && activity.details.skills.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] font-mono text-slate-400 me-1">
              {tl("الكفاءات والتقنيات:", "Competencies:", "कौशल:")}
            </span>
            {activity.details.skills.map((skill, i) => (
              <span
                key={i}
                className="px-2 py-0.5 rounded-lg text-[10px] font-medium bg-white/5 text-slate-200 border border-white/10"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ── CARD FOOTER: Verification Seals & Institutional Actions ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-white/5 text-xs">
        {/* Verification seal */}
        <div className="flex items-center gap-2 text-slate-400 text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>
            {activity.details?.verifiedBy ||
              tl("معتمد عبر منظومة سيرة فائدة المهنية", "Verified by FAEDA Career Ecosystem", "सत्यापित रिकॉर्ड")}
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleEndorseClick}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              endorsed
                ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                : "bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border-white/10"
            }`}
            title={tl("تهنئة واعتماد الإنجاز", "Endorse Milestone", "समर्थन करें")}
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{tl("تهنئة واعتماد", "Endorse", "समर्थन")}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#07152E]/85 font-mono">
              {endorseCount}
            </span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition-colors"
            title={tl("نسخ رابط السجل المعتمد", "Copy Milestone Link", "लिंक कॉपी करें")}
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>

          {onViewProfile && (
            <button
              type="button"
              onClick={() => onViewProfile(activity)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary/20 hover:bg-primary/30 text-secondary border border-primary/30 text-xs font-bold transition-all"
            >
              <span>{tl("معاينة السجل", "View Profile", "प्रोफ़ाइल देखें")}</span>
              {isRTL ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            </button>
          )}
        </div>
      </div>
    </motion.div>
  )
}
