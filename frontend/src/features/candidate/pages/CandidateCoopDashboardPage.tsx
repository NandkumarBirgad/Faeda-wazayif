/**
 * features/candidate/pages/CandidateCoopDashboardPage.tsx
 *
 * Matches PDF Page 50 — "لوحتي — التدريب التعاوني" (Student Co-op Daily Check-in & Schedule):
 * - Top Hero with Week 8 of 16, 40% completion ring, employer & supervisors
 * - Live Attendance Check-in/Check-out & Break widget ("تسجيل الحضور اليوم")
 * - Weekly Reports list + "+ كتابة تقرير جديد" CTA (links to Page 47)
 * - Editable 5-day Sun–Thu Schedule ("ساعاتي هذا الأسبوع · من كم إلى كم") + visual timeline + table
 * - Supervisor cards & interactive Tasks checklist
 */
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Coffee,
  LogOut,
  FileText,
  Plus,
  MapPin,
  Phone,
  MessageSquare,
  Edit3,
  CheckCircle2,
  Circle,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { MOCK_WEEKLY_SCHEDULE_DAYS } from "@/mocks/universityCoop.mock"
import {
  FaedaCard,
  FaedaButton,
  FaedaProgressBar,
  FaedaRadialProgress,
  FaedaSectionTitle,
  FaedaStatusBadge,
  FaedaTable,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

const TIME_OPTIONS = ["7:30 ص", "8:00 ص", "8:30 ص", "9:00 ص", "12:00 م", "1:00 م", "2:00 م", "4:30 م", "5:00 م"]

export function CandidateCoopDashboardPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [onBreak, setOnBreak] = useState(false)
  const [checkedOut, setCheckedOut] = useState(false)
  const [editingHours, setEditingHours] = useState(false)
  const [days, setDays] = useState(MOCK_WEEKLY_SCHEDULE_DAYS)
  const [tasks, setTasks] = useState([
    { id: 1, title: "اختبارات وحدة المستخدمين", due: "الخميس", done: false },
    { id: 2, title: "توثيق الواجهة البرمجية", due: "الأحد القادم", done: false },
    { id: 3, title: "مراجعة الشيفرة مع المشرف", due: "تم", done: true },
    { id: 4, title: "ربط صفحة تسجيل الدخول", due: "تم", done: true },
  ])

  const totalNetHours = days.reduce((s, d) => s + d.netHours, 0)

  const updateDayTime = (idx: number, field: "start" | "end", val: string) => {
    setDays((prev) =>
      prev.map((d, i) => {
        if (i !== idx) return d
        const nextHours = field === "end" && val.startsWith("1:") ? 4 : field === "end" && val.startsWith("2:") ? 5 : field === "end" && val.startsWith("4:") ? 7 : 8
        return { ...d, [field]: val, netHours: nextHours }
      })
    )
    toast.success(L("تم تحديث ساعات اليوم تلقائياً", "Day schedule updated"))
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Top Hero Card matching Page 50 ── */}
      <FaedaCard className="p-6 bg-gradient-to-l from-[#10295B] via-[#0C1F44] to-[#081736]">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 flex-1">
            <FaedaStatusBadge tone="primary">{L("التدريب التعاوني · الفصل الثاني", "Co-op Training · Term 2")}</FaedaStatusBadge>
            <h1 className="text-xl sm:text-3xl font-black text-white">
              {L("أهلاً عبدالرحمن، أنت في الأسبوع الثامن من ١٦", "Welcome Abdulrahman, Week 8 of 16")}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--faeda-ink-soft)]">
              {L(
                `أنجزت ٢٥٦ ساعة من ٦٤٠ المطلوبة، وهذا الأسبوع أكملت ${totalNetHours} من ٤٠ ساعة.`,
                `Completed 256 of 640 hours, and ${totalNetHours} of 40 required this week.`
              )}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {[
                { label: L("جهة التدريب", "Host Organization"), val: "شركة — نموذج ١" },
                { label: L("مشرف الجهة", "Site Supervisor"), val: "م. سعد الحربي" },
                { label: L("المشرف الأكاديمي", "Faculty Advisor"), val: "د. خالد السليمان" },
              ].map((b) => (
                <div key={b.label} className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/85 px-3 py-2 text-xs">
                  <div className="text-[10px] text-[var(--faeda-ink-muted)]">{b.label}</div>
                  <div className="font-extrabold text-white mt-0.5">{b.val}</div>
                </div>
              ))}
            </div>
          </div>

          <FaedaRadialProgress percentage={40} label={L("اكتمل", "Done")} size={96} />
        </div>
      </FaedaCard>

      {/* ── Main Split: Weekly Reports (Right 7) + Daily Check-in & Progress (Left 5) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* تقاريري الأسبوعية */}
        <FaedaCard className="lg:col-span-7 space-y-4">
          <FaedaSectionTitle
            title={L("تقاريري الأسبوعية", "My Weekly Reports")}
            subtitle={L("الموعد النهائي للتقرير القادم: الخميس ٢٥ ديسمبر · ١١:٥٩ م", "Next report due Thursday · 11:59 PM")}
            action={
              <FaedaButton size="xs" onClick={() => navigate("/candidate/coop-report")}>
                <Plus className="w-3.5 h-3.5" />
                <span>{L("كتابة تقرير جديد", "Write New Report")}</span>
              </FaedaButton>
            }
          />

          <div className="space-y-2">
            {[
              { wk: "تقرير الأسبوع ٠٨", hrs: "٣٢ ساعة", status: "بانتظار المراجعة", tone: "primary" as const },
              { wk: "تقرير الأسبوع ٠٧", hrs: "٤٠ ساعة", status: "معتمد", tone: "success" as const },
              { wk: "تقرير الأسبوع ٠٦", hrs: "٣٨ ساعة", status: "معتمد", tone: "success" as const },
              { wk: "تقرير الأسبوع ٠٥", hrs: "٣٦ ساعة", status: "معاد للتعديل", tone: "warning" as const },
              { wk: "تقرير الأسبوع ٠٤", hrs: "٤٠ ساعة", status: "معتمد", tone: "success" as const },
              { wk: "تقرير الأسبوع ٠٣", hrs: "٣٩ ساعة", status: "معتمد", tone: "success" as const },
              { wk: "تقرير الأسبوع ٠٢", hrs: "٤٠ ساعة", status: "معتمد", tone: "success" as const },
              { wk: "تقرير الأسبوع ٠١", hrs: "٣٧ ساعة", status: "معتمد", tone: "success" as const },
            ].map((rep) => (
              <button
                key={rep.wk}
                type="button"
                onClick={() => navigate("/candidate/coop-report")}
                className="w-full rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/85 hover:border-[var(--faeda-stroke-strong)] px-3.5 py-2.5 flex items-center justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-start">
                  <FileText className="w-4 h-4 text-[var(--faeda-brand-soft)] shrink-0" />
                  <div>
                    <div className="text-xs font-extrabold text-white">{rep.wk}</div>
                    <div className="text-[10px] text-[var(--faeda-ink-muted)]">{rep.hrs}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <FaedaStatusBadge tone={rep.tone}>{rep.status}</FaedaStatusBadge>
                  <span className="text-[var(--faeda-brand-soft)] text-xs">{isRTL ? "←" : "→"}</span>
                </div>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3 flex items-start gap-2.5 text-xs">
            <MapPin className="w-4 h-4 text-[var(--faeda-brand-soft)] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white">{L("نصيحة المشرف الأكاديمي", "Advisor Tip")}</div>
              <p className="text-[11px] text-[var(--faeda-ink-muted)] mt-0.5">
                {L("اذكر في تقريرك ما أنجزته بالأرقام، وأرفق لقطة من العمل لتُعتمد أسرع.", "Include measurable achievements and a screenshot to speed up approval.")}
              </p>
            </div>
          </div>
        </FaedaCard>

        {/* Left Column: تسجيل الحضور اليوم + تقدمي في الفصل */}
        <div className="lg:col-span-5 space-y-5">
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle
              title={L("تسجيل الحضور اليوم", "Today's Attendance Check-In")}
              subtitle={L("الأحد ٢١ ديسمبر", "Sunday Dec 21")}
            />

            <div className="rounded-2xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-4 text-center space-y-3">
              <div className="text-[11px] text-[var(--faeda-ink-muted)]">{L("الوقت الآن", "Current Time")}</div>
              <div className="text-3xl font-black text-white tabular-nums">١٢:١٤ م</div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface)] p-2.5">
                  <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("حضرت في", "Checked in")}</div>
                  <div className="font-extrabold text-white mt-0.5">٨:٠٧ ص</div>
                </div>
                <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface)] p-2.5">
                  <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("الانصراف المتوقع", "Expected Out")}</div>
                  <div className="font-extrabold text-white mt-0.5">٥:٠٠ م</div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px]">
                <FaedaStatusBadge tone="success">{L("داخل نطاق الجهة", "Inside Geo-Fence")}</FaedaStatusBadge>
                <span className="text-[var(--faeda-ink-muted)]">{L("منذ ٤ ساعات و ٧ دقائق", "4h 7m elapsed")}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <FaedaButton
                  variant={onBreak ? "primary" : "outline"}
                  size="sm"
                  onClick={() => {
                    setOnBreak(!onBreak)
                    toast.success(onBreak ? L("تم استئناف العمل", "Break ended") : L("تم تسجيل بدء الاستراحة", "Break started"))
                  }}
                >
                  <Coffee className="w-3.5 h-3.5" />
                  <span>{onBreak ? L("إنهاء الاستراحة", "End Break") : L("بدء الاستراحة", "Start Break")}</span>
                </FaedaButton>
                <FaedaButton
                  size="sm"
                  variant={checkedOut ? "secondary" : "primary"}
                  onClick={() => {
                    setCheckedOut(true)
                    toast.success(L("تم تسجيل الانصراف واعتماد ساعات اليوم", "Checked out cleanly"))
                  }}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{checkedOut ? L("تم تسجيل الانصراف", "Checked Out") : L("تسجيل الانصراف", "Check Out")}</span>
                </FaedaButton>
              </div>
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-3.5">
            <FaedaSectionTitle title={L("تقدمي في الفصل", "Semester Progress")} />
            <FaedaProgressBar label={L("الساعات المنجزة", "Completed Hours")} value={256} max={640} valueText="٢٥٦ من ٦٤٠" />
            <FaedaProgressBar label={L("التقارير المعتمدة", "Approved Reports")} value={7} max={16} valueText="٧ من ١٦" />
            <FaedaProgressBar label={L("المهام المنجزة", "Completed Tasks")} value={24} max={36} valueText="٢٤ من ٣٦" />
            <FaedaProgressBar label={L("الالتزام بالحضور", "Attendance Score")} value={96} valueText="%٩٦" tone="success" />
          </FaedaCard>
        </div>
      </div>

      {/* ── Full-Width Interactive Hours Schedule ("ساعاتي هذا الأسبوع · من كم إلى كم") ── */}
      <FaedaCard className="space-y-5">
        <FaedaSectionTitle
          title={L("ساعاتي هذا الأسبوع · من كم إلى كم", "My Hours This Week · Check-In & Check-Out")}
          subtitle={L("كل يوم: وقت الحضور، وقت الانصراف، وصافي الساعات", "Daily check-in, check-out, break & net working hours")}
          action={
            <FaedaButton variant="outline" size="xs" onClick={() => setEditingHours(!editingHours)}>
              <Edit3 className="w-3.5 h-3.5" />
              <span>{editingHours ? L("حفظ الأوقات", "Done Editing") : L("تعديل وقت يوم", "Edit Day Hours")}</span>
            </FaedaButton>
          }
        />

        {/* 5 Editable Day Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {days.map((d, idx) => (
            <div key={d.day} className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3.5 text-center space-y-2">
              <div className="text-xs font-extrabold text-white">{d.day}</div>
              <div className="text-[10px] text-[var(--faeda-ink-muted)]">{d.label.split(" ").slice(1).join(" ")}</div>

              <div className="space-y-1.5 pt-1 text-xs">
                <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("من", "From")}</div>
                {editingHours ? (
                  <select
                    value={d.start}
                    onChange={(e) => updateDayTime(idx, "start", e.target.value)}
                    className="w-full rounded-lg border border-[var(--faeda-stroke-strong)] bg-[var(--faeda-surface)] px-2 py-1 text-xs font-bold text-white"
                  >
                    {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                ) : (
                  <div className="font-extrabold text-white">{d.start}</div>
                )}

                <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("إلى", "To")}</div>
                {editingHours ? (
                  <select
                    value={d.end}
                    onChange={(e) => updateDayTime(idx, "end", e.target.value)}
                    className="w-full rounded-lg border border-[var(--faeda-stroke-strong)] bg-[var(--faeda-surface)] px-2 py-1 text-xs font-bold text-white"
                  >
                    {TIME_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                ) : (
                  <div className="font-extrabold text-white">{d.end}</div>
                )}
              </div>

              <div className="pt-2 border-t border-[var(--faeda-stroke)]/60">
                <div className="text-xs font-black text-[var(--faeda-brand-soft)]">{d.netHours} {L("ساعات", "hrs")}</div>
                <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("بعد الاستراحة", "after break")}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Horizontal Work/Break Timeline (7ص - 5م) matching PDF Page 50 */}
        <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/85 p-4 space-y-2.5">
          <div className="flex items-center justify-between text-[10px] text-[var(--faeda-ink-muted)] px-14 font-mono">
            <span>٧ ص</span><span>٩ ص</span><span>١١ ص</span><span>١ م</span><span>٣ م</span><span>٥ م</span>
          </div>
          {days.map((d) => (
            <div key={d.day} className="flex items-center gap-3 text-xs">
              <div className="w-12 text-[11px] font-bold text-[var(--faeda-ink-soft)] shrink-0 text-start">
                <div>{d.day}</div>
                <div className="text-[9px] text-[var(--faeda-ink-dim)]">{d.dateNum}</div>
              </div>
              <div className="flex-1 h-7 rounded-lg bg-[var(--faeda-surface)] border border-[var(--faeda-stroke)]/60 relative overflow-hidden flex items-center px-2">
                <div
                  className="h-5 rounded-md overflow-hidden flex items-stretch text-[9px] font-bold text-white"
                  style={{ width: `${Math.min(88, (d.barWorkPct + d.barBreakPct + d.barEndWorkPct))}%`, marginInlineStart: `${d.barStartPct}%` }}
                >
                  <div className="flex-1 bg-[var(--faeda-brand)] flex items-center ps-2">{d.start}</div>
                  <div
                    className="w-12 sm:w-16 shrink-0 border-x border-[#061329]/50"
                    style={{
                      backgroundImage:
                        "repeating-linear-gradient(135deg, rgba(143,180,255,0.22) 0px, rgba(143,180,255,0.22) 4px, rgba(9,25,54,0.85) 4px, rgba(9,25,54,0.85) 8px)",
                    }}
                    title={L("استراحة", "Break")}
                  />
                  <div className="flex-1 bg-[var(--faeda-brand)] flex items-center justify-end pe-2">{d.end}</div>
                </div>
              </div>
              <span className="w-14 text-end text-[11px] font-extrabold text-[var(--faeda-brand-soft)] shrink-0">
                {d.netHours} {L("ساعات", "hrs")}
              </span>
            </div>
          ))}
          <div className="flex items-center gap-4 pt-1 px-14 text-[10px] text-[var(--faeda-ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-sm bg-[var(--faeda-brand)] inline-block" />
              <span>{L("فترة العمل", "Work Period")}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-2 rounded-sm inline-block border border-[var(--faeda-stroke)]"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(135deg, rgba(143,180,255,0.35) 0px, rgba(143,180,255,0.35) 2px, #091936 2px, #091936 4px)",
                }}
              />
              <span>{L("استراحة", "Break")}</span>
            </span>
          </div>
        </div>

        {/* Weekly Summary Table */}
        <FaedaTable headers={[L("اليوم", "Day"), L("من", "From"), L("إلى", "To"), L("الاستراحة", "Break"), L("صافي الساعات", "Net Hours"), L("الحالة", "Status")]}>
          {days.map((d) => (
            <tr key={d.day}>
              <td className="py-2.5 px-3 font-bold text-white">{d.label}</td>
              <td className="py-2.5 px-3 text-[var(--faeda-ink-soft)]">{d.start}</td>
              <td className="py-2.5 px-3 text-[var(--faeda-ink-soft)]">{d.end}</td>
              <td className="py-2.5 px-3 text-[var(--faeda-ink-muted)]">{d.breakMin}</td>
              <td className="py-2.5 px-3 font-extrabold text-white">{d.netHours} {L("ساعات", "hrs")}</td>
              <td className="py-2.5 px-3"><FaedaStatusBadge tone="success">{L("بانتظار اعتماد المشرف", "Awaiting Mentor Approval")}</FaedaStatusBadge></td>
            </tr>
          ))}
        </FaedaTable>

        <div className="flex items-center justify-between text-xs pt-2 border-t border-[var(--faeda-stroke)]">
          <span className="font-bold text-[var(--faeda-ink-muted)]">{L("إجمالي الأسبوع", "Weekly Total")}</span>
          <span className="font-black text-white">{totalNetHours} {L("ساعة من ٤٠ المطلوبة", "hrs of 40 required")}</span>
        </div>
      </FaedaCard>

      {/* Bottom: Supervisors + Tasks from Supervisor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <FaedaCard className="space-y-3">
          <FaedaSectionTitle title={L("المشرفون", "My Supervisors")} />
          {[
            { name: "م. سعد الحربي", role: L("مشرف الجهة · شركة — نموذج ١", "Site Supervisor"), ch: "س" },
            { name: "د. خالد السليمان", role: L("المشرف الأكاديمي · الجامعة", "Academic Advisor"), ch: "د" },
          ].map((sup) => (
            <div key={sup.name} className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[var(--faeda-brand)] text-white text-xs font-extrabold flex items-center justify-center">
                  {sup.ch}
                </span>
                <div>
                  <div className="text-xs font-extrabold text-white">{sup.name}</div>
                  <div className="text-[11px] text-[var(--faeda-ink-muted)]">{sup.role}</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <FaedaButton size="xs" variant="outline" onClick={() => navigate("/candidate/chat")}>
                  <MessageSquare className="w-3.5 h-3.5" />
                </FaedaButton>
                <FaedaButton size="xs" variant="outline" onClick={() => toast.success(L(`جاري الاتصال بـ ${sup.name}`, `Calling ${sup.name}`))}>
                  <Phone className="w-3.5 h-3.5" />
                </FaedaButton>
              </div>
            </div>
          ))}
          <a
            href="https://www.google.com/maps/search/?api=1&query=الرياض"
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] hover:border-[var(--faeda-stroke-strong)] text-xs font-bold text-[var(--faeda-ink-soft)] hover:text-white inline-flex items-center justify-center gap-2 transition-all"
          >
            <MapPin className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
            <span>{L("موقع الجهة على الخريطة", "Host Site Location on Map")}</span>
          </a>
        </FaedaCard>

        <FaedaCard className="space-y-3">
          <FaedaSectionTitle
            title={L("مهامي من المشرف", "Tasks From Supervisor")}
            subtitle={`${tasks.filter((t) => !t.done).length} ${L("مفتوحة", "open")} · ${tasks.filter((t) => t.done).length} ${L("منجزة", "done")}`}
          />
          <div className="space-y-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() =>
                  setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))
                }
                className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3 flex items-center justify-between gap-3 cursor-pointer hover:border-[var(--faeda-stroke-strong)]"
              >
                <div className="flex items-center gap-2.5 text-xs font-bold text-white">
                  {task.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-[var(--faeda-ink-muted)] shrink-0" />
                  )}
                  <span className={task.done ? "line-through text-[var(--faeda-ink-muted)]" : ""}>{task.title}</span>
                </div>
                <FaedaStatusBadge tone={task.done ? "success" : "primary"}>{task.due}</FaedaStatusBadge>
              </div>
            ))}
          </div>
        </FaedaCard>
      </div>

      <p className="text-[11px] text-[var(--faeda-ink-muted)] pt-1">
        {L("الأسماء والبيانات في هذه الصفحة أمثلة للعرض فقط.", "Sample names and hours shown for display.")}
      </p>
    </div>
  )
}
