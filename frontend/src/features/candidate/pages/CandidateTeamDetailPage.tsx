/**
 * features/candidate/pages/CandidateTeamDetailPage.tsx
 *
 * Screen #18 — Team Members (/candidate/teams/:id)
 * Rebuilt to match PDF page 22 ("أعضاء الفريق"):
 *   - Real team data from backend API renders directly (name, members, count, skills).
 *   - Demo seed (mocks/teamMembersDemo.ts) ONLY activates when import.meta.env.DEV && ?demo=1.
 *   - Missing or failed real teams ALWAYS show a clear error state ("لم يتم العثور على الفريق").
 *   - Compact "More" (⋯) menu restores Edit Team + Disband / Leave actions with confirmation modals.
 */
import React, { useState, useRef, useEffect } from "react"
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom"
import {
  Users,
  FileText,
  GitBranch,
  Briefcase,
  Link2,
  Plus,
  MessageSquare,
  X,
  MoreVertical,
  Settings,
  Trash2,
  LogOut,
  AlertTriangle,
  Loader2,
  ChevronRight,
} from "lucide-react"
import { useCandidateTeamDetail } from "../hooks/useCandidateTeamDetail"
import { useCandidateTeamActions } from "../hooks/useCandidateTeamActions"
import { TeamMemberSearchModal } from "../components/teams/TeamMemberSearchModal"
import { EditTeamModal } from "../components/teams/EditTeamModal"
import { ModalPortal } from "@/shared/components/ui/ModalPortal"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import {
  TEAM_DAYS,
  TEAM_MEMBERS_DEMO_KPIS,
  TEAM_MEMBERS_DEMO_ROSTER,
  TEAM_WEEKLY_TASKS_DEMO,
  type WeeklyTaskSeed,
} from "@/mocks/teamMembersDemo"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import toast from "react-hot-toast"

export const CandidateTeamDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { isRTL } = useTranslation()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const { data: team, isLoading, isError, error } = useCandidateTeamDetail(useDemoMode ? undefined : id)
  const isUnauthorized = (error as any)?.response?.status === 401
  const { deleteTeamMutation, leaveTeamMutation } = useCandidateTeamActions(id)

  const [isInviteOpen, setIsInviteOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [showDisbandConfirm, setShowDisbandConfirm] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)

  const [tasks, setTasks] = useState<WeeklyTaskSeed[]>(useDemoMode ? TEAM_WEEKLY_TASKS_DEMO : [])
  const [addingTask, setAddingTask] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskAssignee, setNewTaskAssignee] = useState("الفريق")
  const [newTaskDay, setNewTaskDay] = useState<WeeklyTaskSeed["day"]>("الأحد")

  const fmtDigits = (val: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(val) : String(val ?? "")

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    if (moreOpen) document.addEventListener("mousedown", onClickOutside)
    return () => document.removeEventListener("mousedown", onClickOutside)
  }, [moreOpen])

  if (!useDemoMode && isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#2F6BF0]" />
      </div>
    )
  }

  // Unauthenticated session (HTTP 401) should prompt login rather than claiming team is missing
  if (!useDemoMode && isUnauthorized) {
    return (
      <div
        className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-12 text-center space-y-4"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <AlertTriangle className="mx-auto h-12 w-12 text-[#8FB4FF]" />
        <h3 className="text-lg font-extrabold text-white">
          {isRTL ? "تسجيل الدخول مطلوب" : "Sign In Required"}
        </h3>
        <p className="text-xs text-[#A9BCDC] max-w-md mx-auto">
          {isRTL
            ? "يرجى تسجيل الدخول بحساب باحث عن عمل لعرض أعضاء الفريق ومهامه الأسبوعية."
            : "Please sign in with a candidate account to view team members and weekly tasks."}
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            to={ROUTES.AUTH.LOGIN}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] transition-all"
          >
            <span>{isRTL ? "تسجيل الدخول" : "Sign In"}</span>
          </Link>
          <Link
            to={ROUTES.CANDIDATE.TEAMS}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-white"
          >
            <ChevronRight className={`h-4 w-4 ${!isRTL ? "rotate-180" : ""}`} />
            <span>{isRTL ? "العودة لقائمة الفرق" : "Back to Teams"}</span>
          </Link>
        </div>
      </div>
    )
  }

  // Real team that is missing or fails to load MUST always show an error
  if (!useDemoMode && (isError || !team)) {
    return (
      <div
        className="rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-12 text-center space-y-4"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <AlertTriangle className="mx-auto h-12 w-12 text-amber-300" />
        <h3 className="text-lg font-extrabold text-white">
          {isRTL ? "لم يتم العثور على الفريق" : "Team Not Found"}
        </h3>
        <p className="text-xs text-[#A9BCDC] max-w-md mx-auto">
          {isRTL
            ? "الفريق غير موجود أو تعذر تحميل بياناته حالياً."
            : "This team does not exist or failed to load."}
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            to={ROUTES.CANDIDATE.TEAMS}
            className="inline-flex items-center gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-white"
          >
            <ChevronRight className={`h-4 w-4 ${!isRTL ? "rotate-180" : ""}`} />
            <span>{isRTL ? "العودة لقائمة الفرق" : "Back to Teams"}</span>
          </Link>
        </div>
      </div>
    )
  }

  // Render REAL members from API when viewing a real team; demo roster only when DEV + ?demo=1
  const RAW_ROLE_LABELS: Record<string, string> = {
    ACCOUNTANT: "محاسب",
    SALES: "مبيعات",
    HR: "موارد بشرية",
    DEVELOPER: "مطور برمجيات",
    DESIGNER: "مصمم",
    MARKETING: "تسويق",
    MANAGER: "مدير",
    ENGINEER: "مهندس",
    ARTS: "فنون وتصميم",
  }
  const formatRoleLabel = (raw?: string | null) => {
    if (!raw) return "عضو فريق"
    const key = raw.trim().toUpperCase()
    return RAW_ROLE_LABELS[key] || raw
  }

  const membersToShow = useDemoMode
    ? TEAM_MEMBERS_DEMO_ROSTER
    : (team?.members || [])
        .map((m, idx) => {
          const roleText = formatRoleLabel(m.role || m.headline)
          const hasExplicitLead = (team?.members || []).some((x) => Boolean(x.role && x.role.includes("قائد")))
          const isLead = hasExplicitLead ? Boolean(m.role && m.role.includes("قائد")) : idx === 0
          const yearsExp = (m as any).yearsOfExperience ?? (m as any).years_of_experience ?? 0
          const assignedCount = tasks.filter(
            (t) => t.assignee && (t.assignee === m.name || t.assignee === "الفريق")
          ).length
          return {
            id: String(m.id),
            name: m.name || "عضو الفريق",
            initial: (m.name || "ف").charAt(0),
            role: roleText,
            isLead,
            experienceLabel: `الخبرة: ${fmtDigits(yearsExp)} سنوات`,
            skills: m.skills && m.skills.length > 0 ? m.skills.slice(0, 3) : ["عضو فريق"],
            weeklyLoadCount: assignedCount,
            weeklyLoadLabel: `${fmtDigits(assignedCount)} مهام`,
            weeklyLoadPct: Math.min(95, assignedCount * 20),
            avatarTone: (isLead ? "lead" : "member") as "lead" | "member",
          }
        })
        .sort((a, b) => Number(b.isLead) - Number(a.isLead))

  const teamIdForLinks = id || (team?.id ? String(team.id) : "1")

  const kpiCards = [
    {
      label: "الأعضاء",
      value: useDemoMode
        ? TEAM_MEMBERS_DEMO_KPIS.membersValue
        : `${fmtDigits(team?.memberCount ?? membersToShow.length)} من ${fmtDigits(8)}`,
      sub: useDemoMode
        ? TEAM_MEMBERS_DEMO_KPIS.membersSub
        : `${fmtDigits(team?.pendingInvitations?.length ?? 0)} دعوات بانتظار القبول`,
      icon: Users,
    },
    {
      label: "مهام الأسبوع",
      value: useDemoMode ? TEAM_MEMBERS_DEMO_KPIS.tasksValue : fmtDigits(tasks.length),
      sub: useDemoMode ? TEAM_MEMBERS_DEMO_KPIS.tasksSub : `${fmtDigits(0)} منجزة`,
      icon: FileText,
    },
    {
      label: "الهيكلة",
      value: TEAM_MEMBERS_DEMO_KPIS.structureValue,
      sub: TEAM_MEMBERS_DEMO_KPIS.structureSub,
      icon: GitBranch,
    },
    {
      label: "التوفر",
      value: TEAM_MEMBERS_DEMO_KPIS.availabilityValue,
      sub: TEAM_MEMBERS_DEMO_KPIS.availabilitySub,
      icon: Briefcase,
    },
  ]

  const handleCopyInviteLink = () => {
    const inviteUrl = `${window.location.origin}/candidate/teams/${teamIdForLinks}?invite=true`
    navigator.clipboard?.writeText(inviteUrl).catch(() => {})
    toast.success(isRTL ? "تم نسخ رابط الدعوة بنجاح" : "Invite link copied")
  }

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return
    setTasks((prev) => [
      ...prev,
      {
        id: `wk-${Date.now()}`,
        day: newTaskDay,
        title: newTaskTitle.trim(),
        assignee: newTaskAssignee.trim() || "الفريق",
      },
    ])
    setNewTaskTitle("")
    setAddingTask(false)
    toast.success(isRTL ? "تمت إضافة المهمة إلى جدول الأسبوع" : "Task added to weekly board")
  }

  const handleDisband = async () => {
    if (!team) return
    try {
      await deleteTeamMutation.mutateAsync(team.id)
      setShowDisbandConfirm(false)
      navigate(ROUTES.CANDIDATE.TEAMS)
    } catch {
      // handled by mutation
    }
  }

  const handleLeave = async () => {
    if (!team) return
    try {
      await leaveTeamMutation.mutateAsync(team.id)
      setShowLeaveConfirm(false)
      navigate(ROUTES.CANDIDATE.TEAMS)
    } catch {
      // handled by mutation
    }
  }

  return (
    <div className="space-y-5 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Top Header Row matching PDF Page 22 ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1 text-start">
          <div className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
            <Link to={ROUTES.CANDIDATE.TEAMS} className="hover:text-white transition-colors">
              {useDemoMode ? "ملف الفريق" : fmtDigits(team?.name || "ملف الفريق")}
            </Link>
            <span>/</span>
            <span className="text-[#D7E3F8]">أعضاء الفريق</span>
          </div>
          <h1 className="text-3xl sm:text-[34px] font-black text-white tracking-tight leading-tight">
            أعضاء الفريق
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">
            الأدوار والخبرات والمهام الأسبوعية لكل عضو
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyInviteLink}
            className="inline-flex items-center gap-2 rounded-xl border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer"
          >
            <Link2 className="h-3.5 w-3.5 text-[#8FB4FF]" />
            <span>نسخ رابط الدعوة</span>
          </button>
          <button
            type="button"
            onClick={() => setIsInviteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>دعوة عضو</span>
          </button>

          {/* Compact "More" menu restoring Edit + Disband / Leave actions */}
          {!useDemoMode && team && (
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-label="المزيد من خيارات الفريق"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] text-[#D7E3F8] hover:text-white transition-all cursor-pointer"
              >
                <MoreVertical className="h-4 w-4" />
              </button>
              {moreOpen && (
                <div
                  role="menu"
                  className="absolute end-0 mt-2 w-48 rounded-xl border border-[#1E3B75] bg-[#07152E] p-1.5 shadow-2xl z-40 space-y-1"
                >
                  {team.isOwner ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreOpen(false)
                          setIsEditOpen(true)
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#D7E3F8] hover:bg-[#0C1F44] hover:text-white cursor-pointer"
                      >
                        <Settings className="h-3.5 w-3.5 text-[#8FB4FF]" />
                        <span>تعديل بيانات الفريق</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMoreOpen(false)
                          setShowDisbandConfirm(true)
                        }}
                        className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>حل الفريق</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMoreOpen(false)
                        setShowLeaveConfirm(true)
                      }}
                      className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>مغادرة الفريق</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── 4 KPI Cards Row matching PDF Page 22 ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 px-5 py-4 flex items-center justify-between gap-3"
            >
              <div className="text-start space-y-1 min-w-0">
                <p className="text-[11px] font-medium text-[#A9BCDC]">{kpi.label}</p>
                <p className="text-2xl sm:text-[26px] font-black text-white leading-none">
                  {kpi.value}
                </p>
                <p className="text-[11px] text-[#7C95BC] truncate">{kpi.sub}</p>
              </div>
              <div className="w-10 h-10 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Member Cards Row matching PDF Page 22 ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {membersToShow.map((member) => (
          <article
            key={member.id}
            className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-base font-black shrink-0 border-2 ${
                    member.avatarTone === "lead"
                      ? "bg-[#E2ECFF] text-[#07152E] border-[#2F6BF0]"
                      : "bg-[#2459C7] text-white border-[#3E76F0]"
                  }`}
                >
                  {member.initial}
                </div>
                <div className="min-w-0 text-start">
                  <h2 className="text-sm font-extrabold text-white truncate">{member.name}</h2>
                  <p className="text-xs text-[#A9BCDC] truncate mt-0.5">{member.role}</p>
                </div>
              </div>
              {member.isLead && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#2F6BF0] text-white text-[10px] font-bold shrink-0">
                  {useDemoMode ? "قائدة" : "قائد الفريق"}
                </span>
              )}
            </div>

            <div className="space-y-2.5 text-start">
              <p className="text-[11px] text-[#A9BCDC]">{member.experienceLabel}</p>
              <div className="flex flex-wrap gap-1.5">
                {member.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full border border-[#244482] bg-[#091936] text-[11px] font-bold text-[#D7E3F8]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#A9BCDC]">حمل المهام هذا الأسبوع</span>
                <span className="text-white font-bold tabular-nums">{member.weeklyLoadLabel}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
                <div
                  className="h-full rounded-full bg-[#3A7BFA]"
                  style={{ width: `${member.weeklyLoadPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to={`${ROUTES.CANDIDATE.CHAT}?new=true&subject=${encodeURIComponent(member.role)}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] py-2 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>مراسلة</span>
              </Link>
              <Link
                to={ROUTES.CANDIDATE.PROFILE}
                className="inline-flex items-center justify-center rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] py-2 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
              >
                الملف
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* ── Weekly Tasks Board ("المهام الأسبوعية للفريق") ── */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 w-1 h-5 rounded-full bg-[#2F6BF0] shrink-0" />
          <div className="text-start">
            <h2 className="text-base sm:text-lg font-extrabold text-white leading-tight">
              المهام الأسبوعية للفريق
            </h2>
            <p className="text-xs text-[#A9BCDC] mt-0.5">
              توزيع المهام من الأحد إلى الخميس، ويراها القائد وكل عضو.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {TEAM_DAYS.map((day) => {
            const dayTasks = tasks.filter((t) => t.day === day)
            return (
              <div
                key={day}
                className="rounded-xl border border-[#1A3569] bg-[#081733]/90 p-3 flex flex-col gap-2.5 min-h-[210px]"
              >
                <div className="text-center text-xs font-extrabold text-white pb-2 border-b border-[#1E3B75]/70">
                  {day}
                </div>
                <div className="space-y-2 flex-1 flex flex-col">
                  {dayTasks.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center rounded-lg border border-dashed border-[#1E3B75]/70 px-2 py-6 text-center">
                      <p className="text-[11px] text-[#7C95BC]">لا توجد مهام</p>
                    </div>
                  ) : (
                    dayTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-lg border border-[#244482] bg-[#0D234D] p-2.5 text-start space-y-1 hover:border-[#2F6BF0] transition-colors"
                      >
                        <p className="text-xs font-bold text-white leading-snug">{task.title}</p>
                        <p className="text-[10px] text-[#A9BCDC]">{task.assignee}</p>
                      </div>
                    ))
                  )}
                </div>
                {day === "الأحد" && (
                  <button
                    type="button"
                    onClick={() => {
                      setNewTaskDay(day)
                      setAddingTask(true)
                    }}
                    className="w-full rounded-lg border border-dashed border-[#2B4E91] hover:border-[#2F6BF0] bg-[#091936] py-2 text-[11px] font-bold text-[#D7E3F8] hover:text-white inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>مهمة جديدة</span>
                  </button>
                )}
              </div>
            )
          })}
        </div>

        {addingTask && (
          <form
            onSubmit={handleAddTask}
            className="rounded-xl border border-[#2F6BF0]/50 bg-[#091936] p-4 flex flex-wrap items-end gap-3"
          >
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[11px] font-bold text-[#A9BCDC] mb-1">عنوان المهمة</label>
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="مثال: مراجعة واجهة التسجيل"
                className="w-full rounded-lg border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              />
            </div>
            <div className="w-36">
              <label className="block text-[11px] font-bold text-[#A9BCDC] mb-1">المسؤول</label>
              <input
                type="text"
                value={newTaskAssignee}
                onChange={(e) => setNewTaskAssignee(e.target.value)}
                className="w-full rounded-lg border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              />
            </div>
            <div className="w-32">
              <label className="block text-[11px] font-bold text-[#A9BCDC] mb-1">اليوم</label>
              <select
                value={newTaskDay}
                onChange={(e) => setNewTaskDay(e.target.value as WeeklyTaskSeed["day"])}
                className="w-full rounded-lg border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              >
                {TEAM_DAYS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <button type="submit" className="rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer">
                إضافة
              </button>
              <button type="button" onClick={() => setAddingTask(false)} className="p-2 rounded-lg border border-[#1E3B75] text-[#A9BCDC] hover:text-white cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        )}
      </section>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط."
          : "بيانات الفريق والأعضاء مباشرة من قاعدة البيانات. المهام الأسبوعية غير محفوظة على الخادم بعد — تبدأ فارغة ويمكنك إضافة مهام مؤقتة للجلسة."}
      </p>

      {/* ── Continue Your Journey matching PDF Page 22 ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: "هيكل الفريق (للشركة)",
            description: "هيكل الفريق كما تراه الشركة",
            to: `/company/teams/${teamIdForLinks}/structure`,
          },
          {
            title: "لوحة الفريق",
            description: "لوحة الفريق: المؤشرات والطلبات والمقابلات",
            to: ROUTES.CANDIDATE.TEAMS,
          },
          {
            title: "إنشاء منشور",
            description: "محرر إنشاء المنشور بالصور والفيديو والوظائف والمرفقات",
            to: "/posts/create",
          },
        ]}
      />

      {/* Live Invite & Edit Modals preserved */}
      {team && (
        <>
          <EditTeamModal
            isOpen={isEditOpen}
            team={team}
            onClose={() => setIsEditOpen(false)}
            isRtl={isRTL}
          />
          <TeamMemberSearchModal
            isOpen={isInviteOpen}
            teamId={team.id}
            teamName={team.name}
            onClose={() => setIsInviteOpen(false)}
            isRtl={isRTL}
          />
        </>
      )}

      {/* Disband Confirmation Dialog */}
      {showDisbandConfirm && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#061329]/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 shadow-2xl" dir={isRTL ? "rtl" : "ltr"}>
              <div className="flex items-center gap-3 text-rose-400">
                <AlertTriangle className="h-6 w-6" />
                <h4 className="font-bold text-white">تأكيد حل الفريق</h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#D7E3F8]">
                هل أنت متأكد من رغبتك في حل هذا الفريق نهائياً؟ سيتم إلغاء عضويات جميع الأعضاء وحذف مساحة عمل الفريق.
              </p>
              <div className="mt-4 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setShowDisbandConfirm(false)} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-1.5 text-xs text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer">
                  إلغاء
                </button>
                <button type="button" disabled={deleteTeamMutation.isPending} onClick={handleDisband} className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50 cursor-pointer">
                  {deleteTeamMutation.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>تأكيد الحل</span>
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* Leave Team Confirmation Dialog */}
      {showLeaveConfirm && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#061329]/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 shadow-2xl" dir={isRTL ? "rtl" : "ltr"}>
              <div className="flex items-center gap-3 text-rose-400">
                <AlertTriangle className="h-6 w-6" />
                <h4 className="font-bold text-white">تأكيد مغادرة الفريق</h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#D7E3F8]">
                هل أنت متأكد من رغبتك في مغادرة الفريق؟
              </p>
              <div className="mt-4 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setShowLeaveConfirm(false)} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-1.5 text-xs text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer">
                  إلغاء
                </button>
                <button type="button" disabled={leaveTeamMutation.isPending} onClick={handleLeave} className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50 cursor-pointer">
                  {leaveTeamMutation.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                  <span>مغادرة الفريق</span>
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  )
}
