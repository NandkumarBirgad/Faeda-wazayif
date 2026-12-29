/**
 * CandidateApplicationsPage.tsx — Track submitted job applications and status in real-time.
 * Connects Candidate Application → Status Tracking → Career Pipeline.
 */
import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { useCandidateApplications } from "../hooks/useCandidateApplications"
import { ApplicationCard } from "../components/applications/ApplicationCard"
import { ApplicationFilterTabs } from "../components/applications/ApplicationFilterTabs"
import { StandardizedInterviewHub } from "@/features/interviews/components/StandardizedInterviewHub"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { Briefcase, Clock, Compass, RefreshCw, ChevronRight, ChevronLeft, Video } from "lucide-react"

export function CandidateApplicationsPage() {
  const { isRTL } = useTranslation()
  const [activeTabSection, setActiveTabSection] = useState<"applications" | "interviews">("applications")
  const [activeStatus, setActiveStatus] = useState("all")
  const [page, setPage] = useState(1)

  const {
    applications,
    total,
    totalPages,
    isLoading,
    isError,
    refetch,
  } = useCandidateApplications({
    status: activeStatus === "all" ? undefined : activeStatus,
    page,
    page_size: 10,
  })

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [page, activeStatus])

  const handleStatusChange = (newStatus: string) => {
    setActiveStatus(newStatus)
    setPage(1)
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#2F6BF0]/15 text-[#8FB4FF] border border-[#2F6BF0]/30 mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{isRTL ? "متابعة مسار التوظيف" : "Application Pipeline"}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white font-heading">
              {isRTL ? "طلبات التقديم الخاصة بي" : "My Job Applications"}
            </h1>
            <p className="text-xs sm:text-sm text-[#A9BCDC]">
              {isRTL
                ? "تابع مسار وحالة طلبات التقديم وملاحظات مسؤولي التوظيف في الشركات."
                : "Track the real-time status of your applications and recruiter interactions."}
            </p>
          </div>

          <div className="text-xs font-semibold text-[#D7E3F8] px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] self-start sm:self-auto">
            {total} {isRTL ? "طلبات مسجلة" : "applications total"}
          </div>
        </div>

        {/* Primary View Switcher: Applications vs Standardized Personal Interviews */}
        <div className="flex items-center gap-2 pt-4 mt-4 border-t border-[#1E3B75]">
          <button
            onClick={() => setActiveTabSection("applications")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTabSection === "applications"
                ? "bg-[#2F6BF0] text-white shadow-lg shadow-[#2F6BF0]/25"
                : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white hover:border-[#2F6BF0]"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>{isRTL ? "طلبات التقديم الوظيفي" : "Job Applications"}</span>
          </button>

          <button
            onClick={() => setActiveTabSection("interviews")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTabSection === "interviews"
                ? "bg-[#2F6BF0] text-white shadow-lg shadow-[#2F6BF0]/25"
                : "bg-[#091936] border border-[#1E3B75] text-[#A9BCDC] hover:text-white hover:border-[#2F6BF0]"
            }`}
          >
            <Video className="w-3.5 h-3.5 text-[#8FB4FF]" />
            <span>{isRTL ? "المقابلات الشخصية الموحدة" : "Personal Interviews"}</span>
            <span className="px-2 py-0.5 rounded-full bg-[#2F6BF0]/20 text-[#8FB4FF] text-[10px] border border-[#2F6BF0]/30 font-mono">
              Live
            </span>
          </button>
        </div>
      </div>

      {activeTabSection === "interviews" ? (
        <StandardizedInterviewHub userRole="candidate" allowScheduling={false} />
      ) : (
        <>
          {/* Filter Tabs */}
          <ApplicationFilterTabs
            activeStatus={activeStatus}
            onStatusChange={handleStatusChange}
            totalCount={total}
          />

      {/* Applications Grid / List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-44 rounded-2xl bg-[#0B1E42]/80 border border-[#1E3B75] p-5 space-y-3">
              <div className="h-10 w-32 bg-[#091936] rounded-xl" />
              <div className="h-5 w-48 bg-[#091936] rounded-lg" />
              <div className="h-4 w-28 bg-[#091936]/70 rounded" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-rose-500/25 bg-[#0B1E42]/90 p-8 text-center space-y-3">
          <h3 className="text-sm font-bold text-white">
            {isRTL ? "تعذر تحميل طلبات التقديم" : "Unable to load applications"}
          </h3>
          <p className="text-xs text-[#A9BCDC]">
            {isRTL ? "حدث خطأ أثناء جلب الطلبات. يرجى المحاولة مرة أخرى." : "An error occurred while fetching your applications."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2F6BF0] text-white text-xs font-bold hover:bg-[#2559D4] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isRTL ? "إعادة المحاولة" : "Try Again"}</span>
          </button>
        </div>
      ) : applications && applications.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {applications.map((app) => (
              <ApplicationCard key={app.id} application={app} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-2 rounded-xl bg-[#0B1E42] border border-[#1E3B75] text-[#D7E3F8] hover:text-white hover:border-[#2F6BF0] disabled:opacity-40 transition-colors"
                aria-label="Previous Page"
              >
                {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>

              <span className="text-xs text-[#A9BCDC] px-3 py-1">
                {page} / {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-2 rounded-xl bg-[#0B1E42] border border-[#1E3B75] text-[#D7E3F8] hover:text-white hover:border-[#2F6BF0] disabled:opacity-40 transition-colors"
                aria-label="Next Page"
              >
                {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          )}
        </>
      ) : (
        /* Empty State */
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center mx-auto text-[#8FB4FF]">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white font-heading">
            {activeStatus === "all"
              ? (isRTL ? "لم تقم بالتقديم على أي فرصة بعد" : "No applications submitted yet")
              : (isRTL ? "لا توجد طلبات بهذه الحالة" : "No applications with this status")}
          </h3>
          <p className="text-xs text-[#A9BCDC] max-w-md mx-auto">
            {isRTL
              ? "استكشف الفرص الوظيفية المتاحة وقدّم مباشرة باستخدام ملفك المهني المعتمد."
              : "Explore matching career opportunities and apply directly using your verified profile."}
          </p>
          <div className="pt-2">
            <Link
              to={ROUTES.CANDIDATE.JOBS}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6BF0] text-white text-xs font-bold shadow-lg shadow-[#2F6BF0]/25 hover:bg-[#2559D4] transition-all"
            >
              <Compass className="w-4 h-4" />
              <span>{isRTL ? "استكشاف الفرص الوظيفية" : "Explore Opportunities"}</span>
            </Link>
          </div>
        </div>
      )}
      </>
      )}

      <ContinueJourneyStrip
        items={[
          { title: isRTL ? "لوحتي" : "My Dashboard", description: isRTL ? "متابعة المؤشرات والمقابلات" : "KPIs & interviews overview", to: ROUTES.CANDIDATE.DASHBOARD },
          { title: isRTL ? "الوظائف" : "Jobs", description: isRTL ? "استكشف فرصاً جديدة" : "Explore new roles", to: ROUTES.CANDIDATE.JOBS },
          { title: isRTL ? "المقابلات" : "Interviews", description: isRTL ? "المقابلات المجدولة والمحاضر" : "Scheduled interviews & reports", to: ROUTES.CANDIDATE.INTERVIEWS },
        ]}
      />
    </div>
  )
}
