import faedaEmblem from "@/assets/logos/faeda_emblem.png"
import { useTranslation } from "@/i18n"

interface FaedaBrandMarkProps {
  compact?: boolean
  className?: string
}

/**
 * Official Faeda Wide White Card Logo
 * Dynamically displays the emblem + localized brand title & tagline ("ar" | "en" | "hi")
 * inside the clean rounded-rectangle white card matching the UI specification.
 */
export function FaedaBrandMark({ compact = false, className = "" }: FaedaBrandMarkProps) {
  const { language } = useTranslation()

  const brandTitle =
    language === "ar"
      ? "وظائف فائدة"
      : language === "hi"
      ? "फ़ायदा जॉब्स"
      : "Faeda Jobs"

  const brandTagline = compact
    ? language === "ar"
      ? "نربط الكفاءات بالفرص"
      : language === "hi"
      ? "प्रतिभा और अवसर"
      : "Talent & Opportunity"
    : language === "ar"
    ? "نربط الكفاءات بالفرص"
    : language === "hi"
    ? "प्रतिभा और अवसरों का संगम"
    : "Connecting Talent & Opportunity"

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
        className={`font-black text-[#132E53] whitespace-nowrap leading-none tracking-tight ${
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
          className={`rounded-full bg-[#1E7548] shrink-0 ${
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
          className={`rounded-full bg-[#A91E35] shrink-0 ${
            compact ? "w-2.5 h-[1.5px]" : "w-5 h-[2px]"
          }`}
        />
      </div>
    </div>
  )
}
