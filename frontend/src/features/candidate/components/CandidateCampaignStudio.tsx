import { useState } from "react"
import { Megaphone, Check, Briefcase, Users, Award } from "lucide-react"

interface CandidateCampaignStudioProps {
  language: string
  onOpenFullWizard: () => void
}

export function CandidateCampaignStudio({
  language,
  onOpenFullWizard,
}: CandidateCampaignStudioProps) {
  const isAr = language === "ar"
  const [goal, setGoal] = useState<"brand" | "job" | "services">("brand")
  const [audienceScope, setAudienceScope] = useState<"all" | "targeted">("targeted")
  const [targetSector, setTargetSector] = useState(isAr ? "التقنية" : "Technology")
  const [targetCity, setTargetCity] = useState(isAr ? "الرياض" : "Riyadh")
  const [adTitle, setAdTitle] = useState(isAr ? "فريق جاهز لتنفيذ مشروعك الرقمي" : "Portfolio & Product Delivery Ready")
  const [adCopy, setAdCopy] = useState(
    isAr
      ? "نبني مواقع وواجهات احترافية للشركات. اطّلع على أعمالنا وخدماتنا المتخصصة."
      : "We build scalable interfaces and full-stack platforms tailored for enterprise growth."
  )
  const [budget, setBudget] = useState(500)
  const [durationDays, setDurationDays] = useState(14)

  const reachMin = audienceScope === "all" ? budget * 28 : budget * 24
  const reachMax = Math.round(reachMin * 1.45)

  return (
    <div className="rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#8FB4FF]" />
            {isAr ? "منشئ حملات الباحث عن عمل (معاينة مباشرة)" : "Candidate Brand & Services Campaign Studio"}
          </h2>
          <p className="text-xs text-[#A9BCDC] mt-0.5">
            {isAr
              ? "أعلن عن علامتك المهنية أو خدمات فريقك أمام الشركات المستقطبة في السوق السعودي"
              : "Promote your professional brand or squad services directly to verified employers"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* 1. Objective */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#8FB4FF]">
              {isAr ? "١. هدف الحملة" : "1. Campaign Goal"}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: "brand" as const, icon: Award, ar: "تعريف الشركات بعلامتي", en: "Personal Brand" },
                { id: "job" as const, icon: Briefcase, ar: "البحث الفوري عن عمل", en: "Available for Hire" },
                { id: "services" as const, icon: Users, ar: "عرض خدماتي / فريقي", en: "Squad Services" },
              ].map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGoal(item.id)}
                    className={`rounded-xl border p-3 text-start text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                      goal === item.id
                        ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                        : "border-[#1E3B75] bg-[#0C1F44] text-[#D7E3F8]"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{isAr ? item.ar : item.en}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Target Audience */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="text-xs font-bold text-[#8FB4FF]">
              {isAr ? "٢. الجمهور المستهدف (الشركات)" : "2. Target Employers"}
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setAudienceScope("all")}
                className={`rounded-xl border p-2.5 text-xs font-bold text-start cursor-pointer ${
                  audienceScope === "all"
                    ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                    : "border-[#1E3B75] bg-[#0C1F44] text-[#A9BCDC]"
                }`}
              >
                {isAr ? "عام (كل الشركات بالمنصة)" : "Broad (All Companies)"}
              </button>
              <button
                type="button"
                onClick={() => setAudienceScope("targeted")}
                className={`rounded-xl border p-2.5 text-xs font-bold text-start cursor-pointer ${
                  audienceScope === "targeted"
                    ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                    : "border-[#1E3B75] bg-[#0C1F44] text-[#A9BCDC]"
                }`}
              >
                {isAr ? "مخصّص (حسب القطاع والمدينة)" : "Targeted (Sector & City)"}
              </button>
            </div>
            {audienceScope === "targeted" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={targetSector}
                  onChange={(e) => setTargetSector(e.target.value)}
                  className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                />
                <input
                  type="text"
                  value={targetCity}
                  onChange={(e) => setTargetCity(e.target.value)}
                  className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* 3. Ad Content & Budget */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="text-xs font-bold text-[#8FB4FF]">
              {isAr ? "٣. المحتوى والميزانية" : "3. Creative & Budget"}
            </div>
            <input
              type="text"
              value={adTitle}
              onChange={(e) => setAdTitle(e.target.value)}
              className="w-full rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
            />
            <textarea
              rows={2}
              value={adCopy}
              onChange={(e) => setAdCopy(e.target.value)}
              className="w-full rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              >
                <option value={250}>250 {isAr ? "ريال" : "SAR"}</option>
                <option value={500}>500 {isAr ? "ريال" : "SAR"}</option>
                <option value={1000}>1,000 {isAr ? "ريال" : "SAR"}</option>
              </select>
              <select
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              >
                <option value={7}>{isAr ? "7 أيام" : "7 Days"}</option>
                <option value={14}>{isAr ? "14 يوماً" : "14 Days"}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Live Ad Card + Estimator (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="text-[11px] font-bold text-[#8FB4FF]">
              {isAr ? "معاينة الإعلان للشركات" : "Employer Feed Preview"}
            </div>
            <div className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[10px] text-[#A9BCDC]">
                <span>{isAr ? "إعلان مموّل • يظهر للشركات" : "Sponsored • Visible to Employers"}</span>
                <span>{targetCity}</span>
              </div>
              <div className="text-xs font-bold text-white">{adTitle}</div>
              <p className="text-[11px] text-[#D7E3F8] leading-relaxed">{adCopy}</p>
              <span className="inline-block rounded-lg bg-[#2F6BF0] px-3 py-1 text-[11px] font-bold text-white">
                {isAr ? "عرض الخدمات والملف" : "View Portfolio"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <h3 className="text-xs font-bold text-white">{isAr ? "التقدير المبدئي" : "Forecast"}</h3>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A9BCDC]">{isAr ? "الوصول المتوقع" : "Est. Reach"}</span>
                <span className="font-bold text-white tabular-nums">
                  {reachMin.toLocaleString()} – {reachMax.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A9BCDC]">{isAr ? "النقرات المتوقعة" : "Est. Clicks"}</span>
                <span className="font-bold text-[#8FB4FF] tabular-nums">400 – 650</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A9BCDC]">{isAr ? "المدة" : "Duration"}</span>
                <span className="font-bold text-white">{durationDays} {isAr ? "يوماً" : "days"}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenFullWizard}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{isAr ? "إطلاق الحملة الآن" : "Launch Campaign"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Clean "حملاتي" Table matching Screenshot #17 */}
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
                <td className="py-2.5 font-bold text-white">{isAr ? "حملة التعريف بالعلامة المهنية" : "Personal Brand Campaign"}</td>
                <td className="py-2.5">
                  <span className="rounded-md bg-[#2F6BF0] px-2 py-0.5 text-[10px] font-bold text-white">{isAr ? "نشطة" : "Active"}</span>
                </td>
                <td className="py-2.5 text-[#D7E3F8] tabular-nums">14 {isAr ? "ألف" : "K"}</td>
                <td className="py-2.5 text-[#8FB4FF] font-bold tabular-nums">480</td>
              </tr>
              <tr>
                <td className="py-2.5 font-bold text-white">{isAr ? "حملة عرض الخدمات" : "Services Promotion"}</td>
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
