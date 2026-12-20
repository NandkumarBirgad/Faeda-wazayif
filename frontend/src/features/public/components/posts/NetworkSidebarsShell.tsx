import { useState } from "react"
import { Link } from "react-router-dom"
import { Briefcase, UserPlus, Check, Users, ArrowUpRight } from "lucide-react"
import { ROUTES } from "@/config/routes"

interface NetworkSidebarsShellProps {
  isRtl: boolean
}

export function NetworkSidebarsShell({ isRtl }: NetworkSidebarsShellProps) {
  const [inviteStatus, setInviteStatus] = useState<"pending" | "accepted" | "ignored">("pending")
  const [connectedIds, setConnectedIds] = useState<string[]>([])
  const [joinedTeams, setJoinedTeams] = useState<string[]>([])

  const toggleConnect = (id: string) => {
    setConnectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleJoinTeam = (id: string) => {
    setJoinedTeams((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  return (
    <div className="space-y-4">
      {/* Team-Friendly Opportunities (Screenshot #22) */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-[#8FB4FF]" />
            {isRtl ? "وظائف تقبل فريقاً" : "Team-Eligible Jobs"}
          </h3>
          <Link
            to={ROUTES.JOBS.LIST}
            className="text-[11px] font-semibold text-[#8FB4FF] hover:text-white inline-flex items-center gap-0.5"
          >
            <span>{isRtl ? "كل الوظائف" : "All"}</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>

        <div className="space-y-2">
          <Link
            to={ROUTES.JOBS.LIST}
            className="block rounded-xl border border-[#1E3B75] bg-[#091936] p-3 hover:border-[#2F6BF0] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">{isRtl ? "تطوير منصة مواقع" : "Web Platform Squad"}</span>
              <span className="rounded bg-[#2F6BF0]/20 px-2 py-0.5 text-[10px] font-bold text-[#8FB4FF]">
                {isRtl ? "3–5 أعضاء" : "3-5 devs"}
              </span>
            </div>
            <div className="text-[11px] text-[#A9BCDC] mt-0.5">{isRtl ? "شركة — قطاع التقنية" : "Enterprise Tech Partner"}</div>
          </Link>

          <Link
            to={ROUTES.JOBS.LIST}
            className="block rounded-xl border border-[#1E3B75] bg-[#091936] p-3 hover:border-[#2F6BF0] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">{isRtl ? "تصميم تجربة مستخدم" : "Product UI/UX Lead"}</span>
              <span className="rounded bg-[#0C1F44] border border-[#1E3B75] px-2 py-0.5 text-[10px] font-bold text-[#D7E3F8]">
                {isRtl ? "فريق أو فرد" : "Team / Solo"}
              </span>
            </div>
            <div className="text-[11px] text-[#A9BCDC] mt-0.5">{isRtl ? "شركة — التحول الرقمي" : "Digital Transformation Co."}</div>
          </Link>
        </div>
      </div>

      {/* Team / Company Invitations */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
        <h3 className="text-xs font-bold text-white">{isRtl ? "دعوات مباشرة" : "Direct Invitations"}</h3>
        {inviteStatus === "pending" ? (
          <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 space-y-2.5">
            <div className="text-xs font-bold text-white">
              {isRtl ? "شركة كبرى — دعوة تقديم للفريق" : "Tier-1 Employer Invitation"}
            </div>
            <p className="text-[11px] text-[#A9BCDC]">
              {isRtl ? "تدعو فريقك للتقدم لمشروع تطوير بوابة رقمية" : "Invites your squad to bid on portal engineering"}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setInviteStatus("accepted")}
                className="flex-1 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] py-1.5 text-[11px] font-bold text-white cursor-pointer"
              >
                {isRtl ? "قبول" : "Accept"}
              </button>
              <button
                type="button"
                onClick={() => setInviteStatus("ignored")}
                className="flex-1 rounded-lg border border-[#1E3B75] bg-[#0C1F44] py-1.5 text-[11px] font-semibold text-[#A9BCDC] hover:text-white cursor-pointer"
              >
                {isRtl ? "تجاهل" : "Dismiss"}
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 flex items-center justify-between text-xs text-[#D7E3F8]">
            <span>
              {inviteStatus === "accepted"
                ? isRtl ? "تم قبول الدعوة بنجاح" : "Invitation accepted"
                : isRtl ? "تم تجاهل الدعوة" : "Invitation dismissed"}
            </span>
            <button
              type="button"
              onClick={() => setInviteStatus("pending")}
              className="text-[11px] text-[#8FB4FF] hover:underline cursor-pointer"
            >
              {isRtl ? "تراجع" : "Undo"}
            </button>
          </div>
        )}
      </div>

      {/* People You May Know */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
        <h3 className="text-xs font-bold text-white">{isRtl ? "أشخاص قد تعرفهم" : "People You May Know"}</h3>
        <div className="space-y-2">
          {[
            { id: "p1", name: isRtl ? "مصمم تجربة مستخدم" : "UI/UX Specialist", role: isRtl ? "تصميم المنتجات" : "Product Design" },
            { id: "p2", name: isRtl ? "مطور أنظمة خلفية" : "Backend Architect", role: isRtl ? "واجهات API والأمان" : "API & Security" },
            { id: "p3", name: isRtl ? "كاتب محتوى مهني" : "Technical Writer", role: isRtl ? "استراتيجية المحتوى" : "Content Strategy" },
          ].map((person) => {
            const connected = connectedIds.includes(person.id)
            return (
              <div
                key={person.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{person.name}</div>
                  <div className="text-[10px] text-[#A9BCDC] truncate">{person.role}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleConnect(person.id)}
                  className={`shrink-0 inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    connected
                      ? "bg-[#2F6BF0] text-white"
                      : "border border-[#1E3B75] bg-[#0C1F44] text-[#8FB4FF] hover:border-[#2F6BF0]"
                  }`}
                >
                  {connected ? <Check className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                  <span>{connected ? (isRtl ? "متصل" : "Connected") : (isRtl ? "اتصال" : "Connect")}</span>
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* Suggested Teams */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#8FB4FF]" />
            {isRtl ? "فرق مقترحة" : "Suggested Teams"}
          </h3>
          <Link to={ROUTES.TEAMS.LIST} className="text-[11px] text-[#8FB4FF] hover:text-white">
            {isRtl ? "استعراض" : "Browse"}
          </Link>
        </div>
        <div className="space-y-2">
          {[
            { id: "t1", name: isRtl ? "فريق التصميم الرقمي" : "Digital Design Guild", members: isRtl ? "5 أعضاء" : "5 members" },
            { id: "t2", name: isRtl ? "فريق تحليل البيانات" : "Data Intelligence Squad", members: isRtl ? "6 أعضاء" : "6 members" },
          ].map((team) => {
            const joined = joinedTeams.includes(team.id)
            return (
              <div
                key={team.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{team.name}</div>
                  <div className="text-[10px] text-[#A9BCDC]">{team.members}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleJoinTeam(team.id)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    joined
                      ? "bg-[#2F6BF0] text-white"
                      : "border border-[#1E3B75] bg-[#0C1F44] text-[#8FB4FF] hover:border-[#2F6BF0]"
                  }`}
                >
                  {joined ? (isRtl ? "تم الطلب" : "Requested") : (isRtl ? "انضمام" : "Join")}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
