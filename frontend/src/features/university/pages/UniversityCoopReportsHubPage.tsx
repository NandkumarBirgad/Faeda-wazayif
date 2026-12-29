/**
 * features/university/pages/UniversityCoopReportsHubPage.tsx
 *
 * Matches PDF Page 49 — "تقارير الطلاب / المشرف الأكاديمي":
 * - Top filters (الفصل، الأسبوع، التخصص)
 * - 4 KPIs (تقارير هذا الأسبوع 84%، بانتظار المراجعة 18، متأخرة 5 طلاب، معاد للتعديل 2)
 * - Tabs (الكل / بانتظار المراجعة / متأخرة / معاد للتعديل / معتمدة)
 * - Paginated Reports Table linking directly to /university/coop/report/:id
 * - 8-week Colored Heatmap Matrix ("خريطة التسليم عبر الفصل")
 * - Bottom Weekly Attendance Grid ("ساعات الحضور هذا الأسبوع")
 * - Actionable Reminder Panel ("بحاجة إلى تذكير") + Compliance Indicators
 */
import { useState, useMemo, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  FileText,
  Users,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { MOCK_COOP_SUPERVISEES } from "@/mocks/universityCoop.mock"
import { portalService } from "@/shared/services/portal.service"
import {
  FaedaCard,
  FaedaSubCard,
  FaedaButton,
  FaedaSelect,
  FaedaTabs,
  FaedaTable,
  FaedaStatusBadge,
  FaedaSectionTitle,
  FaedaProgressBar,
  FaedaAvatar,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function UniversityCoopReportsHubPage() {
  const { language, isRTL } = useTranslation()
  const navigate = useNavigate()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [semester, setSemester] = useState("الأول 2026")
  const [weekNum, setWeekNum] = useState("الأسبوع الثامن")
  const [majorFilter, setMajorFilter] = useState("الكل")
  const [statusTab, setStatusTab] = useState("all")
  const [remindedIds, setRemindedIds] = useState<number[]>([])
  const [liveReportsCount, setLiveReportsCount] = useState<number | null>(null)

  useEffect(() => {
    portalService
      .getCoopReports()
      .then((rows) => {
        if (Array.isArray(rows)) setLiveReportsCount(rows.length)
      })
      .catch(() => {})
  }, [])
  void liveReportsCount

  const filteredReports = useMemo(() => {
    return MOCK_COOP_SUPERVISEES.filter((item) => {
      if (majorFilter !== "الكل" && item.major !== majorFilter) return false
      if (statusTab === "pending") return item.reviewStatus === "بانتظار المراجعة"
      if (statusTab === "late") return item.reviewStatus === "متأخر"
      if (statusTab === "revise") return item.reviewStatus === "معاد للتعديل"
      if (statusTab === "approved") return item.reviewStatus === "معتمد"
      return true
    })
  }, [majorFilter, statusTab])

  const lateOrRevise = MOCK_COOP_SUPERVISEES.filter(
    (s) => s.reviewStatus === "متأخر" || s.reviewStatus === "معاد للتعديل"
  )

  const handleRemindOne = (id: number, name: string) => {
    setRemindedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
    toast.success(L(`تم إرسال تنبيه تسليم التقرير إلى ${name}`, `Reminder sent to ${name}`))
  }

  const handleRemindAll = () => {
    setRemindedIds(lateOrRevise.map((s) => s.id))
    toast.success(L(`تم تذكير جميع المتأخرين (${lateOrRevise.length} طلاب)`, `Reminded ${lateOrRevise.length} trainees`))
  }

  const toneForReviewStatus = (s: string) => {
    if (s === "معتمد") return "success" as const
    if (s === "متأخر") return "danger" as const
    if (s === "معاد للتعديل") return "warning" as const
    return "primary" as const
  }

  const cellStyle = (code: string) => {
    if (code === "done") return "bg-[#2F6BF0] border-[#6FA1FF]/50 text-white"
    if (code === "pending") return "bg-amber-500/80 border-amber-300/50 text-white"
    if (code === "revise") return "bg-orange-500/80 border-orange-300/50 text-white"
    if (code === "late") return "bg-rose-600/85 border-rose-400/50 text-white"
    return "bg-[#091936] border-[#1E3B75] text-[#6E8AB7]"
  }

  return (
    <div className="space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header + Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-[#2F6BF0]" />
            <span>{L("تقارير الطلاب والأسبوع التعاوني", "Co-op Student Reports Hub")}</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)] mt-1">
            {L(
              "متابعة تسليم التقارير الأسبوعية، خريطة الالتزام عبر الفصل، وساعات الحضور الموثقة.",
              "Track weekly co-op submissions, 8-week compliance heatmap, and verified attendance hours."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <FaedaSelect value={semester} onChange={(e) => setSemester(e.target.value)}>
              <option value="الأول 2026">الفصل الأول 2026</option>
              <option value="الثاني 2026">الفصل الثاني 2026</option>
            </FaedaSelect>
          </div>
          <div className="w-40">
            <FaedaSelect value={weekNum} onChange={(e) => setWeekNum(e.target.value)}>
              <option value="الأسبوع الثامن">الأسبوع الثامن</option>
              <option value="الأسبوع السابع">الأسبوع السابع</option>
            </FaedaSelect>
          </div>
          <div className="w-40">
            <FaedaSelect value={majorFilter} onChange={(e) => setMajorFilter(e.target.value)}>
              <option value="الكل">كل التخصصات</option>
              <option value="علوم الحاسب">علوم الحاسب</option>
              <option value="هندسة البرمجيات">هندسة البرمجيات</option>
              <option value="المحاسبة">المحاسبة</option>
              <option value="إدارة الأعمال">إدارة الأعمال</option>
            </FaedaSelect>
          </div>
          <FaedaButton size="sm" variant="outline" onClick={() => { setMajorFilter("الكل"); setStatusTab("all") }}>
            <RotateCcw className="w-3.5 h-3.5" />
          </FaedaButton>
          <FaedaButton size="sm" onClick={handleRemindAll}>
            <Bell className="w-3.5 h-3.5" />
            <span>{L("تذكير الجميع", "Remind All")}</span>
          </FaedaButton>
        </div>
      </div>

      {/* 4 KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: L("تقارير هذا الأسبوع", "This Week Submissions"), value: "84%", note: L("42 من 50 طالباً", "42 of 50 trainees"), icon: FileText, tone: "primary" as const },
          { label: L("بانتظار المراجعة", "Pending Review"), value: "18", note: L("تقرير جاهز للتقييم", "Reports ready"), icon: Clock, tone: "warning" as const },
          { label: L("متأخرة", "Late Submissions"), value: "5 طلاب", note: L("تجاوزوا موعد الخميس", "Missed Thursday deadline"), icon: AlertTriangle, tone: "danger" as const },
          { label: L("معاد للتعديل", "Returned for Revision"), value: "2", note: L("بانتظار إعادة الرفع", "Awaiting student update"), icon: CheckCircle2, tone: "success" as const },
        ].map((k, i) => {
          const Icon = k.icon
          return (
            <FaedaCard key={i} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--faeda-ink-muted)]">{k.label}</span>
                <div className="w-9 h-9 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF]">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-white tabular-nums">{k.value}</div>
              <div className="text-[11px] text-[#8FB4FF]">{k.note}</div>
            </FaedaCard>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-6">
          <FaedaCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <FaedaSectionTitle
                title={L("قائمة تقارير الأسبوع", "Weekly Reports List")}
                subtitle={L(`${semester} · ${weekNum}`, `${semester} · ${weekNum}`)}
              />
              <FaedaTabs
                activeId={statusTab}
                onChange={setStatusTab}
                tabs={[
                  { id: "all", label: L("الكل", "All"), count: MOCK_COOP_SUPERVISEES.length },
                  { id: "pending", label: L("بانتظار المراجعة", "Pending") },
                  { id: "late", label: L("متأخرة", "Late") },
                  { id: "revise", label: L("معاد للتعديل", "Revise") },
                  { id: "approved", label: L("معتمدة", "Approved") },
                ]}
              />
            </div>

            <FaedaTable
              headers={[
                L("الطالب والتخصص", "Student & Major"),
                L("جهة التدريب", "Host Company"),
                L("ساعات الأسبوع", "Weekly Hours"),
                L("وقت التسليم", "Submitted"),
                L("الحالة", "Status"),
                L("مراجعة", "Review"),
              ]}
            >
              {filteredReports.map((s) => (
                <tr key={s.id} className="hover:bg-[#091936]/60 transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      <FaedaAvatar name={s.name} size="sm" />
                      <div>
                        <div className="font-extrabold text-white text-xs">{s.name}</div>
                        <div className="text-[11px] text-[var(--faeda-ink-muted)]">{s.major}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-xs text-[var(--faeda-ink-soft)]">{s.company}</td>
                  <td className="py-3 px-3 font-bold text-white text-xs">{s.hoursWeek}</td>
                  <td className="py-3 px-3 text-[11px] text-[var(--faeda-ink-muted)]">{s.submittedAt}</td>
                  <td className="py-3 px-3">
                    <FaedaStatusBadge tone={toneForReviewStatus(s.reviewStatus)}>{s.reviewStatus}</FaedaStatusBadge>
                  </td>
                  <td className="py-3 px-3">
                    <FaedaButton
                      size="xs"
                      variant="primary"
                      onClick={() => navigate(`/university/coop/report/${s.id}`)}
                    >
                      <span>{L("عرض", "Review")}</span>
                      {isRTL ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                    </FaedaButton>
                  </td>
                </tr>
              ))}
            </FaedaTable>
          </FaedaCard>

          {/* 8-week Colored Heatmap Matrix ("خريطة التسليم عبر الفصل") */}
          <FaedaCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <FaedaSectionTitle
                title={L("خريطة التسليم عبر الفصل (8 أسابيع)", "Semester Submission Heatmap (8 Weeks)")}
                subtitle={L("متابعة بصرية لانتظام تسليم كل طالب من الأسبوع 1 إلى الأسبوع 8", "Visual per-week compliance grid")}
              />
              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                <span className="inline-flex items-center gap-1 text-[#8FB4FF]"><span className="w-2.5 h-2.5 rounded bg-[#2F6BF0]" />{L("سُلّم", "Done")}</span>
                <span className="inline-flex items-center gap-1 text-amber-300"><span className="w-2.5 h-2.5 rounded bg-amber-500" />{L("بانتظار المراجعة", "Pending")}</span>
                <span className="inline-flex items-center gap-1 text-orange-300"><span className="w-2.5 h-2.5 rounded bg-orange-500" />{L("معاد للتعديل", "Revise")}</span>
                <span className="inline-flex items-center gap-1 text-rose-300"><span className="w-2.5 h-2.5 rounded bg-rose-600" />{L("متأخر", "Late")}</span>
              </div>
            </div>

            <div className="space-y-2.5">
              {MOCK_COOP_SUPERVISEES.map((st) => (
                <div key={st.id} className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-2.5">
                  <div className="col-span-4 sm:col-span-3 text-xs font-extrabold text-white truncate">{st.name}</div>
                  <div className="col-span-8 sm:col-span-9 grid grid-cols-8 gap-1.5">
                    {st.weeks.map((wk, wIdx) => (
                      <button
                        key={wIdx}
                        type="button"
                        onClick={() => navigate(`/university/coop/report/${st.id}?week=${wIdx + 1}`)}
                        title={`${st.name} - أ${wIdx + 1}`}
                        className={`h-7 rounded-lg border text-[10px] font-bold flex items-center justify-center cursor-pointer transition-transform hover:scale-105 ${cellStyle(wk)}`}
                      >
                        أ{wIdx + 1}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </FaedaCard>

          {/* Weekly Attendance Grid ("ساعات الحضور هذا الأسبوع") */}
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle
              title={L("ساعات الحضور هذا الأسبوع", "Weekly Verified Attendance Log")}
              subtitle={L("الساعات المسجلة تلقائياً من حضور الطلاب من الأحد إلى الخميس", "Auto-synced Sunday to Thursday work windows")}
            />
            <FaedaTable
              headers={[
                L("الطالب", "Trainee"),
                L("الأحد", "Sun"),
                L("الاثنين", "Mon"),
                L("الثلاثاء", "Tue"),
                L("الأربعاء", "Wed"),
                L("الخميس", "Thu"),
                L("المجموع", "Total"),
              ]}
            >
              {MOCK_COOP_SUPERVISEES.map((st) => (
                <tr key={st.id}>
                  <td className="py-2.5 px-3 font-extrabold text-white text-xs">{st.name}</td>
                  {st.dailyRange.slice(0, 5).map((cell, ci) => (
                    <td key={ci} className="py-2.5 px-2 text-[10px] text-[var(--faeda-ink-soft)] whitespace-nowrap">
                      {cell === "غياب" ? <span className="text-rose-400 font-bold">غياب</span> : cell}
                    </td>
                  ))}
                  <td className="py-2.5 px-3 font-black text-[#8FB4FF] text-xs">{st.dailyRange[5]} س</td>
                </tr>
              ))}
            </FaedaTable>
          </FaedaCard>
        </div>

        {/* Sticky Sidebar: Needs Reminder + Compliance */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <FaedaCard className="space-y-4">
            <div className="flex items-center justify-between">
              <FaedaSectionTitle
                title={L("بحاجة إلى تذكير", "Needs Reminder")}
                subtitle={L("متأخرون أو معاد للتعديل", "Late or awaiting updates")}
              />
              <Users className="w-4 h-4 text-[#8FB4FF]" />
            </div>
            <div className="space-y-2.5">
              {lateOrRevise.map((st) => {
                const isSent = remindedIds.includes(st.id)
                return (
                  <FaedaSubCard key={st.id} className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold text-white">{st.name}</div>
                      <div className="text-[11px] text-[var(--faeda-ink-muted)]">
                        {st.company} · <span className="text-rose-300">{st.reviewStatus}</span>
                      </div>
                    </div>
                    <FaedaButton
                      size="xs"
                      variant={isSent ? "outline" : "primary"}
                      onClick={() => handleRemindOne(st.id, st.name)}
                    >
                      <Bell className="w-3 h-3" />
                      <span>{isSent ? L("تم التذكير", "Sent") : L("تذكير", "Remind")}</span>
                    </FaedaButton>
                  </FaedaSubCard>
                )
              })}
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-4">
            <FaedaSectionTitle title={L("مؤشرات الالتزام الأكاديمي", "Compliance Indicators")} />
            <div className="space-y-3">
              <FaedaProgressBar value={88} max={100} label={L("نسبة تسليم التقارير بالموعد", "On-time submission")} valueText="88%" />
              <FaedaProgressBar value={92} max={100} label={L("متوسط ساعات الحضور", "Attendance target met")} valueText="92%" tone="success" />
              <FaedaProgressBar value={78} max={100} label={L("اعتماد مشرفي الجهات", "Site supervisor sign-off")} valueText="78%" />
            </div>
          </FaedaCard>
        </div>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: "مسؤول التدريب التعاوني",
            description: "توزيع الطلاب والمشرفين الميدانيين",
            to: "/university/coop-coordinator",
            accent: "cobalt",
          },
          {
            title: "تقييم الطالب",
            description: "تسجيل التقييم النهائي واعتماده",
            to: "/university/student-evaluation",
            accent: "sky",
          },
          {
            title: "التدريب التعاوني",
            description: "متابعة جهات التدريب وساعات الحضور",
            to: "/university/coop-supervision",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
