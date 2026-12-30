/**
 * CandidateJobsPage.tsx — Screen #25 Apply as a Team (Trilingual AR / EN / HI).
 */
import { useState, useEffect } from "react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { Link } from "react-router-dom"
import { useCandidateJobs } from "../hooks/useCandidateJobs"
import { CandidateJobCard } from "../components/jobs/CandidateJobCard"
import { CandidateJobFilters } from "../components/jobs/CandidateJobFilters"
import { ApplyModal } from "../components/jobs/ApplyModal"
import { MOCK_GROUP_JOBS_SIDEBAR } from "@/mocks/teamAndNetwork.mock"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import type { CandidateJobItem, CandidateJobsFilterParams } from "../types/candidate.types"
import { Briefcase, Sparkles, RefreshCw, ChevronRight, ChevronLeft, Users, Send, CheckCircle2 } from "lucide-react"
import toast from "react-hot-toast"

export function CandidateJobsPage() {
  const { tl, isRTL } = useTrilingual()
  const [filters, setFilters] = useState<CandidateJobsFilterParams>({
    page: 1,
    page_size: 12,
  })

  const [selectedJobForApply, setSelectedJobForApply] = useState<CandidateJobItem | null>(null)
  const [jobDiscoveryMode, setJobDiscoveryMode] = useState<"all" | "team">("team")
  const [selectedGroupJobId, setSelectedGroupJobId] = useState(MOCK_GROUP_JOBS_SIDEBAR[0].id)
  const [pickedMemberIds, setPickedMemberIds] = useState<string[]>(["m1", "m2", "m3"])
  const [teamPitch, setTeamPitch] = useState("")

  const { jobs, total, page, totalPages, isLoading, isError, refetch } = useCandidateJobs(filters)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [filters.page])

  const handleResetFilters = () => {
    setFilters({ page: 1, page_size: 12 })
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44]/90 p-6 sm:p-8 shadow-xl backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#2F6BF0]/15 text-[#8FB4FF] border border-[#2F6BF0]/30 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{tl("الفرص الوظيفية النشطة", "Active Career Opportunities", "सक्रिय करियर अवसर")}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
              {tl("استكشاف الوظائف المتاحة", "Explore Opportunities", "उपलब्ध नौकरियाँ देखें")}
            </h1>
            <p className="text-xs sm:text-sm text-[#A9BCDC]">
              {tl(
                "تصفح أحدث الوظائف المعتمدة في السوق السعودي وقدّم مباشرة باستخدام ملفك المهني.",
                "Browse verified opportunities and apply seamlessly using your profile or team.",
                "सत्यापित नौकरियाँ ब्राउज़ करें और अपनी प्रोफ़ाइल या टीम के साथ आवेदन करें।"
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setJobDiscoveryMode("team")}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                jobDiscoveryMode === "team"
                  ? "bg-[#2F6BF0] border-[#2F6BF0] text-white shadow-md"
                  : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{tl("تقبل فريقاً", "Team Jobs", "टीम नौकरियाँ")}</span>
            </button>
            <button
              type="button"
              onClick={() => setJobDiscoveryMode("all")}
              className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                jobDiscoveryMode === "all"
                  ? "bg-[#2F6BF0] border-[#2F6BF0] text-white shadow-md"
                  : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
              }`}
            >
              {tl(`الكل (${total})`, `All (${total})`, `सभी (${total})`)}
            </button>
            <Link
              to="/candidate/teams"
              className="px-3.5 py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-white"
            >
              {tl("أعضاء فريقي", "My Team", "मेरी टीम")}
            </Link>
          </div>
        </div>
      </div>

      {/* Split Group Job List & Sticky Quick Team Application Panel */}
      {jobDiscoveryMode === "team" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-3">
            {MOCK_GROUP_JOBS_SIDEBAR.map((gj) => {
              const active = selectedGroupJobId === gj.id
              return (
                <div
                  key={gj.id}
                  onClick={() => setSelectedGroupJobId(gj.id)}
                  className={`rounded-2xl border p-4 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    active
                      ? "bg-[#112754] border-[#2F6BF0] shadow-[var(--faeda-shadow-glow)]"
                      : "bg-[#0C1F44] border-[#1E3B75] hover:border-[#2F6BF0]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-white font-black text-base shrink-0">
                      {tl("ش", "C", "क")}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-white truncate">{gj.title}</h3>
                      <p className="text-[11px] text-[#A9BCDC] truncate">
                        {gj.company} · {gj.city}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-[#091936] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF]">
                          {gj.structureMode}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[#091936] border border-[#1E3B75] text-[10px] font-bold text-[#D7E3F8]">
                          {gj.rolesCount}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-end shrink-0 space-y-1">
                    <span className="inline-block px-2.5 py-1 rounded-lg bg-[#2F6BF0] text-white text-[11px] font-bold">
                      {gj.badge}
                    </span>
                    <div className="text-[10px] text-[#A9BCDC]">{gj.accepts}</div>
                  </div>
                </div>
              )
            })}
          </div>

          {(() => {
            const activeGj = MOCK_GROUP_JOBS_SIDEBAR.find((x) => x.id === selectedGroupJobId) || MOCK_GROUP_JOBS_SIDEBAR[0]
            const membersRoster = [
              { id: "m1", name: tl("فاطمة محمد", "Fatima Mohammed", "फ़ातिमा मोहम्मद"), sub: tl("مطورة مواقع", "Web Developer", "वेब डेवलपर"), rolePill: tl("المنصب: واجهات", "Role: Frontend", "भूमिका: फ़्रंटएंड") },
              { id: "m2", name: tl("خالد المنصور", "Khalid Al-Mansour", "ख़ालिद अल-मंसूर"), sub: tl("مطور خلفية", "Backend Developer", "बैकएंड डेवलपर"), rolePill: tl("المنصب: خلفية", "Role: Backend", "भूमिका: बैकएंड") },
              { id: "m3", name: tl("سارة العتيبي", "Sarah Al-Otaibi", "सारा अल-ओतैबी"), sub: tl("مصممة تجربة مستخدم", "UX Designer", "UX डिज़ाइनर"), rolePill: tl("المنصب: تصميم", "Role: Design", "भूमिका: डिज़ाइन") },
            ]
            return (
              <div className="lg:col-span-5 rounded-2xl border border-[#2F6BF0]/50 bg-[#0C1F44] p-5 space-y-4 lg:sticky lg:top-24 shadow-2xl">
                <div>
                  <div className="text-[11px] text-[#8FB4FF] font-bold">{tl("التقديم كفريق", "Apply as Team", "टीम के रूप में आवेदन")}</div>
                  <h3 className="text-base font-black text-white mt-0.5">
                    {activeGj.title} · {activeGj.company}
                  </h3>
                  <p className="text-[11px] text-[#A9BCDC] mt-0.5">
                    {tl("الوظيفة تقبل فريقاً من 3 إلى 5 أعضاء وتتيح قبولاً جماعياً.", "Accepts a team of 3-5 members for group hiring.", "3-5 सदस्यों की टीम के साथ सामूहिक आवेदन करें।")}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-white">{tl("الأعضاء المشاركون", "Participating Members", "शामिल सदस्य")}</div>
                  {membersRoster.map((mem) => {
                    const checked = pickedMemberIds.includes(mem.id)
                    return (
                      <button
                        key={mem.id}
                        type="button"
                        onClick={() =>
                          setPickedMemberIds((prev) =>
                            prev.includes(mem.id) ? prev.filter((x) => x !== mem.id) : [...prev, mem.id]
                          )
                        }
                        className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5 flex items-center justify-between gap-2 text-start cursor-pointer hover:border-[#2F6BF0]"
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2 className={`w-4 h-4 shrink-0 ${checked ? "text-[#2F6BF0]" : "text-[#4C6599]"}`} />
                          <div>
                            <div className="text-xs font-bold text-white">{mem.name}</div>
                            <div className="text-[10px] text-[#A9BCDC]">{mem.sub}</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-lg border border-[#1E3B75] bg-[#0C1F44] text-[10px] font-bold text-[#D7E3F8]">
                          {mem.rolePill}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <div>
                  <label className="text-xs font-bold text-white block mb-1.5">
                    {tl("رسالة الفريق", "Team Cover Note", "टीम संदेश")}
                  </label>
                  <textarea
                    rows={3}
                    value={teamPitch}
                    onChange={(e) => setTeamPitch(e.target.value)}
                    placeholder={tl("عرّف الشركة بالفريق وما يميزه...", "Introduce your team's strengths...", "अपनी टीम की विशेषताएँ लिखें...")}
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] p-3 text-xs text-white placeholder-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5 text-[10px]">
                  {[
                    tl("ملف الفريق", "Team Profile", "टीम प्रोफ़ाइल"),
                    tl("ملف الأعمال", "Portfolio", "पोर्टफोलियो"),
                    tl("القيمة السوقية للفريق", "Team Market Value", "टीम बाज़ार मूल्य"),
                  ].map((badge) => (
                    <span key={badge} className="px-2.5 py-1 rounded-lg bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[#8FB4FF] font-bold">
                      {badge}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    toast.success(
                      tl(
                        `تم إرسال طلب التقديم كفريق (${pickedMemberIds.length} أعضاء) إلى ${activeGj.company}`,
                        `Submitted team application (${pickedMemberIds.length} members) to ${activeGj.company}`,
                        `${activeGj.company} को टीम आवेदन (${pickedMemberIds.length} सदस्य) भेजा गया`
                      )
                    )
                  }
                  className="w-full faeda-btn-primary py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{tl("تقديم كفريق", "Submit as Team", "टीम आवेदन भेजें")}</span>
                </button>
              </div>
            )
          })()}
        </div>
      )}

      {jobDiscoveryMode === "all" && (
        <>
          <CandidateJobFilters filters={filters} onChange={setFilters} onReset={handleResetFilters} />

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-64 rounded-2xl bg-[#0C1F44] border border-[#1E3B75] p-5 space-y-4">
                  <div className="h-10 w-32 bg-[#091936] rounded-xl" />
                  <div className="h-6 w-3/4 bg-[#091936] rounded-lg" />
                  <div className="h-4 w-full bg-[#091936]/70 rounded" />
                  <div className="h-4 w-1/2 bg-[#091936]/70 rounded" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-8 text-center space-y-3">
              <h3 className="text-sm font-bold text-white">
                {tl("يرجى تحديث القائمة لعرض كافة الوظائف المباشرة", "Retry to load live opportunities", "नौकरियाँ लोड करने के लिए पुनः प्रयास करें")}
              </h3>
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2F6BF0] text-white text-xs font-bold hover:bg-[#2559D4] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{tl("إعادة المحاولة", "Try Again", "पुनः प्रयास")}</span>
              </button>
            </div>
          ) : jobs && jobs.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {jobs.map((job) => (
                  <CandidateJobCard key={job.id} job={job} onApplyClick={(j) => setSelectedJobForApply(j)} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setFilters({ ...filters, page: page - 1 })}
                    className="p-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:text-white disabled:opacity-40 transition-colors"
                    aria-label="Previous Page"
                  >
                    {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  </button>
                  <span className="text-xs text-[#A9BCDC] px-3 py-1 tabular-nums">
                    {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setFilters({ ...filters, page: page + 1 })}
                    className="p-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] hover:text-white disabled:opacity-40 transition-colors"
                    aria-label="Next Page"
                  >
                    {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#091936] flex items-center justify-center mx-auto text-[#8FB4FF]">
                <Briefcase className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white font-heading">
                {tl("لا توجد وظائف مطابقة للبحث", "No matching opportunities found", "कोई उपयुक्त नौकरी नहीं मिली")}
              </h3>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-slate-200 text-xs font-semibold cursor-pointer"
              >
                <span>{tl("إعادة ضبط الفلاتر", "Reset Filters", "फ़िल्टर रीसेट करें")}</span>
              </button>
            </div>
          )}
        </>
      )}

      {selectedJobForApply && (
        <ApplyModal job={selectedJobForApply} isOpen={Boolean(selectedJobForApply)} onClose={() => setSelectedJobForApply(null)} />
      )}

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {tl(
          "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.",
          "Sample data and figures shown on this page are illustrative.",
          "इस पृष्ठ के आँकड़े केवल उदाहरण हैं।"
        )}
      </p>
      <ContinueJourneyStrip
        items={[
          {
            title: tl("فرق العمل", "My Teams", "मेरी टीमें"),
            description: tl("إدارة فريقك وأعضائه ودعواته", "Manage your squad and members", "अपनी टीम और सदस्यों का प्रबंधन"),
            to: "/candidate/teams",
          },
          {
            title: tl("إنشاء فريق", "Create a Team", "नई टीम बनाएँ"),
            description: tl("كوّن فريقك للتقديم الجماعي", "Build a team for group jobs", "सामूहिक आवेदन के लिए टीम बनाएँ"),
            to: "/candidate/teams/create",
            accent: "sky",
          },
          {
            title: tl("القيمة السوقية", "Market Value", "बाज़ार मूल्य"),
            description: tl("تقييم راتبك المتوقع وتطور مهاراتك", "Benchmark salary & skills", "अपने वेतन मानक देखें"),
            to: "/candidate/market-value",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
