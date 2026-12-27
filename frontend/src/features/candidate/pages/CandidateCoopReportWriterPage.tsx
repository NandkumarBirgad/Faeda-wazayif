/**
 * features/candidate/pages/CandidateCoopReportWriterPage.tsx
 *
 * Matches PDF Page 47 — "التدريب التعاوني / كتابة تقرير"
 * 4-step Co-op Weekly Report Studio with report metadata, rich summary, completed tasks with hours,
 * acquired skills chips, challenges & next week plan, auto-populated attendance breakdown (32h/40h),
 * completion ring, attachments, supervisor routing, and submit actions.
 */
import { useState, useRef, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Send, Eye, Upload, Plus, CheckCircle2, FileText, ArrowRight, ArrowLeft } from "lucide-react"
import { useTranslation } from "@/i18n"
import { MOCK_WEEKLY_SCHEDULE_DAYS } from "@/mocks/universityCoop.mock"
import { portalService } from "@/shared/services/portal.service"
import { CoopAttendanceTimeline } from "@/components/shared/CoopAttendanceTimeline"
import {
  FaedaCard,
  FaedaButton,
  FaedaChip,
  FaedaCheckbox,
  FaedaFieldLabel,
  FaedaInput,
  FaedaTextarea,
  FaedaSelect,
  FaedaProgressBar,
  FaedaRadialProgress,
  FaedaSectionTitle,
  FaedaStatusBadge,
  FaedaStepper,
  FaedaTable,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

const REPORT_STEPS = [
  { id: 1, label: "تعبئة التقرير", sublabel: "من الموقع مباشرة" },
  { id: 2, label: "الساعات تلقائية", sublabel: "من تسجيل حضورك" },
  { id: 3, label: "إرسال للمشرفين", sublabel: "مشرف الجهة والدكتور" },
  { id: 4, label: "المراجعة والاعتماد", sublabel: "يصلك إشعاراً" },
]

const ALL_SKILLS = [
  "العمل بالواجهات البرمجية",
  "الاختبار الآلي",
  "مراجعة الشيفرة",
  "العمل الجماعي",
  "إدارة الوقت",
  "التواصل المهني",
]

export function CandidateCoopReportWriterPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [reportTitle, setReportTitle] = useState("التقرير الأسبوعي للتدريب التعاوني · الأسبوع الثامن")
  const [reportType, setReportType] = useState("تقرير أسبوعي")
  const [companyName, setCompanyName] = useState("شركة — نموذج 1")
  const [period, setPeriod] = useState("الأحد 21 – الخميس 25 ديسمبر")
  const [summary, setSummary] = useState(
    "أنهيت هذا الأسبوع بناء صفحة تسجيل الدخول وربطها بالواجهة الخلفية، وشاركت في مراجعة الشيفرة مع المشرف، وبدأت كتابة اختبارات الوحدة لوحدة المستخدمين."
  )
  const [tasks, setTasks] = useState([
    { id: 1, label: "بناء صفحة تسجيل الدخول وربطها بالواجهة الخلفية", hours: "8 ساعات", done: true },
    { id: 2, label: "مراجعة الشيفرة مع المشرف وإصلاح الملاحظات", hours: "4 ساعات", done: true },
    { id: 3, label: "كتابة اختبارات الوحدة لوحدة المستخدمين", hours: "6 ساعات", done: true },
    { id: 4, label: "حضور اجتماع الفريق الأسبوعي", hours: "2 ساعات", done: true },
  ])
  const [newTaskText, setNewTaskText] = useState("")
  const [skills, setSkills] = useState<string[]>(["العمل بالواجهات البرمجية", "الاختبار الآلي", "مراجعة الشيفرة"])
  const [challenges, setChallenges] = useState(
    "تأخر ربط الواجهة بسبب تغيير في مواصفات الواجهة البرمجية، وتم حله بالاتفاق مع المشرف على نسخة موحدة."
  )
  const [nextPlan, setNextPlan] = useState("إكمال الاختبارات، وبدء وحدة التقارير، وتجهيز عرض مرحلي للمشرف.")
  const [attachments, setAttachments] = useState<string[]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    portalService.getMyCoopTraining().catch(() => {})
  }, [])
  const handlePersistReport = async () => {
    try {
      await portalService.createCoopReport({
        title: reportTitle,
        company: companyName,
        summary,
        challenges,
        achievements: tasks.map((t) => t.label),
      })
    } catch {
      // non-blocking
    }
  }
  void handlePersistReport

  const toggleSkill = (s: string) => {
    setSkills((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  const addTask = () => {
    if (!newTaskText.trim()) return
    setTasks((prev) => [...prev, { id: Date.now(), label: newTaskText.trim(), hours: "2 ساعات", done: true }])
    setNewTaskText("")
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      <input
        ref={fileRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) {
            setAttachments((prev) => [...prev, f.name])
            toast.success(L(`تم إرفاق: ${f.name}`, `Attached: ${f.name}`))
          }
          e.target.value = ""
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-[var(--faeda-ink-muted)] mb-1">
            <span>{L("تدريب التعاوني / كتابة تقرير", "Co-op Training / Write Report")}</span>
            <FaedaStatusBadge tone="primary">{L("مسودة · آخر حفظ 07:12", "Draft Auto-Saved")}</FaedaStatusBadge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{L("اكتب تقريرك", "Write Weekly Report")}</h1>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)]">
            {L("تقرير منظم يصل مباشرة إلى مشرف الجهة والدكتور المشرف", "Structured report routed to your site supervisor & academic advisor.")}
          </p>
        </div>

        <FaedaButton variant="outline" size="sm" onClick={() => navigate("/candidate/coop-training")}>
          {isRTL ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{L("لوحة التدريب", "Co-op Dashboard")}</span>
        </FaedaButton>
      </div>

      <FaedaStepper steps={REPORT_STEPS} currentStep={2} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Form Column */}
        <div className="lg:col-span-8 space-y-5">
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle title={L("بيانات التقرير", "Report Metadata")} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FaedaFieldLabel label={L("عنوان التقرير", "Report Title")} />
                <FaedaInput value={reportTitle} onChange={(e) => setReportTitle(e.target.value)} />
              </div>
              <div>
                <FaedaFieldLabel label={L("نوع التقرير", "Type")} />
                <FaedaSelect value={reportType} onChange={(e) => setReportType(e.target.value)}>
                  <option value="تقرير أسبوعي">تقرير أسبوعي</option>
                  <option value="تقرير منتصف الفصل">تقرير منتصف الفصل</option>
                  <option value="تقرير نهائي">تقرير نهائي</option>
                </FaedaSelect>
              </div>
              <div>
                <FaedaFieldLabel label={L("الجهة", "Host Company")} />
                <FaedaSelect value={companyName} onChange={(e) => setCompanyName(e.target.value)}>
                  <option value="شركة — نموذج 1">شركة — نموذج 1</option>
                  <option value="شركة — نموذج 2">شركة — نموذج 2</option>
                </FaedaSelect>
              </div>
              <div>
                <FaedaFieldLabel label={L("الفترة", "Period")} />
                <FaedaInput value={period} onChange={(e) => setPeriod(e.target.value)} />
              </div>
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("ملخص الأسبوع", "Weekly Summary")} subtitle={L("فقرة تلخص ما أنجزته وما تعلمته", "Concise summary of deliverables & learnings")} />
            <FaedaTextarea rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} />
          </FaedaCard>

          <FaedaCard className="space-y-3.5">
            <FaedaSectionTitle title={L("المهام المنجزة", "Completed Tasks")} subtitle={L("المهام وساعات العمل على كل منها", "Logged work items & time spent")} />
            <div className="space-y-2">
              {tasks.map((task) => (
                <div key={task.id} className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] px-3.5 py-2.5 flex items-center justify-between gap-3">
                  <FaedaCheckbox
                    checked={task.done}
                    onChange={(next) => setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: next } : t)))}
                    label={task.label}
                  />
                  <FaedaStatusBadge tone="neutral">{task.hours}</FaedaStatusBadge>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <FaedaInput value={newTaskText} onChange={(e) => setNewTaskText(e.target.value)} placeholder={L("+ إضافة مهمة جديدة...", "+ Add task...")} />
              <FaedaButton size="sm" variant="outline" onClick={addTask}>
                <Plus className="w-4 h-4" />
              </FaedaButton>
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("المهارات المكتسبة", "Acquired Skills")} subtitle={L("اختر ما تعلمته وأضف ما يميزك", "Tag technical & soft skills practiced")} />
            <div className="flex flex-wrap gap-2">
              {ALL_SKILLS.map((s) => (
                <FaedaChip key={s} active={skills.includes(s)} onClick={() => toggleSkill(s)}>
                  {s}
                </FaedaChip>
              ))}
            </div>
          </FaedaCard>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FaedaCard className="space-y-3">
              <FaedaSectionTitle title={L("التحديات والحلول", "Challenges & Solutions")} />
              <FaedaTextarea rows={4} value={challenges} onChange={(e) => setChallenges(e.target.value)} />
            </FaedaCard>
            <FaedaCard className="space-y-3">
              <FaedaSectionTitle title={L("خطة الأسبوع القادم", "Next Week Plan")} />
              <FaedaTextarea rows={4} value={nextPlan} onChange={(e) => setNextPlan(e.target.value)} />
            </FaedaCard>
          </div>
        </div>

        {/* Sticky Sidebar: Completion + Attachments + Supervisors + Actions */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <FaedaCard className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-extrabold text-white">{L("اكتمال التقرير", "Report Readiness")}</div>
              <div className="text-[11px] text-[var(--faeda-ink-muted)] mt-0.5">
                {attachments.length > 0 ? L("كل المتطلبات مكتملة", "All sections ready") : L("أضف مرفقاً واحداً على الأقل", "Add at least one attachment")}
              </div>
              <div className="mt-2 space-y-1 text-[11px] text-emerald-300">
                <div className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /><span>بيانات التقرير وملخص الأسبوع</span></div>
                <div className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /><span>المهام والساعات والمهارات</span></div>
              </div>
            </div>
            <FaedaRadialProgress percentage={attachments.length > 0 ? 100 : 86} size={76} />
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("المرفقات", "Attachments")} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full h-24 rounded-xl border-2 border-dashed border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] hover:border-[var(--faeda-stroke-strong)] flex flex-col items-center justify-center gap-1 text-xs cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[var(--faeda-brand-soft)]" />
              <span className="font-bold text-white">{L("اسحب الملفات أو اضغط للرفع", "Click to Upload File / Screenshot")}</span>
            </button>
            {attachments.map((a, i) => (
              <div key={i} className="text-xs text-[#8FB4FF] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>{a}</span>
              </div>
            ))}
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("يُرسل إلى", "Routed To")} />
            <div className="space-y-2 text-xs">
              <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-2.5 flex items-center justify-between">
                <span className="font-bold text-white">م. سعد الحربي</span>
                <span className="text-[10px] text-[var(--faeda-ink-muted)]">{L("مشرف الجهة", "Site Supervisor")}</span>
              </div>
              <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-2.5 flex items-center justify-between">
                <span className="font-bold text-white">د. خالد السليمان</span>
                <span className="text-[10px] text-[var(--faeda-ink-muted)]">{L("المشرف الأكاديمي", "Faculty Advisor")}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <FaedaButton
                className="w-full"
                onClick={() => {
                  toast.success(L("تم إرسال التقرير الأسبوعي إلى المشرفين بنجاح!", "Weekly report sent to supervisors!"))
                  navigate("/candidate/coop-training")
                }}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{L("إرسال التقرير للمشرفين", "Submit to Supervisors")}</span>
              </FaedaButton>
              <FaedaButton variant="outline" className="w-full" onClick={() => navigate("/university/coop/report/1")}>
                <Eye className="w-3.5 h-3.5" />
                <span>{L("معاينة كما يراه المشرف", "Preview Supervisor View")}</span>
              </FaedaButton>
              <FaedaButton variant="ghost" className="w-full" onClick={() => toast.success(L("تم حفظ المسودة", "Draft saved"))}>
                {L("حفظ كمسودة", "Save Draft")}
              </FaedaButton>
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-2.5">
            <FaedaSectionTitle title={L("ساعات الفصل", "Semester Hours")} />
            <div className="text-xl font-black text-white">256 <span className="text-xs font-semibold text-[var(--faeda-ink-muted)]">من 640 ساعة</span></div>
            <FaedaProgressBar value={256} max={640} />
          </FaedaCard>
        </div>
      </div>

      {/* Bottom Attendance Breakdown Timeline + Table (PDF Page 47) */}
      <FaedaCard className="space-y-4">
        <FaedaSectionTitle
          title={L("الحضور والانصراف هذا الأسبوع", "This Week's Verified Attendance")}
          subtitle={L("سجّل من كم إلى كم عملت كل يوم: 32 ساعة من 40", "Daily attendance & break windows · 32 of 40 hours")}
        />
        <CoopAttendanceTimeline days={MOCK_WEEKLY_SCHEDULE_DAYS} />
        <FaedaTable headers={[L("اليوم", "Day"), L("من", "From"), L("إلى", "To"), L("الاستراحة", "Break"), L("صافي الساعات", "Net Hours"), L("الحالة", "Status")]}>
          {MOCK_WEEKLY_SCHEDULE_DAYS.map((d) => (
            <tr key={d.day}>
              <td className="py-2.5 px-3 font-bold text-white">{d.label}</td>
              <td className="py-2.5 px-3 text-[var(--faeda-ink-soft)]">{d.start}</td>
              <td className="py-2.5 px-3 text-[var(--faeda-ink-soft)]">{d.end}</td>
              <td className="py-2.5 px-3 text-[var(--faeda-ink-muted)]">{d.breakMin}</td>
              <td className="py-2.5 px-3 font-extrabold text-white">{d.netHours} ساعات</td>
              <td className="py-2.5 px-3"><FaedaStatusBadge tone="success">مدخل</FaedaStatusBadge></td>
            </tr>
          ))}
        </FaedaTable>
      </FaedaCard>
      <ContinueJourneyStrip
        items={[
          {
            title: "تدريبي التعاوني",
            description: "متابعة ساعات الحضور وحالة التقارير",
            to: "/candidate/coop-training",
            accent: "cobalt",
          },
          {
            title: "ابتكاراتي الطلابية",
            description: "رفع مشروع التخرج للاعتماد والتبني",
            to: "/candidate/innovation",
            accent: "sky",
          },
          {
            title: "تقاريري",
            description: "ملخص الأداء والتقارير القابلة للتصدير",
            to: "/candidate/reports",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
