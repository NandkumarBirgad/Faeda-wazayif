import React from "react"
import { Palette, Sparkles, ArrowUpRight, CheckCircle2 } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { PostContributor } from "../../types/posts.types"

interface ContributorAttributionBadgeProps {
  contributor: PostContributor
  onViewContributor?: (contributor: PostContributor) => void
}

export const ContributorAttributionBadge: React.FC<ContributorAttributionBadgeProps> = ({
  contributor,
  onViewContributor,
}) => {
  const { tl } = useTrilingual()

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-card to-secondary/10 border border-emerald-500/25 shadow-lg backdrop-blur-md space-y-2 text-start">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            <Palette className="w-3.5 h-3.5" />
          </span>
          <span className="text-[11px] font-bold text-emerald-400 font-mono tracking-tight flex items-center gap-1">
            <span>{tl("مساهمة الفريق الإبداعي والتقني", "Team Contributor Spotlight", "टीम योगदानकर्ता")}</span>
            <Sparkles className="w-3 h-3 text-amber-400" />
          </span>
        </div>

        {onViewContributor && (
          <button
            type="button"
            onClick={() => onViewContributor(contributor)}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 hover:text-white transition-colors"
          >
            <span>{tl("عرض ملف المساهم", "View Contributor", "प्रोफ़ाइल देखें")}</span>
            <ArrowUpRight className="w-3 h-3 rtl:rotate-0 ltr:rotate-90" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <div className="relative shrink-0">
          {contributor.avatar ? (
            <img
              src={contributor.avatar}
              alt={contributor.name}
              className="w-11 h-11 rounded-xl object-cover border-2 border-emerald-500/40 shadow-md"
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white font-bold flex items-center justify-center text-sm shadow-md">
              {contributor.name.charAt(0)}
            </div>
          )}
          <div className="absolute -bottom-1 -end-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-card flex items-center justify-center">
            <CheckCircle2 className="w-2.5 h-2.5 text-black" />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-white text-xs sm:text-sm">
              {contributor.name}
            </span>
            <span className="text-slate-500 text-xs">•</span>
            <span className="text-xs text-emerald-400 font-bold">
              {contributor.role}
            </span>
          </div>

          <p className="text-[11px] text-slate-300 font-medium truncate mt-0.5">
            {contributor.department} • <span className="text-slate-400 font-normal">{contributor.field}</span>
          </p>
        </div>
      </div>

      {contributor.contributionSummary && (
        <p className="text-xs text-slate-300/90 leading-relaxed pt-1 border-t border-white/5 font-normal">
          {contributor.contributionSummary}
        </p>
      )}

      {contributor.skills && contributor.skills.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {contributor.skills.map((skill, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono font-medium text-slate-300"
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
