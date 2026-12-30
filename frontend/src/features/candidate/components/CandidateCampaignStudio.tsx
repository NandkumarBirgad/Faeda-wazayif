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
  const tl = (ar: string, en: string, hi: string) =>
    language === "ar" ? ar : language === "hi" ? hi : en

  const [goal, setGoal] = useState<"brand" | "job" | "services">("brand")
  const [audienceScope, setAudienceScope] = useState<"all" | "targeted">("targeted")
  const [targetSector, setTargetSector] = useState(tl("التقنية", "Technology", "प्रौद्योगिकी"))
  const [targetCity, setTargetCity] = useState(tl("الرياض", "Riyadh", "रियाद"))
  const [adTitle, setAdTitle] = useState(
    tl("فريق جاهز لتنفيذ مشروعك الرقمي", "Portfolio & Product Delivery Ready", "आपकी डिजिटल परियोजना के लिए तैयार टीम")
  )
  const [adCopy, setAdCopy] = useState(
    tl(
      "نبني مواقع وواجهات احترافية للشركات. اطّلع على أعمالنا وخدماتنا المتخصصة.",
      "We build scalable interfaces and full-stack platforms tailored for enterprise growth.",
      "हम कंपनियों के लिए आधुनिक वेबसाइट और फुल-स्टैक प्लेटफ़ॉर्म बनाते हैं।"
    )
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
            {tl("منشئ حملات الباحث عن عمل (معاينة مباشرة)", "Candidate Brand & Services Campaign Studio", "उम्मीदवार ब्रांड और सेवा अभियान स्टूडियो")}
          </h2>
          <p className="text-xs text-[#A9BCDC] mt-0.5">
            {tl(
              "أعلن عن علامتك المهنية أو خدمات فريقك أمام الشركات المستقطبة في السوق السعودي",
              "Promote your professional brand or squad services directly to verified employers",
              "अपनी पेशेवर पहचान या टीम सेवाओं का प्रचार सत्यापित कंपनियों तक करें"
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-4">
          {/* 1. Objective */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#8FB4FF]">
              {tl("1. هدف الحملة", "1. Campaign Goal", "1. अभियान लक्ष्य")}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: "brand" as const, icon: Award, ar: "تعريف الشركات بعلامتي", en: "Personal Brand", hi: "व्यक्तिगत ब्रांड" },
                { id: "job" as const, icon: Briefcase, ar: "البحث الفوري عن عمل", en: "Available for Hire", hi: "नौकरी के लिए उपलब्ध" },
                { id: "services" as const, icon: Users, ar: "عرض خدماتي / فريقي", en: "Squad Services", hi: "टीम सेवाएँ" },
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
                    <span>{tl(item.ar, item.en, item.hi)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Target Audience */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="text-xs font-bold text-[#8FB4FF]">
              {tl("2. الجمهور المستهدف (الشركات)", "2. Target Employers", "2. लक्षित नियोक्ता")}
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
                {tl("عام (كل الشركات بالمنصة)", "Broad (All Companies)", "व्यापक (सभी कंपनियाँ)")}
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
                {tl("مخصّص (حسب القطاع والمدينة)", "Targeted (Sector & City)", "लक्षित (क्षेत्र और शहर)")}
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
              {tl("3. المحتوى والميزانية", "3. Creative & Budget", "3. सामग्री और बजट")}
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
              className="w-full rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3 text-xs text-white focus:border-[#2F6BF0] focus:outline-none resize-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              >
                <option value={250}>250 {tl("ريال", "SAR", "SAR")}</option>
                <option value={500}>500 {tl("ريال", "SAR", "SAR")}</option>
                <option value={1000}>1,000 {tl("ريال", "SAR", "SAR")}</option>
              </select>
              <select
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
              >
                <option value={7}>{tl("7 أيام", "7 Days", "7 दिन")}</option>
                <option value={14}>{tl("14 يوماً", "14 Days", "14 दिन")}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Live Ad Card + Estimator */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <div className="text-[11px] font-bold text-[#8FB4FF]">
              {tl("معاينة الإعلان للشركات", "Employer Feed Preview", "कंपनी फ़ीड पूर्वावलोकन")}
            </div>
            <div className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[10px] text-[#A9BCDC]">
                <span>{tl("إعلان مموّل • يظهر للشركات", "Sponsored • Visible to Employers", "प्रायोजित • कंपनियों को दृश्यमान")}</span>
                <span>{targetCity}</span>
              </div>
              <div className="text-xs font-bold text-white">{adTitle}</div>
              <p className="text-[11px] text-[#D7E3F8] leading-relaxed">{adCopy}</p>
              <span className="inline-block rounded-lg bg-[#2F6BF0] px-3 py-1 text-[11px] font-bold text-white">
                {tl("عرض الخدمات والملف", "View Portfolio", "पोर्टफोलियो देखें")}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
            <h3 className="text-xs font-bold text-white">{tl("التقدير المبدئي", "Forecast", "अनुमानित परिणाम")}</h3>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#A9BCDC]">{tl("الوصول المتوقع", "Est. Reach", "अनुमानित पहुँच")}</span>
                <span className="font-bold text-white tabular-nums">
                  {reachMin.toLocaleString()} – {reachMax.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A9BCDC]">{tl("النقرات المتوقعة", "Est. Clicks", "अनुमानित क्लिक")}</span>
                <span className="font-bold text-[#8FB4FF] tabular-nums">400 – 650</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A9BCDC]">{tl("المدة", "Duration", "अवधि")}</span>
                <span className="font-bold text-white">{durationDays} {tl("يوماً", "days", "दिन")}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenFullWizard}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-xs font-bold text-white cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{tl("إطلاق الحملة الآن", "Launch Campaign", "अभियान शुरू करें")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Offered Services Row (PDF p.70) */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
          {tl("خدماتي المعروضة للشركات", "Services Offered to Companies", "कंपनियों के लिए मेरी सेवाएँ")}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { t: tl("تطوير المواقع", "Web Development", "वेब विकास"), d: tl("من الفكرة حتى الإطلاق.", "From concept to launch.", "विचार से लॉन्च तक।") },
            { t: tl("تصميم الواجهات", "UI/UX Design", "यूआई/यूएक्स डिज़ाइन"), d: tl("واجهات واضحة وسهلة الاستخدام.", "Clear, intuitive interfaces.", "स्पष्ट और सरल इंटरफ़ेस।") },
            { t: tl("استشارات تقنية", "Technical Consulting", "तकनीकी परामर्श"), d: tl("مراجعة وتقدير المشاريع.", "Architecture review & estimation.", "प्रोजेक्ट समीक्षा और अनुमान।") },
          ].map((svc) => (
            <div key={svc.t} className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3.5 space-y-1">
              <div className="text-xs font-bold text-white">{svc.t}</div>
              <div className="text-[11px] text-[#A9BCDC]">{svc.d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Table */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-[#2F6BF0]" />
          {tl("حملاتي", "My Campaigns", "मेरे अभियान")}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead className="text-[#A9BCDC] border-b border-[#1E3B75]">
              <tr>
                <th className="py-2 font-semibold">{tl("الحملة", "Campaign", "अभियान")}</th>
                <th className="py-2 font-semibold">{tl("الحالة", "Status", "स्थिति")}</th>
                <th className="py-2 font-semibold">{tl("المشاهدات", "Views", "व्यूज़")}</th>
                <th className="py-2 font-semibold">{tl("النقرات", "Clicks", "क्लिक")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/60">
              <tr>
                <td className="py-2.5 font-bold text-white">{tl("حملة التعريف بالعلامة المهنية", "Personal Brand Campaign", "व्यक्तिगत ब्रांड अभियान")}</td>
                <td className="py-2.5">
                  <span className="rounded-md bg-[#2F6BF0] px-2 py-0.5 text-[10px] font-bold text-white">{tl("نشطة", "Active", "सक्रिय")}</span>
                </td>
                <td className="py-2.5 text-[#D7E3F8] tabular-nums">14 {tl("ألف", "K", "हज़ार")}</td>
                <td className="py-2.5 text-[#8FB4FF] font-bold tabular-nums">480</td>
              </tr>
              <tr>
                <td className="py-2.5 font-bold text-white">{tl("حملة عرض الخدمات", "Services Promotion", "सेवा प्रचार")}</td>
                <td className="py-2.5">
                  <span className="rounded-md border border-[#1E3B75] bg-[#0C1F44] px-2 py-0.5 text-[10px] font-bold text-[#A9BCDC]">{tl("مسودة", "Draft", "प्रारूप")}</span>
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
