import React, { useState } from "react"
import { Link } from "react-router-dom"
import { Users, Plus, Sparkles, Shield, Crown, Loader2 } from "lucide-react"
import { useCandidateTeams } from "../hooks/useCandidateTeams"
import { useCandidateTeamInvitations } from "../hooks/useCandidateTeamInvitations"
import { TeamCard } from "../components/teams/TeamCard"
import { TeamInvitationsCard } from "../components/teams/TeamInvitationsCard"
import { CreateTeamModal } from "../components/teams/CreateTeamModal"
import type { CandidateTeamSummary } from "../types/candidate.types"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { useTranslation } from "@/i18n"

export const CandidateTeamsPage: React.FC = () => {
  const { isRTL: isRtl } = useTranslation()
  const { data: teamsData, isLoading: teamsLoading } = useCandidateTeams()
  const { data: invsData, isLoading: invsLoading } = useCandidateTeamInvitations()

  const [activeTab, setActiveTab] = useState<"all" | "owned" | "joined">("all")
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const ownedTeams = teamsData?.ownedTeams || []
  const joinedTeams = teamsData?.joinedTeams || []
  const allTeams: CandidateTeamSummary[] = [...ownedTeams, ...joinedTeams]
  const pendingInvitations = invsData?.invitations || []

  const filteredTeams: CandidateTeamSummary[] =
    activeTab === "owned"
      ? ownedTeams
      : activeTab === "joined"
      ? joinedTeams
      : allTeams

  return (
    <div className="space-y-8 animate-in fade-in duration-300" dir={isRtl ? "rtl" : "ltr"}>
      {/* 1. Page Header */}
      <div className="relative overflow-hidden rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-8 shadow-xl">
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8FB4FF]">
              <Sparkles className="h-4 w-4 text-[#2F6BF0]" />
              <span>{isRtl ? "الفرق المهنية المتكاملة • تيم فائدة" : "Professional Teams • Faeda Teams"}</span>
            </div>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-white md:text-3xl">
              {isRtl ? "إدارة وتأسيس الفرق المهنية" : "Candidate Professional Teams"}
            </h1>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#A9BCDC] md:text-sm">
              {isRtl
                ? "كوّن فريق عمل متكامل يجمع بين خبراتك وخبرات الكفاءات الأخرى في المنصة. ادمجوا قدراتكم للمنافسة على عقود ومشاريع كبرى تفوق قدرة العمل الفردي."
                : "Form high-impact squads with complementary capabilities to compete for major enterprise projects."}
            </p>
          </div>

          {/* Action Triggers: 5-Step Team Studio (PDF Page 1) + Quick Modal */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/candidate/teams/create"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-3 text-xs font-bold text-white transition-all shadow-lg"
            >
              <Plus className="h-4 w-4" />
              <span>{isRtl ? "استوديو إنشاء فريق (5 خطوات)" : "5-Step Team Studio"}</span>
            </Link>
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-4 py-3 text-xs font-bold text-white transition-all cursor-pointer"
            >
              <span>{isRtl ? "تأسيس سريع" : "Quick Create"}</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="relative z-10 mt-8 grid grid-cols-2 gap-3 border-t border-[#1E3B75] pt-6 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4">
            <span className="text-xs text-[#A9BCDC]">{isRtl ? "إجمالي الفرق" : "Total Teams"}</span>
            <div className="mt-1 text-2xl font-black text-white">{allTeams.length}</div>
          </div>
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4">
            <span className="text-xs text-[#A9BCDC]">{isRtl ? "فرق تقودها (مؤسس)" : "Teams Founded"}</span>
            <div className="mt-1 text-2xl font-black text-[#8FB4FF]">{ownedTeams.length}</div>
          </div>
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4">
            <span className="text-xs text-[#A9BCDC]">{isRtl ? "فرق منضم إليها" : "Joined Teams"}</span>
            <div className="mt-1 text-2xl font-black text-white">{joinedTeams.length}</div>
          </div>
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4">
            <span className="text-xs text-[#A9BCDC]">{isRtl ? "دعوات معلقة" : "Pending Invites"}</span>
            <div className="mt-1 text-2xl font-black text-[#8FB4FF]">{pendingInvitations.length}</div>
          </div>
        </div>
      </div>

      {/* 2. Received Invitations Card */}
      <TeamInvitationsCard
        invitations={pendingInvitations}
        isLoading={invsLoading}
        isRtl={isRtl}
      />

      {/* 3. Team Filter Tabs & Counter */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-1.5">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-[#2F6BF0] text-white"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>{isRtl ? "جميع الفرق" : "All Teams"}</span>
            <span className="rounded-full bg-[#091936] border border-[#1E3B75] px-2 py-0.5 text-[10px]">
              {allTeams.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("owned")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "owned"
                ? "bg-[#2F6BF0] text-white"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Crown className="h-3.5 w-3.5" />
            <span>{isRtl ? "فرق أقودها" : "Teams I Lead"}</span>
            <span className="rounded-full bg-[#091936] border border-[#1E3B75] px-2 py-0.5 text-[10px]">
              {ownedTeams.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("joined")}
            className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "joined"
                ? "bg-[#2F6BF0] text-white"
                : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>{isRtl ? "فرق منضم إليها" : "Joined Teams"}</span>
            <span className="rounded-full bg-[#091936] border border-[#1E3B75] px-2 py-0.5 text-[10px]">
              {joinedTeams.length}
            </span>
          </button>
        </div>

        <span className="text-xs text-slate-400">
          {isRtl ? `عرض ${filteredTeams.length} فريق` : `Showing ${filteredTeams.length} teams`}
        </span>
      </div>

      {/* 4. Teams Grid / Empty State */}
      {teamsLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#2F6BF0]" />
        </div>
      ) : filteredTeams.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredTeams.map((team: CandidateTeamSummary) => (
            <TeamCard key={team.id} team={team} isRtl={isRtl} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2F6BF0]/15 text-[#8FB4FF]">
            <Users className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-base font-bold text-white">
            {activeTab === "owned"
              ? isRtl
                ? "لم تقم بتأسيس أي فريق حتى الآن"
                : "You haven't founded any teams yet"
              : activeTab === "joined"
              ? isRtl
                ? "لست عضواً في أي فريق آخر حالياً"
                : "You haven't joined any teams yet"
              : isRtl
              ? "ابدأ بتأسيس فريقك المهني الأول"
              : "Start by creating your first professional team"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400">
            {isRtl
              ? "الفرق المهنية في فائدة تمكنك من دمج قدراتك البرمجية أو التصميمية أو التحليلية مع زملاء متخصصين لبناء ملف مشترك ذو قيمة تسويقية عالية."
              : "Teams allow you to combine capabilities with complementary peers for higher visibility."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-bold text-white transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>{isRtl ? "تأسيس فريق الآن" : "Create Team Now"}</span>
            </button>
          </div>
        </div>
      )}

      {/* 5. Create Team Modal */}
      <CreateTeamModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        isRtl={isRtl}
      />

      {/* 6. PDF p.24 Quick Team Performance Strip & Continue Your Journey (Screen 20) */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-extrabold text-white">
            {isRtl ? "مؤشرات وأداء الفريق المباشرة" : "Live Team Insights & Posts Chart"}
          </div>
          <p className="text-xs text-[#A9BCDC] tabular-nums">
            {isRtl
              ? "زيارات الملف 68 · طلبات استقطاب 2 · تقديمات الفريق 2 · قيمة الفريق 24,000 – 35,000 ر.س"
              : "68 profile views · 2 recruitment invites · 2 team apps · 24,000–35,000 SAR est."}
          </p>
        </div>
        <Link
          to="/candidate/dashboard"
          className="px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-xs font-bold text-white transition-all whitespace-nowrap"
        >
          {isRtl ? "فتح لوحة الفريق الكاملة" : "Open Full Team Mode"}
        </Link>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {isRtl ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط." : "Sample data and figures shown on this page are illustrative."}
      </p>

      <ContinueJourneyStrip
        items={[
          {
            title: isRtl ? "إنشاء منشور" : "Create a Post",
            description: isRtl ? "محرر إنشاء المنشور بالصور والفيديو والمرفقات" : "Publish up to 5 media highlights",
            to: "/posts/create",
          },
          {
            title: isRtl ? "الشبكة المهنية" : "Professional Network",
            description: isRtl ? "منشورات الفرق والشركات والجامعات مع التفاعل والتعليق" : "Network feed & reactions",
            to: "/posts",
            accent: "sky",
          },
          {
            title: isRtl ? "إنشاء فريق" : "Create a Team",
            description: isRtl ? "معالج إنشاء الفريق: الهوية والأعمال والأعضاء والهيكلة" : "Guided 5-step team studio",
            to: "/candidate/teams/create",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
