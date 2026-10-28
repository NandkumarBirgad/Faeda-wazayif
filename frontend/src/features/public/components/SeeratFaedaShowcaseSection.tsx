/**
 * features/public/components/SeeratFaedaShowcaseSection.tsx
 *
 * Dedicated Showcase Section for "Seerat Faeda" NFC Smart Cards & Faeda Desktop Smart Stand.
 * Photorealistic 3D rendering matching the physical acrylic incubator stand & NFC smart cards.
 * High-end animations, glassmorphism, lighting reflections, and interactive tap simulation.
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
  ExternalLink,
  Laptop,
  Zap,
  CreditCard,
  ShieldCheck,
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
          "تمت قراءة بطاقة سيرة فائدة بنجاح! جاري التوجيه إلى الملف المهني الموثق.",
          "Seerat Faeda Card tapped! Redirecting to verified ATS portfolio.",
          "सैरत फ़ायदा कार्ड स्कैन हुआ! सत्यापित प्रोफ़ाइल पर पुनर्निर्देशित।"
        )
      )
    } else {
      setTapSuccessMessage(
        L(
          "تم التقاط السيرة الذاتية عبر ستاند المقر وإيداعها في مسار التوظيف الآلي فوراً!",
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
    <section className="relative py-28 px-4 sm:px-6 lg:px-8 overflow-hidden bg-gradient-to-b from-[#030712] via-[#081326] to-[#030712] border-y border-slate-800/80">
      {/* Dynamic atmospheric radial lighting */}
      <div className="absolute top-1/4 -right-28 w-[500px] h-[500px] bg-emerald-500/12 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-28 w-[500px] h-[500px] bg-cyan-500/12 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-blue-600/8 rounded-full blur-[180px] pointer-events-none" />
      
      {/* Subtle tech grid background pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b08_1px,transparent_1px),linear-gradient(to_bottom,#1e293b08_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* ── Section Eyebrow & Header ────────────────────────────────────── */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-cyan-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold mb-5 shadow-lg shadow-emerald-950/40 backdrop-blur-xl"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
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
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight font-heading"
          >
            {L(
              "بطاقة سيرة فائدة والستاند المكتبي الذكي",
              "Seerat Faeda NFC Card & The Smart Desk Stand",
              "सैरत फ़ायदा एनएफसी कार्ड और स्मार्ट डेस्क स्टैंड"
            )}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed font-sans"
          >
            {L(
              "من أرض الواقع إلى مسار التوظيف الآلي مباشرة. بطاقة ذكية للمرشحين وستاند مكتبي لمقرات الشركات وحاضنات الجامعات لاختصار رحلة التوظيف في تمريرة واحدة.",
              "From physical touchpoints straight into your automated ATS pipeline. Smart NFC cards for candidates and branded desk stands for enterprise receptions and university incubators.",
              "ऑफिस रिसेप्शन, जॉब फेयर और इनक्यूबेटर के लिए डिज़ाइन किया गया फिजिकल हार्डवेयर जो सीधे डिजिटल एटीएस से जुड़ता है।"
            )}
          </motion.p>

          {/* Interactive Persona Tabs */}
          <div className="mt-8 inline-flex p-1.5 rounded-2xl bg-slate-900/90 border border-slate-700/80 shadow-2xl backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setActivePersona("candidate")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${
                activePersona === "candidate"
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-950/60 scale-[1.02]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <UserCheck className="h-4 w-4" />
              <span>{L("بطاقة المرشح الذكية (Seerat Faeda)", "Candidate Smart Card", "उम्मीदवार स्मार्ट कार्ड")}</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePersona("employer")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer ${
                activePersona === "employer"
                  ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-950/60 scale-[1.02]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>{L("ستاند الشركات والمقرات (Smart Stand)", "Company Reception Stand", "कंपनी डेस्क स्टैंड")}</span>
            </button>
          </div>
        </div>

        {/* ── Main Showcase Grid ──────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Photorealistic Physical Hardware Preview (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {activePersona === "candidate" ? (
                /* ── CANDIDATE PERSPECTIVE: The "Seerat Faeda" NFC Smart Card ── */
                <motion.div
                  key="card-view"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="w-full max-w-lg"
                >
                  {/* Card Container with luxury 3D feel */}
                  <div className="relative group cursor-pointer" onClick={handleSimulateTap}>
                    {/* Atmospheric Glow behind card */}
                    <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-emerald-500/40 via-teal-400/30 to-cyan-500/40 blur-2xl opacity-70 group-hover:opacity-100 transition-all duration-500" />

                    {/* Physical Card Mockup with luxury matte texture */}
                    <div className={`relative rounded-3xl border-2 border-slate-700/80 bg-gradient-to-br from-slate-900 via-[#0B1E36] to-[#040C1A] p-7 sm:p-9 shadow-2xl text-white overflow-hidden aspect-[1.586/1] ${isTapped ? "ring-4 ring-emerald-400/80 scale-[1.02]" : "hover:border-emerald-500/50"} transition-all duration-300`}>
                      {/* Holographic foil overlay & lighting sheen */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none" />
                      
                      {/* Integrated NFC metallic antenna traces */}
                      <div className="absolute -right-16 -bottom-16 w-56 h-56 rounded-full border border-emerald-500/10 pointer-events-none" />
                      <div className="absolute -right-12 -bottom-12 w-48 h-48 rounded-full border border-emerald-500/15 pointer-events-none" />
                      <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full border border-emerald-500/20 pointer-events-none" />

                      {/* Top Header with 3-hexagon Faeda digital incubator logo */}
                      <div className="flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-3">
                          {/* 3 Hexagons Brand Mark with embossed look */}
                          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-black/40 border border-white/10 shadow-inner">
                            <span className="w-4 h-5 rounded-sm bg-[#801B2B] inline-block shadow-md transform -skew-x-3" />
                            <span className="w-4 h-5 rounded-sm bg-[#1E429F] inline-block shadow-md transform -skew-x-3" />
                            <span className="w-4 h-5 rounded-sm bg-[#046C4E] inline-block shadow-md transform -skew-x-3" />
                          </div>
                          <div>
                            <div className="text-base font-black tracking-tight text-white font-heading">سيرة فائدة</div>
                            <div className="text-[10px] font-bold text-emerald-400 tracking-wider uppercase font-mono">
                              SEERAT FAEDA
                            </div>
                          </div>
                        </div>

                        {/* Contactless / NFC Wave Icon */}
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-emerald-500/30 shadow-inner">
                          <Wifi className="h-4 w-4 text-emerald-400 rotate-90 animate-pulse" />
                          <span className="text-[11px] font-mono text-emerald-300 font-black">NFC ENABLED</span>
                        </div>
                      </div>

                      {/* Middle Quote - Exact from physical card */}
                      <div className="my-6 sm:my-8 text-center px-4 relative z-10">
                        <p className="text-lg sm:text-xl font-bold text-white leading-relaxed font-sans drop-shadow-sm">
                          "البحث عن عمل هو رحلة لاكتشاف المكان الذي يستحق الهدف"
                        </p>
                        <p className="text-xs text-slate-400 mt-1 font-mono tracking-wide">
                          Job search is a journey to discover the place worthy of your purpose.
                        </p>
                      </div>

                      {/* Bottom Footer Details */}
                      <div className="flex items-end justify-between pt-4 border-t border-white/15 relative z-10">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Cardholder / ID</div>
                          <div className="text-sm font-bold text-emerald-300 font-mono mt-0.5 tracking-wider">
                            FAEDA-VERIFIED-9821
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            https://faeda.sa/card/demo-candidate
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-white/10 border border-white/20 shadow-md">
                            <QrCode className="h-8 w-8 text-white" />
                          </div>
                        </div>
                      </div>

                      {/* Tap Prompt Overlay */}
                      <div className="absolute inset-0 bg-emerald-950/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                        <span className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black text-xs shadow-2xl flex items-center gap-2 transform group-hover:scale-105 transition-transform">
                          <Zap className="h-4 w-4 fill-slate-950" />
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
                      className="mt-4 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-between text-xs text-emerald-300 font-bold shadow-xl"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{tapSuccessMessage}</span>
                      </div>
                      <Link
                        to="/card/SF-NFC-9821"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition-colors text-xs"
                      >
                        <span>{L("معاينة السيرة المفتوحة", "Open Profile", "प्रोफ़ाइल देखें")}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                /* ── EMPLOYER PERSPECTIVE: The Desktop Smart Stand (Photorealistic Replica of Uploaded Image) ── */
                <motion.div
                  key="stand-view"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="w-full max-w-md"
                >
                  {/* Acrylic Desk Stand Structure with 3D Depth */}
                  <div className="relative group cursor-pointer" onClick={handleSimulateTap}>
                    {/* Soft Desk Shadow & Ambient Glow */}
                    <div className="absolute -inset-2 rounded-[2.5rem] bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-blue-500/20 blur-2xl opacity-60 group-hover:opacity-100 transition-all duration-500" />

                    {/* Acrylic Stand Body - Matching the real white acrylic stand in user photo */}
                    <div className="relative rounded-[2.2rem] border-4 border-slate-900 bg-white shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)] p-6 sm:p-7 text-slate-900 overflow-hidden">
                      {/* Top Bevel Highlight */}
                      <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-b from-white/90 to-transparent" />

                      {/* 1. Header: 3 Hexagonal 3D Emblems */}
                      <div className="text-center pt-2 pb-4">
                        <div className="flex items-center justify-center gap-1.5 mb-2.5">
                          <span className="w-5 h-6 rounded bg-[#801B2B] inline-block shadow-md transform -skew-x-2" />
                          <span className="w-5 h-6 rounded bg-[#1E429F] inline-block shadow-md transform -skew-x-2" />
                          <span className="w-5 h-6 rounded bg-[#046C4E] inline-block shadow-md transform -skew-x-2" />
                        </div>
                        <h3 className="text-lg font-black text-slate-950 tracking-tight font-heading">
                          حاضنة فائدة الرقمية
                        </h3>
                        <p className="text-[11px] font-black text-slate-800 tracking-wider uppercase font-mono">
                          FAEDA DIGITAL INCUBATOR
                        </p>
                      </div>

                      {/* 2. Motivational Text - Exact from Physical Stand */}
                      <div className="py-4 text-center space-y-1.5 border-t border-slate-100">
                        <div className="text-sm font-bold text-slate-800">
                          مكانك ليس هنا فقط
                        </div>
                        <div className="text-base font-black text-slate-950">
                          مكانك حيث ينمو طموحك
                        </div>
                        <div className="pt-2 text-xs font-black text-emerald-800">
                          ابدأ رحلتك معنا اليوم
                        </div>
                        <div className="text-xs font-bold text-slate-700">
                          ضع بطاقتك في الستاند الخاص بنا
                        </div>
                      </div>

                      {/* 3. Seerat Faeda Logo with Green Badge */}
                      <div className="flex items-center justify-center gap-2 py-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-black text-emerald-800 font-heading">سيرة فائدة</span>
                          <span className="h-5 w-5 rounded bg-emerald-100 border border-emerald-400 text-emerald-800 flex items-center justify-center text-[10px] font-black">
                            ✓
                          </span>
                        </div>
                        <span className="text-[10px] font-black text-emerald-800 font-mono tracking-wider">
                          SEERAT FAEDA
                        </span>
                      </div>

                      {/* 4. Docked Physical Card in the Stand's Cradle */}
                      <div className="relative mt-2 p-3.5 rounded-2xl border-2 border-slate-200 bg-gradient-to-b from-slate-50 to-white shadow-md">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-bold text-emerald-800">سيرة فائدة</span>
                            <span className="text-[9px] font-mono text-slate-500">SEERAT FAEDA</span>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[9px] font-black font-mono">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-ping" />
                            <span>READY FOR TAP</span>
                          </span>
                        </div>

                        <p className="text-[10px] text-slate-600 font-bold leading-tight text-center px-1 py-1">
                          البحث عن عمل هو رحلة لاكتشاف المكان الذي يستحق الهدف
                        </p>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-1.5">
                          <div className="flex items-center gap-1">
                            <span className="w-2 h-2.5 rounded-xs bg-[#801B2B]" />
                            <span className="w-2 h-2.5 rounded-xs bg-[#1E429F]" />
                            <span className="w-2 h-2.5 rounded-xs bg-[#046C4E]" />
                            <span className="text-[8px] text-slate-400 font-mono ml-1">حاضنة فائدة</span>
                          </div>
                          <Wifi className="h-3.5 w-3.5 text-slate-800 rotate-90" />
                        </div>
                      </div>

                      {/* Stand Base & USB Cable Simulation */}
                      <div className="mt-3 pt-2 text-center">
                        <div className="h-3 rounded-full bg-slate-900 mx-auto w-3/4 shadow-inner" />
                        <span className="text-[9px] text-slate-400 font-mono mt-1 block">
                          NFC Hub & USB Connected · #SF-ALAHSA-01
                        </span>
                      </div>

                      {/* Tap Prompt Overlay */}
                      <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                        <span className="px-5 py-2.5 rounded-2xl bg-cyan-500 text-slate-950 font-black text-xs shadow-2xl flex items-center gap-2 transform group-hover:scale-105 transition-transform">
                          <Laptop className="h-4 w-4" />
                          {L("انقر لاختبار التقديم عبر الستاند", "Simulate Stand Walk-in", "स्टैंड से आवेदन टेस्ट करें")}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Stand Tap Feedback */}
                  {tapSuccessMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-between text-xs text-cyan-300 font-bold shadow-xl"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                        <span>{tapSuccessMessage}</span>
                      </div>
                      <Link
                        to="/stand/demo-stand"
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 transition-colors text-xs"
                      >
                        <span>{L("معاينة شاشة الستاند", "Live Stand View", "स्टैंड देखें")}</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Key Value Pillars & Action Buttons (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <h3 className="text-xl sm:text-2xl font-black text-white font-heading">
                {activePersona === "candidate"
                  ? L(
                      "بطاقتك الذكية.. مفتاحك لمستقبل مهني معتمد",
                      "Your Smart Key to Verified Career Success",
                      "सत्यापित करियर का आपका स्मार्ट माध्यम"
                    )
                  : L(
                      "استقبل الكفاءات حضورياً وأودعها في الـ ATS بلمسة واحدة",
                      "Capture In-person Talent Straight to Your ATS",
                      "रिसेप्शन से सीधे एटीएस में आवेदन स्वीकार करें"
                    )}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                {activePersona === "candidate"
                  ? L(
                      "بمجرد تمرير بطاقتك على هاتف أي مسؤول توظيف أو وضعها في ستاند فائدة، يُفتح ملفك الموثق فوراً، مع شهاداتك وتقييم قيمتك السوقية بدون الحاجة لحمل أوراق ورقية.",
                      "A single tap on a recruiter's phone or desktop stand instantly opens your verified digital ATS portfolio, complete with validated credentials and market valuation.",
                      "बिना किसी कागजी रिज्यूमे के, सिर्फ एक टैप से नियोक्ताओं को अपना सत्यापित डिजिटल पोर्टफोलियो दिखाएं।"
                    )
                  : L(
                      "ثبّت ستاند فائدة المكتبي في بهو شركتك أو جناح المعرض المهني، ودع المتقدمين يمررون بطاقاتهم أو يمسحون الرمز لتتحول طلباتهم فوراً إلى خطوط التقييم الذكي.",
                      "Equip company receptions and job fair booths with the Faeda Smart Stand. Walk-in candidates tap or scan to instantly enter your ranked screening pipeline.",
                      "अपनी कंपनी रिसेप्शन या जॉब फेयर बूथ पर स्टैंड लगाएं और वॉक-इन उम्मीदवारों के आवेदन सीधे एटीएस में पाएं।"
                    )}
              </p>
            </div>

            {/* Feature Bullets with Luxury Glow */}
            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3.5 hover:border-emerald-500/40 transition-colors shadow-md">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                  <Wifi className="h-4 w-4 rotate-90" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {L("تقنية NFC اللاتلامسية + رمز QR ديناميكي", "Contactless NFC + Dynamic QR Hub")}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {L(
                      "تعمل على جميع الهواتف الذكية (iOS و Android) دون الحاجة لتحميل أي تطبيق إضافي.",
                      "Zero apps required. Seamlessly works on all iOS and Android devices."
                    )}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3.5 hover:border-cyan-500/40 transition-colors shadow-md">
                <div className="h-9 w-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {L("ربط فوري بمسار التوظيف والفرز الذكي (AI-ATS)", "Instant AI-ATS Matching Pipeline")}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {L(
                      "يتم تصنيف المتقدم وفحص توافقه مع معايير الوظيفة الشاغرة خلال ثوانٍ معدودة.",
                      "Automatic qualification scoring and candidate parsing within seconds."
                    )}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3.5 hover:border-purple-500/40 transition-colors shadow-md">
                <div className="h-9 w-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 mt-0.5">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">
                    {L("أسعار قياسية واضحة وفواتير ضريبية معتمدة (ZATCA)", "Standard Pricing & ZATCA Tax Invoices")}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {L(
                      "ستاند مكتبي بقيمة 299 ر.س (مجاني مع باقة المؤسسات) وبطاقات تبدأ من 129 ر.س.",
                      "Transparent pricing: Stand at 299 SAR, Cards from 129 SAR, integrated via Moyasar."
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                to={ROUTES.COMPANY.BILLING}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white text-xs sm:text-sm font-black shadow-xl shadow-emerald-950/60 transition-all hover:scale-[1.02]"
              >
                <span>{L("طلب الأجهزة والاشتراكات (Pricing)", "Order Hardware & Stand", "हार्डवेयर ऑर्डर करें")}</span>
                <ArrowIcon className="h-4 w-4" />
              </Link>

              <Link
                to={activePersona === "candidate" ? "/card/SF-NFC-9821" : "/stand/demo-stand"}
                target="_blank"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs sm:text-sm font-bold transition-all shadow-md"
              >
                <span>
                  {activePersona === "candidate"
                    ? L("معاينة سيرة تجريبية", "Preview Candidate CV", "डेमो सीवी देखें")
                    : L("معاينة صفحة الستاند", "Live Stand Hub", "स्टैंड हब देखें")}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
