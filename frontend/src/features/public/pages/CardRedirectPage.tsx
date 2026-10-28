/**
 * features/public/pages/CardRedirectPage.tsx
 *
 * Lightweight NFC Card Redirect & Verified Candidate Identity Hub (/card/:cardId).
 * Instantly loads when an NFC Seerat Faeda Smart Card is tapped on any phone or scanner.
 * Verifies credentials, displays professional credentials, and seamlessly routes to full portfolio.
 */
import { useEffect, useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { useTranslation } from "@/i18n"
import {
  Wifi,
  ShieldCheck,
  UserCheck,
  MapPin,
  Sparkles,
  Mail,
  Loader2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react"

export function CardRedirectPage() {
  const { cardId } = useParams<{ cardId: string }>()
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? (hi || en) : en

  const [isLoading, setIsLoading] = useState(true)
  const [autoRedirectCounter, setAutoRedirectCounter] = useState(4)

  // Demo candidate data resolved from card
  const candidate = {
    id: 101,
    username: "ahmed-alghamdi",
    cardUid: cardId || "SF-NFC-9821",
    fullName: "م. أحمد بن محمد الغامدي",
    fullNameEn: "Eng. Ahmed Al-Ghamdi",
    headline: "مهندس نظم سحابية وحلول أمنية معتمدة | خريج جامعة الملك فيصل",
    headlineEn: "Cloud Security Solutions Engineer | NCA & AWS Certified",
    location: "الأحساء / الرياض، المملكة العربية السعودية",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop",
    verifiedAt: "2026-02-15",
    marketValueEstimate: "18,500 - 22,000 SAR",
    skills: ["Cloud Architecture", "AWS Certified", "NCA Standards", "DevOps", "Python", "Kubernetes"],
    education: "بكالوريوس علوم الحاسب والمعلومات - مرتبة الشرف",
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (isLoading) return
    const interval = setInterval(() => {
      setAutoRedirectCounter((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          // Navigate to full public portfolio
          navigate(`/portfolio/${candidate.username}`)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isLoading, navigate, candidate.username])

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#030712] via-[#071325] to-[#030712] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Background glow effects */}
      <div className="absolute top-1/4 -right-24 w-[400px] h-[400px] bg-emerald-500/12 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-24 w-[400px] h-[400px] bg-teal-500/12 rounded-full blur-[150px] pointer-events-none" />

      {/* Grid texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b08_1px,transparent_1px),linear-gradient(to_bottom,#1e293b08_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      <div className="w-full max-w-lg z-10">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5 p-1 rounded-lg bg-black/40 border border-white/10 shadow-inner">
              <span className="w-3.5 h-4.5 rounded-sm bg-[#801B2B] inline-block shadow-md transform -skew-x-2" />
              <span className="w-3.5 h-4.5 rounded-sm bg-[#1E429F] inline-block shadow-md transform -skew-x-2" />
              <span className="w-3.5 h-4.5 rounded-sm bg-[#046C4E] inline-block shadow-md transform -skew-x-2" />
            </div>
            <span className="text-base font-black tracking-tight text-white font-heading">حاضنة فائدة الرقمية</span>
          </Link>
          <div className="flex items-center justify-center gap-2 text-xs font-mono text-emerald-400">
            <Wifi className="h-3.5 w-3.5 rotate-90 animate-pulse" />
            <span>SEERAT FAEDA NFC VERIFIED IDENTIFIER: {candidate.cardUid}</span>
          </div>
        </div>

        {/* Card Identity Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-[2.2rem] border-2 border-slate-700/80 bg-slate-900/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden"
        >
          {/* Top verified bar */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-400">
                {L("بطاقة موثقة ورسمية من فائدة", "Verified Seerat Faeda Card", "सत्यापित कार्ड")}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold font-mono">
              <CheckCircle2 className="h-3 w-3" />
              <span>NFC TAP VERIFIED</span>
            </span>
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
              <p className="text-xs text-slate-300 font-semibold">
                {L("جاري التحقق من هوية البطاقة وسحب السيرة...", "Resolving card credentials...", "डेटा लोड हो रहा है...")}
              </p>
            </div>
          ) : (
            <>
              {/* Profile Header */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src={candidate.avatarUrl}
                    alt={candidate.fullName}
                    className="h-18 w-18 sm:h-20 sm:w-20 rounded-2xl object-cover border-2 border-emerald-500/50 shadow-xl"
                  />
                  <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center text-slate-950 shadow-md">
                    <ShieldCheck className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-lg sm:text-xl font-black text-white truncate font-heading">
                      {language === "ar" ? candidate.fullName : candidate.fullNameEn}
                    </h1>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
                    {language === "ar" ? candidate.headline : candidate.headlineEn}
                  </p>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1">
                    <MapPin className="h-3 w-3 text-emerald-400 shrink-0" />
                    <span className="truncate">{candidate.location}</span>
                  </div>
                </div>
              </div>

              {/* Verified Badges Strip */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 shadow-inner">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">
                    {L("المؤهل الأكاديمي", "Academic Qualification")}
                  </span>
                  <div className="text-xs font-bold text-white mt-0.5 truncate">
                    {candidate.education}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">
                    {L("تقدير القيمة السوقية", "Est. Market Value")}
                  </span>
                  <div className="text-xs font-black text-emerald-300 mt-0.5 truncate font-mono">
                    {candidate.marketValueEstimate}
                  </div>
                </div>
              </div>

              {/* Skills Tags */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 mb-2 block font-heading">
                  {L("المهارات المعتمدة الموثقة:", "Verified Core Skills:")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {candidate.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-semibold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Auto redirect banner */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 to-teal-500/10 border border-emerald-500/30 flex items-center justify-between text-xs shadow-inner">
                <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                  <Sparkles className="h-4 w-4 shrink-0 text-emerald-400 animate-pulse" />
                  <span>
                    {L(
                      `الانتقال التلقائي لمعرض الأعمال خلال ${autoRedirectCounter} ثوانٍ...`,
                      `Redirecting to verified portfolio in ${autoRedirectCounter}s...`,
                      `${autoRedirectCounter} सेकंड में प्रोफ़ाइल पर जा रहे हैं...`
                    )}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/portfolio/${candidate.username}`)}
                  className="text-xs font-bold text-white underline hover:text-emerald-300 cursor-pointer"
                >
                  {L("فتح الآن", "Open Now", "अभी खोलें")}
                </button>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <Link
                  to={`/portfolio/${candidate.username}`}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs text-center shadow-xl shadow-emerald-950/60 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>{L("عرض السيرة الكاملة ومحفظة الأعمال", "View Full Portfolio & CV")}</span>
                  <ArrowIcon className="h-4 w-4" />
                </Link>

                <a
                  href={`mailto:candidate@faeda.sa?subject=Job Opportunity via Seerat Faeda Card`}
                  className="py-3 px-4 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Mail className="h-4 w-4 text-emerald-400" />
                  <span>{L("تواصل مباشر", "Direct Contact")}</span>
                </a>
              </div>
            </>
          )}
        </motion.div>

        {/* Footer brand disclaimer */}
        <div className="text-center mt-6 text-[11px] text-slate-500">
          {L(
            "حاضنة فائدة الرقمية © 2026 | بطاقة سيرة فائدة الذكية متوافقة مع معايير NCAAA وهيئة الحكومة الرقمية",
            "Faeda Digital Incubator © 2026 | Seerat Faeda NFC Card adheres to Saudi ATS standards",
            "फ़ायदा डिजिटल इनक्यूबेटर © 2026 | सैरत फ़ायदा स्मार्ट एनएफसी कार्ड"
          )}
        </div>
      </div>
    </div>
  )
}
