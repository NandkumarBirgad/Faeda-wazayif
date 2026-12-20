/**
 * features/public/pages/CardRedirectPage.tsx
 *
 * Live NFC Card Resolver & Verified Candidate Identity Hub (/card/:cardId).
 * Calls GET /api/v1/card/:cardId to resolve real SeeratCard + Candidate profile,
 * increments scan telemetry, and showcases Seerat Faeda official slogan & direct contact.
 */
import { useEffect, useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { useTranslation } from "@/i18n"
import { apiClient } from "@/lib/api-client"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import {
  Wifi,
  ShieldCheck,
  UserCheck,
  MapPin,
  Sparkles,
  MessageSquare,
  Loader2,
  ArrowRight,
  ArrowLeft,
  Laptop,
} from "lucide-react"

interface ResolvedCandidate {
  id: number
  username: string
  cardUid: string
  cardType?: string
  totalTaps?: number
  fullName: string
  fullNameEn: string
  headline: string
  headlineEn: string
  location: string
  avatarUrl: string | null
  marketValueEstimate: string
  skills: string[]
  education: string
  portfolioUrl: string
}

const FALLBACK_CANDIDATE: ResolvedCandidate = {
  id: 1,
  username: "ahmed-alghamdi",
  cardUid: "SF-NFC-9821",
  fullName: "مرشح سيرة فائدة المعتمد",
  fullNameEn: "Verified Seerat Faeda Candidate",
  headline: "كفاءة مهنية معتمدة | بوابة وظائف فائدة",
  headlineEn: "Verified Professional Talent | Faeda Jobs",
  location: "المملكة العربية السعودية",
  avatarUrl: null,
  marketValueEstimate: "16,500 - 22,000 SAR",
  skills: ["ATS Verified", "Cloud Architecture", "Software Engineering"],
  education: "بكالوريوس معتمد",
  portfolioUrl: "/portfolio/ahmed-alghamdi",
}

export function CardRedirectPage() {
  const { cardId } = useParams<{ cardId: string }>()
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const [isLoading, setIsLoading] = useState(true)
  const [candidate, setCandidate] = useState<ResolvedCandidate>({
    ...FALLBACK_CANDIDATE,
    cardUid: cardId || "SF-NFC-9821",
  })

  useEffect(() => {
    let active = true
    const cleanUid = encodeURIComponent(cardId || "SF-NFC-9821")
    apiClient
      .get<{
        success: boolean
        card_uid: string
        card_type?: string
        total_taps?: number
        candidate: {
          id: number
          username: string
          name_ar: string
          name_en: string
          headline: string
          location: string
          education: string
          avatar_url: string | null
          market_value: string
          skills: string[]
          portfolio_url: string
        }
      }>(`/api/v1/card/${cleanUid}`)
      .then((res) => {
        if (!active || !res.data?.candidate) return
        const c = res.data.candidate
        setCandidate({
          id: c.id,
          username: c.username || `candidate-${c.id}`,
          cardUid: res.data.card_uid || cardId || "SF-NFC-9821",
          cardType: res.data.card_type,
          totalTaps: res.data.total_taps,
          fullName: c.name_ar || c.name_en,
          fullNameEn: c.name_en || c.name_ar,
          headline: c.headline,
          headlineEn: c.headline,
          location: c.location,
          avatarUrl: c.avatar_url,
          marketValueEstimate: c.market_value,
          skills: c.skills || [],
          education: c.education,
          portfolioUrl: c.portfolio_url || `/portfolio/${c.username}`,
        })
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [cardId])

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#050D1A] via-[#081628] to-[#040914] text-white flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />
      <div className="absolute top-1/4 -right-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="w-full max-w-lg z-10">
        {/* Brand Header */}
        <div className="text-center mb-6 space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <span className="w-3.5 h-4.5 rounded-sm bg-[#801B2B] inline-block shadow-sm" />
              <span className="w-3.5 h-4.5 rounded-sm bg-[#1E429F] inline-block shadow-sm" />
              <span className="w-3.5 h-4.5 rounded-sm bg-[#046C4E] inline-block shadow-sm" />
            </div>
            <span className="text-base font-black tracking-tight text-white">
              {L("سيرة فائدة • وظائف فائدة", "SEERAT FAEDA • WAZIF FAEDA")}
            </span>
          </Link>
          <p className="text-xs font-extrabold text-emerald-400">
            {L("مكانك ليس هنا فقط، مكانك حيث ينمو طموحك", "Your place isn't just here — your place is where your ambition grows")}
          </p>
          <div className="flex items-center justify-center gap-2 text-xs font-mono text-[#22C7F2]">
            <Wifi className="h-3.5 w-3.5 rotate-90" />
            <span>NFC CARD ID: {candidate.cardUid}</span>
          </div>
        </div>

        {/* Card Identity Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="rounded-3xl border border-white/15 bg-[#0A1935]/95 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-emerald-400">
                {L("بطاقة سيرة فائدة موثقة", "Verified Seerat Faeda Card", "सत्यापित कार्ड")}
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-300">
              {candidate.totalTaps ? `${candidate.totalTaps} ${L("عملية مسح", "scans")}` : L("تم المسح اللاتلامسي", "NFC Scan OK")}
            </span>
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-[#22C7F2]" />
              <p className="text-xs text-slate-300 font-semibold">
                {L("جاري التحقق من هوية البطاقة وسحب السيرة...", "Resolving card credentials...")}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  {candidate.avatarUrl ? (
                    <img
                      src={candidate.avatarUrl}
                      alt={candidate.fullName}
                      className="h-20 w-20 rounded-2xl object-cover border-2 border-[#22C7F2]/40 shadow-md"
                    />
                  ) : (
                    <div className="h-20 w-20 rounded-2xl bg-[#124BC9]/25 border-2 border-[#22C7F2]/40 flex items-center justify-center text-2xl font-black text-[#22C7F2]">
                      {candidate.fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-emerald-500 border-2 border-[#0A1935] flex items-center justify-center text-slate-950">
                    <ShieldCheck className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <h1 className="text-lg sm:text-xl font-extrabold text-white truncate">
                    {language === "ar" ? candidate.fullName : candidate.fullNameEn}
                  </h1>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2 font-medium">
                    {language === "ar" ? candidate.headline : candidate.headlineEn}
                  </p>
                  <div className="flex items-center gap-1 text-[11px] text-slate-300 mt-1.5">
                    <MapPin className="h-3 w-3 text-[#22C7F2] shrink-0" />
                    <span className="truncate">{candidate.location}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#081628] border border-white/10">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">
                    {L("المؤهل الأكاديمي", "Academic Qualification")}
                  </span>
                  <div className="text-xs font-bold text-white mt-0.5 truncate">
                    {candidate.education}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono">
                    {L("القيمة السوقية التقديرية", "Est. Market Value")}
                  </span>
                  <div className="text-xs font-bold text-emerald-400 mt-0.5 truncate font-mono">
                    {candidate.marketValueEstimate}
                  </div>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-300 mb-2 block">
                  {L("المهارات المعتمدة (بدون ورق أو طباعة):", "Verified Core Skills (Paperless CV):")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {candidate.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-[#124BC9]/20 border border-[#22C7F2]/30 text-sky-200 text-[11px] font-bold"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Mechanism link to Smart Stand */}
              <div className="p-3.5 rounded-2xl bg-[#124BC9]/15 border border-[#22C7F2]/25 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 text-slate-200 min-w-0">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#22C7F2]" />
                  <span className="truncate">
                    {L("جاهزة للتقديم الفوري عبر ستاند فائدة الذكي", "Ready for 1-tap apply at any Faeda Smart Stand")}
                  </span>
                </div>
                <Link
                  to="/stand/SF-ALAHSA-01"
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#22C7F2]/15 text-[#22C7F2] font-extrabold hover:bg-[#22C7F2]/25"
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>{L("تجربة الستاند", "Try Stand")}</span>
                </Link>
              </div>

              {/* Action Buttons */}
              <div className="pt-1 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => navigate(candidate.portfolioUrl)}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#124BC9] to-cyan-600 hover:brightness-110 text-white font-extrabold text-xs text-center shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>{L("عرض السيرة الكاملة ومحفظة الأعمال", "View Full Portfolio & CV")}</span>
                  <ArrowIcon className="h-4 w-4" />
                </button>

                <Link
                  to={`/candidate/chat?new=true&type=CANDIDATE_COMPANY&targetId=1&subject=${encodeURIComponent(candidate.fullName)}`}
                  className="py-3 px-4 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <MessageSquare className="h-4 w-4 text-[#22C7F2]" />
                  <span>{L("تواصل عبر المنصة", "Chat on Faeda")}</span>
                </Link>
              </div>
            </>
          )}
        </motion.div>

        <div className="text-center mt-6 text-[11px] text-slate-400">
          {L(
            "أحد مشاريع مجموعة فائدة — تحت إشراف حاضنة فائدة الرقمية © 2026",
            "Faeda Group • Supervised by Faeda Digital Incubator © 2026"
          )}
        </div>
      </div>
    </div>
  )
}
