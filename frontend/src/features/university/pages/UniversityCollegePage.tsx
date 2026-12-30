import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { GraduationCap, Briefcase, Users, Clock, Zap, CheckCircle2 } from "lucide-react"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function UniversityCollegePage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [deptFilter, setDeptFilter] = useState("كل الأقسام")
  const [liveCollege, setLiveCollege] = useState<any>(null)
  useEffect(() => {
    portalService
      .getUniversityCollege()
      .then((res) => {
        if (res) setLiveCollege(res)
      })
      .catch(() => {})
  }, [])
  const [innovationTab, setInnovationTab] = useState<"students" | "faculty">("students")

  const graduates = [
    { name: "أحمد العتيبي", dept: "علوم الحاسب", sub: "هندسة البرمجيات", company: "شركة النطاق السحابي", duration: "2 أشهر" },
    { name: "سارة القحطاني", dept: "علوم الحاسب", sub: "الحوسبة السحابية", company: "مجموعة الحلول الرقمية", duration: "3 أشهر" },
    { name: "خالد الشمري", dept: "نظم المعلومات", sub: "تحليل الأعمال", company: "مركز البيانات الوطني", duration: "3 أشهر" },
    { name: "ريم الدوسري", dept: "نظم المعلومات", sub: "قواعد البيانات", company: "شركة التقنية الحديثة", duration: "2 أشهر" },
    { name: "فهد العنزي", dept: "الأمن السيبراني", sub: "التدقيق الأمني", company: "درع السيبرانية", duration: "2 أشهر" },
    { name: "نورة الحربي", dept: "الذكاء الاصطناعي", sub: "تعلم الآلة", company: "مختبر الذكاء الرقمي", duration: "2 أشهر" },
  ]

  const seekers = [
    { dept: "علوم الحاسب", count: 12, avgWait: "4.5 أشهر", pct: 60 },
    { dept: "نظم المعلومات", count: 14, avgWait: "5.1 أشهر", pct: 72 },
    { dept: "الأمن السيبراني", count: 11, avgWait: "6.2 أشهر", pct: 55 },
    { dept: "الذكاء الاصطناعي", count: 11, avgWait: "4.2 أشهر", pct: 50 },
  ]

  const innovations = [
    { title: "منصة حجز مواعيد العيادات", team: "فريق طلابي · علوم الحاسب", status: "تجربة مكتملة", problem: "ازدحام مراجعي العيادات وطول الانتظار.", solution: "تطبيق حجز يوزع المواعيد حسب التخصص ويرسل تذكيراً.", metric: "-35% زمن الانتظار · 420 مستفيد" },
    { title: "نظام كشف الاحتيال في الفواتير", team: "فريق طلابي · الأمن السيبراني", status: "تجربة مكتملة", problem: "اكتشاف الفواتير المكررة يتم يدوياً.", solution: "نموذج يقارن الفواتير آلياً وينبه المحاسب.", metric: "-76% زمن المراجعة · 91% دقة" },
    { title: "مساعد عربي لخدمة العملاء", team: "فريق بحثي · الذكاء الاصطناعي", status: "قيد التجربة", problem: "تأخر الرد خارج ساعات الدوام.", solution: "مساعد يجيب عن الأسئلة المتكررة بالعربية.", metric: "55% حل آلي · 4 دقائق رد" },
  ]

  const visibleGrads = deptFilter === "كل الأقسام" ? graduates : graduates.filter((g) => g.dept === deptFilter)

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {L("كلية الحاسب والمعلومات", "College of Computer & Information Sciences")}
          </h1>
          <p className="text-sm text-[#A9BCDC]">
            {L("توظيف الخريجين بعد التدريب وابتكارات الطلاب والأعضاء وأثرها على المستفيدين.", "Post-training employment, job seekers and applied innovations impact.")}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/university/structure" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]">
            {L("هيكل الجامعة", "Structure")}
          </Link>
          <Link to="/university/students" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold">
            {L("الخريجون", "Graduates")}
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {(() => {
          const totalGrads = Number(liveCollege?.graduates ?? 240)
          const empRate = Number(liveCollege?.employment_rate ?? 91)
          const inFieldEmployed = Math.min(totalGrads, Math.round((totalGrads * empRate) / 100))
          return [
            { label: L("خريجون أنهوا التدريب", "Completed Training"), value: totalGrads, icon: GraduationCap },
            { label: L("وظفوا في تخصصاتهم", "In-Major Employed"), value: inFieldEmployed, icon: Briefcase },
            { label: L("نسبة التوظيف (%)", "Employment Rate (%)"), value: empRate, icon: Users },
            { label: L("الابتكارات المعتمدة", "Innovations"), value: liveCollege?.innovations || 34, icon: Clock },
          ]
        })().map((k, i) => (
          <div key={i} className="faeda-card p-5 space-y-2">
            <div className="flex items-center justify-between text-xs text-[#A9BCDC] font-bold">
              <span>{k.label}</span>
              <k.icon className="w-4 h-4 text-[#8FB4FF]" />
            </div>
            <div className="text-3xl font-black text-white">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Employment Table + Side Departments Rail (PDF p.53) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 faeda-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("التوظيف بعد التدريب", "Employment After Training")}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {["كل الأقسام", "علوم الحاسب", "نظم المعلومات", "الأمن السيبراني", "الذكاء الاصطناعي"].map((d) => (
                <button key={d} type="button" onClick={() => setDeptFilter(d)} className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${deptFilter === d ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                  <th className="py-2.5 text-start">{L("الخريج", "Graduate")}</th>
                  <th className="py-2.5 text-start">{L("القسم والتخصص", "Department")}</th>
                  <th className="py-2.5 text-start">{L("جهة العمل", "Employer")}</th>
                  <th className="py-2.5 text-center">{L("المدة حتى التوظيف", "Time to Hire")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3B75]/50">
                {visibleGrads.map((g, i) => (
                  <tr key={i}>
                    <td className="py-3 font-bold text-white">{g.name}</td>
                    <td className="py-3 text-[#D7E3F8]">{g.dept} · <span className="text-[#A9BCDC]">{g.sub}</span></td>
                    <td className="py-3 text-[#A9BCDC]">{g.company}</td>
                    <td className="py-3 text-center">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
                        {g.duration}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="faeda-card p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white">{L("أقسام الكلية", "College Departments")}</h3>
            <div className="space-y-2.5 text-xs">
              {[
                { name: "علوم الحاسب", head: "د. عبدالله السالم", hired: 58, seekers: 12 },
                { name: "نظم المعلومات", head: "د. منى الحربي", hired: 50, seekers: 14 },
                { name: "الأمن السيبراني", head: "د. فهد العتيبي", hired: 41, seekers: 11 },
                { name: "الذكاء الاصطناعي", head: "د. سارة القحطاني", hired: 43, seekers: 11 },
              ].map((dep) => (
                <div key={dep.name} className="rounded-xl bg-[#091936] border border-[#1E3B75] p-3 space-y-1.5">
                  <div className="font-bold text-white">{dep.name}</div>
                  <div className="text-[11px] text-[#7C95BC]">{L("رئيس القسم:", "Head:")} {dep.head}</div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                      {dep.hired} {L("موظف", "hired")}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-bold">
                      {dep.seekers} {L("باحث", "seeking")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="faeda-card p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold text-white">{L("ما تعرضه هذه الصفحة", "What This Page Shows")}</h3>
            <ul className="space-y-2 text-[11px] text-[#D7E3F8]">
              {[
                L("عدد من وظفوا في تخصصاتهم وأعمالهم وسيرهم", "Graduates hired in major and time to hire"),
                L("من وظف ومن بقي باحثاً بعد التدريب والمدة", "Post-training employed vs active job seekers"),
                L("ابتكارات الطلاب والمشاكل التي حلتها", "Student innovations and problems solved"),
                L("ابتكارات أعضاء هيئة التدريس", "Faculty applied research innovations"),
                L("أثر كل حل بعد تجربته مع العملاء", "Measured impact from real pilot trials"),
              ].map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Job Seekers Bars */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">
          {L("الباحثون عن عمل بعد التدريب", "Job Seekers by Department")}
        </h2>
        <div className="space-y-3">
          {seekers.map((s) => (
            <div key={s.dept} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-white">{s.dept}</span>
                <span className="text-[#A9BCDC]">{s.count} {L("باحثاً", "seekers")} · {L("متوسط", "avg")} {s.avgWait}</span>
              </div>
              <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                <div className="h-full rounded-full bg-gradient-to-l from-[#2F6BF0] to-[#F43F5E]" style={{ width: `${s.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Innovations & Impact */}
      <div className="faeda-card p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-base font-extrabold text-white faeda-section-title flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-300" />
            {L("الابتكارات وأثرها", "Innovations & Impact")}
          </h2>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setInnovationTab("students")} className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${innovationTab === "students" ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
              {L("ابتكارات الطلاب", "Student Innovations")}
            </button>
            <button type="button" onClick={() => setInnovationTab("faculty")} className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${innovationTab === "faculty" ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
              {L("ابتكارات أعضاء هيئة التدريس", "Faculty Innovations")}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {innovations.map((inv, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-[#091936] border border-[#1E3B75] space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-black text-white">{inv.title}</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-bold text-emerald-300 shrink-0">{inv.status}</span>
              </div>
              <div className="text-[11px] text-[#8FB4FF]">{inv.team}</div>
              <p className="text-xs text-[#A9BCDC]">{inv.problem}</p>
              <p className="text-xs text-[#D7E3F8]">{inv.solution}</p>
              <div className="pt-2 border-t border-[#1E3B75] text-xs font-black text-amber-300">{inv.metric}</div>
            </div>
          ))}
        </div>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: "رئيس القسم",
            description: "المقررات والابتكارات وأعضاء الهيئة",
            to: "/university/department-head",
            accent: "cobalt",
          },
          {
            title: "وكيل الكلية",
            description: "مراجعة واعتماد مخرجات الأقسام",
            to: "/university/vice-dean",
            accent: "sky",
          },
          {
            title: "مؤشرات الأداء",
            description: "مؤشرات التوظيف والقطاعات والأثر",
            to: "/university/kpis",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
