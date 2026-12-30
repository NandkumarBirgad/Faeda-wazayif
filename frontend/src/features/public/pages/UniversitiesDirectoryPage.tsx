import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight, BarChart3, GraduationCap } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { formatLocalizedNumber } from "@/lib/localization.utils"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function UniversitiesDirectoryPage() {
  const { language, isRTL, tl } = useTrilingual()
  const num = (n: number) => formatLocalizedNumber(n, language)
  const pct = (n: number) => (language === "ar" ? `${num(n)}٪` : `${num(n)}%`)
  const ChevronIcon = isRTL ? ChevronLeft : ChevronRight
  const [liveUnis, setLiveUnis] = useState<any[]>([])

  useEffect(() => {
    portalService
      .getUniversitiesDirectory()
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) setLiveUnis(rows)
      })
      .catch(() => {})
  }, [])
  void liveUnis

  const universities = [
    { name: tl("جامعة — نموذج 1", "University — Sample 1", "विश्वविद्यालय — नमूना 1"), colleges: 2, index: 51, rate: 68, time: tl("٤.٠ أشهر", "4.0 mo", "4.0 माह"), accreditation: 83 },
    { name: tl("جامعة — نموذج 2", "University — Sample 2", "विश्वविद्यालय — नमूना 2"), colleges: 2, index: 50, rate: 66, time: tl("٤.١ أشهر", "4.1 mo", "4.1 माह"), accreditation: 88 },
  ]

  const companyTypes = [
    { label: tl("جهة حكومية", "Government", "सरकारी"), count: 13, pct: 18 },
    { label: tl("شركة كبرى", "Enterprise", "बड़ी कंपनी"), count: 7, pct: 9 },
    { label: tl("شركة متوسطة", "Mid-size", "मध्यम कंपनी"), count: 15, pct: 20 },
    { label: tl("شركة ناشئة", "Startup", "स्टार्टअप"), count: 14, pct: 19 },
    { label: tl("قطاع شبه حكومي", "Semi-Gov", "अर्ध-सरकारी"), count: 12, pct: 16 },
    { label: tl("عمل حر", "Freelance", "फ्रीलांस"), count: 13, pct: 18 },
  ]

  const unemployment = [
    { label: tl("حتى 3 أشهر", "Up to 3 months", "3 माह तक"), count: 7, pct: 45, color: "bg-emerald-400" },
    { label: tl("4 – 6 أشهر", "4 – 6 months", "4 – 6 माह"), count: 10, pct: 65, color: "bg-amber-400" },
    { label: tl("7 – 9 أشهر", "7 – 9 months", "7 – 9 माह"), count: 11, pct: 72, color: "bg-rose-400" },
    { label: tl("أكثر من 9 أشهر", "Over 9 months", "9 माह से अधिक"), count: 8, pct: 52, color: "bg-rose-500" },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5 text-start" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-black text-white font-heading">
            {tl("دليل الجامعات والكليات", "Universities & Colleges Directory", "विश्वविद्यालय और कॉलेज निर्देशिका")}
          </h1>
          <p className="text-sm text-[#A9BCDC]">
            {tl(
              "من الجامعة إلى الكلية إلى القسم: مدة التوظيف، والتخصص، ونوعية الشركات، والابتكارات، والنسب المحققة.",
              "Drill down from university to college to department for hiring time, sectors, and outcomes.",
              "विश्वविद्यालय से कॉलेज और विभाग तक रोजगार अवधि, क्षेत्र और परिणाम देखें।"
            )}
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-2">
            <Link to="/university/kpis" className="px-4 py-1.5 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] inline-flex items-center gap-1.5 transition-colors">
              <BarChart3 className="w-3.5 h-3.5 text-[#8FB4FF]" />
              {tl("مؤشرات الأداء", "Performance KPIs", "प्रदर्शन संकेतक")}
            </Link>
            <span className="px-3.5 py-1.5 rounded-full bg-[#2F6BF0] text-white text-xs font-bold inline-flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5" />
              {tl("الجامعات", "Universities", "विश्वविद्यालय")}
            </span>
          </div>
        </div>
      </div>

      {/* PDF p.63 KPIs with inline progress bars */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: tl("مؤشر التوظيف", "Employment Index", "रोजगार सूचकांक"), value: pct(51), bar: 51, barCls: "bg-[#2F6BF0]", sub: tl("متوسط نسب الخريجين من مدة توظيفهم", "avg graduate index", "स्नातक औसत") },
          { label: tl("نسبة التوظيف", "Employment Rate", "रोजगार दर"), value: pct(67), bar: 67, barCls: "bg-[#2F6BF0]", sub: tl("٧٤ موظفون من ١١٠ خريجاً", "74 of 110 graduates", "110 में से 74 नियुक्त") },
          { label: tl("متوسط مدة التوظيف", "Avg Time to Hire", "औसत नियुक्ति समय"), value: tl("٤.٠ أشهر", "4.0 mo", "4.0 माह"), bar: 65, barCls: "bg-amber-400", sub: tl("المستهدف ٣ أشهر", "Target: 3 months", "लक्ष्य: 3 माह") },
          { label: tl("اعتماد الجهة التعليمية", "Accreditation", "मान्यता दर"), value: pct(85), bar: 85, barCls: "bg-emerald-400", sub: tl("خريجون معتمدون من الجهة", "Verified graduates", "सत्यापित स्नातक") },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 space-y-2.5">
            <div className="text-xs font-bold text-[#A9BCDC]">{k.label}</div>
            <div className="text-2xl sm:text-3xl font-black text-white font-heading">{k.value}</div>
            <div className="h-1.5 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
              <div className={`h-full rounded-full ${k.barCls}`} style={{ width: `${k.bar}%` }} />
            </div>
            <div className="text-[11px] text-[#7C95BC]">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* University Selector Cards */}
      <div className="space-y-3">
        <h2 className="text-sm font-black text-white flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
          <span>{tl("اختر جامعة", "Select a University", "विश्वविद्यालय चुनें")}</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {universities.map((u, idx) => (
            <Link key={idx} to={`/universities/${idx + 1}`} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 hover:border-[#2F6BF0] transition-colors space-y-4 block">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-white">{u.name}</h3>
                  <div className="text-xs text-[#A9BCDC]">{num(u.colleges)} {tl("كليات", "colleges", "कॉलेज")}</div>
                </div>
                <ChevronIcon className="w-5 h-5 text-[#8FB4FF]" />
              </div>
              <div className="h-2 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
                <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${u.index}%` }} />
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div><div className="text-sm font-black text-white">{pct(u.index)}</div><div className="text-[10px] text-[#7C95BC]">{tl("المؤشر", "Index", "सूचकांक")}</div></div>
                <div><div className="text-sm font-black text-white">{pct(u.rate)}</div><div className="text-[10px] text-[#7C95BC]">{tl("التوظيف", "Rate", "दर")}</div></div>
                <div><div className="text-sm font-black text-white">{u.time}</div><div className="text-[10px] text-[#7C95BC]">{tl("المدة", "Time", "अवधि")}</div></div>
                <div><div className="text-sm font-black text-emerald-400">{pct(u.accreditation)}</div><div className="text-[10px] text-[#7C95BC]">{tl("الاعتماد", "Verified", "मान्यता")}</div></div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 space-y-4">
          <h2 className="text-base font-extrabold text-white faeda-section-title">
            {tl("نوعية الشركات التي توظفت فيها الدفعة", "Employer Sectors", "नियोक्ता क्षेत्र")}
          </h2>
          <div className="space-y-3">
            {companyTypes.map((c) => (
              <div key={c.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#D7E3F8] font-bold">{c.label}</span>
                  <span className="text-[#A9BCDC]">({num(c.count)}) {pct(c.pct)}</span>
                </div>
                <div className="h-2 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
                  <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${c.pct * 4}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 space-y-4">
          <h2 className="text-base font-extrabold text-white faeda-section-title">
            {tl("مدة التعطل عن العمل", "Unemployment Duration", "प्रतीक्षा अवधि")}
          </h2>
          <div className="space-y-3">
            {unemployment.map((u) => (
              <div key={u.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#D7E3F8] font-bold">{u.label}</span>
                  <span className="text-[#A9BCDC] font-bold">{num(u.count)}</span>
                </div>
                <div className="h-2 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
                  <div className={`h-full rounded-full ${u.color}`} style={{ width: `${u.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ContinueJourneyStrip
        items={[
          {
            title: tl("الجامعات العالمية", "Global Universities", "वैश्विक विश्वविद्यालय"),
            description: tl("مقارنة 3 جامعات وطلبات الشراكة", "Compare global partner institutions", "वैश्विक विश्वविद्यालयों की तुलना करें"),
            to: "/global-universities",
            accent: "cobalt",
          },
          {
            title: tl("الوظائف العالمية", "Global Jobs", "वैश्विक नौकरियाँ"),
            description: tl("فرص دولية بعملات متعددة", "International jobs across currencies", "अंतर्राष्ट्रीय अवसर"),
            to: "/global-jobs",
            accent: "sky",
          },
          {
            title: tl("الرئيسية", "Home", "होम"),
            description: tl("العودة إلى الصفحة الرئيسية للمنصة", "Return to the main platform home", "मुख्य पृष्ठ पर लौटें"),
            to: "/",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
