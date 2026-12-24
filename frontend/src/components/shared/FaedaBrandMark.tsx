import faedaEmblem from "@/assets/logos/faeda_emblem.png"
import { useTranslation } from "@/i18n"

export type FaedaSiteBrand = "wazayif" | "seerat" | "incubator"

interface FaedaBrandMarkProps {
  compact?: boolean
  className?: string
  site?: FaedaSiteBrand
}

const SITE_BRAND_CONFIG: Record<
  FaedaSiteBrand,
  {
    arTitle: string
    enTitle: string
    hiTitle: string
    arTag: string
    enTag: string
    hiTag: string
    arTagShort: string
    enTagShort: string
    hiTagShort: string
    titleColor: string
    accentLeft: string
    accentRight: string
  }
> = {
  wazayif: {
    arTitle: "وظائف فائدة",
    enTitle: "Faeda Jobs",
    hiTitle: "फ़ायदा जॉब्स",
    arTag: "نربط الكفاءات بالفرص",
    enTag: "Connecting Talent & Opportunity",
    hiTag: "प्रतिभा और अवसरों का संगम",
    arTagShort: "نربط الكفاءات بالفرص",
    enTagShort: "Talent & Opportunity",
    hiTagShort: "प्रतिभा और अवसर",
    titleColor: "#132E53",
    accentLeft: "#1E7548",
    accentRight: "#A91E35",
  },
  seerat: {
    arTitle: "سيرة فائدة",
    enTitle: "Seerat Faeda",
    hiTitle: "सीरत फ़ायदा",
    arTag: "هويتك الذكية وقيمتك السوقية",
    enTag: "Smart Identity & NFC Cards",
    hiTag: "स्मार्ट पहचान और NFC कार्ड",
    arTagShort: "هويتك الذكية",
    enTagShort: "Smart CV & NFC",
    hiTagShort: "स्मार्ट CV",
    titleColor: "#065F46",
    accentLeft: "#10B981",
    accentRight: "#059669",
  },
  incubator: {
    arTitle: "حاضنة فائدة الرقمية",
    enTitle: "Faeda Incubator",
    hiTitle: "डिजिटल इनक्यूबेटर",
    arTag: "من الابتكار إلى السوق",
    enTag: "From Innovation to Launch",
    hiTag: "नवाचार से लॉन्च तक",
    arTagShort: "من الابتكار للسوق",
    enTagShort: "Innovation Hub",
    hiTagShort: "नवाचार हब",
    titleColor: "#0C4A6E",
    accentLeft: "#38BDF8",
    accentRight: "#2F6BF0",
  },
}

/**
 * Official Faeda Wide White Card Logo
 * Dynamically displays the emblem + localized brand title & tagline ("ar" | "en" | "hi")
 * with per-site colors for Wazaif (Faeda Jobs), Seerat Faeda, and Digital Incubator.
 */
export function FaedaBrandMark({ compact = false, className = "", site = "wazayif" }: FaedaBrandMarkProps) {
  const { language } = useTranslation()
  const cfg = SITE_BRAND_CONFIG[site]

  const brandTitle =
    language === "ar" ? cfg.arTitle : language === "hi" ? cfg.hiTitle : cfg.enTitle

  const brandTagline = compact
    ? language === "ar"
      ? cfg.arTagShort
      : language === "hi"
      ? cfg.hiTagShort
      : cfg.enTagShort
    : language === "ar"
    ? cfg.arTag
    : language === "hi"
    ? cfg.hiTag
    : cfg.enTag

  const isRtlLang = language === "ar"

  return (
    <div
      dir={isRtlLang ? "rtl" : "ltr"}
      className={`inline-flex flex-col items-center justify-center bg-white shadow-[0_6px_22px_rgba(0,0,0,0.28)] border border-white/95 select-none ${
        compact
          ? "rounded-[14px] px-4 sm:px-5 py-1.5 min-w-[104px]"
          : "rounded-[20px] px-5 py-3.5"
      } ${className}`}
    >
      <img
        src={faedaEmblem}
        alt={brandTitle}
        className={
          compact
            ? "h-[23px] sm:h-[25px] w-auto object-contain"
            : "h-14 sm:h-16 w-auto object-contain"
        }
      />

      <span
        style={{ color: cfg.titleColor }}
        className={`font-black whitespace-nowrap leading-none tracking-tight ${
          compact
            ? "mt-0.5 text-[10.5px] sm:text-[11px]"
            : "mt-1.5 text-lg sm:text-xl"
        }`}
      >
        {brandTitle}
      </span>

      <div
        className={`flex items-center justify-center w-full ${
          compact ? "gap-1 mt-[3px]" : "gap-2 mt-1.5"
        }`}
      >
        <span
          style={{ backgroundColor: cfg.accentLeft }}
          className={`rounded-full shrink-0 ${
            compact ? "w-2.5 h-[1.5px]" : "w-5 h-[2px]"
          }`}
        />
        <span
          className={`font-bold text-[#334155] whitespace-nowrap leading-none ${
            compact ? "text-[6px]" : "text-[11px]"
          }`}
        >
          {brandTagline}
        </span>
        <span
          style={{ backgroundColor: cfg.accentRight }}
          className={`rounded-full shrink-0 ${
            compact ? "w-2.5 h-[1.5px]" : "w-5 h-[2px]"
          }`}
        />
      </div>
    </div>
  )
}
