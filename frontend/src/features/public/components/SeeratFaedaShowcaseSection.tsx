/**
 * features/public/components/SeeratFaedaShowcaseSection.tsx
 *
 * Dedicated Showcase Section for "Seerat Faeda" NFC Smart Cards & Faeda Desktop Smart Stand.
 * Highlights the physical-to-digital bridge for in-person hiring (offices, career fairs, incubators).
 * Features realistic 3D card/stand rendering with interactive simulation and standard pricing tags.
 */
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Link } from "react-router-dom"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import {
  Wifi,
  QrCode,
  Building2,
  UserCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ShoppingBag,
  ExternalLink,
  Laptop,
  Briefcase,
  Zap,
} from "lucide-react"

export function SeeratFaedaShowcaseSection() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? (hi || en) : en

  const [activePersona, setActivePersona] = useState<"candidate" | "employer">("candidate")
  const [isTapped, setIsTapped] = useState(false)
  const [tapSuccessMessage, setTapSuccessMessage] = useState<string | null>(null)

  const handleSimulateTap = () => {
    setIsTapped(true)
    if (activePersona === "candidate") {
      setTapSuccessMessage(
        L(
          "تم قراءة بطاقة سيرة فائدة بنجاح! تم فتح الملف المهني الموثق.",
          "Seerat Faeda Card tapped! Verified digital portfolio opened.",
          "सैरत फ़ायदा कार्ड स्कैन हुआ! सत्यापित प्रोफ़ाइल खुली।"
        )
      )
    } else {
      setTapSuccessMessage(
        L(
          "تم إرسال السيرة الذاتية عبر ستاند الشركة إلى نظام التوظيف الآلي!",
          "Walk-in CV captured via Smart Stand into Company ATS Pipeline!",
          "कंपनी स्टैंड द्वारा नया आवेदन एटीएस में दर्ज हुआ!"
        )
      )
    }

    setTimeout(() => {
      setIsTapped(false)
    }, 4500)
  }

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight

  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-[#050D1A] via-[#081628] to-[#050D1A] border-y border-slate-800/80">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 -right-20 w-96 h-96 bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-blue-600/5 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Section Eyebrow & Header ────────────────────────────────────── */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-4 shadow-sm backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              {L(
                "جسر الواقع الملموس مع الذكاء الاصطناعي | سيرة فائدة والستاند الذكي",
                "Bridging Physical Hardware & AI-ATS | Seerat Faeda Smart Ecosystem",
                "स्मार्ट हार्डवेयर और एआई का संगम | सैरत फ़ायदा स्मार्ट कार्ड और स्टैंड"
              )}
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight"
          >
            {L(
              "بطاقة سيرة فائدة والستاند المكتبي الذكي",
              "Seerat Faeda NFC Card & The Smart Desk Stand",
              "सैरत फ़ायदा एनएफसी कार्ड एवं स्मार्ट डेस्क स्टैंड"
            )}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-base sm:text-lg text-slate-300 font-medium leading-relaxed"
          >
            {L(
              "حوّل تفاعلاتك في المعارض المهنية، ومقرات الشركات، وحاضنات الجامعات إلى فرص حقيقية ومباشرة. بطاقة ذكية برمز NFC وستاند مكتبي يربط المرشح بنظام التوظيف بثانية واحدة.",
              "Turn face-to-face interactions at career fairs, corporate headquarters, and university incubators into instant verified applications. One tap bridges the physical card directly to the company's ATS pipeline.",
              "जॉब फेयर, कंपनी मुख्यालय और इनक्यूबेटर्स में व्यक्तिगत मुलाकातों को सीधे वास्तविक अवसरों में बदलें। मात्र एक टैप में बायोडाटा कंपनी के एटीएस में जमा होता है।"
            )}
          </motion.p>

          <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {L(
                "مكانك ليس هنا فقط، مكانك حيث ينمو طموحك",
                "Your place isn't just here — your place is where your ambition grows"
              )}
            </span>
          </div>

          {/* Persona Switcher Tabs */}
          <div className="mt-8 inline-flex p-1.5 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-xl backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setActivePersona("candidate")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activePersona === "candidate"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-950/50"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <UserCheck className="h-4 w-4" />
              <span>
                {L("للكوادر والباحثين عن عمل (بطاقة سيرة)", "For Candidates (NFC Card)", "उम्मीदवारों के लिए (कार्ड)")}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActivePersona("employer")}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activePersona === "employer"
                  ? "bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg shadow-cyan-950/50"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>
                {L("للشركات وحاضنات الأعمال (الستاند)", "For Employers & Incubators (Stand)", "कंपनियों के लिए (स्टैंड)")}
              </span>
            </button>
          </div>
        </div>

        {/* ── Main Showcase Grid ──────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Interactive Realistic Physical Hardware Preview (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {activePersona === "candidate" ? (
                /* ── CANDIDATE PERSPECTIVE: The "Seerat Faeda" NFC Smart Card ── */
                <motion.div
                  key="card-view"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="w-full max-w-lg"
                >
                  {/* Card Container with luxury 3D feel */}
                  <div className="relative group cursor-pointer" onClick={handleSimulateTap}>
                    {/* Ambient Glow behind card */}
                    <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-emerald-500/30 via-teal-500/20 to-emerald-700/30 blur-xl opacity-75 group-hover:opacity-100 transition duration-500" />

                    {/* Physical Card Mockup */}
                    <div className={`relative rounded-3xl border border-white/20 bg-gradient-to-br from-slate-900 via-[#0B1E36] to-slate-950 p-7 sm:p-9 shadow-2xl text-white overflow-hidden aspect-[1.586/1] ${isTapped ? "ring-2 ring-emerald-400 scale-[1.01]" : ""} transition-transform`}>
                      {/* Top Header with 3-hexagon Faeda digital incubator logo */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {/* 3 Hexagons Brand Mark */}
                          <div className="flex items-center gap-1">
                            <span className="w-3.5 h-4.5 rounded-sm bg-[#801B2B] inline-block shadow-sm" />
                            <span className="w-3.5 h-4.5 rounded-sm bg-[#1E429F] inline-block shadow-sm" />
                            <span className="w-3.5 h-4.5 rounded-sm bg-[#046C4E] inline-block shadow-sm" />
                          </div>
                          <div>
                            <div className="text-sm font-black tracking-tight text-white">سيرة فائدة</div>
                            <div className="text-[10px] font-semibold text-emerald-400 tracking-wider uppercase">
                              SEERAT FAEDA
                            </div>
                          </div>
                        </div>

                        {/* Contactless / NFC Wave Icon */}
                        <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15">
                          <Wifi className="h-4 w-4 text-emerald-400 rotate-90" />
                          <span className="text-[11px] font-mono text-emerald-300 font-bold">NFC ENABLED</span>
                        </div>
                      </div>

                      {/* Middle Quote - Exact from physical card */}
                      <div className="my-6 sm:my-8 text-center px-2">
                        <p className="text-base sm:text-lg font-bold text-slate-100 leading-relaxed font-sans">
                          "البحث عن عمل هو رحلة لاكتشاف المكان الذي يستحق الهدف"
                        </p>
                        <p className="text-[11px] text-slate-400 mt-1 font-mono tracking-wide">
                          Job search is a journey to discover the place worthy of your purpose.
                        </p>
                      </div>

                      {/* Bottom Footer Details */}
                      <div className="flex items-end justify-between pt-4 border-t border-white/10">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-mono">Cardholder / ID</div>
                          <div className="text-xs font-bold text-emerald-300 font-mono mt-0.5">
                            FAEDA-VERIFIED-9821
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            https://faeda.sa/card/demo-candidate
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-white/10 border border-white/20">
                            <QrCode className="h-7 w-7 text-white" />
                          </div>
                        </div>
                      </div>

                      {/* Tap Prompt Overlay */}
                      <div className="absolute inset-0 bg-emerald-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                        <span className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs shadow-xl flex items-center gap-2">
                          <Zap className="h-4 w-4" />
                          {L("انقر لتجربة التمرير اللاتلامسي (NFC Tap)", "Click to Simulate NFC Tap", "टैप का अनुभव लें")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tap simulation alert feedback */}
                  {tapSuccessMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-between text-xs text-emerald-300 font-bold shadow-lg"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{tapSuccessMessage}</span>
                      </div>
                      <Link
                        to="/portfolio/ahmed-alghamdi"
                        className="inline-flex items-center gap-1 text-white underline hover:text-emerald-200 text-xs"
                      >
                        <span>{L("معاينة السيرة المفتوحة", "View Profile", "प्रोफ़ाइल देखें")}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                /* ── EMPLOYER PERSPECTIVE: The Desktop Smart Stand ── */
                <motion.div
                  key="stand-view"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="w-full max-w-lg"
                >
                  {/* Acrylic Desk Stand Structure with 3D Depth */}
                  <div className="relative group cursor-pointer" onClick={handleSimulateTap}>
                    {/* Ambient Glow */}
                    <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-teal-500/30 via-cyan-500/20 to-blue-700/30 blur-xl opacity-75 group-hover:opacity-100 transition duration-500" />

                    {/* Stand Panel Body */}
                    <div className="relative rounded-3xl border-2 border-slate-700/80 bg-gradient-to-b from-slate-900 via-[#0A1A2F] to-slate-950 p-6 sm:p-8 shadow-2xl text-white">
                      {/* Top Incubator Header */}
                      <div className="text-center pb-5 border-b border-slate-800">
                        {/* 3 Hexagons Brand */}
                        <div className="flex items-center justify-center gap-1.5 mb-2">
                          <span className="w-4 h-5 rounded bg-[#801B2B] inline-block shadow" />
                          <span className="w-4 h-5 rounded bg-[#1E429F] inline-block shadow" />
                          <span className="w-4 h-5 rounded bg-[#046C4E] inline-block shadow" />
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-white tracking-tight">
                          حاضنة فائدة الرقمية
                        </h3>
                        <p className="text-[11px] font-semibold text-cyan-400 tracking-wider uppercase">
                          FAEDA DIGITAL INCUBATOR
                        </p>
                      </div>

                      {/* Stand Motivation Texts (Exact from photo) */}
                      <div className="py-6 text-center space-y-2">
                        <div className="text-sm sm:text-base font-bold text-slate-200">
                          مكانك ليس هنا فقط
                        </div>
                        <div className="text-base sm:text-lg font-black text-white">
                          مكانك حيث ينمو طموحك
                        </div>
                        <div className="pt-2 text-xs font-semibold text-emerald-400">
                          ابدأ رحلتك معنا اليوم
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-300">
                          ضع بطاقتك في الستاند الخاص بنا
                        </div>
                      </div>

                      {/* Inserted Card Slot Area with Seerat Faeda Card docked */}
                      <div className="relative mx-auto max-w-xs mt-3 p-4 rounded-2xl border border-emerald-500/40 bg-slate-900/90 shadow-inner flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                            <Wifi className="h-5 w-5 rotate-90" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">سيرة فائدة - بطاقة مرشح</div>
                            <div className="text-[10px] text-slate-400 font-mono">SEERAT FAEDA DOCKED</div>
                          </div>
                        </div>

                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          {L("جاهز للاستقبال", "READY", "तैयार")}
                        </span>
                      </div>

                      {/* Stand Base Dock with USB Wire indication */}
                      <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                        <div className="flex items-center gap-2">
                          <Laptop className="h-3.5 w-3.5 text-cyan-400" />
                          <span>Stand Hub ID: #SF-ALAHSA-01</span>
                        </div>
                        <div className="flex items-center gap-1 text-emerald-400 font-mono font-bold">
                          <span>faeda.sa/stand/demo-stand</span>
                        </div>
                      </div>

                      {/* Tap Prompt Overlay */}
                      <div className="absolute inset-0 bg-teal-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px] rounded-3xl">
                        <span className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs shadow-xl flex items-center gap-2">
                          <Zap className="h-4 w-4" />
                          {L("انقر لتجربة التقديم عبر الستاند (Walk-in Scan)", "Simulate Walk-in Card Scan", "स्कैन का अनुभव लें")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Tap simulation alert feedback */}
                  {tapSuccessMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-between text-xs text-cyan-300 font-bold shadow-lg"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                        <span>{tapSuccessMessage}</span>
                      </div>
                      <Link
                        to="/stand/demo-stand"
                        className="inline-flex items-center gap-1 text-white underline hover:text-cyan-200 text-xs"
                      >
                        <span>{L("عرض صفحة الستاند المفتوحة", "Open Stand Page", "पेज देखें")}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Instruction Tip below mockup */}
            <p className="mt-4 text-xs text-slate-400 flex items-center gap-2 text-center">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>
                {L(
                  "انقر على المجسم ثلاثي الأبعاد أعلاه لمحاكاة عملية التمرير والربط السريع!",
                  "Click the 3D card/stand above to test the instant routing simulation in real-time!",
                  "तुरंत परिणाम देखने के लिए ऊपर दिए गए 3D मॉडल पर क्लिक करें!"
                )}
              </span>
            </p>
          </div>

          {/* Right Column: Features, Use Cases & Standard Pricing (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <AnimatePresence mode="wait">
              {activePersona === "candidate" ? (
                <motion.div
                  key="cand-details"
                  initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isRTL ? -20 : 20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-400 font-mono">
                      {L("بطاقة الكفاءات الذكية | B2C OFFERING", "Smart Talent Card | B2C Offering")}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white">
                      {L("بطاقة سيرة فائدة الذكية (NFC)", "Seerat Faeda Smart NFC Card")}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {L(
                        "بطاقتك المهنية المطبوعة بأعلى معايير الجودة مع شريحة NFC ذكية ورمز QR ديناميكي، تفتح سيرتك الذاتية المعتمدة ومحفظة أعمالك فوراً على جوال أي مسؤول توظيف بمجرد ملامستها.",
                        "Your premium physical card embedded with a smart NFC chip and dynamic QR fallback. It instantly launches your verified ATS digital resume and portfolio on any recruiter's smartphone."
                      )}
                    </p>
                  </div>

                  {/* Feature Highlights */}
                  <div className="space-y-3">
                    {[
                      {
                        title: L("تمرير لاتلامسي فوري (Zero-App Tap)", "Instant Zero-App Contactless Tap"),
                        desc: L("لا يحتاج مسؤول التوظيف لتحميل أي تطبيق، يفتح في المتصفح فوراً.", "Recruiters don't need any special app; opens instantly in their browser."),
                      },
                      {
                        title: L("سيرة ذاتية متوافقة مع معايير ATS", "ATS & NCAAA Compliant Digital CV"),
                        desc: L("تحليل الذكاء الاصطناعي لمهاراتك وتقييم القيمة السوقية السعودية.", "AI analysis of your skills aligned with real Saudi market benchmarks."),
                      },
                      {
                        title: L("رمز استجابة سريعة احتياطي (Dynamic QR)", "Dynamic Backup QR Code"),
                        desc: L("للهواتف القديمة أو المسح من مسافة عبر الكاميرا المباشرة.", "For older devices or direct camera scanning across the table."),
                      },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-start gap-3 shadow-sm"
                      >
                        <div className="h-6 w-6 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{item.title}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Standard Pricing Card */}
                  <div className="p-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#A9BCDC] uppercase font-mono">
                          {L("التسعير القياسي المعتمد", "Standard Pricing Model")}
                        </span>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-2xl font-black text-white">129</span>
                          <span className="text-xs font-bold text-[#8FB4FF] font-mono">SAR</span>
                          <span className="text-[11px] text-[#A9BCDC]">
                            {L("رسوم لمرة واحدة (One-time)", "One-time Fee")}
                          </span>
                        </div>
                      </div>

                      <div className="text-end">
                        <span className="inline-block px-2.5 py-1 rounded-full bg-[#091936] text-[#8FB4FF] font-bold text-[10px] border border-[#1E3B75]">
                          {L("مجانية مع الباقة السنوية", "Free with Annual Tier")}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#1E3B75] flex items-center gap-3">
                      <Link
                        to="/card/demo-candidate"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs text-center transition-all flex items-center justify-center gap-2"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>{L("تجربة رابط البطاقة (/card)", "Preview Card URL Route")}</span>
                        <ArrowIcon className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="emp-details"
                  initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: isRTL ? -20 : 20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <span className="text-xs font-black uppercase tracking-wider text-cyan-400 font-mono">
                      {L("عتاد التوظيف المكتبي | B2B HARDWARE", "Employer Desk Hardware | B2B Offering")}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-black text-white">
                      {L("ستاند سيرة فائدة المكتبي الذكي", "Faeda Smart Desk Stand")}
                    </h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {L(
                        "ستاند مكتبي فاخر مصنوع من الأكريليك ثلاثي الأبعاد بهوية حاضنة فائدة الرقمية، يوضع في مكاتب الاستقبال أو أجنحة المعارض المهنية لاستقبال طلبات المتقدمين وربطها فوراً بنظام الـ ATS.",
                        "A branded acrylic desk stand displayed at corporate receptions and career fair booths. Walk-in job seekers tap their NFC cards or scan to immediately submit their CV into your ATS hiring pipeline."
                      )}
                    </p>
                  </div>

                  {/* Feature Highlights */}
                  <div className="space-y-3">
                    {[
                      {
                        title: L("استقبال الكفاءات الحضورية (Walk-in Hub)", "Walk-in Talent Ingestion"),
                        desc: L("تحويل الزوار الحضوريين إلى طلبات تقديم موثقة فورياً دون إدخال يدوي.", "Turn physical booth visitors into verified applicants without manual paperwork."),
                      },
                      {
                        title: L("تكامل كامل مع نظام الشركة (Faeda ATS)", "Full Corporate ATS Integration"),
                        desc: L("كل بطاقة توضع بالستاند ترسل السيرة الذاتية لوظيفة محددة في لوحة تحكمك.", "Every card inserted dispatches the application straight to your active vacancy."),
                      },
                      {
                        title: L("هوية حاضنة فائدة المعتمدة", "Accredited Incubator & Monsha'at Branding"),
                        desc: L("تصميم فخم يعزز العلامة التجارية لصاحب العمل وجذب الكوادر المميزة.", "Luxury desk footprint enhancing employer branding and talent conversion."),
                      },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-2xl border border-slate-800 bg-slate-900/60 flex items-start gap-3 shadow-sm"
                      >
                        <div className="h-6 w-6 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{item.title}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Standard Pricing Card */}
                  <div className="p-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] shadow-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-[#A9BCDC] uppercase font-mono">
                          {L("سعر الستاند المكتبي المنفرد", "Hardware Purchase Price")}
                        </span>
                        <div className="flex items-baseline gap-2 mt-0.5">
                          <span className="text-2xl font-black text-white">299</span>
                          <span className="text-xs font-bold text-[#8FB4FF] font-mono">SAR</span>
                          <span className="text-[11px] text-[#A9BCDC]">
                            {L("شراء لمرة واحدة (Hardware Unit)", "One-time Hardware Purchase")}
                          </span>
                        </div>
                      </div>

                      <div className="text-end">
                        <span className="inline-block px-2.5 py-1 rounded-full bg-[#091936] text-[#8FB4FF] font-bold text-[10px] border border-[#1E3B75]">
                          {L("مجاني مع باقة المؤسسات", "Free with Enterprise Tier")}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#1E3B75] flex items-center gap-3">
                      <Link
                        to="/stand/demo-stand"
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs text-center transition-all flex items-center justify-center gap-2"
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        <span>{L("تجربة رابط الستاند (/stand)", "Preview Stand Walk-in Route")}</span>
                        <ArrowIcon className="h-3.5 w-3.5" />
                      </Link>

                      <Link
                        to={ROUTES.COMPANY.BILLING}
                        className="py-2.5 px-4 rounded-xl border border-[#1E3B75] bg-[#091936] hover:bg-[#112A5A] text-white font-bold text-xs flex items-center gap-1.5 transition-all"
                      >
                        <ShoppingBag className="h-3.5 w-3.5 text-[#8FB4FF]" />
                        <span>{L("طلب باقة الشركات", "Order Bundle")}</span>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ── 3-Step Physical-to-Digital Interactive Pipeline Bar ─────────── */}
        <div className="mt-20 pt-12 border-t border-slate-800/80">
          <div className="text-center mb-8">
            <h4 className="text-lg font-bold text-white">
              {L("كيف تعمل منظومة التوظيف الهجينة؟", "How the Hybrid Recruitment Pipeline Operates")}
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              {L(
                "3 خطوات فورية تربط الستاند وبطاقة سيرة فائدة بنظام إدارة المرشحين السحابي",
                "3 seamless steps bridging the physical card and stand directly to cloud ATS"
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: L("ملامسة البطاقة أو إدخالها بالستاند", "Tap Card on Stand"),
                desc: L(
                  "يضع الباحث عن عمل بطاقته في ستاند الشركة بالمعرض أو مقر الاستقبال (أو يمررها على هاتف المسؤول).",
                  "Job seeker places their card on the company stand at a career fair or office reception."
                ),
                icon: Wifi,
                color: "text-emerald-400",
                bg: "bg-emerald-500/10 border-emerald-500/20",
              },
              {
                step: "02",
                title: L("توجيه ذكي عبر /card و /stand", "Lightweight URL & NFC Routing"),
                desc: L(
                  "قراءة آمنة لمعرف البطاقة دون الحاجة لأي تطبيق، مع التحقق من الهوية المهنية المعتمدة.",
                  "Zero-app browser redirect reading the secure UID and matching credentials with Saudi standards."
                ),
                icon: QrCode,
                color: "text-teal-400",
                bg: "bg-teal-500/10 border-teal-500/20",
              },
              {
                step: "03",
                title: L("إيداع مباشر في لوحة تحكم المنشأة", "Instant ATS Pipeline Deposit"),
                desc: L(
                  "يظهر طلب المتقدم فوراً في قائمة المتقدمين لدى صاحب العمل مع تقييم القيمة السوقية ومطابقة المهارات.",
                  "Applicant appears in real time on the employer dashboard labeled 'Via Seerat Faeda Stand'."
                ),
                icon: Briefcase,
                color: "text-cyan-400",
                bg: "bg-cyan-500/10 border-cyan-500/20",
              },
            ].map((p, idx) => (
              <div
                key={idx}
                className="relative rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-md hover:border-slate-700 transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`h-10 w-10 rounded-xl ${p.bg} border flex items-center justify-center ${p.color}`}
                  >
                    <p.icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-black text-slate-700 font-mono">{p.step}</span>
                </div>
                <h5 className="text-sm font-bold text-white mb-1.5">{p.title}</h5>
                <p className="text-xs text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>

          {/* Unified Complementary Identity: We are Faeda (Neither WhatsApp nor LinkedIn) */}
          <div className="mt-10 rounded-3xl border border-[#22C7F2]/25 bg-gradient-to-br from-[#0F2247]/90 via-[#081628] to-[#050D1A] p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div className="space-y-1.5 max-w-3xl">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#124BC9]/25 border border-[#22C7F2]/30 text-[#22C7F2] text-[11px] font-extrabold">
                  {L("هويتنا المستقلة والمكمّلة", "Our Distinct & Complementary Career Identity")}
                </span>
                <h4 className="text-lg sm:text-2xl font-extrabold text-white font-heading">
                  {L(
                    "نحن لسنا واتساب ولسنا لينكدإن — نحن منظومة فائدة التكميلية",
                    "We Are Neither WhatsApp Nor LinkedIn — We Are the Complementary Faeda Ecosystem"
                  )}
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                  {L(
                    "لا ورق، لا فوضى، لا وقت ضائع: نجمع الشبكة المهنية والجامعات وبيانات السوق مع البطاقة الذكية وستاند فائدة في بوابة واحدة مخصصة للباحثين عن عمل والشركات والمؤسسات التعليمية.",
                    "No paper, no chaos, no wasted time: Faeda bridges physical NFC hardware (Card + Stand), universities, ATS screening, and direct on-site interviews into a unified ecosystem built for the Saudi labor market."
                  )}
                </p>
              </div>
              <Link
                to="/card/SF-NFC-9821"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#124BC9] to-cyan-600 hover:brightness-110 text-white text-xs font-extrabold shadow-lg shrink-0"
              >
                <Zap className="w-4 h-4" />
                <span>{L("اختبر بطاقة سيرة فائدة الآن", "Try Live Seerat Card")}</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#081628]/85 border border-white/10 space-y-1.5">
                <div className="font-extrabold text-[#22C7F2] text-sm">
                  {L("١. الجامعات والمؤسسات التعليمية", "1. Universities & Graduates")}
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {L(
                    "صفحة مخصصة للجامعة لعرض الطلاب والخريجين عبر ستاند المعارض ومتابعة جاهزيتهم وتدريبهم التعاوني بيسر.",
                    "Dedicated university showcase tracking students tapping at career fairs and streamlining co-op readiness."
                  )}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#081628]/85 border border-white/10 space-y-1.5">
                <div className="font-extrabold text-emerald-400 text-sm">
                  {L("٢. الشركات وجهات التوظيف", "2. Companies & Hiring Hubs")}
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {L(
                    "قاعدة مرشحين رقمية منظمة مباشرة على صفحة الشركة بدلاً من تكدس السير الورقية، مع تقييم ومقابلات داخلية.",
                    "Organized digital candidate pipeline replacing paper CV stacks, with built-in evaluation, chat, and video rooms."
                  )}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#081628]/85 border border-white/10 space-y-1.5">
                <div className="font-extrabold text-sky-300 text-sm">
                  {L("٣. الباحثون عن عمل", "3. Job Seekers")}
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {L(
                    "حضور احترافي بلمسة واحدة يعرض سيرتك الكاملة وقيمتك السوقية بدلاً من المنافسة الصعبة في الأوراق التقليدية.",
                    "Instant paperless presentation displaying your full verified profile and market value with one card tap."
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
