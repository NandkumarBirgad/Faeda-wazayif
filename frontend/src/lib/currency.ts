/**
 * Shared multi-currency & country-based market registry for Faeda platform.
 * Separates language from country market so multi-country regions (e.g. Spanish
 * markets: Spain EUR, Mexico MXN, Colombia COP, Argentina ARS, Chile CLP) map
 * accurately based on the user's Country of Registration.
 */
export type SupportedCurrency =
  | "USD"
  | "EUR"
  | "AED"
  | "GBP"
  | "MXN"
  | "COP"
  | "ARS"
  | "CLP"
  | "EGP"
  | "QAR"
  | "INR"
  | "SAR"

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
  { code: "MXN", symbol: "MX$", labelAr: "بيزو مكسيكي (MXN)", labelEn: "Mexican Peso (MXN)", rateFromSar: 5.32 },
  { code: "COP", symbol: "COL$", labelAr: "بيزو كولومبي (COP)", labelEn: "Colombian Peso (COP)", rateFromSar: 1140 },
  { code: "ARS", symbol: "AR$", labelAr: "بيزو أرجنتيني (ARS)", labelEn: "Argentine Peso (ARS)", rateFromSar: 265 },
  { code: "CLP", symbol: "CL$", labelAr: "بيزو تشيلي (CLP)", labelEn: "Chilean Peso (CLP)", rateFromSar: 255 },
  { code: "AED", symbol: "د.إ", labelAr: "درهم إماراتي (AED)", labelEn: "UAE Dirham (AED)", rateFromSar: 0.979 },
  { code: "GBP", symbol: "£", labelAr: "جنيه إسترليني (GBP)", labelEn: "British Pound (£)", rateFromSar: 0.21 },
  { code: "SAR", symbol: "ر.س", labelAr: "ريال سعودي (SAR)", labelEn: "Saudi Riyal (SAR)", rateFromSar: 1.0 },
  { code: "QAR", symbol: "ر.ق", labelAr: "ريال قطري (QAR)", labelEn: "Qatari Riyal (QAR)", rateFromSar: 0.97 },
  { code: "EGP", symbol: "E£", labelAr: "جنيه مصري (EGP)", labelEn: "Egyptian Pound (EGP)", rateFromSar: 13.1 },
  { code: "INR", symbol: "₹", labelAr: "روبية هندية (INR)", labelEn: "Indian Rupee (INR)", rateFromSar: 22.4 },
]

export const COUNTRY_MARKETS: CountryMarketMeta[] = [
  // Multi-Country Spanish Markets
  { code: "ES", nameEn: "Spain", nameAr: "إسبانيا", regionEn: "Spanish Market — Europe", regionAr: "السوق الإسباني (أوروبا)", currency: "EUR" },
  { code: "MX", nameEn: "Mexico", nameAr: "المكسيك", regionEn: "Spanish Market — North America", regionAr: "السوق المكسيكي (أمريكا الشمالية)", currency: "MXN" },
  { code: "CO", nameEn: "Colombia", nameAr: "كولومبيا", regionEn: "Spanish Market — South America", regionAr: "السوق الكولومبي (أمريكا الجنوبية)", currency: "COP" },
  { code: "AR", nameEn: "Argentina", nameAr: "الأرجنتين", regionEn: "Spanish Market — South America", regionAr: "السوق الأرجنتيني (أمريكا الجنوبية)", currency: "ARS" },
  { code: "CL", nameEn: "Chile", nameAr: "تشيلي", regionEn: "Spanish Market — South America", regionAr: "السوق التشيلي (أمريكا الجنوبية)", currency: "CLP" },
  // GCC / MENA Markets
  { code: "SA", nameEn: "Saudi Arabia", nameAr: "المملكة العربية السعودية", regionEn: "Saudi Arabia Market", regionAr: "السوق السعودي", currency: "SAR" },
  { code: "AE", nameEn: "United Arab Emirates", nameAr: "الإمارات العربية المتحدة", regionEn: "UAE Market", regionAr: "السوق الإماراتي", currency: "AED" },
  { code: "QA", nameEn: "Qatar", nameAr: "قطر", regionEn: "Qatar Market", regionAr: "السوق القطري", currency: "QAR" },
  { code: "EG", nameEn: "Egypt", nameAr: "مصر", regionEn: "Egypt Market", regionAr: "السوق المصري", currency: "EGP" },
  // Global Markets
  { code: "US", nameEn: "United States", nameAr: "الولايات المتحدة", regionEn: "US Market", regionAr: "السوق الأمريكي", currency: "USD" },
  { code: "GB", nameEn: "United Kingdom", nameAr: "المملكة المتحدة", regionEn: "UK Market", regionAr: "السوق البريطاني", currency: "GBP" },
  { code: "IN", nameEn: "India", nameAr: "الهند", regionEn: "India Market", regionAr: "السوق الهندي", currency: "INR" },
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
