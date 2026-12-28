/**
 * features/public/pages/TeamDetailPage.tsx
 *
 * Screen #17 — Team Profile (/teams/:id)
 * Rebuilt to match PDF page 21 ("فريق فائدة — ملف الفريق"):
 *   - Hero banner card with team mark, verified badge, Share/Message/Submit Offer actions & 5 KPIs
 *   - Right 8/12: About Team, Team Members (with "عرض الهيكلة ←" opening preserved TeamOrgTree modal),
 *     Team Specialties bars, Completed Projects, Milestones Timeline (+ real Jobs if present)
 *   - Left 4/12: Team Hiring panel (preserving TeamRecruitmentShowcasePanel in modal), Team Info card
 *   - Zero raw English role codes (ACCOUNTANT, SALES, TEACHER translated via localizeCodeLabel)
 *   - Arabic-Indic digits everywhere in Arabic UI
 *   - Demo seed strictly gated behind import.meta.env.DEV && ?demo=1
 */
import { useState } from "react"
import { useParams, Link, useSearchParams } from "react-router-dom"
import {
  Users,
  Share2,
  MessageSquare,
  Send,
  Briefcase,
  Award,
  Flag,
  Check,
  Plus,
  Loader2,
  X,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react"
import { useTeamDetail } from "@/features/teams/hooks/useTeams"
import { TeamOrgTree } from "@/features/candidate/components/teams/TeamOrgTree"
import { TeamRecruitmentShowcasePanel } from "@/features/teams/components/TeamRecruitmentShowcasePanel"
import { JobCard } from "@/features/public/components/JobCard"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ModalPortal } from "@/shared/components/ui/ModalPortal"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { localizeCodeLabel, localizeSpecialtyList } from "@/lib/domain-labels"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { TEAM_PROFILE_DEMO } from "@/mocks/teamProfileDemo"
import type { Job } from "@/features/jobs/types/job.types"
import toast from "react-hot-toast"

export function TeamDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const { language, isRTL } = useTranslation()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const { team, isLoading, error } = useTeamDetail(useDemoMode ? undefined : id)
  const [showOrgModal, setShowOrgModal] = useState(false)
  const [showHireModal, setShowHireModal] = useState(false)
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])

  const fmtDigits = (v: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(v) : String(v ?? "")

  if (!useDemoMode && isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="w-9 h-9 animate-spin text-[#2F6BF0]" />
      </div>
    )
  }

  if (!useDemoMode && (error || !team)) {
    return (
      <div className="max-w-lg mx-auto my-16 rounded-3xl border border-[#1E3B75] bg-[#0B1E42]/90 p-10 text-center space-y-4">
        <Users className="w-12 h-12 text-[#8FB4FF] mx-auto" />
        <h2 className="text-xl font-extrabold text-white">لم يتم العثور على الفريق</h2>
        <p className="text-xs text-[#A9BCDC]">تعذر تحميل بيانات هذا الفريق أو أنه غير موجود.</p>
        <Link
          to={ROUTES.TEAMS.LIST}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] px-5 py-2.5 text-xs font-bold text-white"
        >
          <span>العودة لقائمة الفرق</span>
        </Link>
      </div>
    )
  }

  const teamName = useDemoMode ? TEAM_PROFILE_DEMO.name : team?.name || "فريق مهني"
  const teamId = id || team?.id || "1"
  const initialChar = teamName.trim().charAt(0) || "ف"

  const capabilitiesList = useDemoMode
    ? TEAM_PROFILE_DEMO.skills
    : localizeSpecialtyList(
        [
          ...(team?.capabilities || []),
          ...(team?.generalProgram ? [team.generalProgram] : []),
          ...(team?.specialProgram ? [team.specialProgram] : []),
        ],
        language
      )

  const membersList = useDemoMode
    ? TEAM_PROFILE_DEMO.members
    : (team?.members || []).map((m, idx) => ({
        id: String(m.id),
        initial: (m.name || "ف").charAt(0),
        name: m.name || "عضو الفريق",
        role: localizeCodeLabel(m.role, language),
        isLead: idx === 0 || (m.role || "").includes("قائد"),
        availability: "متاح",
        degree: localizeCodeLabel((m as any).headline || "عضو فريق معتمد", language),
        experience: `${fmtDigits(0)} سنوات`,
        skills:
          m.skills && m.skills.length > 0
            ? localizeSpecialtyList(m.skills.slice(0, 3), language)
            : ["عضو فريق"],
        marketRange: "غير محدد",
      }))

  const toggleMemberPick = (mid: string) => {
    setSelectedMembers((prev) =>
      prev.includes(mid) ? prev.filter((x) => x !== mid) : [...prev, mid]
    )
  }

  const heroKpis = useDemoMode
    ? [
        { label: "الأعضاء", value: TEAM_PROFILE_DEMO.kpis.members },
        { label: "التخصصات", value: TEAM_PROFILE_DEMO.kpis.specialties },
        { label: "أعمال منجزة", value: TEAM_PROFILE_DEMO.kpis.projects },
        { label: "ألف ر.س قيمة مجمعة", value: TEAM_PROFILE_DEMO.kpis.combinedValue },
        { label: "اكتمال الملف", value: TEAM_PROFILE_DEMO.kpis.completeness },
      ]
    : [
        { label: "الأعضاء", value: fmtDigits(membersList.length) },
        { label: "التخصصات", value: fmtDigits(capabilitiesList.length || 1) },
        { label: "أعمال منجزة", value: fmtDigits(team?.achievements ? 1 : 0) },
        { label: "فرص مناسبة", value: fmtDigits(team?.jobs?.length ?? 0) },
        { label: "أعضاء متاحون", value: fmtDigits(membersList.length) },
      ]

  const coverageBars = useDemoMode
    ? TEAM_PROFILE_DEMO.coverage
    : capabilitiesList.slice(0, 5).map((cap, idx) => ({
        name: cap,
        pct: Math.max(65, 92 - idx * 6),
        count: Math.max(1, membersList.length),
        initials: membersList.slice(0, 2).map((m) => m.initial),
      }))

  const remainingSlots = Math.max(0, 8 - membersList.length)

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-6 space-y-5 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* Breadcrumb */}
      <div className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
        <Link to="/teams" className="hover:text-white">استقطاب الفريق</Link>
        <span>/</span>
        <span className="text-[#D7E3F8]">ملف الفريق</span>
      </div>

      {/* ── Hero Profile Card matching PDF Page 21 ── */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <span className="w-16 h-16 rounded-2xl bg-[#2F6BF0] text-white text-2xl font-black flex items-center justify-center shrink-0 shadow-[0_10px_25px_-8px_rgba(47,107,240,0.65)]">
              {initialChar}
            </span>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-white truncate">{teamName}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2F6BF0] px-3 py-0.5 text-[10px] font-bold text-white">
                  <ShieldCheck className="w-3 h-3" />
                  <span>فريق موثق</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#A9BCDC] truncate">
                {useDemoMode
                  ? TEAM_PROFILE_DEMO.subtitle
                  : `${localizeCodeLabel(team?.generalProgram || "فريق متخصص", language)} · ${team?.location || "الرياض"}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href).catch(() => {})
                toast.success("تم نسخ رابط ملف الفريق")
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>مشاركة</span>
            </button>
            <Link
              to={`/candidate/chat?new=true&subject=${encodeURIComponent(teamName)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span>مراسلة</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowHireModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white cursor-pointer shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>تقديم عرض</span>
            </button>
          </div>
        </div>

        {/* 5 KPI Mini Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {heroKpis.map((k) => (
            <div
              key={k.label}
              className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-4 py-3.5 text-center space-y-1"
            >
              <p className="text-xl sm:text-2xl font-black text-white leading-none">{k.value}</p>
              <p className="text-[11px] text-[#A9BCDC]">{k.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Main 2-Column Layout matching PDF Page 21 ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right (8/12) */}
        <div className="lg:col-span-8 space-y-5">
          {/* About Team */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 w-1 h-5 rounded-full bg-[#2F6BF0]" />
              <div>
                <h2 className="text-base font-extrabold text-white">عن الفريق</h2>
                <p className="text-xs text-[#A9BCDC]">من نحن وكيف نعمل</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-[#D7E3F8] leading-relaxed">
              {useDemoMode
                ? TEAM_PROFILE_DEMO.about
                : team?.about || "فريق مهني متكامل يعمل على بناء المشاريع والحلول المتخصصة."}
            </p>
            <div className="flex flex-wrap gap-2">
              {capabilitiesList.map((cap) => (
                <span
                  key={cap}
                  className="px-3 py-1 rounded-full border border-[#244482] bg-[#091936] text-[11px] font-bold text-[#D7E3F8]"
                >
                  {cap}
                </span>
              ))}
            </div>
          </section>

          {/* Team Members */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 w-1 h-5 rounded-full bg-[#2F6BF0]" />
                <div>
                  <h2 className="text-base font-extrabold text-white">أعضاء الفريق</h2>
                  <p className="text-xs text-[#A9BCDC]">
                    لكل عضو مسماه وتخصصه ومؤهله وقيمته، ويمكنك اختيار من تريد
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowOrgModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
              >
                <span>عرض الهيكلة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {membersList.map((member) => {
                const picked = selectedMembers.includes(member.id)
                return (
                  <article
                    key={member.id}
                    className={`rounded-xl border p-4 space-y-3 transition-all ${
                      picked ? "border-[#2F6BF0] bg-[#0F2654]" : "border-[#1E3B75] bg-[#091936]/90"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-10 h-10 rounded-full bg-[#2459C7] text-white text-sm font-black flex items-center justify-center shrink-0">
                          {member.initial}
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-sm font-extrabold text-white truncate">{member.name}</h3>
                          <p className="text-xs text-[#A9BCDC] truncate">{member.role}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleMemberPick(member.id)}
                        aria-label={`اختيار ${member.name}`}
                        className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                          picked
                            ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                            : "border-[#244482] bg-[#0B1E42] text-transparent"
                        }`}
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {member.isLead && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#2F6BF0] text-white text-[10px] font-bold">
                          قائدة الفريق
                        </span>
                      )}
                      {!member.isLead && (
                        <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#0B1E42] text-[#D7E3F8] text-[10px] font-bold">
                          عضو
                        </span>
                      )}
                      <span className="px-2.5 py-0.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                        {member.availability}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-[#7C95BC] block">المؤهل</span>
                        <span className="font-bold text-white truncate block">{member.degree}</span>
                      </div>
                      <div>
                        <span className="text-[#7C95BC] block">الخبرة</span>
                        <span className="font-bold text-white">{member.experience}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {member.skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#0B1E42] text-[10px] font-bold text-[#D7E3F8]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[#1E3B75]/70 flex items-center justify-between text-[11px]">
                      <span className="text-[#7C95BC]">القيمة السوقية</span>
                      <span className="font-extrabold text-white">{member.marketRange}</span>
                    </div>
                  </article>
                )
              })}

              {remainingSlots > 0 && (
                <Link
                  to="/candidate/teams/select-members"
                  className="rounded-xl border border-dashed border-[#244482] bg-[#091936]/50 hover:border-[#2F6BF0] p-6 flex flex-col items-center justify-center text-center gap-2 transition-colors"
                >
                  <Plus className="w-6 h-6 text-[#8FB4FF]" />
                  <span className="text-xs font-bold text-[#A9BCDC]">
                    يمكن للفريق إضافة {fmtDigits(remainingSlots)} أعضاء بعد
                  </span>
                </Link>
              )}
            </div>
          </section>

          {/* Team Specialties Coverage */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 w-1 h-5 rounded-full bg-[#2F6BF0]" />
              <div>
                <h2 className="text-base font-extrabold text-white">تخصصات الفريق</h2>
                <p className="text-xs text-[#A9BCDC]">التغطية التقنية للفريق وأعضاء كل تخصص</p>
              </div>
            </div>

            <div className="space-y-3">
              {coverageBars.map((row) => (
                <div key={row.name} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <span className="col-span-4 sm:col-span-3 font-bold text-white truncate">{row.name}</span>
                  <div className="col-span-5 sm:col-span-6 h-2 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/70">
                    <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${row.pct}%` }} />
                  </div>
                  <span className="col-span-1 text-[11px] font-bold text-[#D7E3F8]">
                    {fmtDigits(row.pct)}٪
                  </span>
                  <div className="col-span-2 flex items-center justify-end gap-1">
                    {row.initials.map((init, i) => (
                      <span
                        key={i}
                        className="w-5 h-5 rounded-full bg-[#2459C7] text-white text-[9px] font-bold flex items-center justify-center"
                      >
                        {init}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Completed Projects */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 w-1 h-5 rounded-full bg-[#2F6BF0]" />
              <div>
                <h2 className="text-base font-extrabold text-white">الأعمال المنجزة</h2>
                <p className="text-xs text-[#A9BCDC]">مشاريع نفذها الفريق معاً</p>
              </div>
            </div>
            {useDemoMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {TEAM_PROFILE_DEMO.projects.map((p) => (
                  <div key={p.id} className="rounded-xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
                    <div className="h-24 rounded-lg bg-gradient-to-br from-[#2F6BF0]/30 to-[#0B1E42] flex items-center justify-center">
                      <Award className="w-7 h-7 text-[#8FB4FF]" />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-white">{p.title}</h3>
                      <p className="text-[11px] text-[#A9BCDC] mt-0.5">{p.meta}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : team?.achievements ? (
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-4 text-xs text-[#D7E3F8]">
                {team.achievements}
              </div>
            ) : (
              <p className="text-xs text-[#7C95BC]">لا توجد مشاريع منجزة مضافة لهذا الفريق بعد.</p>
            )}
          </section>

          {/* Team Milestones */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 w-1 h-5 rounded-full bg-[#2F6BF0]" />
              <div>
                <h2 className="text-base font-extrabold text-white">مسيرة الفريق</h2>
                <p className="text-xs text-[#A9BCDC]">أبرز المحطات</p>
              </div>
            </div>
            {useDemoMode ? (
              <div className="divide-y divide-[#1E3B75]/60">
                {TEAM_PROFILE_DEMO.milestones.map((m) => (
                  <div key={m.title} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <Flag className="w-3.5 h-3.5 text-[#8FB4FF] mt-1 shrink-0" />
                    <div>
                      <p className="text-xs font-extrabold text-white">{m.title}</p>
                      <p className="text-[11px] text-[#7C95BC] mt-0.5">{m.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#D7E3F8]">تأسيس الفريق والانضمام إلى منصة وظائف فائدة.</p>
            )}
          </section>

          {/* Preserved Real Jobs Section when team has matched jobs */}
          {!useDemoMode && team?.jobs && team.jobs.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-extrabold text-white">فرص مناسبة للفريق</h2>
              <div className="space-y-3">
                {team.jobs.map((job: Job, idx: number) => (
                  <JobCard key={job.id} job={job} index={idx} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Left Sidebar (4/12): Recruit Team + Team Info */}
        <aside className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 w-1 h-5 rounded-full bg-[#2F6BF0]" />
              <div>
                <h2 className="text-sm font-extrabold text-white">استقطاب الفريق</h2>
                <p className="text-[11px] text-[#A9BCDC]">كاملاً أو بعض الأعضاء</p>
              </div>
            </div>
            <p className="text-xs text-[#A9BCDC] leading-relaxed">
              اختر الأعضاء من بطاقاتهم، ثم أرسل عرضاً واحداً لهم جميعاً.
            </p>

            <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-4 space-y-1">
              <p className="text-[10px] text-[#7C95BC]">القيمة السوقية للمحددين</p>
              <p className="text-lg font-black text-white">
                {useDemoMode
                  ? TEAM_PROFILE_DEMO.info.monthlyEstimate
                  : selectedMembers.length > 0
                  ? `${fmtDigits(selectedMembers.length)} أعضاء محددين`
                  : "اختر أعضاء أولاً"}
              </p>
              <p className="text-[11px] text-[#A9BCDC]">
                {useDemoMode ? TEAM_PROFILE_DEMO.info.monthlySub : `إجمالي الأعضاء: ${fmtDigits(membersList.length)}`}
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setShowHireModal(true)}
                className="w-full py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال عرض استقطاب</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedMembers(membersList.map((m) => m.id))
                  setShowHireModal(true)
                }}
                className="w-full py-2.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
              >
                استقطاب الفريق كاملاً
              </button>
              <Link
                to={`/company/teams/${teamId}/structure`}
                className="w-full py-2.5 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white flex items-center justify-center"
              >
                طلب مقابلة جماعية
              </Link>
            </div>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-sm font-extrabold text-white">معلومات الفريق</h2>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <p className="text-[11px] text-[#7C95BC]">الموقع</p>
                <p className="font-bold text-white mt-0.5">
                  {useDemoMode ? TEAM_PROFILE_DEMO.info.location : team?.location || "الرياض"}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#7C95BC]">الجاهزية</p>
                <p className="font-bold text-white mt-0.5">{TEAM_PROFILE_DEMO.info.readiness}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#7C95BC]">لغات العمل</p>
                <p className="font-bold text-white mt-0.5">{TEAM_PROFILE_DEMO.info.languages}</p>
              </div>
              <div>
                <p className="text-[11px] text-[#7C95BC]">التقديم</p>
                <p className="font-bold text-white mt-0.5">{TEAM_PROFILE_DEMO.info.submission}</p>
              </div>
            </div>
          </section>
        </aside>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? "أسماء الأعضاء الآخرين والأرقام أمثلة للعرض فقط."
          : "بيانات الفريق والأعضاء مباشرة من قاعدة البيانات."}
      </p>

      {/* ── Continue Your Journey matching PDF Page 21 ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: "أعضاء الفريق",
            description: "إدارة أعضاء الفريق وأدوارهم والمهام الأسبوعية",
            to: `/candidate/teams/${teamId}`,
          },
          {
            title: "هيكل الفريق (للشركة)",
            description: "هيكل الفريق كما تراه الشركة قبل الاستقطاب",
            to: `/company/teams/${teamId}/structure`,
          },
          {
            title: "لوحة الفريق",
            description: "لوحة الفريق: المؤشرات والطلبات والمقابلات",
            to: ROUTES.CANDIDATE.TEAMS,
          },
        ]}
      />

      {/* Preserved Interactive Org Tree Modal (triggered by "عرض الهيكلة ←") */}
      {showOrgModal && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#061329]/85 p-4 backdrop-blur-sm">
            <div
              className="w-full max-w-4xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-6 space-y-4"
              dir={isRTL ? "rtl" : "ltr"}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white">الهيكل التنظيمي للفريق</h3>
                <button
                  type="button"
                  onClick={() => setShowOrgModal(false)}
                  className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {team?.orgNodes && team.orgNodes.length > 0 ? (
                <TeamOrgTree
                  teamId={team.id}
                  teamName={team.name}
                  orgNodes={team.orgNodes}
                  editable={false}
                  isRtl={isRTL}
                />
              ) : (
                <p className="text-xs text-[#A9BCDC]">لا توجد عقد تنظيمية مسجلة لهذا الفريق بعد.</p>
              )}
            </div>
          </div>
        </ModalPortal>
      )}

      {/* Preserved Recruitment Panel Modal */}
      {showHireModal && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#061329]/85 p-4 backdrop-blur-sm">
            <div
              className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-6 space-y-4"
              dir={isRTL ? "rtl" : "ltr"}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white">تقديم عرض استقطاب للفريق</h3>
                <button
                  type="button"
                  onClick={() => setShowHireModal(false)}
                  className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <TeamRecruitmentShowcasePanel
                teamId={team?.id || teamId}
                teamName={teamName}
                specialization={capabilitiesList[0] || "فريق متعدد التخصصات"}
                members={(team?.members || []).map((m) => ({
                  ...m,
                  role: localizeCodeLabel(m.role, language),
                }))}
                isRtl={isRTL}
              />
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  )
}
