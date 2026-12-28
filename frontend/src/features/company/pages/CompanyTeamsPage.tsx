import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { localizeCodeLabel } from "@/lib/domain-labels"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { useCompanyTeams } from "../hooks/useCompanyTeams"
import { CompanyTeamCard } from "../components/CompanyTeamCard"
import type { CompanyTeamItem } from "../types/company.types"
import { ModalPortal } from "@/shared/components/ui/ModalPortal"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import {
  Layers,
  Search,
  Loader2,
  X,
  CheckCircle2,
  MessageSquare,
  Users,
  GitBranch,
  UserPlus,
} from "lucide-react"
import toast from "react-hot-toast"

export function CompanyTeamsPage() {
  const { isRTL } = useTranslation()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState("")
  const [specializationFilter, setSpecializationFilter] = useState("")
  const [recruitMode, setRecruitMode] = useState<"full" | "members" | "structured" | "flat">("full")
  const [selectedMembersByTeam, setSelectedMembersByTeam] = useState<Record<string, string[]>>({
    squad1: ["m1", "m2"],
    squad2: ["m4"],
  })
  const [selectedTeam, setSelectedTeam] = useState<CompanyTeamItem | null>(null)

  const toggleTeamMemberPick = (teamKey: string, memberKey: string) => {
    setSelectedMembersByTeam((prev) => {
      const cur = prev[teamKey] || []
      return {
        ...prev,
        [teamKey]: cur.includes(memberKey) ? cur.filter((x) => x !== memberKey) : [...cur, memberKey],
      }
    })
  }

  const { data, isLoading, error } = useCompanyTeams({
    q: searchQuery || undefined,
    specialization: specializationFilter || undefined,
  })

  return (
    <div className="space-y-8" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-black text-white sm:text-2xl flex items-center gap-2">
            <Layers className="h-7 w-7 text-[#8FB4FF]" />
            <span>{isRTL ? "استكشاف وتوظيف الفرق المهنية" : "Professional Squads & Teams"}</span>
          </h1>
          <p className="mt-1 text-xs text-[#A9BCDC]">
            {isRTL
              ? "تعاقد مع فرق تقنية ومهنية متكاملة ذات قدرات متناغمة لتسريع تسليم مشاريع منشأتك"
              : "Hire high-performing, cross-functional squads with complementary capabilities"}
          </p>
        </div>
      </div>

      {/* ── PDF Page 5 Recruitment Mode Switcher ("طريقة الاستقطاب") ── */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold text-white">{isRTL ? "طريقة الاستقطاب" : "Recruitment Mode"}</div>
          <div className="text-[11px] text-[#A9BCDC]">{isRTL ? "اختر أكثر من شخص، من فريق واحد أو أكثر" : "Hire whole team or select individual members"}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "full" as const, icon: Users, label: isRTL ? "فريق كامل" : "Full Squad" },
            { id: "members" as const, icon: UserPlus, label: isRTL ? "+ أعضاء محددون" : "+ Pick Members" },
            { id: "structured" as const, icon: GitBranch, label: isRTL ? "بهيكلة الفريق" : "Hierarchical" },
            { id: "flat" as const, icon: Layers, label: isRTL ? "بلا هيكلة" : "Flat Squad" },
          ].map((m) => {
            const Icon = m.icon
            const active = recruitMode === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setRecruitMode(m.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  active
                    ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                    : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── PDF Page 5 Dual Selective Recruitment Cards ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {[
          {
            key: "squad1",
            name: isRTL ? "فريق فائدة" : "Faeda Product Squad",
            field: isRTL ? "تطوير المواقع" : "Web Engineering",
            badge: isRTL ? "متاح" : "Available",
            members: [
              { id: "m1", name: "فاطمة محمد", role: isRTL ? "مطورة مواقع" : "Frontend Dev" },
              { id: "m2", name: "خالد المنصور", role: isRTL ? "مطور خلفية" : "Backend Dev" },
              { id: "m3", name: "سارة العتيبي", role: isRTL ? "مصممة تجربة مستخدم" : "UX Designer" },
            ],
          },
          {
            key: "squad2",
            name: isRTL ? "فريق نموذج 2" : "Design & UI Squad 2",
            field: isRTL ? "التصميم والمنتجات" : "Product Design",
            badge: isRTL ? "متاح" : "Available",
            members: [
              { id: "m4", name: "نورة القحطاني", role: isRTL ? "مديرة تصميم" : "Design Lead" },
              { id: "m5", name: "فيصل الحربي", role: isRTL ? "مصمم واجهات" : "UI Designer" },
            ],
          },
        ].map((card) => {
          const picked = selectedMembersByTeam[card.key] || []
          return (
            <div key={card.key} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-11 h-11 rounded-2xl bg-[#2F6BF0] text-white font-black flex items-center justify-center">
                    {card.name.charAt(0)}
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">{card.name}</h3>
                    <p className="text-[11px] text-[#A9BCDC]">{card.field}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#8FB4FF]">
                  {card.badge}
                </span>
              </div>

              <div className="space-y-2">
                {card.members.map((mem) => {
                  const checked = picked.includes(mem.id)
                  return (
                    <button
                      key={mem.id}
                      type="button"
                      onClick={() => toggleTeamMemberPick(card.key, mem.id)}
                      className={`w-full rounded-xl border p-3 flex items-center justify-between text-xs cursor-pointer transition-all ${
                        checked
                          ? "border-[#2F6BF0] bg-[#102652]"
                          : "border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0]/70"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0]/50 flex items-center justify-center font-bold text-[#8FB4FF]">
                          {mem.name.charAt(0)}
                        </span>
                        <span className="font-bold text-white">{mem.name} · <span className="text-[#A9BCDC] font-normal">{mem.role}</span></span>
                      </div>
                      <span className={`w-5 h-5 rounded-md border flex items-center justify-center ${checked ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "border-[#1E3B75]"}`}>
                        {checked ? "✓" : ""}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    toast.success(
                      isRTL
                        ? `تم إرسال دعوة استقطاب إلى ${picked.length || card.members.length} عضو من ${card.name}`
                        : `Invited ${picked.length || card.members.length} members from ${card.name}`
                    )
                  }
                  className="flex-1 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer"
                >
                  {isRTL ? `استقطاب المحددين (${picked.length})` : `Recruit Selected (${picked.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/teams/1")}
                  className="px-4 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] cursor-pointer"
                >
                  {isRTL ? "الملف" : "Profile"}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── PDF Page 19 Interactive Team Hierarchy Recruitment Tree ("هيكل الفريق للشركات") ── */}
      {recruitMode === "structured" && (
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3B75] pb-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-[#2F6BF0] text-white font-black flex items-center justify-center">ف</span>
              <div>
                <h2 className="text-lg font-black text-white">{isRTL ? "فريق فائدة — الهيكل التنظيمي" : "Faeda Squad Hierarchy"}</h2>
                <p className="text-xs text-[#A9BCDC]">{isRTL ? "تطوير المواقع · عرض هيكل الفريق للشركات" : "Web Engineering · Team Org Chart for Employers"}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => navigate("/company/mail")}
                className="px-3.5 py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] cursor-pointer"
              >
                {isRTL ? "راسل الفريق" : "Message Team"}
              </button>
              <button
                type="button"
                onClick={() =>
                  toast.success(isRTL ? "تم إرسال عرض استقطاب الفريق بالكامل عبر البريد" : "Team offer sent!")
                }
                className="px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer"
              >
                {isRTL ? "استقطاب الفريق كاملاً" : "Recruit Whole Squad"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-2.5 text-xs">
                <div className="font-extrabold text-white border-b border-[#1E3B75] pb-2">{isRTL ? "ملخص الفريق" : "Team Summary"}</div>
                <div className="flex justify-between"><span className="text-[#A9BCDC]">عدد الأعضاء</span><span className="font-extrabold text-white tabular-nums">3</span></div>
                <div className="flex justify-between"><span className="text-[#A9BCDC]">مجموع سنوات الخبرة</span><span className="font-extrabold text-white tabular-nums">13</span></div>
                <div className="flex justify-between"><span className="text-[#A9BCDC]">مشاريع منفذة</span><span className="font-extrabold text-white tabular-nums">20</span></div>
                <div className="flex justify-between"><span className="text-[#A9BCDC]">نسبة نجاح المشاريع</span><span className="font-extrabold text-emerald-300 tabular-nums">85%</span></div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <div className="max-w-md mx-auto rounded-2xl border-2 border-[#2F6BF0] bg-[#102652] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-extrabold text-white">فاطمة محمد</div>
                    <div className="text-[11px] text-[#8FB4FF]">قائدة الفريق · مطورة مواقع</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-[#2F6BF0] text-white text-[10px] font-bold">قائد</span>
                </div>
                <div className="text-[11px] text-[#D7E3F8] space-y-0.5">
                  <div>✓ قيادة التطوير ومراجعة التسليم</div>
                  <div>✓ بناء واجهات الموقع والتكامل</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { name: "خالد المنصور", role: "مطور خلفية · 4 سنوات", tasks: ["بناء الخدمات وقواعد البيانات", "واجهات برمجية وأمن التطبيق"] },
                  { name: "سارة العتيبي", role: "مصممة تجربة مستخدم · 3 سنوات", tasks: ["بحث وتحليل احتياجات المستخدم", "النماذج الأولية واختبار القابلية"] },
                ].map((leaf) => (
                  <div key={leaf.name} className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-2">
                    <div className="text-sm font-extrabold text-white">{leaf.name}</div>
                    <div className="text-[11px] text-[#8FB4FF]">{leaf.role}</div>
                    <div className="text-[11px] text-[#A9BCDC] space-y-0.5 pt-1">
                      {leaf.tasks.map((t) => <div key={t}>✓ {t}</div>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Search & Filter ─────────────────────────────────────────── */}
      <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44]/90 p-5 shadow-xl space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#A9BCDC] mb-1.5 flex items-center gap-1.5">
              <Search className="h-3.5 w-3.5 text-[#8FB4FF]" />
              <span>{isRTL ? "البحث في الفرق:" : "Search Squads:"}</span>
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRTL ? "اسم الفريق، التخصص، أو القدرة..." : "Squad name, skill..."}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#A9BCDC] mb-1.5">
              {isRTL ? "التخصص والبرنامج:" : "Specialization:"}
            </label>
            <input
              type="text"
              value={specializationFilter}
              onChange={(e) => setSpecializationFilter(e.target.value)}
              placeholder={isRTL ? "مثال: تطوير سحابي، ذكاء اصطناعي..." : "e.g. Full-stack, DevOps..."}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] text-white text-xs placeholder:text-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* ── Teams Grid ───────────────────────────────────────────────── */}
      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-[#A9BCDC]">
            <Loader2 className="h-8 w-8 animate-spin text-[#2F6BF0]" />
            <span className="text-xs font-semibold">
              {isRTL ? "جاري استكشاف الفرق المهنية..." : "Loading Squads..."}
            </span>
          </div>
        </div>
      ) : error || !data ? (
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 text-center text-[#A9BCDC] text-xs font-bold">
          {isRTL ? "استخدم بطاقات الاستقطاب التفاعلية أعلاه لتحديد أعضاء الفرق والتواصل المباشر." : "Use the squad recruitment cards above to invite teams."}
        </div>
      ) : data.teams.length === 0 ? (
        <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44]/90 p-12 text-center text-[#A9BCDC] space-y-3">
          <Layers className="mx-auto h-12 w-12 text-[#8FB4FF]/50" />
          <h3 className="text-sm font-bold text-white">
            {isRTL ? "لا توجد فرق مهنية مطابقة لمعايير البحث" : "No squads found"}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {isRTL
              ? "جرّب البحث بكلمات عامة أو إزالة الفلاتر لعرض الفرق المهنية المسجلة في المنصة."
              : "Try adjusting your search criteria."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {data.teams.map((team) => (
            <CompanyTeamCard
              key={team.id}
              team={team}
              onView={(t) => setSelectedTeam(t)}
              isRtl={isRTL}
            />
          ))}
        </div>
      )}

      {/* ── Team Detail Modal for Employers ──────────────────────────── */}
      {selectedTeam && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 animate-in fade-in" dir={isRTL ? "rtl" : "ltr"}>
            <div
            className="fixed inset-0 bg-[#061329]/85 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedTeam(null)}
          />

          <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-6 sm:p-8 shadow-2xl z-10 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-6 border-b border-[#1E3B75]">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 shrink-0 rounded-2xl border border-[#2F6BF0]/40 bg-[#091936] flex items-center justify-center text-[#8FB4FF] font-bold text-2xl overflow-hidden shadow-inner">
                  {selectedTeam.logoUrl ? (
                    <img
                      src={selectedTeam.logoUrl}
                      alt={selectedTeam.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Layers className="h-8 w-8" />
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-xs font-bold text-[#8FB4FF] uppercase tracking-wider">
                    {localizeCodeLabel(selectedTeam.specialization, isRTL ? "ar" : "en")}
                  </span>
                  <h2 className="text-xl font-bold text-white">{selectedTeam.name}</h2>
                  <p className="text-xs text-[#A9BCDC]">
                    {selectedTeam.memberCount} {isRTL ? "أعضاء متخصصين" : "squad members"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
                className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white hover:bg-[#091936]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* About / Achievements */}
            {selectedTeam.about && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#A9BCDC] mb-2">
                  {isRTL ? "عن الفريق والرؤية" : "About the Squad"}
                </h3>
                <p className="text-xs text-[#D7E3F8] leading-relaxed rounded-2xl bg-[#091936] border border-[#1E3B75] p-4">
                  {selectedTeam.about}
                </p>
              </div>
            )}

            {/* Combined Capabilities Matrix */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#A9BCDC] mb-2">
                {isRTL ? "مصفوفة القدرات المشتركة" : "Capability Matrix"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedTeam.capabilities.map((cap, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/40 text-[#8FB4FF] text-xs font-medium"
                  >
                    {localizeCodeLabel(cap, isRTL ? "ar" : "en")}
                  </span>
                ))}
              </div>
            </div>

            {/* Members Roster */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#A9BCDC] mb-2">
                {isRTL ? "أعضاء الفريق والتشكيلة" : "Squad Members"}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {selectedTeam.members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 rounded-2xl bg-[#091936] border border-[#1E3B75] p-3.5"
                  >
                    <div className="h-10 w-10 shrink-0 rounded-xl bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 flex items-center justify-center text-[#8FB4FF] font-bold text-xs overflow-hidden">
                      {m.avatarUrl ? (
                        <img src={m.avatarUrl} alt={m.name} className="h-full w-full object-cover" />
                      ) : (
                        m.name.slice(0, 2)
                      )}
                    </div>
                    <div className="space-y-0.5 truncate">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-white truncate">{m.name}</span>
                        {m.isVerified && (
                          <CheckCircle2 className="h-3 w-3 text-[#8FB4FF] shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-[#A9BCDC] truncate">{m.headline}</p>
                      <span className="text-[10px] text-[#7C95BC]">
                        {m.yearsOfExperience} {isRTL ? "خبرة" : "exp"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="pt-6 border-t border-[#1E3B75] flex items-center justify-between">
              <Link
                to={`${ROUTES.COMPANY.CHAT}?new=true&type=TEAM_COMPANY&targetId=${selectedTeam.id}&contextType=team&contextId=${selectedTeam.id}&subject=${encodeURIComponent('تواصل مع فريق ' + selectedTeam.name)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold shadow-md transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{isRTL ? "مراسلة الفريق" : "Contact Squad"}</span>
              </Link>

              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
                className="px-5 py-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-white text-xs font-bold transition-colors"
              >
                {isRTL ? "إغلاق" : "Close"}
              </button>
            </div>
          </div>
        </div>
      </ModalPortal>
    )}

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {isRTL ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط." : "Sample data and figures shown on this page are illustrative."}
      </p>
      <ContinueJourneyStrip
        items={[
          {
            title: isRTL ? "نشر وظيفة جماعية" : "Post a Group Job",
            description: isRTL ? "نشر وظيفة جماعية موجهة للفرق" : "Multi-role group job listing",
            to: "/company/jobs/publish-team",
          },
          {
            title: isRTL ? "ملف كفاءة" : "Candidate Profile",
            description: isRTL ? "ملف الكفاءة: التوافق والقيمة السوقية والشهادات الموثقة" : "Talent profile & verified certs",
            to: "/company/talent/1",
            accent: "sky",
          },
          {
            title: isRTL ? "المقابلات" : "Interviews",
            description: isRTL ? "جدول المقابلات وإدارتها" : "Manage scheduled interviews",
            to: "/company/interviews",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
