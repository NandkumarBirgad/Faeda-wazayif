import { useEffect, useState } from "react"
import { Award, CheckCircle2, Clock, Eye, ListChecks, ShieldCheck } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface VerificationItem {
  id: string
  title: string
  desc: string
  source: string
  status: "not_started" | "in_review" | "verified"
  badge: string
}

interface Summary {
  trust_level: string
  verified_count: number
  review_count: number
  remaining_count: number
  total: number
}

export function VerificationCenterPage() {
  const { tl, language, isRTL } = useTrilingual()
  const fmt = (v: number | string) => (language === "ar" ? toArabicIndicDigits(String(v)) : String(v))

  const [items, setItems] = useState<VerificationItem[]>([])
  const [summary, setSummary] = useState<Summary>({
    trust_level: "أساسي",
    verified_count: 0,
    review_count: 1,
    remaining_count: 4,
    total: 5,
  })
  const [notice, setNotice] = useState("")

  useEffect(() => {
    portalService
      .getVerificationCenter()
      .then((res) => {
        if (res?.items) setItems(res.items)
        if (res?.summary) setSummary(res.summary)
      })
      .catch(() => {})
  }, [])

  const updateItem = async (id: string, status: "in_review" | "verified") => {
    const res = await portalService.updateVerificationItem(id, status)
    if (res?.items) setItems(res.items)
    if (res?.summary) setSummary(res.summary)
    setNotice(
      status === "verified"
        ? tl("تم اعتماد التوثيق وإضافة الشارة إلى ملفك!", "Verification approved and badge added!", "सत्यापन स्वीकृत और बैज जोड़ा गया!")
        : tl("تم بدء طلب التوثيق وإرساله للمراجعة.", "Verification request sent for review.", "सत्यापन अनुरोध समीक्षा के लिए भेजा गया।")
    )
    setTimeout(() => setNotice(""), 3200)
  }

  const mapTrustLevel = (val: string) => {
    if (val === "أساسي") return tl("أساسي", "Basic", "बुनियादी")
    if (val === "موثق") return tl("موثق", "Verified", "सत्यापित")
    if (val === "موثق متقدم") return tl("موثق متقدم", "Advanced Verified", "उन्नत सत्यापित")
    if (val === "موثق كامل") return tl("موثق كامل", "Fully Verified", "पूर्ण सत्यापित")
    return val
  }

  const earnedBadges = items.filter((i) => i.status === "verified")

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">{tl("الثقة", "Trust", "विश्वास")}</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">{tl("التوثيق", "Verification Center", "सत्यापन केंद्र")}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {tl(
            "وثّق هويتك ومؤهلاتك وخبراتك. كل توثيق يرفع ثقة الشركات في ملفك ويفتح مزايا إضافية.",
            "Verify your identity, education, and experience to raise employer trust and unlock extra perks.",
            "नियोक्ताओं का विश्वास बढ़ाने के लिए अपनी पहचान, शिक्षा और अनुभव सत्यापित करें।"
          )}
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tl("مستوى التوثيق", "Trust Level", "विश्वास स्तर")}</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-white">{mapTrustLevel(summary.trust_level)}</p>
          <p className="text-[11px] text-slate-400">{tl("بحسب ما أنجزت", "Based on completed checks", "आपकी प्रगति के अनुसार")}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tl("موثّق", "Verified", "सत्यापित")}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {fmt(`${summary.verified_count}/${summary.total}`)}
          </p>
          <p className="text-[11px] text-slate-400">{tl(`من أصل ${fmt(summary.total)}`, `Out of ${summary.total}`, `कुल ${summary.total} में से`)}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tl("قيد المراجعة", "In Review", "समीक्षाधीन")}</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{fmt(summary.review_count)}</p>
          <p className="text-[11px] text-slate-400">{tl("بانتظار الجهة", "Awaiting authority", "संस्था की प्रतीक्षा")}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tl("المتبقي", "Remaining", "शेष")}</span>
            <ListChecks className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{fmt(summary.remaining_count)}</p>
          <p className="text-[11px] text-slate-400">{tl("لم يبدأ", "Not started", "शुरू नहीं हुआ")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Verification Items */}
        <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 lg:col-span-7">
          <div className="mb-2">
            <h2 className="text-base font-bold text-white">{tl("عناصر التوثيق", "Verification Items", "सत्यापन आइटम")}</h2>
            <p className="text-xs text-slate-400">{tl("ابدأ بالأهم: الهوية ثم المؤهل ثم الخبرات.", "Start with identity, then education, then experience.", "पहले पहचान, फिर शिक्षा, फिर अनुभव सत्यापित करें।")}</p>
          </div>

          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#061329]/80 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-white">{item.title}</p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item.status === "verified"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : item.status === "in_review"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {item.status === "verified"
                      ? tl("موثّق", "Verified", "सत्यापित")
                      : item.status === "in_review"
                        ? tl("قيد المراجعة", "In Review", "समीक्षाधीन")
                        : tl("لم يبدأ", "Not Started", "शुरू नहीं")}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">{item.desc}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{tl("المصدر:", "Source:", "स्रोत:")} {item.source}</p>
              </div>

              <div>
                {item.status === "not_started" && (
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, "in_review")}
                    className="rounded-xl bg-[#2F6BF0] px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    {tl("ابدأ التوثيق", "Start Check", "सत्यापन शुरू करें")}
                  </button>
                )}
                {item.status === "in_review" && (
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, "verified")}
                    className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    {tl("إنهاء المراجعة (محاكاة)", "Complete Review (Sim)", "समीक्षा पूर्ण (सिमुलेशन)")}
                  </button>
                )}
                {item.status === "verified" && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> {tl("مكتمل", "Completed", "पूर्ण")}
                  </span>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Right Side: Levels & Preview */}
        <div className="space-y-5 lg:col-span-5">
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Award className="h-4 w-4 text-blue-400" />
              {tl("ما يفتحه كل مستوى", "What Each Level Unlocks", "प्रत्येक स्तर के लाभ")}
            </h3>
            <div className="space-y-2.5 text-xs">
              {[
                { badge: tl("أساسي", "Basic", "बुनियादी"), desc: tl("ملف عادي يظهر في البحث.", "Standard profile shown in search.", "खोज में दिखने वाली सामान्य प्रोफ़ाइल।"), color: "bg-slate-600/40 text-slate-200" },
                { badge: tl("موثق", "Verified", "सत्यापित"), desc: tl("شارة التوثيق وأولوية أعلى في نتائج البحث.", "Verified badge and higher search ranking.", "सत्यापन बैज और बेहतर रैंकिंग।"), color: "bg-blue-500/20 text-blue-300" },
                { badge: tl("موثق متقدم", "Advanced", "उन्नत"), desc: tl("التقديم السريع، وظهور ملفك لأصحاب العمل المهتمين بالموثقين.", "Fast apply and priority visibility.", "तेज़ आवेदन और विशेष दृश्यता।"), color: "bg-emerald-500/20 text-emerald-300" },
                { badge: tl("موثق كامل", "Full", "पूर्ण"), desc: tl("ترشيح مباشر للوظائف الحصرية وأعلى درجة ثقة.", "Direct nominations for exclusive roles.", "विशिष्ट नौकरियों के लिए सीधा नामांकन।"), color: "bg-amber-500/20 text-amber-300" },
              ].map((lvl) => (
                <div key={lvl.badge} className="flex items-start gap-2.5 rounded-xl bg-[#061329]/80 p-3">
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${lvl.color}`}>{lvl.badge}</span>
                  <span className="text-slate-300">{lvl.desc}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
              <Eye className="h-4 w-4 text-emerald-400" />
              {tl("ما تراه الشركة", "What Employers See", "कंपनियाँ क्या देखती हैं")}
            </h3>
            <p className="mb-3 text-xs text-slate-400">{tl("هكذا تظهر شارات ملفك أمام الشركات.", "Preview of badges shown to companies.", "कंपनियों को दिखने वाले बैज।")}</p>
            {earnedBadges.length === 0 ? (
              <p className="rounded-xl bg-[#061329]/80 p-4 text-center text-xs text-slate-400">{tl("لا توجد شارات بعد.", "No badges earned yet.", "अभी कोई बैज नहीं है।")}</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {earnedBadges.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {b.badge}
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: tl("لوحة تحكم حسابي", "Account Control Panel", "खाता नियंत्रण पैनल"), description: tl("تحكم في الخصوصية والأمان والإشعارات.", "Manage privacy, security, and alerts.", "गोपनीयता, सुरक्षा और अलर्ट प्रबंधित करें।"), to: "/account-control", accent: "cobalt" },
          { title: tl("تحويل الحسابات", "Switch Accounts", "खाते बदलें"), description: tl("التنقل بين أدوارك المرتبطة بنفس الهوية.", "Switch between linked roles.", "समान पहचान के साथ भूमिकाएँ बदलें।"), to: "/switch-accounts", accent: "sky" },
          { title: tl("اللغة والمنطقة", "Language & Region", "भाषा और क्षेत्र"), description: tl("ضبط اللغة والعملة والتوقيت.", "Configure language, currency, and timezone.", "भाषा, मुद्रा और समय क्षेत्र चुनें।"), to: "/language-region", accent: "emerald" },
        ]}
      />
    </div>
  )
}
