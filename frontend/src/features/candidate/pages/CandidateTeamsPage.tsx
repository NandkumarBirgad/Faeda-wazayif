/**
 * features/candidate/pages/CandidateTeamsPage.tsx
 *
 * Screen #20 — Team Dashboard (/candidate/teams)
 * Rebuilt to match PDF page 24 ("فريق فائدة — لوحة الفريق"):
 *   - Top perspective switcher: باحث عن عمل · فرد | فريق (active) | شركة
 *   - Hero banner card with team initial, name, completion ring, ملف الفريق + منشورات جديدة + تأسيس فريق
 *   - 4 KPI cards (زيارات الملف, طلبات استقطاب, تقديمات الفريق, مقابلات)
 *   - Right 8/12: استقطاب الفريق, تقديمات الفريق, مهام الأسبوع, أداء منشورات الفريق bar chart
 *   - Left 4/12: قيمة الفريق السوقية, الأعضاء
 *   - Preserved owned/joined team list & CreateTeamModal below so multi-team workflows remain 100% functional
 *   - Arabic-Indic digits everywhere in Arabic UI; demo seed strictly DEV && ?demo=1
 */
import React, { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import {
  User,
  Users,
  Building2,
  BarChart3,
  Search,
  Briefcase,
  Video,
  Plus,
  Loader2,
  Crown,
  Shield,
} from "lucide-react"
import { useCandidateTeams } from "../hooks/useCandidateTeams"
import { useCandidateTeamInvitations } from "../hooks/useCandidateTeamInvitations"
import { useCandidateTeamDetail } from "../hooks/useCandidateTeamDetail"
import { TeamCard } from "../components/teams/TeamCard"
import { TeamInvitationsCard } from "../components/teams/TeamInvitationsCard"
import { CreateTeamModal } from "../components/teams/CreateTeamModal"
import type { CandidateTeamSummary } from "../types/candidate.types"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ROUTES } from "@/config/routes"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { localizeCodeLabel } from "@/lib/domain-labels"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { TEAM_DASHBOARD_DEMO } from "@/mocks/teamDashboardDemo"

function TeamCompletionRing({ percentage, displayPct, label }: { percentage: number; displayPct: string; label: string }) {
  const safePct = Math.max(0, Math.min(100, percentage))
  const r = 30
  const circumference = 2 * Math.PI * r
  const offset = circumference - (safePct / 100) * circumference
  return (
    <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 76 76">
        <circle cx="38" cy="38" r={r} fill="none" stroke="#1E3B75" strokeWidth="5.5" />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="#2F6BF0"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-sm font-black text-white leading-none">{displayPct}</span>
        <span className="text-[9px] text-[#A9BCDC] mt-0.5 font-semibold">{label}</span>
      </div>
    </div>
  )
}

export const CandidateTeamsPage: React.FC = () => {
  const [searchParams] = useSearchParams()
  const { language, isRTL: isRtl, tl } = useTrilingual()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const { data: teamsData, isLoading: teamsLoading } = useCandidateTeams()
  const { data: invsData, isLoading: invsLoading } = useCandidateTeamInvitations()

  const ownedTeams = teamsData?.ownedTeams || []
  const joinedTeams = teamsData?.joinedTeams || []
  const allTeams: CandidateTeamSummary[] = [...ownedTeams, ...joinedTeams]
  const primaryTeam = allTeams[0]
  const primaryTeamId = primaryTeam?.id ?? 1

  const { data: primaryDetail } = useCandidateTeamDetail(useDemoMode ? undefined : primaryTeamId)

  const [activeTab, setActiveTab] = useState<"all" | "owned" | "joined">("all")
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const fmtDigits = (v: string | number | null | undefined) =>
    isRtl ? toArabicIndicDigits(v) : String(v ?? "")

  const pendingInvitations = invsData?.invitations || []
  const filteredTeams: CandidateTeamSummary[] =
    activeTab === "owned" ? ownedTeams : activeTab === "joined" ? joinedTeams : allTeams

  const realMembers = (primaryDetail?.members || []).map((m, idx) => ({
    id: String(m.id),
    initial: (m.name || (language === "ar" ? "ف" : "T")).charAt(0),
    name: m.name || tl("عضو فريق", "Team Member", "टीम सदस्य"),
    role: localizeCodeLabel(m.role || (m as any).headline, language),
    status: tl("متاح", "Available", "उपलब्ध"),
    available: idx < 3,
  }))

  const membersToShow = useDemoMode ? TEAM_DASHBOARD_DEMO.members : realMembers
  const kpiCards = [
    {
      label: tl("زيارات الملف", "Profile Views", "प्रोफ़ाइल विज़िट"),
      value: useDemoMode ? TEAM_DASHBOARD_DEMO.kpis.views : fmtDigits(0),
      sub: useDemoMode ? tl("هذا الأسبوع", "This week", "इस सप्ताह") : tl("غير متوفر حالياً", "Unavailable", "वर्तमान में अनुपलब्ध"),
      icon: BarChart3,
    },
    {
      label: tl("طلبات استقطاب", "Hire Requests", "भर्ती अनुरोध"),
      value: useDemoMode ? TEAM_DASHBOARD_DEMO.kpis.invites : fmtDigits(pendingInvitations.length),
      sub: tl("من شركات", "From companies", "कंपनियों से"),
      icon: Search,
    },
    {
      label: tl("تقديمات الفريق", "Team Applications", "टीम आवेदन"),
      value: useDemoMode ? TEAM_DASHBOARD_DEMO.kpis.applications : fmtDigits(primaryDetail?.opportunities?.length ?? primaryDetail?.openOpportunitiesCount ?? 0),
      sub: tl("قيد المتابعة", "In progress", "प्रगति पर"),
      icon: Briefcase,
    },
    {
      label: tl("مقابلات", "Interviews", "साक्षात्कार"),
      value: useDemoMode ? TEAM_DASHBOARD_DEMO.kpis.interviews : fmtDigits(0),
      sub: useDemoMode ? tl("الخميس", "Thursday", "गुरुवार") : tl("لا توجد حالياً", "None scheduled", "अभी कोई नहीं"),
      icon: Video,
    },
  ]

  const engagementBars = useDemoMode ? TEAM_DASHBOARD_DEMO.postsEngagement : [0, 0, 0, 0, 0]
  const barMax = Math.max(10, ...engagementBars)

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRtl ? "rtl" : "ltr"}>
      {/* ── Account View Bar matching PDF Page 24 ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#A9BCDC]">{tl("عرض الحساب:", "Account View:", "खाता दृश्य:")}</span>
          <div className="inline-flex flex-wrap items-center gap-1.5">
            <Link
              to={ROUTES.CANDIDATE.DASHBOARD}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white"
            >
              <User className="w-3.5 h-3.5" />
              <span>{tl("باحث عن عمل · فرد", "Job Seeker", "उम्मीदवार")}</span>
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]">
              <Users className="w-3.5 h-3.5" />
              <span>{tl("فريق", "Team", "टीम")}</span>
            </span>
            <Link
              to="/switch-accounts"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{tl("شركة", "Company", "कंपनी")}</span>
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-[#8FB4FF]" />
          <span>{tl("تأسيس فريق جديد", "Create New Team", "नई टीम बनाएं")}</span>
        </button>
      </div>

      {/* ── Hero Banner Card matching PDF Page 24 ── */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <span className="w-16 h-16 rounded-2xl bg-[#2F6BF0] text-white text-2xl font-black flex items-center justify-center shrink-0">
            {(useDemoMode ? TEAM_DASHBOARD_DEMO.teamName : primaryTeam?.name || (language === "ar" ? "ف" : "T")).charAt(0)}
          </span>
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-semibold text-[#A9BCDC]">{tl("مرحباً بعودتك", "Welcome Back", "वापसी पर स्वागत है")}</p>
            <h1 className="text-2xl sm:text-3xl font-black text-white truncate leading-tight">
              {useDemoMode ? TEAM_DASHBOARD_DEMO.teamName : fmtDigits(primaryTeam?.name || tl("لوحة الفريق", "Team Dashboard", "टीम डैशबोर्ड"))}
            </h1>
            <p className="text-xs text-[#A9BCDC] truncate">
              {useDemoMode
                ? TEAM_DASHBOARD_DEMO.subtitle
                : `${localizeCodeLabel(primaryTeam?.generalProgram || tl("فريق مهني", "Professional Team", "पेशेवर टीम"), language)} · ${fmtDigits(realMembers.length)} ${tl("أعضاء", "members", "सदस्य")}`}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
                {tl("متاح كفريق", "Available as Team", "टीम के रूप में उपलब्ध")}
              </span>
              <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
                {tl("متاح جزئياً", "Partially Available", "आंशिक उपलब्ध")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <TeamCompletionRing
            percentage={useDemoMode ? TEAM_DASHBOARD_DEMO.completeness : primaryTeam ? 85 : 0}
            displayPct={language === "ar" ? `٪${fmtDigits(useDemoMode ? TEAM_DASHBOARD_DEMO.completeness : primaryTeam ? 85 : 0)}` : `${useDemoMode ? TEAM_DASHBOARD_DEMO.completeness : primaryTeam ? 85 : 0}%`}
            label={tl("اكتمال الملف", "Profile", "प्रोफ़ाइल पूर्ण")}
          />
          <div className="flex flex-col gap-2 min-w-[140px]">
            <Link
              to={`/teams/${primaryTeamId}`}
              className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white text-center shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
            >
              {tl("ملف الفريق", "Team Profile", "टीम प्रोफ़ाइल")}
            </Link>
            <Link
              to="/posts/create"
              className="w-full rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white text-center"
            >
              {tl("منشورات جديدة", "New Posts", "नई पोस्ट")}
            </Link>
          </div>
        </div>
      </section>

      {/* ── 4 KPI Cards matching PDF Page 24 ── */}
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
                <p className="text-2xl sm:text-[26px] font-black text-white leading-none">{kpi.value}</p>
                <p className="text-[11px] text-[#7C95BC] truncate">{kpi.sub}</p>
              </div>
              <div className="w-10 h-10 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Main 2-Column Grid matching PDF Page 24 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Right (8/12) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Team Hire Requests */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("استقطاب الفريق", "Team Hire Requests", "टीम भर्ती अनुरोध")}</h2>
            </div>

            {useDemoMode ? (
              <div className="space-y-2.5">
                {TEAM_DASHBOARD_DEMO.hireRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                        {req.initial}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-white truncate">{req.company}</p>
                        <p className="text-[11px] text-[#A9BCDC] truncate">{req.note}</p>
                      </div>
                    </div>
                    <Link
                      to={`/teams/${primaryTeamId}`}
                      className="px-3.5 py-1.5 rounded-lg bg-[#2F6BF0] text-white text-[11px] font-bold shrink-0"
                    >
                      {tl("عرض", "View", "देखें")}
                    </Link>
                  </div>
                ))}
              </div>
            ) : pendingInvitations.length === 0 && !invsLoading ? (
              <div className="rounded-xl border border-[#1E3B75]/70 bg-[#091936]/70 px-4 py-5 text-center text-xs text-[#A9BCDC]">
                {tl("لا توجد طلبات استقطاب أو دعوات فرق جديدة حالياً.", "No new team hire requests or invitations right now.", "वर्तमान में कोई नया टीम भर्ती अनुरोध या निमंत्रण नहीं है।")}
              </div>
            ) : (
              <TeamInvitationsCard invitations={pendingInvitations} isLoading={invsLoading} isRtl={isRtl} />
            )}
          </section>

          {/* Team Applications Table */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("تقديمات الفريق", "Team Applications", "टीम आवेदन")}</h2>
            </div>

            {useDemoMode ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                      <th className="py-2.5 px-3 font-semibold text-start">{tl("الوظيفة", "Role", "पद")}</th>
                      <th className="py-2.5 px-3 font-semibold text-start">{tl("الشركة", "Company", "कंपनी")}</th>
                      <th className="py-2.5 px-3 font-semibold text-start">{tl("المرحلة", "Stage", "चरण")}</th>
                      <th className="py-2.5 px-3 font-semibold text-start">{tl("الأعضاء", "Members", "सदस्य")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E3B75]/60">
                    {TEAM_DASHBOARD_DEMO.applications.map((appRow) => (
                      <tr key={appRow.role}>
                        <td className="py-3 px-3 font-bold text-white">{appRow.role}</td>
                        <td className="py-3 px-3 text-[#A9BCDC]">{appRow.company}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex rounded-full px-3 py-0.5 text-[10px] font-bold ${
                              appRow.stage === "مقابلة"
                                ? "bg-[#2F6BF0] text-white"
                                : "border border-[#244482] bg-[#091936] text-[#D7E3F8]"
                            }`}
                          >
                            {appRow.stage}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[#D7E3F8]">{appRow.members}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-6 text-center text-xs text-[#A9BCDC]">
                {tl("لا توجد تقديمات جماعية مسجلة حالياً.", "No team applications recorded yet.", "अभी कोई टीम आवेदन दर्ज नहीं है।")}
              </div>
            )}
          </section>

          {/* Weekly Tasks Snapshot */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("مهام الأسبوع", "Weekly Tasks", "साप्ताहिक कार्य")}</h2>
              </div>
              <Link
                to={`/candidate/teams/${primaryTeamId}`}
                className="text-xs font-bold text-[#D7E3F8] hover:text-white"
              >
                {tl("كل المهام", "All Tasks", "सभी कार्य")}
              </Link>
            </div>

            {useDemoMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {TEAM_DASHBOARD_DEMO.weeklyTasks.map((t) => (
                  <div key={t.day} className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 space-y-1.5">
                    <p className="text-xs font-extrabold text-white border-b border-[#1E3B75]/70 pb-1.5 text-center">
                      {t.day}
                    </p>
                    <p className="text-xs font-bold text-white pt-1">{t.task}</p>
                    <p className="text-[11px] text-[#A9BCDC]">{t.owner}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-6 text-center text-xs text-[#A9BCDC]">
                {tl(
                  "المهام الأسبوعية فارغة حالياً — افتح صفحة «أعضاء الفريق» لإضافة مهام للجلسة.",
                  "Weekly tasks are empty — open Team Members to add tasks.",
                  "साप्ताहिक कार्य अभी खाली हैं — कार्य जोड़ने के लिए टीम सदस्य पृष्ठ खोलें।"
                )}
              </div>
            )}
          </section>

          {/* Team Posts Performance Bar Chart */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm sm:text-base font-extrabold text-white">{tl("أداء منشورات الفريق", "Team Posts Performance", "टीम पोस्ट प्रदर्शन")}</h2>
            </div>

            <div className="grid grid-cols-5 gap-3 items-end h-32 pt-2 px-2">
              {engagementBars.map((val, idx) => (
                <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-bold text-[#D7E3F8]">{fmtDigits(val)}</span>
                  <div
                    className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-[#2F6BF0] to-[#5B8DEF]"
                    style={{ height: `${Math.max(6, Math.round((val / barMax) * 100))}%` }}
                  />
                  <span className="text-[10px] text-[#A9BCDC]">{fmtDigits(idx + 1)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Left (4/12): Team Market Value + Members */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">{tl("قيمة الفريق السوقية", "Team Market Value", "टीम बाजार मूल्य")}</h3>
              </div>
              <Link to={ROUTES.CANDIDATE.MARKET_VALUE} className="text-xs font-bold text-[#D7E3F8] hover:text-white">
                {tl("التفاصيل", "Details", "विवरण")}
              </Link>
            </div>
            <p className="text-xl font-black text-white">
              {useDemoMode ? TEAM_DASHBOARD_DEMO.marketValue : tl("غير متوفر", "Unavailable", "अनुपलब्ध")}
            </p>
            <p className="text-[11px] text-[#A9BCDC]">
              {useDemoMode ? TEAM_DASHBOARD_DEMO.marketSub : tl(`بناءً على ${fmtDigits(realMembers.length)} أعضاء`, `Based on ${realMembers.length} members`, `${realMembers.length} सदस्यों के आधार पर`)}
            </p>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">{tl("الأعضاء", "Members", "सदस्य")}</h3>
              </div>
              <Link
                to={`/candidate/teams/${primaryTeamId}`}
                className="text-xs font-bold text-[#D7E3F8] hover:text-white"
              >
                {tl("إدارة", "Manage", "प्रबंधन")}
              </Link>
            </div>
            {membersToShow.length === 0 ? (
              <p className="text-xs text-[#7C95BC]">{tl("لا يوجد أعضاء مسجلون بعد.", "No members registered yet.", "अभी कोई सदस्य पंजीकृत नहीं है।")}</p>
            ) : (
              <div className="space-y-2">
                {membersToShow.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                        {m.initial}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{m.name}</p>
                        <p className="text-[10px] text-[#A9BCDC] truncate">{m.role}</p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        m.available
                          ? "bg-emerald-500/15 border border-emerald-500/35 text-emerald-300"
                          : "border border-[#244482] bg-[#0B1E42] text-[#A9BCDC]"
                      }`}
                    >
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Preserved Multi-Team Directory & Filters */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-[#1E3B75] bg-[#091936] p-1">
            {[
              { key: "all" as const, label: tl("جميع الفرق", "All Teams", "सभी टीमें"), icon: Users, count: allTeams.length },
              { key: "owned" as const, label: tl("فرق أقودها", "Led by Me", "मेरे नेतृत्व में"), icon: Crown, count: ownedTeams.length },
              { key: "joined" as const, label: tl("منضم إليها", "Joined", "शामिल टीमें"), icon: Shield, count: joinedTeams.length },
            ].map((tb) => {
              const Icon = tb.icon
              return (
                <button
                  key={tb.key}
                  type="button"
                  onClick={() => setActiveTab(tb.key)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${
                    activeTab === tb.key ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tb.label}</span>
                  <span className="text-[10px] opacity-80">({fmtDigits(tb.count)})</span>
                </button>
              )
            })}
          </div>
          <Link to="/candidate/teams/create" className="text-xs font-bold text-[#8FB4FF] hover:text-white">
            {tl("استوديو إنشاء فريق ←", "Team Creation Studio →", "टीम निर्माण स्टूडियो →")}
          </Link>
        </div>

        {teamsLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-7 h-7 animate-spin text-[#2F6BF0]" />
          </div>
        ) : filteredTeams.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredTeams.map((team: CandidateTeamSummary) => (
              <TeamCard key={team.id} team={team} isRtl={isRtl} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#A9BCDC] text-center py-4">{tl("لا توجد فرق في هذا التبويب.", "No teams in this tab.", "इस टैब में कोई टीम नहीं है।")}</p>
        )}
      </section>

      <CreateTeamModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} isRtl={isRtl} />

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? tl("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.", "इस पृष्ठ का डेटा केवल उदाहरण के लिए है।")
          : tl("الفرق والأعضاء والدعوات مباشرة من قاعدة البيانات.", "Teams, members, and invitations are loaded live from the database.", "टीमें, सदस्य और निमंत्रण डेटाबेस से लाइव लोड होते हैं।")}
      </p>

      {/* ── Continue Your Journey matching PDF Page 24 ── */}
      <ContinueJourneyStrip
        items={[
          { title: tl("إنشاء منشور", "Create Post", "पोस्ट बनाएं"), description: tl("محرر إنشاء المنشور بالصور والفيديو والمرفقات", "Publish posts with media & attachments", "मीडिया और अटैचमेंट के साथ पोस्ट लिखें"), to: "/posts/create" },
          { title: tl("الشبكة المهنية", "Network", "नेटवर्क"), description: tl("منشورات الفرق والشركات والجامعات مع التفاعل والتعليق", "Posts from teams, companies & universities", "टीमों, कंपनियों और विश्वविद्यालयों की पोस्ट"), to: "/posts" },
          { title: tl("إنشاء فريق", "Create Team", "टीम बनाएं"), description: tl("معالج إنشاء الفريق: الهوية والأعمال والأعضاء والهيكلة", "Team identity, members & structure wizard", "टीम पहचान, सदस्य और संरचना विज़ार्ड"), to: "/candidate/teams/create" },
        ]}
      />
    </div>
  )
}
