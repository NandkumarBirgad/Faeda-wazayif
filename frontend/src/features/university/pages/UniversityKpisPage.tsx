import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function UniversityKpisPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [uniFilter, setUniFilter] = useState("كل الجامعات")
  const [liveKpis, setLiveKpis] = useState<any>(null)

  useEffect(() => {
    portalService
      .getUniversityKpis()
      .then((res) => {
        if (res) setLiveKpis(res)
      })
      .catch(() => {})
  }, [])
  void liveKpis

  const deptRows = [
    { dept: "الأمن السيبراني", college: "كلية الحاسب والمعلومات", grads: 10, rate: 80, time: "2.1 أشهر", wait: "4.5 أشهر", acc: 90, idx: 69 },
    { dept: "الإدارة", college: "كلية إدارة الأعمال", grads: 10, rate: 70, time: "3.0 أشهر", wait: "6.3 أشهر", acc: 90, idx: 62 },
    { dept: "المحاسبة", college: "كلية إدارة الأعمال", grads: 10, rate: 90, time: "5.2 أشهر", wait: "8.0 أشهر", acc: 90, idx: 60 },
    { dept: "الرياضيات", college: "كلية العلوم", grads: 10, rate: 70, time: "3.4 أشهر", wait: "6.3 أشهر", acc: 90, idx: 56 },
    { dept: "علوم الحاسب", college: "كلية الحاسب والمعلومات", grads: 10, rate: 80, time: "4.8 أشهر", wait: "7.0 أشهر", acc: 90, idx: 54 },
    { dept: "نظم المعلومات", college: "كلية الحاسب والمعلومات", grads: 10, rate: 50, time: "4.4 أشهر", wait: "4.9 أشهر", acc: 70, idx: 34 },
  ]

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{L("مؤشرات الأداء", "Performance KPIs")}</h1>
          <p className="text-sm text-[#A9BCDC]">{L("توظيف الخريجين من القسم إلى الكلية إلى الجامعة: المدة والنسبة والاعتماد ونوعية الشركات.", "Graduate employment metrics across university, college and department tiers.")}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/universities-directory" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]">{L("دليل الجامعات", "Directory")}</Link>
          <Link to="/university/structure" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold">{L("هيكل الجامعة", "Structure")}</Link>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {["كل الجامعات", "جامعة نموذج 1", "جامعة نموذج 2"].map((u) => (
          <button key={u} type="button" onClick={() => setUniFilter(u)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${uniFilter === u ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>{u}</button>
        ))}
      </div>

      {/* PDF p.64 Top KPIs with inline progress bars */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: L("مؤشر التوظيف", "Employment Index"), value: language === "ar" ? "٥١٪" : "51%", bar: 51, cls: "bg-[#2F6BF0]", sub: L("متوسط نسب الخريجين من مدة توظيفهم", "avg graduate index") },
          { label: L("نسبة التوظيف", "Employment Rate"), value: language === "ar" ? "٦٧٪" : "67%", bar: 67, cls: "bg-[#2F6BF0]", sub: L("٧٤ موظفون من ١١٠ خريجاً", "74 of 110 graduates") },
          { label: L("متوسط مدة التوظيف", "Avg Time to Hire"), value: language === "ar" ? "٤.٠ أشهر" : "4.0 mo", bar: 62, cls: "bg-amber-400", sub: L("المستهدف ٣ أشهر", "Target: 3 months") },
          { label: L("اعتماد الجهة التعليمية", "Accreditation"), value: language === "ar" ? "٨٥٪" : "85%", bar: 85, cls: "bg-emerald-400", sub: L("خريجون معتمدون من الجهة", "Verified graduates") },
        ].map((k, i) => (
          <div key={i} className="faeda-card p-5 space-y-2">
            <div className="text-xs font-bold text-[#A9BCDC]">{k.label}</div>
            <div className="text-2xl sm:text-3xl font-black text-white">{k.value}</div>
            <div className="h-1.5 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
              <div className={`h-full rounded-full ${k.cls}`} style={{ width: `${k.bar}%` }} />
            </div>
            <div className="text-[11px] text-[#7C95BC]">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* PDF p.64 2x2 Insights Grid */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">{L("قراءة المؤشرات", "Executive Insights")}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
            <div className="font-black text-emerald-300">{L("أقوى قسم: الأمن السيبراني (٦٩٪)", "Top Dept: Cybersecurity (69%)")}</div>
            <div className="text-[#D7E3F8]">{L("قسم الأمن السيبراني يوظف خريجيه خلال ٢.١ أشهر بنسبة توظيف ٨٠٪.", "Hires graduates within 2.1 months at an 80% employment rate.")}</div>
          </div>
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-1">
            <div className="font-black text-rose-300">{L("أضعف قسم: نظم المعلومات (٣٤٪)", "Needs Focus: Info Systems (34%)")}</div>
            <div className="text-[#D7E3F8]">{L("مراجعة التخصصات الفرعية وتكثيف الربط مع جهات التوظيف.", "Recommend curriculum alignment and employer outreach.")}</div>
          </div>
          <div className="p-4 rounded-xl bg-[#091936] border border-[#1E3B75] space-y-1">
            <div className="font-black text-[#8FB4FF]">{L("نوعية الجهات الموظفة: شركة متوسطة", "Top Hiring Segment: Mid-Size Companies")}</div>
            <div className="text-[#D7E3F8]">{L("أكثر الخريجين وجدوا عملاً في شركات متوسطة بنسبة ٢٠٪ من الموظفين.", "20% of employed graduates joined mid-size enterprises.")}</div>
          </div>
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
            <div className="font-black text-amber-300">{L("التعطل الطويل (>٦ أشهر): ١٩ باحثاً", "Long Wait (>6 months): 19 seekers")}</div>
            <div className="text-[#D7E3F8]">{L("تفعيل برامج التوجيه المهني والتدريب التعاوني المكثف للخريجين.", "Activate intensive mentoring and co-op placement pathways.")}</div>
          </div>
        </div>
      </div>

      {/* PDF p.64 Formula Cards with Section Title */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">{L("كيف يُحسب كل مؤشر", "How Each Indicator Is Calculated")}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          {[
            { t: L("مؤشر التوظيف", "Employment Index"), f: L("متوسط (٣ أشهر ÷ مدة التوظيف) لكل خريج، ويُحسب صفراً لمن لم يتوظف.", "Avg (3 mo ÷ time to hire); 0 if not yet employed.") },
            { t: L("نسبة التوظيف", "Employment Rate"), f: L("الموظفون ÷ إجمالي الخريجين من إجمالي الدفعة.", "Employed ÷ Total cohort graduates.") },
            { t: L("متوسط مدة التوظيف", "Time to Hire"), f: L("الفترة الزمنية بين نهاية التدريب وبدء العمل للموظفين.", "Duration between graduation and start date.") },
            { t: L("اعتماد الجهة التعليمية", "Accreditation"), f: L("المعتمدون ÷ إجمالي الخريجين المسجلين بالجهة.", "Verified ÷ Total registered graduates.") },
          ].map((c, i) => (
            <div key={i} className="p-4 rounded-xl bg-[#091936] border border-[#1E3B75] space-y-1.5">
              <div className="font-black text-white">{c.t}</div>
              <div className="text-[11px] text-[#A9BCDC] leading-relaxed">{c.f}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Sectors & Unemployment Charts (PDF #35) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="faeda-card p-6 space-y-4">
          <h2 className="text-base font-extrabold text-white faeda-section-title">
            {L("نوعية الشركات التي توظفت فيها الدفعة", "Employer Sectors")}
          </h2>
          <div className="space-y-2.5 text-xs">
            {[
              { label: "جهة حكومية", count: 13, pct: 18 },
              { label: "شركة كبرى", count: 7, pct: 9 },
              { label: "شركة متوسطة", count: 15, pct: 20 },
              { label: "شركة ناشئة", count: 14, pct: 19 },
              { label: "قطاع شبه حكومي", count: 12, pct: 16 },
              { label: "عمل حر", count: 13, pct: 18 },
            ].map((s) => (
              <div key={s.label} className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#D7E3F8] font-bold">{s.label}</span>
                  <span className="text-[#A9BCDC]">({s.count}) {s.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                  <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${s.pct * 4}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="faeda-card p-6 space-y-4">
          <h2 className="text-base font-extrabold text-white faeda-section-title">
            {L("مدة التعطل عن العمل", "Unemployment Duration")}
          </h2>
          <div className="space-y-2.5 text-xs">
            {[
              { label: "حتى 3 أشهر", count: 7, pct: 45, cls: "bg-emerald-400" },
              { label: "4 – 6 أشهر", count: 10, pct: 65, cls: "bg-amber-400" },
              { label: "7 – 9 أشهر", count: 11, pct: 72, cls: "bg-rose-400" },
              { label: "أكثر من 9 أشهر", count: 8, pct: 52, cls: "bg-rose-500" },
            ].map((u) => (
              <div key={u.label} className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#D7E3F8] font-bold">{u.label}</span>
                  <span className="text-white font-bold">{u.count}</span>
                </div>
                <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                  <div className={`h-full rounded-full ${u.cls}`} style={{ width: `${u.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Universities Table (PDF #35) */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">{L("الجامعات", "Universities")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                <th className="py-2.5 text-start">{L("الجهة", "University")}</th>
                <th className="py-2.5 text-center">{L("الخريجون", "Grads")}</th>
                <th className="py-2.5 text-center">{L("نسبة التوظيف", "Rate")}</th>
                <th className="py-2.5 text-center">{L("مدة التوظيف", "Time")}</th>
                <th className="py-2.5 text-center">{L("مدة التعطل", "Wait")}</th>
                <th className="py-2.5 text-center">{L("الاعتماد", "Verified")}</th>
                <th className="py-2.5 text-center">{L("المؤشر", "Index")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/50">
              {[
                { name: "جامعة نموذج 1 (2 كليات)", grads: 60, rate: 68, time: "4.0 أشهر", wait: "6.6 أشهر", acc: 83, idx: 51 },
                { name: "جامعة نموذج 2 (2 كليات)", grads: 50, rate: 66, time: "4.1 أشهر", wait: "7.0 أشهر", acc: 88, idx: 50 },
              ].map((u) => (
                <tr key={u.name}>
                  <td className="py-3 font-bold text-white">{u.name}</td>
                  <td className="py-3 text-center text-[#D7E3F8]">{u.grads}</td>
                  <td className="py-3 text-center font-bold text-white">{u.rate}%</td>
                  <td className="py-3 text-center text-[#A9BCDC]">{u.time}</td>
                  <td className="py-3 text-center text-amber-300">{u.wait}</td>
                  <td className="py-3 text-center text-emerald-300 font-bold">{u.acc}%</td>
                  <td className="py-3 text-center">
                    <div className="inline-flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
                        <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${u.idx}%` }} />
                      </div>
                      <span className="text-[#8FB4FF] font-black w-9 text-end">{u.idx}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Colleges Table (PDF #35) */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">{L("الكليات", "Colleges")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                <th className="py-2.5 text-start">{L("الكلية", "College")}</th>
                <th className="py-2.5 text-center">{L("الخريجون", "Grads")}</th>
                <th className="py-2.5 text-center">{L("نسبة التوظيف", "Rate")}</th>
                <th className="py-2.5 text-center">{L("مدة التوظيف", "Time")}</th>
                <th className="py-2.5 text-center">{L("الاعتماد", "Verified")}</th>
                <th className="py-2.5 text-center">{L("المؤشر", "Index")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/50">
              {[
                { name: "كلية الحاسب والمعلومات", grads: 40, rate: 68, time: "4.1 أشهر", acc: 80, idx: 50 },
                { name: "كلية الهندسة", grads: 20, rate: 70, time: "3.9 أشهر", acc: 90, idx: 54 },
                { name: "كلية إدارة الأعمال", grads: 30, rate: 70, time: "4.3 أشهر", acc: 90, idx: 52 },
                { name: "كلية العلوم", grads: 20, rate: 60, time: "3.7 أشهر", acc: 85, idx: 47 },
              ].map((c) => (
                <tr key={c.name}>
                  <td className="py-3 font-bold text-white">{c.name}</td>
                  <td className="py-3 text-center text-[#D7E3F8]">{c.grads}</td>
                  <td className="py-3 text-center font-bold text-white">{c.rate}%</td>
                  <td className="py-3 text-center text-[#A9BCDC]">{c.time}</td>
                  <td className="py-3 text-center text-emerald-300 font-bold">{c.acc}%</td>
                  <td className="py-3 text-center">
                    <div className="inline-flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
                        <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${c.idx}%` }} />
                      </div>
                      <span className="text-[#8FB4FF] font-black w-9 text-end">{c.idx}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Department Breakdown Table */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">{L("الأقسام", "Department KPIs")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                <th className="py-2.5 text-start">{L("القسم", "Department")}</th>
                <th className="py-2.5 text-center">{L("الخريجون", "Grads")}</th>
                <th className="py-2.5 text-center">{L("نسبة التوظيف", "Rate")}</th>
                <th className="py-2.5 text-center">{L("مدة التوظيف", "Time")}</th>
                <th className="py-2.5 text-center">{L("الاعتماد", "Verified")}</th>
                <th className="py-2.5 text-center">{L("المؤشر", "Index")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/50">
              {deptRows.map((r) => (
                <tr key={r.dept}>
                  <td className="py-3">
                    <div className="font-bold text-white">{r.dept}</div>
                    <div className="text-[10px] text-[#7C95BC]">{r.college}</div>
                  </td>
                  <td className="py-3 text-center text-[#D7E3F8]">{r.grads}</td>
                  <td className="py-3 text-center font-bold text-white">{r.rate}%</td>
                  <td className="py-3 text-center text-[#A9BCDC]">{r.time}</td>
                  <td className="py-3 text-center text-emerald-300 font-bold">{r.acc}%</td>
                  <td className="py-3 text-center">
                    <div className="inline-flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
                        <div className={`h-full rounded-full ${r.idx >= 60 ? "bg-emerald-400" : r.idx >= 50 ? "bg-[#2F6BF0]" : "bg-rose-400"}`} style={{ width: `${r.idx}%` }} />
                      </div>
                      <span className={`font-black w-9 text-end ${r.idx >= 60 ? "text-emerald-300" : r.idx >= 50 ? "text-[#8FB4FF]" : "text-rose-300"}`}>
                        {r.idx}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Job Seekers by Sub-Specialty (PDF #35) */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">
          {L("الباحثون عن عمل بحسب التخصص", "Job Seekers by Sub-Specialty")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                <th className="py-2.5 text-start">{L("التخصص الفرعي", "Sub-Specialty")}</th>
                <th className="py-2.5 text-center">{L("الباحثون", "Seekers")}</th>
                <th className="py-2.5 text-center">{L("متوسط مدة التعطل", "Avg Wait")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/50">
              {[
                { name: "تحليل الأعمال", count: 3, wait: "9.0 أشهر" },
                { name: "الأمن التطبيقي", count: 4, wait: "8.3 أشهر" },
                { name: "قواعد البيانات", count: 3, wait: "7.3 أشهر" },
                { name: "تعلم الآلة", count: 3, wait: "6.7 أشهر" },
                { name: "التصميم والتحليل", count: 2, wait: "6.5 أشهر" },
                { name: "الحوسبة السحابية", count: 3, wait: "6.3 أشهر" },
                { name: "إدارة المشاريع", count: 5, wait: "5.8 أشهر" },
                { name: "تحليل البيانات", count: 3, wait: "5.7 أشهر" },
              ].map((s) => (
                <tr key={s.name}>
                  <td className="py-2.5 font-bold text-white">{s.name}</td>
                  <td className="py-2.5 text-center text-[#D7E3F8]">{s.count}</td>
                  <td className="py-2.5 text-center">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-amber-300 font-bold">
                      {s.wait}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: L("لوحة الجامعة", "University Dashboard"),
            description: L("نظرة تنفيذية على أداء الجامعة", "Executive overview of university KPIs"),
            to: "/university/dashboard",
            accent: "cobalt",
          },
          {
            title: L("مخرجات الجامعة", "University Outputs"),
            description: L("تقارير الكليات واعتماد المخرجات", "College reports and approved outputs"),
            to: "/university/outputs",
            accent: "sky",
          },
          {
            title: L("تتبع الخريجين", "Graduate Tracking"),
            description: L("تحليل التوظيف حسب التخصص والدفعة", "Placement analytics by major & batch"),
            to: "/university/students",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
