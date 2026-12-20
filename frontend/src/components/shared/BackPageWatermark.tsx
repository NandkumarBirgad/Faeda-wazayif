/**
 * components/shared/BackPageWatermark.tsx
 *
 * Official centered transparent Faeda Ecosystem watermark:
 * renders the clean shield emblem with localized brand title & slogan ("ar" | "en" | "hi")
 * behind workspace cards across all portals.
 */
import faedaEmblem from "@/assets/logos/faeda_emblem.png"
import { useTranslation } from "@/i18n"

export function BackPageWatermark() {
  const { language } = useTranslation()

  const brandTitle =
    language === "ar"
      ? "وظائف فائدة"
      : language === "hi"
      ? "फ़ायदा जॉब्स"
      : "Faeda Jobs"

  const brandTagline =
    language === "ar"
      ? "نربط الكفاءات بالفرص"
      : language === "hi"
      ? "प्रतिभा और अवसरों का संगम"
      : "Connecting Talent & Opportunity"

  return (
    <div
      aria-hidden="true"
      dir={language === "ar" ? "rtl" : "ltr"}
      className="fixed inset-0 z-0 pointer-events-none select-none flex flex-col items-center justify-center overflow-hidden opacity-[0.065]"
    >
      <img
        src={faedaEmblem}
        alt=""
        className="w-52 sm:w-80 h-auto object-contain bg-transparent"
      />
      <p className="mt-2 text-3xl sm:text-5xl font-black text-white tracking-tight">
        {brandTitle}
      </p>
      <div className="mt-2 flex items-center justify-center gap-3 px-4">
        <span className="h-[2px] w-14 bg-[#1F6343]" />
        <p className="text-xs sm:text-base font-bold text-[#D7E3F8] tracking-wide">
          {brandTagline}
        </p>
        <span className="h-[2px] w-14 bg-[#8E1B3A]" />
      </div>
    </div>
  )
}
