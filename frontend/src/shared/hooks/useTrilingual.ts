import { useTranslation } from "@/i18n"

/**
 * Shared trilingual hook that wraps useTranslation and provides an inline `tl` helper:
 * tl("عربي", "English", "हिंदी")
 */
export function useTrilingual() {
  const { language, t, isRTL, direction, setLanguage, toggleLanguage } = useTranslation()

  const tl = (ar: string, en: string, hi?: string): string => {
    if (language === "ar") return ar
    if (language === "hi") return hi || en
    return en
  }

  return {
    language,
    t,
    isRTL,
    direction,
    setLanguage,
    toggleLanguage,
    tl,
  }
}

