/**
 * features/teams/components/TeamPreview.tsx
 *
 * Sticky Desktop Preview panel for the selected team in the two-pane layout.
 * Fully localized for Arabic (RTL), English (LTR), and Hindi (LTR).
 */
import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Users, Layers, MapPin, Sparkles, CheckCircle2, ArrowLeft, ArrowRight, UserPlus } from "lucide-react"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { formatLocalizedNumber } from "@/lib/localization.utils"
import { useTeamDetail } from "../hooks/useTeams"
import toast from "react-hot-toast"
import type { Team } from "../types/team.types"

interface TeamPreviewProps {
  team: Team | null
}

function getAvatarGradient(_idStr: string): string {
  return "from-[#2F6BF0]/25 to-[#091936] border-[#2F6BF0]/45 text-white"
}

function getTeamInitials(name: string): string {
  const clean = name.trim().replace(/^(فريق|مجموعة|مختبر|استوديو)\s+/, "")
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return clean.substring(0, 2).toUpperCase()
}

export function TeamPreview({ team }: TeamPreviewProps) {
  const { t, language, isRTL } = useTranslation()
  const navigate = useNavigate()
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight
  const { team: teamDetail } = useTeamDetail(team?.id)
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([])

  useEffect(() => {
    setSelectedMemberIds([])
  }, [team?.id])

  const members = teamDetail?.members || []
  const toggleMember = (memberId: string) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    )
  }

  const handleRecruitSelected = () => {
    if (!team) return
    const targetCount = selectedMemberIds.length > 0 ? selectedMemberIds.length : team.memberCount
    toast.success(
      language === "en"
        ? `Opening recruitment outreach for ${targetCount} selected member(s) from ${team.name}`
        : `تم تجهيز طلب استقطاب ${targetCount} عضو/أعضاء من فريق ${team.name}`
    )
    navigate(ROUTES.TEAMS.DETAIL(team.id))
  }

  if (!team) {
    return (
      <GlassCard className="p-8 bg-card/40 border-white/10 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-muted-foreground mx-auto">
          <Users className="w-7 h-7 opacity-50" />
        </div>
        <p className="text-base font-bold text-white">{t("teams.preview.title")}</p>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {t("teams.preview.selectPrompt")}
        </p>
      </GlassCard>
    )
  }

  const gradientStyle = getAvatarGradient(team.id)
  const initials = getTeamInitials(team.name)

  return (
    <GlassCard className="p-6 bg-card/70 backdrop-blur-xl border-primary/30 shadow-2xl sticky top-28 text-start space-y-6 overflow-hidden">
      
      {/* Header Info */}
      <div className="flex items-start gap-4 pb-5 border-b border-white/10">
        {team.logoUrl ? (
          <img
            src={team.logoUrl}
            alt={team.name}
            className="w-16 h-16 rounded-2xl object-cover border border-white/10 shrink-0 bg-[#07152E]/85 shadow-md"
            onError={(e) => {
              ;(e.currentTarget as HTMLElement).style.display = "none"
            }}
          />
        ) : (
          <div
            className={`w-16 h-16 rounded-2xl bg-gradient-to-br border flex items-center justify-center font-bold text-xl font-heading shrink-0 shadow-inner ${gradientStyle}`}
          >
            {initials}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold font-mono mb-1">
            <Users className="w-3 h-3" />
            <span>{t("teams.list.memberCount", { count: formatLocalizedNumber(team.memberCount, language) })}</span>
          </span>

          <h3 className="text-xl font-extrabold font-heading text-white truncate mb-1">
            {team.name}
          </h3>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 text-white/80">
              <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>{team.location}</span>
            </span>
            {team.isRemote && (
              <span className="before:content-['•'] before:me-2 before:text-white/20 text-cyan-400 font-semibold">
                {language === "en" ? "Remote" : language === "hi" ? "रिमोट" : "عن بعد"}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {team.about && (
        <div className="space-y-1">
          <span className="text-[11px] font-mono text-muted-foreground uppercase tracking-wider block">
            {language === "en" ? "About Team" : language === "hi" ? "टीम के बारे में" : "نبذة عن الفريق"}
          </span>
          <p className="text-xs sm:text-sm text-white/90 leading-relaxed line-clamp-4">
            {team.about}
          </p>
        </div>
      )}

      {/* Track & Program */}
      {(team.generalProgram || team.semiSpecialProgram) && (
        <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
            <Layers className="w-4 h-4 text-primary" />
            <span>{t("teams.preview.trackTitle")}</span>
          </div>
          <p className="text-xs text-muted-foreground leading-snug">
            {[team.generalProgram, team.semiSpecialProgram].filter(Boolean).join(" — ")}
          </p>
        </div>
      )}

      {/* Capability Breakdown List */}
      {team.capabilities.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-primary" />
              <span>{t("teams.preview.capabilitiesTitle")}</span>
            </span>
            <span className="text-[11px] font-mono text-primary font-bold">
              {formatLocalizedNumber(team.capabilities.length, language)}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {team.capabilities.map((cap) => (
              <span
                key={cap}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>{cap}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Selectable Team Members (Image 10 Recruitment Interaction) */}
      {members.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#2F6BF0]" />
              <span>{language === "en" ? "Select Members to Recruit" : "اختر الأعضاء للاستقطاب"}</span>
            </span>
            {selectedMemberIds.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#2F6BF0] text-white text-[10px] font-bold">
                {selectedMemberIds.length} {language === "en" ? "selected" : "محدّد"}
              </span>
            )}
          </div>
          <div className="space-y-2 max-h-44 overflow-y-auto pe-1">
            {members.map((member) => {
              const checked = selectedMemberIds.includes(member.id)
              return (
                <label
                  key={member.id}
                  className={`flex items-center justify-between gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? "bg-[#2F6BF0]/15 border-[#2F6BF0]"
                      : "bg-[#091936] border-[#1E3B75] hover:border-[#2F6BF0]/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMember(member.id)}
                      className="rounded border-[#1E3B75] accent-[#2F6BF0] cursor-pointer"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{member.name}</p>
                      <p className="text-[10px] text-[#A9BCDC] truncate">{member.role}</p>
                    </div>
                  </div>
                </label>
              )
            })}
          </div>
        </div>
      )}

      {/* Achievements */}
      {team.achievements && (
        <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] text-xs font-semibold">
          {team.achievements}
        </div>
      )}

      {/* Primary Action Buttons */}
      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Button
          type="button"
          onClick={handleRecruitSelected}
          size="lg"
          className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>
            {selectedMemberIds.length > 0
              ? (language === "en" ? `Recruit (${selectedMemberIds.length})` : `استقطاب المحدّدين (${selectedMemberIds.length})`)
              : (language === "en" ? "Recruit Team" : "استقطاب الفريق")}
          </span>
        </Button>

        <Link to={ROUTES.TEAMS.DETAIL(team.id)} className="block w-full">
          <Button
            size="lg"
            variant="outline"
            className="w-full rounded-xl border-[#1E3B75] bg-[#091936] hover:bg-[#112A5A] text-white font-bold text-xs gap-2"
          >
            <span>{t("teams.preview.viewFullProfile")}</span>
            <ArrowIcon className="w-4 h-4" />
          </Button>
        </Link>
      </div>

    </GlassCard>
  )
}
