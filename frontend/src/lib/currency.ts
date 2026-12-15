/**
 * Shared multi-currency & country-based market registry for Faeda platform.
 * Supports recognized national currencies (INR, RUB, BHD, IQD, KWD, CNY, SAR,
 * AED, QAR, OMR, JOD, EGP, USD, EUR, GBP, MXN, COP, ARS, CLP) and enforces
 * entity exclusion policy.
 */
export type SupportedCurrency =
  | "USD"
  | "EUR"
  | "GBP"
  | "SAR"
  | "AED"
  | "BHD"
  | "KWD"
  | "IQD"
  | "QAR"
  | "OMR"
  | "JOD"
  | "EGP"
  | "INR"
  | "RUB"
  | "CNY"
  | "MXN"
  | "COP"
  | "ARS"
  | "CLP"

export interface CurrencyMeta {
  code: SupportedCurrency
  symbol: string
  labelAr: string
  labelEn: string
  rateFromSar: number
}

export interface CountryMarketMeta {
  code: string
  nameEn: string
  nameAr: string
  regionEn: string
  regionAr: string
  currency: SupportedCurrency
}

export const SUPPORTED_CURRENCIES: CurrencyMeta[] = [
  { code: "USD", symbol: "$", labelAr: "دولار أمريكي (USD)", labelEn: "US Dollar ($)", rateFromSar: 0.2666 },
  { code: "EUR", symbol: "€", labelAr: "يورو (EUR)", labelEn: "Euro (€)", rateFromSar: 0.246 },
  { code: "GBP", symbol: "£", labelAr: "جنيه إسترليني (GBP)", labelEn: "British Pound (£)", rateFromSar: 0.21 },
  { code: "SAR", symbol: "ر.س", labelAr: "ريال سعودي (SAR)", labelEn: "Saudi Riyal (SAR)", rateFromSar: 1.0 },
  { code: "AED", symbol: "د.إ", labelAr: "درهم إماراتي (AED)", labelEn: "UAE Dirham (AED)", rateFromSar: 0.979 },
  { code: "BHD", symbol: "د.ب", labelAr: "دينار بحريني (BHD)", labelEn: "Bahraini Dinar (BHD)", rateFromSar: 0.1005 },
  { code: "KWD", symbol: "د.ك", labelAr: "دينار كويتي (KWD)", labelEn: "Kuwaiti Dinar (KWD)", rateFromSar: 0.082 },
  { code: "IQD", symbol: "د.ع", labelAr: "دينار عراقي (IQD)", labelEn: "Iraqi Dinar (IQD)", rateFromSar: 349.3 },
  { code: "QAR", symbol: "ر.ق", labelAr: "ريال قطري (QAR)", labelEn: "Qatari Riyal (QAR)", rateFromSar: 0.97 },
  { code: "OMR", symbol: "ر.ع", labelAr: "ريال عُماني (OMR)", labelEn: "Omani Rial (OMR)", rateFromSar: 0.1027 },
  { code: "JOD", symbol: "د.أ", labelAr: "دينار أردني (JOD)", labelEn: "Jordanian Dinar (JOD)", rateFromSar: 0.189 },
  { code: "EGP", symbol: "ج.م", labelAr: "جنيه مصري (EGP)", labelEn: "Egyptian Pound (EGP)", rateFromSar: 13.1 },
  { code: "INR", symbol: "₹", labelAr: "روبية هندية (INR)", labelEn: "Indian Rupee (INR)", rateFromSar: 22.4 },
  { code: "RUB", symbol: "₽", labelAr: "روبل روسي (RUB)", labelEn: "Russian Ruble (RUB)", rateFromSar: 26.5 },
  { code: "CNY", symbol: "¥", labelAr: "يوان صيني (CNY)", labelEn: "Chinese Yuan (CNY)", rateFromSar: 1.93 },
  { code: "MXN", symbol: "MX$", labelAr: "بيزو مكسيكي (MXN)", labelEn: "Mexican Peso (MXN)", rateFromSar: 5.32 },
  { code: "COP", symbol: "COL$", labelAr: "بيزو كولومبي (COP)", labelEn: "Colombian Peso (COP)", rateFromSar: 1140 },
  { code: "ARS", symbol: "AR$", labelAr: "بيزو أرجنتيني (ARS)", labelEn: "Argentine Peso (ARS)", rateFromSar: 265 },
  { code: "CLP", symbol: "CL$", labelAr: "بيزو تشيلي (CLP)", labelEn: "Chilean Peso (CLP)", rateFromSar: 255 },
]

export const COUNTRY_MARKETS: CountryMarketMeta[] = [
  // Gulf & Arab National Markets
  { code: "SA", nameEn: "Saudi Arabia", nameAr: "المملكة العربية السعودية", regionEn: "Saudi Arabia Market", regionAr: "السوق السعودي", currency: "SAR" },
  { code: "AE", nameEn: "United Arab Emirates", nameAr: "الإمارات العربية المتحدة", regionEn: "UAE Market", regionAr: "السوق الإماراتي", currency: "AED" },
  { code: "BH", nameEn: "Bahrain", nameAr: "البحرين", regionEn: "Bahrain Market", regionAr: "السوق البحريني", currency: "BHD" },
  { code: "KW", nameEn: "Kuwait", nameAr: "الكويت", regionEn: "Kuwait Market", regionAr: "السوق الكويتي", currency: "KWD" },
  { code: "QA", nameEn: "Qatar", nameAr: "قطر", regionEn: "Qatar Market", regionAr: "السوق القطري", currency: "QAR" },
  { code: "OM", nameEn: "Oman", nameAr: "عُمان", regionEn: "Oman Market", regionAr: "السوق العُماني", currency: "OMR" },
  { code: "IQ", nameEn: "Iraq", nameAr: "العراق", regionEn: "Iraq Market", regionAr: "السوق العراقي", currency: "IQD" },
  { code: "JO", nameEn: "Jordan", nameAr: "الأردن", regionEn: "Jordan Market", regionAr: "السوق الأردني", currency: "JOD" },
  { code: "EG", nameEn: "Egypt", nameAr: "مصر", regionEn: "Egypt Market", regionAr: "السوق المصري", currency: "EGP" },
  // Asia & Eurasia National Markets
  { code: "IN", nameEn: "India", nameAr: "الهند", regionEn: "India Market", regionAr: "السوق الهندي", currency: "INR" },
  { code: "CN", nameEn: "China", nameAr: "الصين", regionEn: "China Market", regionAr: "السوق الصيني", currency: "CNY" },
  { code: "RU", nameEn: "Russia", nameAr: "روسيا", regionEn: "Russia Market", regionAr: "السوق الروسي", currency: "RUB" },
  // Multi-Country Spanish Markets
  { code: "ES", nameEn: "Spain", nameAr: "إسبانيا", regionEn: "Spanish Market — Europe", regionAr: "السوق الإسباني (أوروبا)", currency: "EUR" },
  { code: "MX", nameEn: "Mexico", nameAr: "المكسيك", regionEn: "Spanish Market — North America", regionAr: "السوق المكسيكي (أمريكا الشمالية)", currency: "MXN" },
  { code: "CO", nameEn: "Colombia", nameAr: "كولومبيا", regionEn: "Spanish Market — South America", regionAr: "السوق الكولومبي (أمريكا الجنوبية)", currency: "COP" },
  { code: "AR", nameEn: "Argentina", nameAr: "الأرجنتين", regionEn: "Spanish Market — South America", regionAr: "السوق الأرجنتيني (أمريكا الجنوبية)", currency: "ARS" },
  { code: "CL", nameEn: "Chile", nameAr: "تشيلي", regionEn: "Spanish Market — South America", regionAr: "السوق التشيلي (أمريكا الجنوبية)", currency: "CLP" },
  // Global Western Markets
  { code: "US", nameEn: "United States", nameAr: "الولايات المتحدة", regionEn: "US Market", regionAr: "السوق الأمريكي", currency: "USD" },
  { code: "GB", nameEn: "United Kingdom", nameAr: "المملكة المتحدة", regionEn: "UK Market", regionAr: "السوق البريطاني", currency: "GBP" },
]

export function getCountryMarket(country?: string | null): CountryMarketMeta {
  const raw = (country || "").trim().toLowerCase()
  const found = COUNTRY_MARKETS.find(
    (m) => raw === m.code.toLowerCase() || raw === m.nameEn.toLowerCase() || raw === m.nameAr.toLowerCase()
  )
  return found || COUNTRY_MARKETS[0]
}

export function getCurrencyMeta(code?: string | null): CurrencyMeta {
  const upper = (code || "USD").toUpperCase()
  return SUPPORTED_CURRENCIES.find((c) => c.code === upper) || SUPPORTED_CURRENCIES[0]
}

export function convertFromSar(amountSar: number, targetCurrency: string = "USD"): number {
  const meta = getCurrencyMeta(targetCurrency)
  return Math.round((Number(amountSar) || 0) * meta.rateFromSar * 100) / 100
}

export function formatMoney(amount: number, currency: string = "USD"): string {
  const meta = getCurrencyMeta(currency)
  return `${meta.symbol}${Number(amount || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${meta.code}`
}
