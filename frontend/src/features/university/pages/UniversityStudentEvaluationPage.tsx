import { useState, useMemo } from "react"
import { Link } from "react-router-dom"
import { Send, MapPin, Check } from "lucide-react"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

const STUDENTS = [
  { id: "s1", name: "خالد العمري", major: "علوم الحاسب", hours: 240, totalHours: 400, visits: "1 / 3", company: "شركة النطاق السحابي" },
  { id: "s2", name: "ريم الدوسري", major: "نظم المعلومات", hours: 280, totalHours: 400, visits: "2 / 3", company: "مجموعة الحلول الرقمية" },
  { id: "s3", name: "سلطان الحربي", major: "الأمن السيبراني", hours: 210, totalHours: 400, visits: "0 / 3", company: "درع السيبرانية" },
]

const RUBRIC_KEYS = [
  { id: "discipline", labelAr: "الانضباط والحضور", labelEn: "Discipline & Attendance" },
  { id: "performance", labelAr: "الأداء المهني", labelEn: "Professional Performance" },
  { id: "knowledge", labelAr: "تطبيق المعرفة الأكاديمية", labelEn: "Academic Knowledge Application" },
  { id: "teamwork", labelAr: "التواصل والعمل ضمن فريق", labelEn: "Teamwork & Communication" },
  { id: "reports", labelAr: "جودة التقارير والتوثيق", labelEn: "Report Quality & Documentation" },
]

const OUTCOMES = [
  "ربط المعرفة النظرية بالتطبيق",
  "اكتساب مهارة تقنية جديدة",
  "حل مشكلة حقيقية في الجهة",
  "إنتاج عمل ملموس تعتمده الجهة",
  "تطوير مهارات مهنية وسلوكية",
]

export function UniversityStudentEvaluationPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [selectedId, setSelectedId] = useState("s1")
  const [visited, setVisited] = useState(true)
  const [visitMode, setVisitMode] = useState<"onsite" | "virtual">("onsite")
  const [visitDate, setVisitDate] = useState("")
  const [scores, setScores] = useState<Record<string, number>>({
    discipline: 4,
    performance: 4,
    knowledge: 4,
    teamwork: 3,
    reports: 4,
  })
  const [selectedOutcomes, setSelectedOutcomes] = useState<string[]>([OUTCOMES[0], OUTCOMES[3]])
  const [impact, setImpact] = useState("")
  const [notes, setNotes] = useState("")

  const student = STUDENTS.find((s) => s.id === selectedId) || STUDENTS[0]
  const avgPct = useMemo(() => {
    const vals = Object.values(scores)
    return Math.round((vals.reduce((a, b) => a + b, 0) / (vals.length * 5)) * 100)
  }, [scores])

  const toggleOutcome = (item: string) => {
    setSelectedOutcomes((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    portalService
      .submitEvaluation({
        student: student.name,
        dept: student.major,
        company: student.company,
        score: avgPct,
        visited,
        outcome: selectedOutcomes[0] || "ربط المعرفة بالتطبيق",
        note: notes || impact,
      })
      .catch(() => {})
    toast.success(
      L(
        `تم إرسال تقييم ${student.name} (${avgPct}%) إلى مسؤول التدريب التعاوني`,
        `Evaluation for ${student.name} (${avgPct}%) submitted to coordinator`
      )
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {L("تقييم الطالب (المشرف الأكاديمي)", "Student Evaluation (Academic Supervisor)")}
          </h1>
          <p className="text-sm text-[#A9BCDC]">
            {L("صفحة المشرف الأكاديمي: المتابعة والتقييم والمخرجات والملاحظات، ثم الإرسال لمسؤول التدريب.", "Track visits, grade performance, record outcomes and submit to the co-op coordinator.")}
          </p>
        </div>
        <Link to="/university/coop-reports" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8]">
          {L("تقارير الطلاب", "Student Reports")}
        </Link>
      </div>

      {/* Student Selector */}
      <div className="faeda-card p-4 flex flex-wrap gap-2">
        {STUDENTS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelectedId(s.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold border cursor-pointer ${
              selectedId === s.id
                ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
            }`}
          >
            {s.name} · {s.major}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Main Form */}
        <div className="lg:col-span-8 space-y-5">
          {/* Site Visit */}
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("متابعة الطالب والجهة", "Site Visit & Follow-up")}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setVisited(true)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${visited ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                {L("زرت الجهة", "Visited Site")}
              </button>
              <button type="button" onClick={() => setVisited(false)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${!visited ? "bg-amber-500/20 border-amber-400/50 text-amber-200" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                {L("لم أزر الجهة بعد", "Not Yet")}
              </button>
              <input type="date" value={visitDate} onChange={(e) => setVisitDate(e.target.value)} className="px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white" />
              <button type="button" onClick={() => setVisitMode("onsite")} className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${visitMode === "onsite" ? "bg-[#132C5C] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                {L("حضورية", "On-site")}
              </button>
              <button type="button" onClick={() => setVisitMode("virtual")} className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${visitMode === "virtual" ? "bg-[#132C5C] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                {L("افتراضية", "Virtual")}
              </button>
            </div>
          </div>

          {/* 1-5 Rubric */}
          <div className="faeda-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white faeda-section-title">
                {L("تقييم الأداء (1 ضعيف – 5 ممتاز)", "Performance Rubric (1–5)")}
              </h2>
              <span className="text-xl font-black text-[#8FB4FF]">{avgPct}%</span>
            </div>
            <div className="space-y-3">
              {RUBRIC_KEYS.map((row) => (
                <div key={row.id} className="flex items-center justify-between gap-3 py-2 border-b border-[#1E3B75]/50 last:border-0">
                  <span className="text-xs font-bold text-[#D7E3F8]">
                    {language === "ar" ? row.labelAr : row.labelEn}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setScores((p) => ({ ...p, [row.id]: n }))}
                        className={`w-8 h-8 rounded-full text-xs font-black border cursor-pointer transition-colors ${
                          scores[row.id] === n
                            ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                            : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:border-[#2F6BF0]"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <div className="pt-3 mt-2 border-t border-[#1E3B75] flex items-center justify-between gap-4">
                <span className="text-xs font-extrabold text-[#A9BCDC]">{L("المتوسط", "Average")}</span>
                <div className="flex-1 max-w-xs h-2 rounded-full bg-[#091936] overflow-hidden">
                  <div className="h-full rounded-full bg-[#2F6BF0] transition-all" style={{ width: `${avgPct}%` }} />
                </div>
                <span className="text-sm font-black text-white tabular-nums">{avgPct}%</span>
              </div>
            </div>
          </div>

          {/* Outcomes */}
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("مخرجات الطالب المعرفية", "Learning Outcomes")}
            </h2>
            <div className="flex flex-wrap gap-2">
              {OUTCOMES.map((o) => {
                const active = selectedOutcomes.includes(o)
                return (
                  <button key={o} type="button" onClick={() => toggleOutcome(o)} className={`px-3 py-1.5 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer ${active ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                    {active && <Check className="w-3 h-3" />} {o}
                  </button>
                )
              })}
            </div>
            <textarea rows={3} value={impact} onChange={(e) => setImpact(e.target.value)} placeholder={L("وصف الأثر: ما الذي تعلمه الطالب وما الذي أنتجه فعلياً؟", "Describe what the student learned and produced...")} className="w-full px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0] resize-none" />
          </div>

          {/* Notes + Submit */}
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("الملاحظات والتوصيات", "Notes & Recommendations")}
            </h2>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={L("ملاحظاتك المهنية على الطالب والجهة والتدريب", "Professional notes for coordinator & dept head")} className="w-full px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0] resize-none" />
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#7C95BC]">
                {L("يُرسل إلى: مسؤول التدريب التعاوني، ثم رئيس القسم.", "Routes to: Co-op Coordinator → Dept. Head.")}
              </span>
              <button type="submit" className="px-5 py-2.5 rounded-xl faeda-btn-primary text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer">
                <Send className="w-3.5 h-3.5" /> {L("إرسال التقييم", "Submit Evaluation")}
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Student & Host Info */}
        <aside className="lg:col-span-4 space-y-4 sticky top-20">
          <div className="faeda-card p-5 space-y-3">
            <div className="text-sm font-black text-white">{student.name}</div>
            <div className="text-xs text-[#A9BCDC]">{student.major}</div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-center">
                <div className="text-lg font-black text-white" dir="ltr">{student.visits}</div>
                <div className="text-[10px] text-[#7C95BC]">{L("زيارات الفصل", "Visits")}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-center">
                <div className="text-lg font-black text-[#8FB4FF]" dir="ltr">{student.hours}/{student.totalHours}</div>
                <div className="text-[10px] text-[#7C95BC]">{L("ساعات التدريب", "Hours")}</div>
              </div>
            </div>
          </div>
          <div className="faeda-card p-5 space-y-2 text-xs">
            <div className="font-bold text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#8FB4FF]" />
              {L("الجهة التدريبية", "Host Company")}
            </div>
            <div className="font-bold text-[#D7E3F8]">{student.company}</div>
            <div className="text-[#A9BCDC]">{L("الرياض · شركة تقنية تقدم حلولاً سحابية وتطبيقات للقطاع الحكومي.", "Riyadh · Cloud solutions & digital platforms.")}</div>
          </div>
          <div className="faeda-card p-5 space-y-3 text-xs">
            <div className="font-bold text-white">{L("مشرف الجهة", "Host Supervisor")}</div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#132C5C] border border-[#2F6BF0]/40 text-xs font-black text-[#8FB4FF]">م</span>
              <div>
                <div className="font-bold text-white">{L("م. سعد الحربي", "Eng. Saad Al-Harbi")}</div>
                <div className="text-[11px] text-[#A9BCDC]">{L("قائد فريق التطوير", "Engineering Team Lead")}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded-xl bg-[#091936] border border-[#1E3B75] p-2.5">
                <div className="text-[#7C95BC]">{L("المؤهل العلمي", "Degree")}</div>
                <div className="font-bold text-[#D7E3F8] mt-0.5">{L("ماجستير هندسة برمجيات", "M.Sc. Software Eng.")}</div>
              </div>
              <div className="rounded-xl bg-[#091936] border border-[#1E3B75] p-2.5">
                <div className="text-[#7C95BC]">{L("الخبرة في المجال", "Experience")}</div>
                <div className="font-bold text-white mt-0.5">{L("12 سنة", "12 yrs")}</div>
              </div>
            </div>
            <div className="space-y-1.5 text-[11px] text-[#D7E3F8]">
              <div className="text-[#7C95BC] font-bold">{L("الخبرات العملية", "Key Expertise")}</div>
              {[
                L("قيادة فرق تضم أكثر من 15 مهندساً", "Leading teams of 15+ engineers"),
                L("إدارة مشاريع تحول رقمي للجهات الحكومية", "Government digital transformation delivery"),
                L("تدريب خريجين لمدة أكثر من ست سنوات", "6+ years mentoring graduates"),
              ].map((b) => (
                <div key={b} className="flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: "تقارير الطلاب",
            description: "سجل التقارير الأسبوعية وساعات التدريب",
            to: "/university/coop-reports",
            accent: "cobalt",
          },
          {
            title: "مسؤول التدريب التعاوني",
            description: "إدارة المشرفين الأكاديميين والميدانيين",
            to: "/university/coop-coordinator",
            accent: "sky",
          },
          {
            title: "تتبع الخريجين",
            description: "متابعة جاهزية الخريجين والتوظيف",
            to: "/university/students",
            accent: "emerald",
          },
        ]}
      />
    </form>
  )
}
