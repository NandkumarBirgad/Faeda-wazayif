import { useEffect, useState } from "react"
import { CheckCircle2, Eye, Globe2, Languages } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { useLanguageStore } from "@/store/language.store"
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
  { code: "SA", label: "السعودية · Saudi Arabia", phone: "+966 5 123 4567", tz: "Asia/Riyadh" },
  { code: "AE", label: "الإمارات · UAE", phone: "+971 50 123 4567", tz: "Asia/Dubai" },
  { code: "QA", label: "قطر · Qatar", phone: "+974 55 123 456", tz: "Asia/Qatar" },
  { code: "GB", label: "المملكة المتحدة · UK", phone: "+44 7700 900123", tz: "Europe/London" },
  { code: "DE", label: "ألمانيا · Germany", phone: "+49 151 23456789", tz: "Europe/Berlin" },
  { code: "CA", label: "كندا · Canada", phone: "+1 416 555 0199", tz: "America/Toronto" },
  { code: "MY", label: "ماليزيا · Malaysia", phone: "+60 12 345 6789", tz: "Asia/Kuala_Lumpur" },
]

export function LanguageRegionPage() {
  const setGlobalLanguage = useLanguageStore((s) => s.setLanguage)
  const [settings, setSettings] = useState<RegionSettings>({
    language: "ar",
    direction: "rtl",
    country: "SA",
    currency: "SAR",
    timezone: "Asia/Riyadh",
    calendar: "gregorian",
    numerals: "arabic",
  })
  const [fx, setFx] = useState<Record<string, number>>({ SAR: 1, USD: 0.2667, EUR: 0.246, GBP: 0.21, AED: 0.98 })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    portalService
      .getRegionSettings()
      .then((res) => {
        if (res?.settings) setSettings(res.settings)
        if (res?.fx_rates) setFx(res.fx_rates)
      })
      .catch(() => {})
  }, [])

  const handleSave = async () => {
    await portalService.updateRegionSettings(settings as unknown as Record<string, string>)
    if (settings.language === "ar" || settings.language === "en") {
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
  const fmtNum = (val: string) => (settings.numerals === "arabic" ? toArabicIndicDigits(val) : val)
  const previewSalary = fmtNum(rawSalary)
  const currSymbol = CURRENCY_LABELS[settings.currency] || settings.currency
  const countryInfo = COUNTRIES.find((c) => c.code === settings.country) || COUNTRIES[0]
  const rawNowStr = new Date().toLocaleString(settings.language === "en" ? "en-US" : "ar-SA", {
    timeZone: settings.timezone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
  const nowStr = settings.numerals === "arabic" ? toArabicIndicDigits(rawNowStr) : rawNowStr

  return (
    <div dir={settings.direction === "ltr" ? "ltr" : "rtl"} className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">الإعدادات الدولية</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">اللغة والمنطقة</h1>
        <p className="mt-1 text-sm text-slate-400">
          اختر لغة الواجهة وبلدك وعملتك ومنطقتك الزمنية وتقويمك؛ فتُعرض الأسعار والرواتب والتواريخ كما تعتاد.
        </p>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          تم حفظ إعدادات اللغة والمنطقة بنجاح!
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
                <h2 className="text-base font-bold text-white">اللغة والاتجاه</h2>
                <p className="text-xs text-slate-400">يتبدّل اتجاه الصفحة تلقائياً مع اللغة.</p>
              </div>
            </div>

            <div className="space-y-2">
              {[
                { code: "ar", dir: "rtl", name: "العربية", desc: "واجهة كاملة · من اليمين لليسار", status: "متاحة", enabled: true },
                { code: "en", dir: "ltr", name: "English", desc: "Full interface · left to right", status: "Available", enabled: true },
                { code: "fr", dir: "ltr", name: "Français", desc: "الواجهة الفرنسية", status: "قريباً", enabled: false },
                { code: "tr", dir: "ltr", name: "Türkçe", desc: "الواجهة التركية", status: "قريباً", enabled: false },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  disabled={!lang.enabled}
                  onClick={() => setSettings({ ...settings, language: lang.code, direction: lang.dir })}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-start transition ${
                    settings.language === lang.code
                      ? "border-[#2F6BF0] bg-[#2F6BF0]/15"
                      : "border-white/10 bg-[#061329]/80 hover:border-white/25 disabled:opacity-50"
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
                <h2 className="text-base font-bold text-white">الدولة والمنطقة</h2>
                <p className="text-xs text-slate-400">تحدد رمز الاتصال والعملة المقترحة والتوقيت.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-slate-300">الدولة</label>
                <select
                  value={settings.country}
                  onChange={(e) => {
                    const c = COUNTRIES.find((x) => x.code === e.target.value)
                    setSettings({ ...settings, country: e.target.value, timezone: c?.tz || settings.timezone })
                  }}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-300">العملة</label>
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
                <label className="mb-1 block text-slate-300">المنطقة الزمنية</label>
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
                <label className="mb-1 block text-slate-300">التقويم</label>
                <select
                  value={settings.calendar}
                  onChange={(e) => setSettings({ ...settings, calendar: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none"
                >
                  <option value="gregorian">ميلادي (Gregorian)</option>
                  <option value="hijri">هجري (Hijri)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-slate-300">الأرقام</label>
                <select
                  value={settings.numerals}
                  onChange={(e) => setSettings({ ...settings, numerals: e.target.value })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none"
                >
                  <option value="arabic">عربية (٠١٢٣)</option>
                  <option value="western">عالمية (0123)</option>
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
                <h2 className="text-base font-bold text-white">معاينة فورية</h2>
                <p className="text-xs text-slate-400">هكذا تظهر لك الأرقام والتواريخ.</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl bg-[#061329]/80 p-3.5">
                <p className="text-slate-400">راتب شهري ({fmtNum("12,000")} ريال)</p>
                <p className="mt-1 text-lg font-extrabold text-emerald-300" dir="ltr">
                  {previewSalary} {currSymbol}
                </p>
              </div>
              <div className="rounded-xl bg-[#061329]/80 p-3.5">
                <p className="text-slate-400">التاريخ والوقت الآن</p>
                <p className="mt-1 font-bold text-white">{nowStr}</p>
              </div>
              <div className="rounded-xl bg-[#061329]/80 p-3.5">
                <p className="text-slate-400">رقم الجوال</p>
                <p className="mt-1 font-mono font-bold text-white" dir="ltr">{fmtNum(countryInfo.phone)}</p>
              </div>
              <div className="rounded-xl bg-[#061329]/80 p-3.5">
                <p className="text-slate-400">اتجاه الصفحة</p>
                <p className="mt-1 font-bold text-white">
                  {settings.direction === "rtl" ? "من اليمين إلى اليسار · مرحباً بك في وظائف فائدة" : "Left to right · Welcome to Faeda Jobs"}
                </p>
              </div>
            </div>
            <p className="text-[10px] text-slate-400">أسعار الصرف توضيحية وليست مباشرة.</p>
          </section>

          <button
            type="button"
            onClick={handleSave}
            className="w-full rounded-xl bg-[#2F6BF0] py-3 text-sm font-bold text-white transition hover:bg-blue-500"
          >
            حفظ الإعدادات
          </button>
        </div>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: "وظائف عالمية", description: "استعرض الوظائف الدولية مع عرض الرواتب بعملتك.", to: "/global-jobs", accent: "cobalt" },
          { title: "جامعات عالمية", description: "قارن الجامعات الدولية واعتماداتها واطلب شراكة.", to: "/global-universities", accent: "sky" },
          { title: "مركز التوثيق", description: "وثّق مؤهلاتك دولياً عبر التصديق الدولي.", to: "/verification", accent: "emerald" },
        ]}
      />
    </div>
  )
}
