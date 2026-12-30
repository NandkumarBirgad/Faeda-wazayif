import { useState, useEffect } from "react"
import { portalService } from "@/shared/services/portal.service"
import { Link } from "react-router-dom"
import { Users, ClipboardCheck, CheckCircle2, Trash2, Plus, Send } from "lucide-react"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface FacultyMember {
  id: string
  name: string
  dept: string
  specialty: string
  students: number
  visitsDone: number
  visitsTotal: number
}

interface EvaluationItem {
  id: string
  student: string
  dept: string
  supervisor: string
  company: string
  score: number
  visited: boolean
  outcome: string
  note: string
  status: "received" | "reviewing" | "sent"
}

export function UniversityCoopCoordinatorPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [deptFilter, setDeptFilter] = useState("الكل")
  const [newName, setNewName] = useState("")
  const [newSpec, setNewSpec] = useState("")
  const [faculty, setFaculty] = useState<FacultyMember[]>([
    { id: "f1", name: "د. عبدالله السالم", dept: "علوم الحاسب", specialty: "هندسة البرمجيات", students: 9, visitsDone: 3, visitsTotal: 3 },
    { id: "f2", name: "د. منى الحربي", dept: "نظم المعلومات", specialty: "تحليل النظم", students: 8, visitsDone: 2, visitsTotal: 3 },
    { id: "f3", name: "د. فهد العتيبي", dept: "الأمن السيبراني", specialty: "أمن الشبكات", students: 6, visitsDone: 1, visitsTotal: 3 },
    { id: "f4", name: "د. سارة القحطاني", dept: "الذكاء الاصطناعي", specialty: "تعلم الآلة", students: 7, visitsDone: 3, visitsTotal: 3 },
  ])

  const [evaluations, setEvaluations] = useState<EvaluationItem[]>([
    { id: "ev1", student: "خالد العمري", dept: "علوم الحاسب", supervisor: "د. عبدالله السالم", company: "شركة النطاق السحابي", score: 88, visited: true, outcome: "ربط المعرفة بالتطبيق", note: "التزم الطالب بالحضور وأنجز وحدة كاملة، تمت زيارة الجهة والمتابعة مع مشرفها.", status: "received" },
    { id: "ev2", student: "ريم الدوسري", dept: "نظم المعلومات", supervisor: "د. منى الحربي", company: "مجموعة الحلول الرقمية", score: 81, visited: true, outcome: "مهارة تقنية جديدة", note: "أداء جيد ويحتاج تحسيناً في توثيق العمل، تمت المتابعة هاتفياً.", status: "reviewing" },
    { id: "ev3", student: "سلطان الحربي", dept: "الأمن السيبراني", supervisor: "د. فهد العتيبي", company: "درع السيبرانية", score: 74, visited: false, outcome: "حل مشكلة حقيقية", note: "لم تتم زيارة الجهة بعد، والمتابعة عن بعد فقط.", status: "received" },
    { id: "ev4", student: "لجين الشمري", dept: "الذكاء الاصطناعي", supervisor: "د. سارة القحطاني", company: "مركز البيانات", score: 92, visited: true, outcome: "عمل ملموس", note: "مخرجات متميزة وبنى الطالب نموذجاً اعتمدته الجهة داخلياً.", status: "sent" },
  ])

  useEffect(() => {
    portalService
      .getCoopCoordinator()
      .then((res) => {
        if (Array.isArray(res?.faculty) && res.faculty.length) setFaculty(res.faculty)
        if (Array.isArray(res?.evaluations) && res.evaluations.length) setEvaluations(res.evaluations)
      })
      .catch(() => {})
  }, [])

  const depts = ["الكل", "علوم الحاسب", "نظم المعلومات", "الأمن السيبراني", "الذكاء الاصطناعي"]

  const handleAddFaculty = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim() || !newSpec.trim()) return
    const dept = deptFilter === "الكل" ? "علوم الحاسب" : deptFilter
    portalService.addFaculty({ name: newName.trim(), dept, specialty: newSpec.trim() }).catch(() => {})
    setFaculty((prev) => [
      ...prev,
      {
        id: `f-${Date.now()}`,
        name: newName.trim(),
        dept,
        specialty: newSpec.trim(),
        students: 0,
        visitsDone: 0,
        visitsTotal: 3,
      },
    ])
    setNewName("")
    setNewSpec("")
    toast.success(L("تمت إضافة عضو هيئة التدريس", "Faculty member added"))
  }

  const advanceStatus = (id: string) => {
    const current = evaluations.find((e) => e.id === id)
    const nextStatus = current?.status === "received" ? "reviewing" : "sent"
    portalService.updateEvaluationStatus(id, nextStatus).catch(() => {})
    setEvaluations((prev) =>
      prev.map((ev) => (ev.id === id ? { ...ev, status: nextStatus } : ev))
    )
    toast.success(L("تم تحديث حالة التقييم", "Evaluation status updated"))
  }

  const visibleFaculty = deptFilter === "الكل" ? faculty : faculty.filter((f) => f.dept === deptFilter)

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {L("مسؤول التدريب التعاوني", "Co-op Training Coordinator")}
          </h1>
          <p className="text-sm text-[#A9BCDC]">
            {L("أعضاء هيئة التدريس المشرفون وتقييماتهم ومشرفو الجهات التدريبية في مكان واحد.", "Manage faculty supervisors, evaluations and host company supervisors.")}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/university/coop-reports" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8]">
            {L("تقارير الطلاب", "Student Reports")}
          </Link>
          <Link to="/university/coop-supervision" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold">
            {L("التدريب التعاوني", "Co-op Tracking")}
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: L("أعضاء هيئة التدريس", "Faculty Supervisors"), value: faculty.length, sub: L("مشرفون أكاديميون معتمدون", "certified supervisors"), icon: Users },
          { label: L("الطلاب المتدربون", "Co-op Students"), value: faculty.reduce((s, f) => s + f.students, 0), sub: L("موزعون على المشرفين", "assigned to faculty"), icon: Users },
          { label: L("تقييمات قيد الإجراء", "Pending Evaluations"), value: evaluations.filter((e) => e.status !== "sent").length, sub: L("بانتظار مراجعتك", "awaiting review"), icon: ClipboardCheck },
          { label: L("أرسلت لرؤساء الأقسام", "Sent to Dept. Heads"), value: evaluations.filter((e) => e.status === "sent").length, sub: L("تقييمات معتمدة هذا الفصل", "approved this term"), icon: CheckCircle2 },
        ].map((k, i) => (
          <div key={i} className="faeda-card p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#A9BCDC] font-bold">
              <span>{k.label}</span>
              <k.icon className="w-4 h-4 text-[#8FB4FF]" />
            </div>
            <div className="text-3xl font-black text-white">{k.value}</div>
            <div className="text-[11px] text-[#7C95BC]">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Faculty Roster */}
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("أعضاء هيئة التدريس المشرفون", "Faculty Supervisors")}
            </h2>
            <form onSubmit={handleAddFaculty} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={L("اسم عضو هيئة التدريس", "Faculty name")} className="px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]" />
              <input value={newSpec} onChange={(e) => setNewSpec(e.target.value)} placeholder={L("التخصص الدقيق", "Specialty")} className="px-3 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]" />
              <button type="submit" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" /> {L("إضافة", "Add")}
              </button>
            </form>
            <div className="flex flex-wrap gap-1.5">
              {depts.map((d) => (
                <button key={d} type="button" onClick={() => setDeptFilter(d)} className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${deptFilter === d ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                  {d}
                </button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                    <th className="py-2 text-start">{L("العضو", "Faculty")}</th>
                    <th className="py-2 text-start">{L("القسم", "Department")}</th>
                    <th className="py-2 text-start">{L("التخصص", "Specialty")}</th>
                    <th className="py-2 text-center">{L("الطلاب", "Students")}</th>
                    <th className="py-2 text-center">{L("الزيارات", "Visits")}</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3B75]/50">
                  {visibleFaculty.map((f) => (
                    <tr key={f.id}>
                      <td className="py-3 font-bold text-white">{f.name}</td>
                      <td className="py-3 text-[#A9BCDC]">{f.dept}</td>
                      <td className="py-3 text-[#D7E3F8]">{f.specialty}</td>
                      <td className="py-3 text-center font-bold text-white">{f.students}</td>
                      <td className="py-3 text-center">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                          {f.visitsDone} / {f.visitsTotal}
                        </span>
                      </td>
                      <td className="py-3 text-end">
                        <button type="button" onClick={() => setFaculty((p) => p.filter((x) => x.id !== f.id))} className="p-1 rounded-lg text-rose-300 hover:bg-rose-500/20 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Evaluations Queue */}
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("تقييمات المشرفين الأكاديميين", "Academic Supervisor Evaluations")}
            </h2>
            <div className="space-y-3">
              {evaluations.map((ev) => (
                <div key={ev.id} className="p-4 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-black text-white">{ev.student} · {ev.dept}</div>
                      <div className="text-[11px] text-[#A9BCDC]">{ev.supervisor} · {ev.company}</div>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${ev.visited ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" : "bg-amber-500/15 border-amber-500/30 text-amber-300"}`}>
                          {ev.visited ? L("زار الجهة التدريبية", "Visited site") : L("لم يزر الجهة بعد", "Not visited yet")}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-[#132C5C] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF]">{ev.outcome}</span>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <div className="text-[10px] text-[#7C95BC]">{L("التقييم", "Score")}</div>
                      <div className="text-2xl font-black text-white">{ev.score}%</div>
                    </div>
                  </div>
                  <p className="text-xs text-[#D7E3F8]">{ev.note}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-[#1E3B75]/60">
                    <span className="text-[11px] text-[#A9BCDC]">
                      {ev.status === "sent" ? L("أُرسل لرئيس القسم", "Sent to Dept. Head") : ev.status === "reviewing" ? L("قيد مراجعتك", "Under your review") : L("وصل من المشرف", "Received from supervisor")}
                    </span>
                    {ev.status !== "sent" ? (
                      <button type="button" onClick={() => advanceStatus(ev.id)} className="px-3.5 py-1.5 rounded-xl faeda-btn-primary text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer">
                        <Send className="w-3 h-3" />
                        {ev.status === "received" ? L("استلام ومراجعة", "Accept & Review") : L("اعتماد وإرسال لرئيس القسم", "Approve & Send")}
                      </button>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                        {L("مكتمل", "Completed")}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Host Company Supervisors Table (PDF #26) */}
          <div className="faeda-card p-6 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-white faeda-section-title">
                {L("مشرفو الجهات التدريبية", "Host Company Supervisors")}
              </h2>
              <p className="text-xs text-[#A9BCDC] mt-1">
                {L(
                  "مؤهلهم العلمي وخبرتهم العملية في المجال، لتطمئن إلى جودة الإشراف.",
                  "Academic credentials and hands-on expertise to assure training quality."
                )}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                    <th className="py-2.5 text-start">{L("الجهة", "Company")}</th>
                    <th className="py-2.5 text-start">{L("المشرف", "Supervisor")}</th>
                    <th className="py-2.5 text-start">{L("المؤهل العلمي", "Degree")}</th>
                    <th className="py-2.5 text-center">{L("الخبرة", "Experience")}</th>
                    <th className="py-2.5 text-start">{L("الخبرات العملية", "Expertise")}</th>
                    <th className="py-2.5 text-center">{L("الطلاب", "Students")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3B75]/50">
                  {[
                    { co: "شركة النطاق السحابي", sup: "م. سعد الحربي", deg: "ماجستير هندسة برمجيات", exp: "12 سنة", expertise: "قيادة فرق التطوير ومشاريع التحول الرقمي", students: 3 },
                    { co: "مجموعة الحلول الرقمية", sup: "أ. هند الشهري", deg: "بكالوريوس نظم معلومات", exp: "8 سنوات", expertise: "تحليل الأعمال وتصميم الأنظمة المؤسسية", students: 2 },
                    { co: "درع السيبرانية", sup: "د. ماجد القرني", deg: "دكتوراه أمن سيبراني", exp: "15 سنة", expertise: "التدقيق الأمني وإدارة المخاطر السيبرانية", students: 2 },
                    { co: "مركز البيانات", sup: "م. لمى العمري", deg: "ماجستير علوم بيانات", exp: "9 سنوات", expertise: "نمذجة البيانات وبناء لوحات القياس", students: 3 },
                  ].map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-3 font-bold text-white whitespace-nowrap">{row.co}</td>
                      <td className="py-3 text-[#8FB4FF] font-bold whitespace-nowrap">{row.sup}</td>
                      <td className="py-3 text-[#D7E3F8]">{row.deg}</td>
                      <td className="py-3 text-center text-[#A9BCDC] whitespace-nowrap">{row.exp}</td>
                      <td className="py-3 text-[#A9BCDC]">{row.expertise}</td>
                      <td className="py-3 text-center font-black text-white">{row.students}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Side Workflow Card */}
        <aside className="lg:col-span-4 space-y-4 sticky top-20">
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("مسار التقييم", "Evaluation Workflow")}
            </h2>
            {[
              { n: "1", t: L("الطالب يرفع تقاريره", "Student submits weekly reports"), d: L("مع ساعات الحضور اليومية", "with daily check-in hours") },
              { n: "2", t: L("المشرف الأكاديمي يتابع ويقيّم", "Academic supervisor evaluates"), d: L("يزور الجهة ويقيّم المخرجات", "visits host & grades outcomes") },
              { n: "3", t: L("مسؤول التدريب يراجع", "Coordinator reviews"), d: L("يطلع على التقييم وسجل الزيارات", "checks score & visit log") },
              { n: "4", t: L("رئيس القسم يعتمد", "Department head approves"), d: L("الاعتماد النهائي في سجل الطالب", "final approval in record") },
            ].map((step) => (
              <div key={step.n} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0] text-[11px] font-black text-white flex items-center justify-center shrink-0">
                  {step.n}
                </span>
                <div>
                  <div className="text-xs font-bold text-white">{step.t}</div>
                  <div className="text-[11px] text-[#A9BCDC]">{step.d}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="faeda-card p-6 space-y-3">
            <h3 className="text-sm font-extrabold text-white">
              {L("ما يصلك مع كل تقييم", "Included With Every Evaluation")}
            </h3>
            <ul className="space-y-2.5 text-xs text-[#D7E3F8]">
              {[
                L("هل زار المشرف الجهة التدريبية", "Whether supervisor visited the host site"),
                L("المتابعة مع المتدرب ومع مشرف الجهة", "Follow-up log with trainee & host lead"),
                L("مخرجات الطالب المعرفية والأثر", "Student learning outcomes & impact"),
                L("الملاحظات والتوصيات", "Supervisor notes & recommendations"),
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: "تقييم الطالب",
            description: "تسجيل تقييم المشرف وحالة الاعتماد",
            to: "/university/student-evaluation",
            accent: "cobalt",
          },
          {
            title: "تقارير الطلاب",
            description: "مراجعة واعتماد التقارير الأسبوعية",
            to: "/university/coop-reports",
            accent: "sky",
          },
          {
            title: "هيكل الجامعة",
            description: "الأقسام والكليات ومصفوفة الصلاحيات",
            to: "/university/structure",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
