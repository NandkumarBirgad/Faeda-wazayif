/**
 * components/shared/BackPageWatermark.tsx
 *
 * Context-aware dynamic Tri-Identity Faeda Ecosystem watermark:
 * Smoothly shifts subtle glow, badge, brand title & tagline across:
 *   1) وظائف فائدة (Wazayif: Jobs, Teams, Network)
 *   2) سيرة فائدة (Seerat: CV, ATS, Market Value, Smart Card)
 *   3) حاضنة فائدة الرقمية (Digital Incubator: Innovations, Co-op, Startups)
 */
import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom"
import faedaEmblem from "@/assets/logos/faeda_emblem.png"
import { useTranslation } from "@/i18n"
import { resolvePillarFromPath, useEcosystemStore, type EcosystemPillar } from "@/store/ecosystem.store"

const PILLAR_CYCLE: EcosystemPillar[] = ["wazayif", "seerat", "incubator"]
const ROTATE_INTERVAL_MS = 15_000 // 15 seconds — calm cycle yet clearly noticeable

const PILLAR_THEMES: Record<
  EcosystemPillar,
  {
    arTitle: string
    enTitle: string
    hiTitle: string
    arTag: string
    enTag: string
    hiTag: string
    glowColor: string
    accentLeft: string
    accentRight: string
  }
> = {
  wazayif: {
    arTitle: "وظائف فائدة",
    enTitle: "Faeda Jobs",
    hiTitle: "फ़ायदा जॉब्स",
    arTag: "نربط الكفاءات بالفرص والفرق · مميزات فائدة",
    enTag: "Features Faeda · Connecting Talent, Teams & Opportunities",
    hiTag: "प्रतिभा, टीमें और अवसरों का संगम",
    glowColor: "rgba(47,107,240,0.16)",
    accentLeft: "#1F6343",
    accentRight: "#8E1B3A",
  },
  seerat: {
    arTitle: "سيرة فائدة · عن فائدة",
    enTitle: "About Faeda · Seerat Faeda",
    hiTitle: "सीरत फ़ायदा",
    arTag: "هويتك الذكية وقيمتك السوقية العادلة",
    enTag: "Verified Resume & Fair Market Valuation",
    hiTag: "सत्यापित बायोडाटा और बाज़ार मूल्य",
    glowColor: "rgba(16,185,129,0.15)",
    accentLeft: "#10B981",
    accentRight: "#2F6BF0",
  },
  incubator: {
    arTitle: "حاضنة فائدة الرقمية",
    enTitle: "Faeda Digital Incubator",
    hiTitle: "डिजिटल इनक्यूबेटर",
    arTag: "من مشروع التخرج والابتكار إلى السوق",
    enTag: "From Campus Innovation to Venture Launch",
    hiTag: "नवाचार से स्टार्टअप लॉन्च तक",
    glowColor: "rgba(56,189,248,0.16)",
    accentLeft: "#38BDF8",
    accentRight: "#2F6BF0",
  },
}

export function BackPageWatermark() {
  const { language } = useTranslation()
  const location = useLocation()
  const manualPillar = useEcosystemStore((s) => s.manualPillar)
  const routePillar = resolvePillarFromPath(location.pathname)

  const [cycleIndex, setCycleIndex] = useState<number>(() => {
    const idx = PILLAR_CYCLE.indexOf(routePillar)
    return idx >= 0 ? idx : 0
  })
  const [fading, setFading] = useState(false)

  // Reset cycle starting point when navigating to a route tied to a different pillar
  useEffect(() => {
    const idx = PILLAR_CYCLE.indexOf(routePillar)
    if (idx >= 0) setCycleIndex(idx)
  }, [routePillar])

  // Gently blink/crossfade across all 3 transparent Faeda identities every 40 seconds
  useEffect(() => {
    if (manualPillar) return
    let swapTimer: number | undefined
    const interval = window.setInterval(() => {
      setFading(true)
      swapTimer = window.setTimeout(() => {
        setCycleIndex((prev) => (prev + 1) % PILLAR_CYCLE.length)
        setFading(false)
      }, 900)
    }, ROTATE_INTERVAL_MS)

    return () => {
      window.clearInterval(interval)
      if (swapTimer) window.clearTimeout(swapTimer)
    }
  }, [manualPillar])

  const activePillar = manualPillar || PILLAR_CYCLE[cycleIndex]
  const theme = PILLAR_THEMES[activePillar]

  const brandTitle =
    language === "ar" ? theme.arTitle : language === "hi" ? theme.hiTitle : theme.enTitle
  const brandTagline =
    language === "ar" ? theme.arTag : language === "hi" ? theme.hiTag : theme.enTag

  return (
    <div
      aria-hidden="true"
      data-watermark={activePillar}
      dir={language === "ar" ? "rtl" : "ltr"}
      className="fixed inset-0 z-0 pointer-events-none select-none flex flex-col items-center justify-center overflow-hidden transition-all duration-1000"
    >
      {/* Soft spotlight glow behind emblem so the dark navy shield wing stands out clearly like the PDF */}
      <div
        className="absolute w-[620px] h-[620px] rounded-full blur-[130px] transition-colors duration-1000"
        style={{ backgroundColor: theme.glowColor }}
      />
      <div
        className="absolute w-[340px] h-[340px] rounded-full blur-[70px] opacity-35"
        style={{ background: "radial-gradient(circle, rgba(143,180,255,0.55) 0%, rgba(47,107,240,0.18) 55%, transparent 75%)" }}
      />

      <div
        className={`relative flex flex-col items-center transition-opacity duration-[900ms] ease-in-out ${
          fading ? "opacity-0" : "opacity-[0.22]"
        }`}
      >
        <img
          src={faedaEmblem}
          alt=""
          className="w-56 sm:w-80 h-auto object-contain bg-transparent transition-transform duration-1000 drop-shadow-[0_0_3px_rgba(255,255,255,0.75)] brightness-110"
        />
        <p className="mt-2 text-3xl sm:text-5xl font-black text-white tracking-tight text-center px-4">
          {brandTitle}
        </p>
        <div className="mt-2 flex items-center justify-center gap-3 px-4">
          <span className="h-[2px] w-14 transition-colors duration-1000" style={{ backgroundColor: theme.accentLeft }} />
          <p className="text-xs sm:text-base font-bold text-[#D7E3F8] tracking-wide text-center">
            {brandTagline}
          </p>
          <span className="h-[2px] w-14 transition-colors duration-1000" style={{ backgroundColor: theme.accentRight }} />
        </div>
      </div>
    </div>
  )
}
