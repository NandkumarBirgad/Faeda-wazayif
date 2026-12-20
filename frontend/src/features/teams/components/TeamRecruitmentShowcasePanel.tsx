import { useState } from "react"
import { Check, MessageSquare, Video, Users, Sparkles, CheckSquare, Square } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { ROUTES } from "@/config/routes"

interface ShowcaseMember {
  id: number | string
  name: string
  role: string
  skills?: string[]
  avatarUrl?: string | null
}

interface TeamRecruitmentShowcasePanelProps {
  teamId: number | string
  teamName: string
  specialization: string
  members: ShowcaseMember[]
  isRtl: boolean
}

export function TeamRecruitmentShowcasePanel({
  teamId,
  teamName,
  specialization,
  members,
  isRtl,
}: TeamRecruitmentShowcasePanelProps) {
  const navigate = useNavigate()
  const [selectedIds, setSelectedIds] = useState<Array<number | string>>(() =>
    members.length > 0 ? [members[0].id] : []
  )
  const [requestSentBanner, setRequestSentBanner] = useState<string | null>(null)

  const toggleMember = (id: number | string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const selectAll = () => {
    setSelectedIds(members.map((m) => m.id))
  }

  const triggerRecruit = (mode: "full" | "selected") => {
    const picked =
      mode === "full"
        ? members.map((m) => m.name)
        : members.filter((m) => selectedIds.includes(m.id)).map((m) => m.name)

    const label =
      mode === "full"
        ? isRtl
          ? `تم تجهيز طلب استقطاب الفريق كاملاً (${members.length} أعضاء) عبر بريد فائدة.`
          : `Prepared full squad recruitment offer (${members.length} members) via Faeda Mail.`
        : isRtl
        ? `تم تحديد ${picked.length} أعضاء (${picked.join("، ")}) لطلب الاستقطاب.`
        : `Prepared offer for ${picked.length} selected members (${picked.join(", ")}).`

    setRequestSentBanner(label)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left/Side Summary & Recruitment Controls (4 cols) */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
            <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
            {isRtl ? "ملخص الفريق للاستقطاب" : "Squad Recruitment Summary"}
          </h3>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between py-1.5 border-b border-[#1E3B75]/60">
              <span className="text-[#A9BCDC]">{isRtl ? "عدد الأعضاء" : "Members"}</span>
              <span className="font-bold text-white tabular-nums">{members.length || 3}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#1E3B75]/60">
              <span className="text-[#A9BCDC]">{isRtl ? "مجموع سنوات الخبرة" : "Combined Exp."}</span>
              <span className="font-bold text-white tabular-nums">{Math.max(members.length * 4, 12)}</span>
            </div>
            <div className="flex items-center justify-between py-1.5 border-b border-[#1E3B75]/60">
              <span className="text-[#A9BCDC]">{isRtl ? "مشاريع منفذة" : "Delivered Projects"}</span>
              <span className="font-bold text-white tabular-nums">20</span>
            </div>
            <div className="flex items-center justify-between py-1.5">
              <span className="text-[#A9BCDC]">{isRtl ? "نسبة نجاح المشاريع" : "Success Rate"}</span>
              <span className="font-bold text-[#8FB4FF] tabular-nums">95%</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
            <Sparkles className="w-4 h-4 text-[#8FB4FF]" />
            {isRtl ? "خيارات الاستقطاب" : "Hiring Options"}
          </h3>

          <button
            type="button"
            onClick={() => triggerRecruit("full")}
            className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-xs font-bold text-white transition-colors cursor-pointer"
          >
            {isRtl ? "استقطاب الفريق كاملاً" : "Recruit Entire Squad"}
          </button>

          <button
            type="button"
            onClick={() => triggerRecruit("selected")}
            disabled={selectedIds.length === 0}
            className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] py-2.5 text-xs font-bold text-[#D7E3F8] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {isRtl
              ? `استقطاب الأعضاء المحددين (${selectedIds.length})`
              : `Recruit Selected Members (${selectedIds.length})`}
          </button>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                navigate(
                  `${ROUTES.COMPANY.CHAT}?new=true&type=TEAM_RECRUITMENT&targetId=${teamId}&subject=${encodeURIComponent(
                    teamName
                  )}`
                )
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] py-2 text-[11px] font-bold text-white transition-colors cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span>{isRtl ? "راسل الفريق" : "Message"}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                navigate(
                  `/company/interviews?teamId=${teamId}&teamName=${encodeURIComponent(
                    teamName
                  )}`
                )
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] py-2 text-[11px] font-bold text-white transition-colors cursor-pointer"
            >
              <Video className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span>{isRtl ? "جدولة مقابلة" : "Interview"}</span>
            </button>
          </div>

          <p className="text-[11px] text-[#A9BCDC] leading-relaxed">
            {isRtl
              ? "حدّد الأعضاء من الهيكل، ثم أرسل عرض الاستقطاب مباشرة عبر بريد أو دردشة فائدة."
              : "Select members from the hierarchy card and send an official hiring request via Faeda."}
          </p>

          {requestSentBanner && (
            <div className="rounded-xl border border-[#2F6BF0]/40 bg-[#2F6BF0]/15 p-3 text-xs text-white font-semibold">
              {requestSentBanner}
            </div>
          )}
        </div>
      </div>

      {/* Right Interactive Hierarchy Selection Cards (8 cols) */}
      <div className="lg:col-span-8 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
              <Users className="w-4 h-4 text-[#8FB4FF]" />
              {isRtl ? "اختيار الأعضاء من هيكل الفريق" : "Interactive Squad Hierarchy Selection"}
            </h3>
            <p className="text-xs text-[#A9BCDC] mt-0.5">{specialization}</p>
          </div>
          <button
            type="button"
            onClick={selectAll}
            className="rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-3 py-1.5 text-xs font-bold text-[#8FB4FF] transition-colors cursor-pointer"
          >
            {isRtl ? "تحديد الجميع" : "Select All"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {members.map((member, idx) => {
            const isSelected = selectedIds.includes(member.id)
            return (
              <div
                key={member.id}
                onClick={() => toggleMember(member.id)}
                className={`rounded-2xl border p-4 transition-all cursor-pointer ${
                  idx === 0 ? "md:col-span-2" : ""
                } ${
                  isSelected
                    ? "border-[#2F6BF0] bg-[#091936] shadow-lg shadow-[#2F6BF0]/15"
                    : "border-[#1E3B75] bg-[#091936]/75 hover:border-[#2F6BF0]/60"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {member.avatarUrl ? (
                      <img
                        src={member.avatarUrl}
                        alt={member.name}
                        className="h-11 w-11 rounded-xl object-cover border border-[#1E3B75]"
                      />
                    ) : (
                      <div className="h-11 w-11 rounded-xl bg-[#2F6BF0] flex items-center justify-center font-black text-white">
                        {member.name.charAt(0)}
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-bold text-white">{member.name}</div>
                      <div className="text-xs font-medium text-[#8FB4FF]">{member.role}</div>
                    </div>
                  </div>

                  <span className="text-[#8FB4FF] pt-1">
                    {isSelected ? (
                      <CheckSquare className="w-5 h-5 text-[#2F6BF0]" />
                    ) : (
                      <Square className="w-5 h-5 text-[#4C6599]" />
                    )}
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-[#1E3B75]/60 space-y-2">
                  <div className="text-[11px] font-bold text-[#A9BCDC]">
                    {isRtl ? "المهام والمهارات:" : "Tasks & Capabilities:"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(member.skills && member.skills.length > 0
                      ? member.skills
                      : [member.role, isRtl ? "تنفيذ المشاريع" : "Execution"]
                    ).map((sk) => (
                      <span
                        key={sk}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#1E3B75] bg-[#0C1F44] px-2.5 py-1 text-[11px] font-semibold text-[#D7E3F8]"
                      >
                        <Check className="w-3 h-3 text-[#2F6BF0]" />
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
