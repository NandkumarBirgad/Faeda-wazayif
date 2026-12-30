import { useEffect, useState } from "react"
import { CheckCircle2, Eye, Globe2, Languages } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { useLanguageStore, type Language } from "@/store/language.store"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { toArabicIndicDigits } from "@/lib/localization.utils"

interface RegionSettings {
  language: string
  direction: string
  country: string
  currency: string
  timezone: string
  calendar: string
  numerals: string
}

const CURRENCY_LABELS: Record<string, string> = {
  SAR: "ر.س",
  AED: "د.إ",
  QAR: "ر.ق",
  USD: "$",
  EUR: "€",
  GBP: "£",
  CAD: "CA$",
  MYR: "RM",
}

const COUNTRIES = [
  { code: "SA", ar: "السعودية · Saudi Arabia", en: "Saudi Arabia", hi: "सऊदी अरब", phone: "+966 5 123 4567", tz: "Asia/Riyadh" },
  { code: "AE", ar: "الإمارات · UAE", en: "United Arab Emirates", hi: "संयुक्त अरब अमीरात", phone: "+971 50 123 4567", tz: "Asia/Dubai" },
  { code: "QA", ar: "قطر · Qatar", en: "Qatar", hi: "क़तर", phone: "+974 55 123 456", tz: "Asia/Qatar" },
  { code: "GB", ar: "المملكة المتحدة · UK", en: "United Kingdom", hi: "यूनाइटेड किंगडम", phone: "+44 7700 900123", tz: "Europe/London" },
  { code: "DE", ar: "ألمانيا · Germany", en: "Germany", hi: "जर्मनी", phone: "+49 151 23456789", tz: "Europe/Berlin" },
  { code: "CA", ar: "كندا · Canada", en: "Canada", hi: "कनाडा", phone: "+1 416 555 0199", tz: "America/Toronto" },
  { code: "MY", ar: "ماليزيا · Malaysia", en: "Malaysia", hi: "मलेशिया", phone: "+60 12 345 6789", tz: "Asia/Kuala_Lumpur" },
]

export function LanguageRegionPage() {
  const { tl, language: activeLang, isRTL } = useTrilingual()
  const setGlobalLanguage = useLanguageStore((s) => s.setLanguage)
  const [settings, setSettings] = useState<RegionSettings>({
    language: activeLang,
    direction: isRTL ? "rtl" : "ltr",
    country: "SA",
    currency: "SAR",
    timezone: "Asia/Riyadh",
    calendar: "gregorian",
    numerals: activeLang === "ar" ? "arabic" : "western",
  })
  const [fx, setFx] = useState<Record<string, number>>({ SAR: 1, USD: 0.2667, EUR: 0.246, GBP: 0.21, AED: 0.98 })
  const [saved, setSaved] = useState(false)

  // Keep page settings aligned with header language selector
  useEffect(() => {
    setSettings((prev) => ({
      ...prev,
      language: activeLang,
      direction: activeLang === "ar" ? "rtl" : "ltr",
      numerals: activeLang === "ar" ? prev.numerals : "western",
    }))
  }, [activeLang])

  useEffect(() => {
    portalService
      .getRegionSettings()
      .then((res) => {
        if (res?.settings) {
          setSettings({
            ...res.settings,
            language: activeLang,
            direction: activeLang === "ar" ? "rtl" : "ltr",
          })
        }
        if (res?.fx_rates) setFx(res.fx_rates)
      })
      .catch(() => {})
  }, [])

  const handleLanguagePick = (code: Language, dir: "rtl" | "ltr") => {
    setSettings((prev) => ({
      ...prev,
      language: code,
      direction: dir,
      numerals: code === "ar" ? "arabic" : "western",
    }))
    setGlobalLanguage(code)
  }

  const handleSave = async () => {
    await portalService.updateRegionSettings(settings as unknown as Record<string, string>)
    if (settings.language === "ar" || settings.language === "en" || settings.language === "hi") {
      setGlobalLanguage(settings.language)
    }
    try {
      localStorage.setItem("faeda_currency", (settings.currency || "SAR").toUpperCase())
      window.dispatchEvent(new Event("faeda:currency-change"))
    } catch {}
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const rate = fx[settings.currency] || 1
  const rawSalary = Math.round(12000 * rate).toLocaleString("en-US")
  const useArabicDigits = activeLang === "ar" && settings.numerals === "arabic"
  const fmtNum = (val: string) => (useArabicDigits ? toArabicIndicDigits(val) : val)
  const previewSalary = fmtNum(rawSalary)
  const currSymbol =
    activeLang === "ar" ? CURRENCY_LABELS[settings.currency] || settings.currency : settings.currency
  const countryInfo = COUNTRIES.find((c) => c.code === settings.country) || COUNTRIES[0]
  const localeStr = activeLang === "ar" ? "ar-SA" : activeLang === "hi" ? "hi-IN" : "en-US"
  const rawNowStr = new Date().toLocaleString(localeStr, {
    timeZone: settings.timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
  const nowStr = useArabicDigits ? toArabicIndicDigits(rawNowStr) : rawNowStr

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">{tl("الإعدادات الدولية", "International Settings", "अंतर्राष्ट्रीय सेटिंग्स")}</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">{tl("اللغة والمنطقة", "Language & Region", "भाषा और क्षेत्र")}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {tl(
            "اختر لغة الواجهة وبلدك وعملتك ومنطقتك الزمنية وتقويمك؛ فتُعرض الأسعار والرواتب والتواريخ كما تعتاد.",
            "Choose your interface language, country, currency, timezone, and calendar so prices, salaries, and dates match your region.",
            "अपनी भाषा, देश, मुद्रा, समय क्षेत्र और कैलेंडर चुनें ताकि वेतन, मूल्य और तिथियाँ आपकी पसंद अनुसार दिखें।"
          )}
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {tl("تم حفظ إعدادات اللغة والمنطقة بنجاح!", "Language & region settings saved!", "भाषा और क्षेत्र सेटिंग्स सहेजी गईं!")}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Settings Form */}
        <div className="space-y-5 lg:col-span-7">
          {/* Language & Direction */}
          <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <div className="flex items-center gap-2">
              <Languages className="h-4 w-4 text-blue-400" />
              <div>
                <h2 className="text-base font-bold text-white">{tl("اللغة والاتجاه", "Language & Direction", "भाषा और दिशा")}</h2>
                <p className="text-xs text-slate-400">{tl("يتبدّل اتجاه الصفحة تلقائياً مع اللغة.", "Page direction updates automatically with your language.", "भाषा बदलने पर पृष्ठ की दिशा अपने-आप बदल जाती है।")}</p>
              </div>
            </div>

            <div className="space-y-2">
              {[
                { code: "ar" as const, dir: "rtl" as const, name: "العربية", desc: tl("واجهة كاملة · من اليمين لليسار", "Full interface · Right to left", "पूर्ण इंटरफ़ेस · दाएँ से बाएँ"), status: tl("متاحة", "Available", "उपलब्ध"), enabled: true },
                { code: "en" as const, dir: "ltr" as const, name: "English", desc: tl("واجهة كاملة · من اليسار لليمين", "Full interface · Left to right", "पूर्ण इंटरफ़ेस · बाएँ से दाएँ"), status: tl("متاحة", "Available", "उपलब्ध"), enabled: true },
                { code: "hi" as const, dir: "ltr" as const, name: "हिन्दी (Hindi)", desc: tl("واجهة هندية · من اليسار لليمين", "Hindi interface · Left to right", "हिन्दी इंटरफ़ेस · बाएँ से दाएँ"), status: tl("متاحة", "Available", "उपलब्ध"), enabled: true },
                { code: "fr" as const, dir: "ltr" as const, name: "Français", desc: tl("الواجهة الفرنسية", "French interface", "फ़्रेंच इंटरफ़ेस"), status: tl("قريباً", "Coming soon", "जल्द आ रहा है"), enabled: false },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  disabled={!lang.enabled}
                  onClick={() => lang.enabled && handleLanguagePick(lang.code as Language, lang.dir)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-start transition cursor-pointer ${
                    activeLang === lang.code
                      ? "border-[#2F6BF0] bg-[#2F6BF0]/15"
                      : "border-white/10 bg-[#061329]/80 hover:border-white/25 disabled:opacity-50 disabled:cursor-not-allowed"
                  }`}
                >
                  <div>
                    <p className="text-sm font-bold text-white">{lang.name}</p>
                    <p className="text-xs text-slate-400">{lang.desc}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      lang.enabled ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {lang.status}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Country, Currency, Timezone, Calendar */}
          <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <div className="flex items-center gap-2">
              <Globe2 className="h-4 w-4 text-blue-400" />
              <div>
                <h2 className="text-base font-bold text-white">{tl("الدولة والمنطقة", "Country & Region", "देश और क्षेत्र")}</h2>
                <p className="text-xs text-slate-400">{tl("تحدد رمز الاتصال والعملة المقترحة والتوقيت.", "Sets dialing code, suggested currency, and time zone.", "डायलिंग कोड, मुद्रा और समय क्षेत्र निर्धारित करता है।")}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-slate-300">{tl("الدولة", "Country", "देश")}</label>
                <select
                  value={settings.country}
                  onChange={(e) => {
                    const c = COUNTRIES.find((x) => x.code === e.target.value)
                    setSettings({ ...settings, country: e.target.value, timezone: c?.tz || settings.timezone })
                  }}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>{tl(c.ar, c.en, c.hi)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-300">{tl("العملة", "Currency", "मुद्रा")}</label>
                <select
                  value={settings.currency}
                  onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none"
                >
                  {Object.keys(CURRENCY_LABELS).map((cur) => (
                    <option key={cur} value={cur}>{cur} ({CURRENCY_LABELS[cur]})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-300">{tl("المنطقة الزمنية", "Time Zone", "समय क्षेत्र")}</label>
                <select
                  value={settings.timezone}
                  onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.tz} value={c.tz}>{c.tz}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-300">{tl("التقويم", "Calendar", "कैलेंडर")}</label>
                <select
                  value={settings.calendar}
                  onChange={(e) => setSettings({ ...settings, calendar: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none"
                >
                  <option value="gregorian">{tl("ميلادي (Gregorian)", "Gregorian", "ग्रेगोरियन")}</option>
                  <option value="hijri">{tl("هجري (Hijri)", "Hijri", "हिजरी")}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-300">{tl("الأرقام", "Numerals", "अंक शैली")}</label>
                <select
                  value={settings.numerals}
                  onChange={(e) => setSettings({ ...settings, numerals: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none"
                >
                  <option value="arabic">{tl("عربية (٠١٢٣)", "Arabic-Indic (٠١٢٣)", "अरबी-इंडिक (٠١٢٣)")}</option>
                  <option value="western">{tl("عالمية (0123)", "Western (0123)", "मानक (0123)")}</option>
                </select>
              </div>
            </div>
          </section>
        </div>

        {/* Live Preview */}
        <div className="space-y-5 lg:col-span-5">
          <section className="space-y-3 rounded-2xl border border-blue-500/30 bg-[#0A1D3D]/85 p-5">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-blue-400" />
              <div>
                <h2 className="text-base font-bold text-white">{tl("معاينة فورية", "Live Preview", "लाइव पूर्वावलोकन")}</h2>
                <p className="text-xs text-slate-400">{tl("هكذا تظهر لك الأرقام والتواريخ.", "How numbers and dates appear to you.", "अंक और तिथियाँ आपको इस प्रकार दिखेंगी।")}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl bg-[#061329]/80 p-3.5">
                <p className="text-slate-400">{tl(`راتب شهري (${fmtNum("12,000")} ريال)`, "Monthly Salary (12,000 SAR)", "मासिक वेतन (12,000 SAR)")}</p>
                <p className="mt-1 text-lg font-extrabold text-emerald-300" dir="ltr">
                  {previewSalary} {currSymbol}
                </p>
              </div>
              <div className="rounded-xl bg-[#061329]/80 p-3.5">
                <p className="text-slate-400">{tl("التاريخ والوقت الآن", "Current Date & Time", "वर्तमान तिथि और समय")}</p>
                <p className="mt-1 font-bold text-white">{nowStr}</p>
              </div>
              <div className="rounded-xl bg-[#061329]/80 p-3.5">
                <p className="text-slate-400">{tl("رقم الجوال", "Mobile Number", "मोबाइल नंबर")}</p>
                <p className="mt-1 font-mono font-bold text-white" dir="ltr">{fmtNum(countryInfo.phone)}</p>
              </div>
              <div className="rounded-xl bg-[#061329]/80 p-3.5">
                <p className="text-slate-400">{tl("اتجاه الصفحة", "Page Direction", "पृष्ठ दिशा")}</p>
                <p className="mt-1 font-bold text-white">
                  {tl(
                    "من اليمين إلى اليسار · مرحباً بك في وظائف فائدة",
                    "Left to right · Welcome to Faeda Jobs",
                    "बाएँ से दाएँ · फ़ायदा जॉब्स में आपका स्वागत है"
                  )}
                </p>
              </div>
            </div>
            <p className="text-[10px] text-slate-400">{tl("أسعار الصرف توضيحية وليست مباشرة.", "Exchange rates are illustrative, not live.", "विनिमय दरें केवल उदाहरण हैं, लाइव नहीं।")}</p>
          </section>

          <button
            type="button"
            onClick={handleSave}
            className="w-full rounded-xl bg-[#2F6BF0] py-3 text-sm font-bold text-white transition hover:bg-blue-500 cursor-pointer"
          >
            {tl("حفظ الإعدادات", "Save Settings", "सेटिंग्स सहेजें")}
          </button>
        </div>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: tl("وظائف عالمية", "Global Jobs", "ग्लोबल नौकरियाँ"), description: tl("استعرض الوظائف الدولية مع عرض الرواتب بعملتك.", "Browse international roles in your currency.", "अपनी मुद्रा में अंतर्राष्ट्रीय नौकरियाँ देखें।"), to: "/global-jobs", accent: "cobalt" },
          { title: tl("جامعات عالمية", "Global Universities", "ग्लोबल विश्वविद्यालय"), description: tl("قارن الجامعات الدولية واعتماداتها واطلب شراكة.", "Compare international universities & accreditations.", "अंतर्राष्ट्रीय विश्वविद्यालयों की तुलना करें।"), to: "/global-universities", accent: "sky" },
          { title: tl("مركز التوثيق", "Verification Center", "सत्यापन केंद्र"), description: tl("وثّق مؤهلاتك دولياً عبر التصديق الدولي.", "Verify credentials internationally.", "अपनी योग्यताएँ अंतर्राष्ट्रीय स्तर पर सत्यापित करें।"), to: "/verification", accent: "emerald" },
        ]}
      />
    </div>
  )
}
