import React from "react"
import { motion } from "framer-motion"
import {
  GraduationCap,
  Building2,
  Layers,
  Award,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Sparkles,
  Clock,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { ProfessionalActivityItem } from "../../types/posts.types"

interface ProfessionalActivityTimelineProps {
  activities: ProfessionalActivityItem[]
  onSelectActivity?: (activity: ProfessionalActivityItem) => void
}

export const ProfessionalActivityTimeline: React.FC<ProfessionalActivityTimelineProps> = ({
  activities,
  onSelectActivity,
}) => {
  const { tl, language, isRTL } = useTrilingual()

  const getTimelineIcon = (type: ProfessionalActivityItem["type"]) => {
    switch (type) {
      case "completed_project":
        return { icon: Layers, color: "text-cyan-400", bg: "bg-cyan-500/10 border-cyan-500/30" }
      case "completed_coop":
        return { icon: GraduationCap, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30" }
      case "added_qualification":
        return { icon: Award, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/30" }
      case "completed_certification":
        return { icon: ShieldCheck, color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/30" }
      case "started_position":
      case "joined_company":
        return { icon: Building2, color: "text-indigo-400", bg: "bg-indigo-500/10 border-indigo-500/30" }
      default:
        return { icon: Sparkles, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30" }
    }
  }

  return (
    <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#0c1626]/90 via-[#0b1424]/85 to-[#070e1b]/90 border border-white/10 shadow-2xl backdrop-blur-2xl text-start space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Calendar className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-white font-heading">
              {tl(
                "الجدول الزمني للأنشطة والمسارات المهنية",
                "Professional Activity & Career Timeline",
                "व्यावसायिक गतिविधि और करियर समयरेखा"
              )}
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {tl(
              "مسار زمني هيكلي يوثق الانتقالات المهنية، المشاريع المنجزة، والشهادات المعتمدة.",
              "Structured career development chronology linking verified employment, milestones, and projects.",
              "सत्यापित मील के पत्थरों और परियोजनाओं को जोड़ने वाला कालक्रम।"
            )}
          </p>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-white/5 border border-white/10 text-slate-300">
          {activities.length} {tl("إنجاز مسجل", "Milestones Tracked", "मील के पत्थर")}
        </span>
      </div>

      {/* Timeline Stream */}
      <div className="relative ms-4 sm:ms-8 ps-6 sm:ps-8 border-s-2 border-emerald-500/20 space-y-8">
        {activities.map((item, index) => {
          const { icon: Icon, color, bg } = getTimelineIcon(item.type)

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: isRTL ? 15 : -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative group cursor-pointer"
              onClick={() => onSelectActivity?.(item)}
            >
              {/* Timeline Node Point */}
              <div
                className={`absolute ${
                  isRTL ? "-right-[39px] sm:-right-[47px]" : "-left-[39px] sm:-left-[47px]"
                } top-1 w-9 h-9 rounded-2xl ${bg} border flex items-center justify-center shadow-lg transition-transform group-hover:scale-110`}
              >
                <Icon className={`w-4 h-4 ${color}`} />
              </div>

              {/* Timeline Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#07152E]/85 border border-white/8 hover:border-emerald-500/35 transition-all shadow-md group-hover:bg-black/55 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${bg} ${color}`}>
                    <span>
                      {language === "ar"
                        ? item.badgeLabel.ar
                        : language === "hi"
                        ? item.badgeLabel.hi || item.badgeLabel.en
                        : item.badgeLabel.en}
                    </span>
                  </span>

                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{item.dateFormatted || item.timestamp}</span>
                  </span>
                </div>

                {/* Milestone Title & Employee */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm hover:text-emerald-400 transition-colors">
                      {item.employeeName}
                    </span>
                    {item.isVerified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    <span className="text-slate-500">•</span>
                    <span className="text-xs text-secondary font-medium">{item.currentPosition}</span>
                  </div>

                  <div className="text-xs text-slate-300 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="font-bold text-slate-200">{item.companyName}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-emerald-400 font-medium">
                      {language === "ar"
                        ? item.statusText.ar
                        : language === "hi"
                        ? item.statusText.hi || item.statusText.en
                        : item.statusText.en}
                    </span>
                  </div>
                </div>

                {/* Narrative description */}
                {item.details?.description && (
                  <p className="text-xs text-slate-300 leading-relaxed pt-1">
                    {item.details.description}
                  </p>
                )}

                {/* Verification badge */}
                {item.details?.verifiedBy && (
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-1 font-mono">
                    <ShieldCheck className="w-3 h-3 text-emerald-400" />
                    <span>{item.details.verifiedBy}</span>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
