import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, BarChart3 } from "lucide-react"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function UniversitiesDirectoryPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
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
    { name: "جامعة الملك سعود (نموذج)", colleges: 2, index: 51, rate: 68, time: "4.0 أشهر", accreditation: 83 },
    { name: "جامعة الملك عبدالعزيز (نموذج)", colleges: 2, index: 50, rate: 66, time: "4.1 أشهر", accreditation: 88 },
  ]

  const companyTypes = [
    { label: "جهة حكومية", count: 13, pct: 18 },
    { label: "شركة كبرى", count: 7, pct: 9 },
    { label: "شركة متوسطة", count: 15, pct: 20 },
    { label: "شركة ناشئة", count: 14, pct: 19 },
    { label: "قطاع شبه حكومي", count: 12, pct: 16 },
    { label: "عمل حر", count: 13, pct: 18 },
  ]

  const unemployment = [
    { label: "حتى 3 أشهر", count: 7, pct: 45, color: "bg-emerald-400" },
    { label: "4 – 6 أشهر", count: 10, pct: 65, color: "bg-amber-400" },
    { label: "7 – 9 أشهر", count: 11, pct: 72, color: "bg-rose-400" },
    { label: "أكثر من 9 أشهر", count: 8, pct: 52, color: "bg-rose-500" },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">{L("دليل الجامعات والكليات", "Universities & Colleges Directory")}</h1>
          <p className="text-sm text-[#A9BCDC] mt-1">{L("من الجامعة إلى الكلية إلى القسم: مدة التوظيف والتخصص ونوعية الشركات والابتكارات.", "Drill down from university to college to department for hiring KPIs.")}</p>
        </div>
        <Link to="/university/kpis" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center gap-1.5 self-start">
          <BarChart3 className="w-4 h-4" />
          {L("مؤشرات الأداء", "Performance KPIs")}
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: L("مؤشر التوظيف", "Employment Index"), value: "51%", sub: L("متوسط نسب الخريجين", "avg graduate index") },
          { label: L("نسبة التوظيف", "Employment Rate"), value: "67%", sub: L("74 موظفون من 110 خريجاً", "74 of 110 graduates") },
          { label: L("متوسط مدة التوظيف", "Avg Time to Hire"), value: "4.0", sub: L("أشهر (المستهدف 3 أشهر)", "months (target 3)") },
          { label: L("اعتماد الجهة التعليمية", "Accreditation"), value: "85%", sub: L("خريجون معتمدون من الجهة", "verified graduates") },
        ].map((k, i) => (
          <div key={i} className="faeda-card p-5 space-y-1">
            <div className="text-xs font-bold text-[#A9BCDC]">{k.label}</div>
            <div className="text-3xl font-black text-white">{k.value}</div>
            <div className="text-[11px] text-[#7C95BC]">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* University Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {universities.map((u, idx) => (
          <Link key={idx} to="/university/college" className="faeda-card p-6 hover:border-[#2F6BF0] transition-colors space-y-4 block">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-white">{u.name}</h2>
                <div className="text-xs text-[#A9BCDC]">{u.colleges} {L("كليات", "colleges")}</div>
              </div>
              <ChevronLeft className="w-5 h-5 text-[#8FB4FF]" />
            </div>
            <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
              <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${u.index}%` }} />
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div><div className="text-sm font-black text-white">{u.index}%</div><div className="text-[10px] text-[#7C95BC]">{L("المؤشر", "Index")}</div></div>
              <div><div className="text-sm font-black text-white">{u.rate}%</div><div className="text-[10px] text-[#7C95BC]">{L("التوظيف", "Rate")}</div></div>
              <div><div className="text-sm font-black text-white">{u.time}</div><div className="text-[10px] text-[#7C95BC]">{L("المدة", "Time")}</div></div>
              <div><div className="text-sm font-black text-emerald-400">{u.accreditation}%</div><div className="text-[10px] text-[#7C95BC]">{L("الاعتماد", "Verified")}</div></div>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="faeda-card p-6 space-y-4">
          <h2 className="text-base font-extrabold text-white faeda-section-title">{L("نوعية الشركات التي توظفت فيها الدفعة", "Employer Sectors")}</h2>
          <div className="space-y-3">
            {companyTypes.map((c) => (
              <div key={c.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#D7E3F8] font-bold">{c.label}</span>
                  <span className="text-[#A9BCDC]">({c.count}) {c.pct}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                  <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${c.pct * 4}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="faeda-card p-6 space-y-4">
          <h2 className="text-base font-extrabold text-white faeda-section-title">{L("مدة التعطل عن العمل", "Unemployment Duration")}</h2>
          <div className="space-y-3">
            {unemployment.map((u) => (
              <div key={u.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#D7E3F8] font-bold">{u.label}</span>
                  <span className="text-[#A9BCDC] font-bold">{u.count}</span>
                </div>
                <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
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
            title: "الجامعات العالمية",
            description: "مقارنة 3 جامعات وطلبات الشراكة",
            to: "/global-universities",
            accent: "cobalt",
          },
          {
            title: "الوظائف العالمية",
            description: "فرص دولية بعملات متعددة",
            to: "/global-jobs",
            accent: "sky",
          },
          {
            title: "الرئيسية",
            description: "العودة إلى الصفحة الرئيسية للمنصة",
            to: "/",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
