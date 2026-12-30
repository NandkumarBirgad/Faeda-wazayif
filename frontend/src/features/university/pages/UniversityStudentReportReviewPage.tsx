/**
 * features/university/pages/UniversityStudentReportReviewPage.tsx
 *
 * Matches PDF Page 48 — "التدريب التعاوني / تقرير الطالب":
 * - 4-stage review stepper
 * - Student metadata, weekly summary, deliverables, challenges, skills chips
 * - Live interactive student discussion thread ("رسائل مع الطالب")
 * - Verified attendance breakdown (32h / 40h bars & Sun–Thu table)
 * - Sticky "تقييم الدكتور" 5-dot rubric panel (4 criteria) + Approve / Request Revision buttons
 */
import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import {
  CheckCircle2,
  RotateCcw,
  Send,
  ArrowRight,
  ArrowLeft,
  MessageSquare,
  Building2,
  ShieldCheck,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { MOCK_COOP_SUPERVISEES, MOCK_WEEKLY_SCHEDULE_DAYS } from "@/mocks/universityCoop.mock"
import { portalService } from "@/shared/services/portal.service"
import { CoopAttendanceTimeline } from "@/components/shared/CoopAttendanceTimeline"
import {
  FaedaCard,
  FaedaSubCard,
  FaedaButton,
  FaedaChip,
  FaedaTextarea,
  FaedaStepper,
  FaedaSectionTitle,
  FaedaStatusBadge,
  FaedaTable,
  FaedaProgressBar,
  FaedaAvatar,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

const REVIEW_STEPS = [
  { id: 1, label: "رفع التقرير", sublabel: "من الطالب" },
  { id: 2, label: "مراجعة المشرف", sublabel: "المشرف الأكاديمي" },
  { id: 3, label: "اعتماد الساعات", sublabel: "سجل الحضور الموثق" },
  { id: 4, label: "مكتمل", sublabel: "مرصود في السجل" },
]

export function UniversityStudentReportReviewPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const trainee =
    MOCK_COOP_SUPERVISEES.find((s) => String(s.id) === String(id)) || MOCK_COOP_SUPERVISEES[0]
  useEffect(() => {
    portalService.getCoopReportDetail(String(id || "rep-101")).catch(() => {})
  }, [id])

  const [step, setStep] = useState(2)
  const [decisionStatus, setDecisionStatus] = useState<"pending" | "approved" | "revise">("pending")
  const [ratings, setRatings] = useState<Record<string, number>>({
    commitment: 5,
    quality: 4,
    skills: 5,
    communication: 4,
  })
  const [advisorNote, setAdvisorNote] = useState(
    "أداء منظم ومرتب وتوثيق ممتاز لرحلة بناء صفحة الدخول والاختبارات. استمر في توثيق واجهات الأسبوع القادم."
  )
  const [messages, setMessages] = useState([
    { id: 1, sender: trainee.name, isAdvisor: false, time: "الخميس 5:15 م", text: "دكتور، أرفقت التقرير الأسبوعي ومخرجات الاختبار." },
    { id: 2, sender: "د. خالد السليمان", isAdvisor: true, time: "اليوم 9:00 ص", text: "ممتاز، جارٍ مراجعة مخرجات الكود وساعات الحضور الآن." },
  ])
  const [chatInput, setChatInput] = useState("")

  const totalScore = Object.values(ratings).reduce((a, b) => a + b, 0)

  const handleSendMessage = () => {
    if (!chatInput.trim()) return
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: "د. خالد السليمان", isAdvisor: true, time: L("الآن", "Just now"), text: chatInput.trim() },
    ])
    setChatInput("")
  }

  return (
    <div className="space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <FaedaButton size="xs" variant="outline" onClick={() => navigate("/university/coop-reports")}>
              {isRTL ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span>{L("كل تقارير الطلاب", "All Student Reports")}</span>
            </FaedaButton>
            <FaedaStatusBadge tone={decisionStatus === "approved" ? "success" : decisionStatus === "revise" ? "warning" : "primary"}>
              {decisionStatus === "approved"
                ? L("معتمد من المشرف", "Approved by Advisor")
                : decisionStatus === "revise"
                  ? L("معاد للطالب للتعديل", "Returned for Revision")
                  : trainee.reviewStatus}
            </FaedaStatusBadge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
            {L(`تقرير الطالب · ${trainee.name}`, `Student Report · ${trainee.name}`)}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)]">
            {trainee.major} · {trainee.company} · {trainee.progressText}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <FaedaAvatar name={trainee.name} size="md" />
          <div className="text-start">
            <div className="text-xs font-extrabold text-white">{trainee.name}</div>
            <div className="text-[11px] text-[#8FB4FF]">{trainee.hoursWeek} {L("هذا الأسبوع", "this week")}</div>
          </div>
        </div>
      </div>

      <FaedaStepper steps={REVIEW_STEPS} currentStep={step} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Report Content & Attendance */}
        <div className="lg:col-span-8 space-y-5">
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle
              title={L("ملخص التقرير الأسبوعي ومخرجات العمل", "Weekly Report Summary & Deliverables")}
              subtitle={L(`تاريخ التسليم: ${trainee.submittedAt}`, `Submitted: ${trainee.submittedAt}`)}
            />
            <p className="text-xs sm:text-sm text-[var(--faeda-ink-soft)] leading-relaxed">
              أتم الطالب هذا الأسبوع بناء واجهات الدخول وربطها بالواجهة الخلفية للنظام، إلى جانب حضور جلسات مراجعة الشيفرة البرمجية مع فريق التطوير وبدء تغطية اختبارات الوحدة.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FaedaSubCard className="space-y-1.5">
                <div className="text-xs font-extrabold text-white">{L("أبرز المهام المنجزة", "Completed Tasks")}</div>
                <ul className="space-y-1 text-xs text-[var(--faeda-ink-soft)] list-disc list-inside">
                  <li>بناء صفحة تسجيل الدخول والتحقق من الجلسة (8 ساعات)</li>
                  <li>مراجعة الشيفرة وإغلاق ملاحظات الجودة (4 ساعات)</li>
                  <li>تجهيز اختبارات الوحدة لوحدة المستخدمين (6 ساعات)</li>
                </ul>
              </FaedaSubCard>
              <FaedaSubCard className="space-y-1.5">
                <div className="text-xs font-extrabold text-white">{L("المهارات المكتسبة والتحديات", "Skills & Challenges")}</div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {["React / TypeScript", "REST APIs", "Unit Testing", "Code Review"].map((sk) => (
                    <FaedaChip key={sk} active>{sk}</FaedaChip>
                  ))}
                </div>
                <p className="text-[11px] text-[var(--faeda-ink-muted)] pt-1">
                  {L("التحدي: تحديث مواصفات الـ API، وتم التنسيق مع مشرف الجهة لتثبيت النسخة.", "Challenge: API spec update resolved with site lead.")}
                </p>
              </FaedaSubCard>
            </div>
          </FaedaCard>

          {/* Verified Attendance 32 / 40 hours */}
          <FaedaCard className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <FaedaSectionTitle
                title={L("الحضور والانصراف · 32 ساعة من 40 ساعة", "Attendance & Check-ins · 32 of 40 Hours")}
                subtitle={L("سجل الحضور الموثق من حساب الطالب", "Synced from daily trainee check-ins")}
              />
              <FaedaStatusBadge tone="success">{L("مطابق لمتطلبات الأسبوع", "Meets Target")}</FaedaStatusBadge>
            </div>
            <FaedaProgressBar
              value={32}
              max={40}
              valueText={<span dir="ltr">32 / 40 {L("ساعة", "hrs")}</span>}
            />

            <CoopAttendanceTimeline days={MOCK_WEEKLY_SCHEDULE_DAYS} />

            <FaedaTable
              headers={[L("اليوم", "Day"), L("من", "From"), L("إلى", "To"), L("الاستراحة", "Break"), L("الصافي", "Net"), L("الحالة", "Status")]}
            >
              {MOCK_WEEKLY_SCHEDULE_DAYS.map((d) => (
                <tr key={d.day}>
                  <td className="py-2.5 px-3 font-bold text-white text-xs">{d.day}</td>
                  <td className="py-2.5 px-3 text-xs text-[var(--faeda-ink-soft)]">{d.start}</td>
                  <td className="py-2.5 px-3 text-xs text-[var(--faeda-ink-soft)]">{d.end}</td>
                  <td className="py-2.5 px-3 text-xs text-[var(--faeda-ink-muted)]">{d.breakMin}</td>
                  <td className="py-2.5 px-3 font-extrabold text-white text-xs">{d.netHours} ساعات</td>
                  <td className="py-2.5 px-3"><FaedaStatusBadge tone="success">موثق</FaedaStatusBadge></td>
                </tr>
              ))}
            </FaedaTable>
          </FaedaCard>

          {/* Student Discussion Thread */}
          <FaedaCard className="space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#8FB4FF]" />
              <FaedaSectionTitle title={L(`مناقشة ومراسلة مع ${trainee.name}`, `Discussion with ${trainee.name}`)} />
            </div>
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {messages.map((m) => (
                <FaedaSubCard key={m.id} className={m.isAdvisor ? "border-[var(--faeda-brand)]/40 bg-[#102652]" : ""}>
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="font-bold text-white">{m.sender}</span>
                    <span className="text-[var(--faeda-ink-muted)]">{m.time}</span>
                  </div>
                  <p className="text-xs text-[var(--faeda-ink-soft)]">{m.text}</p>
                </FaedaSubCard>
              ))}
            </div>
            <div className="flex gap-2">
              <FaedaTextarea
                rows={2}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={L("اكتب ملاحظة أو استفساراً للطالب...", "Send feedback to student...")}
              />
              <FaedaButton onClick={handleSendMessage} className="shrink-0">
                <Send className="w-4 h-4" />
              </FaedaButton>
            </div>
          </FaedaCard>
        </div>

        {/* Sticky Sidebar: Doctor 5-Dot Rubric & Approve Actions */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <FaedaCard className="space-y-4">
            <div className="flex items-center justify-between">
              <FaedaSectionTitle title={L("تقييم الدكتور", "Advisor Rubric Evaluation")} />
              <FaedaStatusBadge tone="primary"><span dir="ltr">{totalScore} / 20</span></FaedaStatusBadge>
            </div>

            <div className="space-y-3">
              {[
                { key: "commitment", label: L("الالتزام والانضباط", "Attendance & Discipline") },
                { key: "quality", label: L("جودة المخرجات والتسليم", "Deliverables Quality") },
                { key: "skills", label: L("تطبيق المهارات التخصصية", "Technical Application") },
                { key: "communication", label: L("التواصل مع الفريق والمشرف", "Team Communication") },
              ].map((crit) => {
                const score = ratings[crit.key] || 4
                return (
                  <FaedaSubCard key={crit.key} className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{crit.label}</span>
                      <span className="font-extrabold text-[#8FB4FF]" dir="ltr">{score} / 5</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <button
                          key={dot}
                          type="button"
                          onClick={() => setRatings((prev) => ({ ...prev, [crit.key]: dot }))}
                          aria-label={`${crit.label} ${dot}`}
                          className={`flex-1 h-2.5 rounded-full transition-all cursor-pointer ${
                            dot <= score ? "bg-[#2F6BF0]" : "bg-[#1E3B75]"
                          }`}
                        />
                      ))}
                    </div>
                  </FaedaSubCard>
                )
              })}
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[var(--faeda-ink-soft)]">{L("ملاحظة التقييم النهائية", "Evaluator Remarks")}</div>
              <FaedaTextarea rows={3} value={advisorNote} onChange={(e) => setAdvisorNote(e.target.value)} />
            </div>

            <div className="space-y-2 pt-1">
              <FaedaButton
                className="w-full"
                onClick={() => {
                  setDecisionStatus("approved")
                  setStep(4)
                  toast.success(L("تم اعتماد التقرير ورصد التقييم بنجاح!", "Report approved and grade recorded!"))
                }}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{L("اعتماد التقرير والساعات", "Approve Report & Hours")}</span>
              </FaedaButton>
              <FaedaButton
                variant="outline"
                className="w-full"
                onClick={() => {
                  setDecisionStatus("revise")
                  setStep(2)
                  toast.success(L("تم إعادة التقرير للطالب مع ملاحظات التعديل", "Returned report for revision"))
                }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>{L("إعادته للتعديل", "Request Revision")}</span>
              </FaedaButton>
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-white">
              <Building2 className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("اعتماد مشرف جهة التدريب", "Site Supervisor Endorsement")}</span>
            </div>
            <p className="text-xs text-[var(--faeda-ink-soft)] leading-relaxed">
              صادق {trainee.supervisor} ({trainee.supervisorRole}) على انتظام حضور الطالب وإنجاز مهامه في {trainee.company}.
            </p>
            <FaedaStatusBadge tone="success">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{L("موثق من جهة التدريب", "Site Signed Off")}</span>
            </FaedaStatusBadge>
          </FaedaCard>
        </div>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: "تقارير الطلاب",
            description: "العودة لقائمة تقارير التدريب",
            to: "/university/coop-reports",
            accent: "cobalt",
          },
          {
            title: "تقييم الطالب",
            description: "تسجيل التقييم النهائي للطالب",
            to: "/university/student-evaluation",
            accent: "sky",
          },
          {
            title: "التدريب التعاوني",
            description: "متابعة جهات التدريب والمشرفين",
            to: "/university/coop-supervision",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
