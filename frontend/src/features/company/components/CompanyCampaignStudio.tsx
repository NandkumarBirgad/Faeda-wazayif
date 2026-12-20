import { useState } from "react"
import { Megaphone, Sparkles, Check, Loader2 } from "lucide-react"

interface CompanyCampaignStudioProps {
  language: string
  isSubmitting?: boolean
  onLaunchCampaign: (payload: {
    title: string
    tagline: string
    description: string
    target_roles: string
    target_skills: string
    target_location: string
    experience_level: string
    budget: number
    duration_days: number
  }) => void
}

export function CompanyCampaignStudio({
  language,
  isSubmitting = false,
  onLaunchCampaign,
}: CompanyCampaignStudioProps) {
  const isAr = language === "ar"
  const [goal, setGoal] = useState<"hiring" | "team" | "brand">("hiring")
  const [sector, setSector] = useState(isAr ? "تقنية المعلومات" : "Information Technology")
  const [city, setCity] = useState(isAr ? "الرياض" : "Riyadh")
  const [title, setTitle] = useState(isAr ? "نبحث عن مطوري واجهات وبيانات" : "Hiring Full-Stack & Data Engineers")
  const [body, setBody] = useState(
    isAr
      ? "انضم إلى فريق التطوير في بيئة تقنية متقدمة واستثمر مهاراتك في بناء أنظمة رقمية مؤثرة."
      : "Join our engineering teams to build high-scale digital platforms across Saudi Vision 2030 initiatives."
  )
  const [budget, setBudget] = useState(1200)
  const [durationDays, setDurationDays] = useState(14)

  const estimatedReachMin = Math.round(budget * 14)
  const estimatedReachMax = Math.round(budget * 21)
  const estimatedClicksMin = Math.round(estimatedReachMin * 0.032)
  const estimatedClicksMax = Math.round(estimatedReachMax * 0.04)

  const handleLaunch = () => {
    onLaunchCampaign({
      title,
      tagline:
        goal === "team"
          ? isAr ? "استقطاب فرق متكاملة" : "Team Hiring"
          : goal === "brand"
          ? isAr ? "تعريف بعلامة صاحب العمل" : "Employer Branding"
          : isAr ? "توظيف مباشر للكفاءات" : "Direct Talent Hiring",
      description: body,
      target_roles: sector,
      target_skills: "React, TypeScript, Cloud, SQL",
      target_location: city,
      experience_level: "mid_senior",
      budget,
      duration_days: durationDays,
    })
  }

  return (
    <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#8FB4FF]" />
            {isAr ? "منشئ حملات الشركات الذكي (4 خطوات)" : "Company Campaign Builder Studio"}
          </h2>
          <p className="text-xs text-[#A9BCDC] mt-0.5">
            {isAr
              ? "استقطب الكفاءات الفردية أو الفرق الجاهزة مع تقدير فوري للوصول والنقرات"
              : "Target top Saudi talent and squads with real-time reach estimation"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* 4-Step Builder Form (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Step 1: Goal */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="text-xs font-bold text-[#8FB4FF]">
              {isAr ? "١. هدف الحملة" : "1. Campaign Objective"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: "hiring" as const, ar: "توظيف كفاءات متخصصة", en: "Hire Specialists" },
                { id: "team" as const, ar: "استقطاب فريق جاهز", en: "Recruit Full Squad" },
                { id: "brand" as const, ar: "تعزيز علامة الشركة", en: "Employer Brand" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGoal(opt.id)}
                  className={`rounded-xl border p-3 text-start text-xs font-bold transition-colors cursor-pointer ${
                    goal === opt.id
                      ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                      : "border-[#1E3B75] bg-[#0C1F44] text-[#D7E3F8]"
                  }`}
                >
                  {isAr ? opt.ar : opt.en}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2 & 3: Targeting & Creative */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="text-xs font-bold text-[#8FB4FF]">
              {isAr ? "٢. الجمهور والمحتوى الإعلاني" : "2. Audience Targeting & Copy"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder={isAr ? "القطاع والتخصص" : "Sector"}
                className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder={isAr ? "المدينة المستهدفة" : "Target City"}
                className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              />
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isAr ? "عنوان الإعلان الجاذب" : "Campaign headline"}
              className="w-full rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
            />
            <textarea
              rows={2}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
            />
          </div>

          {/* Step 4: Budget & Duration */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-[#A9BCDC] block mb-1">
                {isAr ? "الميزانية التقديرية (ر.س)" : "Budget (SAR)"}
              </label>
              <select
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              >
                <option value={500}>500 {isAr ? "ريال" : "SAR"}</option>
                <option value={1200}>1,200 {isAr ? "ريال" : "SAR"}</option>
                <option value={2500}>2,500 {isAr ? "ريال" : "SAR"}</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#A9BCDC] block mb-1">
                {isAr ? "مدة الحملة" : "Campaign Duration"}
              </label>
              <select
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              >
                <option value={7}>{isAr ? "7 أيام" : "7 Days"}</option>
                <option value={14}>{isAr ? "14 يوماً" : "14 Days"}</option>
                <option value={30}>{isAr ? "30 يوماً" : "30 Days"}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Live Ad Preview + Reach Estimator (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="text-[11px] font-bold text-[#8FB4FF] flex items-center justify-between">
              <span>{isAr ? "معاينة الإعلان" : "Ad Preview"}</span>
              <span className="rounded bg-[#2F6BF0]/20 px-2 py-0.5 text-[10px]">
                {isAr ? "مموّل • يظهر للكفاءات" : "Sponsored"}
              </span>
            </div>
            <div className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3.5 space-y-2">
              <div className="text-xs font-bold text-white">{title}</div>
              <div className="text-[11px] text-[#8FB4FF]">{sector} • {city}</div>
              <p className="text-[11px] text-[#D7E3F8] leading-relaxed">{body}</p>
              <div className="pt-1">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#2F6BF0] px-3 py-1 text-[11px] font-bold text-white">
                  <Sparkles className="w-3 h-3" />
                  {isAr ? "عرض الفرصة والتقديم" : "Apply Now"}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <h3 className="text-xs font-bold text-white">{isAr ? "التقدير المبدئي للأداء" : "Estimated Reach"}</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#A9BCDC]">{isAr ? "الوصول المتوقع" : "Est. Impressions"}</span>
                <span className="font-bold text-white tabular-nums">
                  {estimatedReachMin.toLocaleString()} – {estimatedReachMax.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#A9BCDC]">{isAr ? "النقرات المتوقعة" : "Est. Clicks"}</span>
                <span className="font-bold text-[#8FB4FF] tabular-nums">
                  {estimatedClicksMin.toLocaleString()} – {estimatedClicksMax.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#A9BCDC]">{isAr ? "المدة" : "Duration"}</span>
                <span className="font-bold text-white">{durationDays} {isAr ? "يوماً" : "days"}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLaunch}
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-xs font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              <span>{isAr ? "إطلاق الحملة الآن" : "Launch Campaign"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Clean "حملاتي" Table matching Screenshot #9 */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
          {isAr ? "حملاتي" : "My Campaigns"}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="text-[#A9BCDC] border-b border-[#1E3B75]">
              <tr>
                <th className="py-2 font-semibold">{isAr ? "الحملة" : "Campaign"}</th>
                <th className="py-2 font-semibold">{isAr ? "الحالة" : "Status"}</th>
                <th className="py-2 font-semibold">{isAr ? "المشاهدات" : "Views"}</th>
                <th className="py-2 font-semibold">{isAr ? "النقرات" : "Clicks"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/60">
              <tr>
                <td className="py-2.5 font-bold text-white">{isAr ? "حملة وظيفة مطور مواقع" : "Web Developer Hiring Campaign"}</td>
                <td className="py-2.5">
                  <span className="rounded-md bg-[#2F6BF0] px-2 py-0.5 text-[10px] font-bold text-white">{isAr ? "نشطة" : "Active"}</span>
                </td>
                <td className="py-2.5 text-[#D7E3F8] tabular-nums">14 {isAr ? "ألف" : "K"}</td>
                <td className="py-2.5 text-[#8FB4FF] font-bold tabular-nums">480</td>
              </tr>
              <tr>
                <td className="py-2.5 font-bold text-white">{isAr ? "حملة التعريف بالشركة" : "Employer Brand Awareness"}</td>
                <td className="py-2.5">
                  <span className="rounded-md border border-[#1E3B75] bg-[#0C1F44] px-2 py-0.5 text-[10px] font-bold text-[#A9BCDC]">{isAr ? "مسودة" : "Draft"}</span>
                </td>
                <td className="py-2.5 text-[#A9BCDC]">—</td>
                <td className="py-2.5 text-[#A9BCDC]">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
