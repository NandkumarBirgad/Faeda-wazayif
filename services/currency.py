# ==============================================================================
# services/currency.py
# ==============================================================================
# Shared Multi-Currency & Country-Market Registry for Faeda Platform.
# Supports recognized national currencies (INR, RUB, BHD, IQD, KWD, CNY, SAR,
# AED, QAR, OMR, JOD, EGP, USD, EUR, GBP, MXN, COP, ARS, CLP) and enforces
# country/market exclusion policy.
# ==============================================================================

EXCLUDED_COUNTRIES = {"il", "isr", "israel", "ils", "shekel"}

SUPPORTED_CURRENCIES = {
    "USD": {"code": "USD", "symbol": "$", "name_ar": "دولار أمريكي (USD)", "name_en": "US Dollar (USD)", "rate_from_sar": 0.2666},
    "EUR": {"code": "EUR", "symbol": "€", "name_ar": "يورو (EUR)", "name_en": "Euro (EUR)", "rate_from_sar": 0.2460},
    "GBP": {"code": "GBP", "symbol": "£", "name_ar": "جنيه إسترليني (GBP)", "name_en": "British Pound (GBP)", "rate_from_sar": 0.2100},
    "SAR": {"code": "SAR", "symbol": "ر.س", "name_ar": "ريال سعودي (SAR)", "name_en": "Saudi Riyal (SAR)", "rate_from_sar": 1.0},
    "AED": {"code": "AED", "symbol": "د.إ", "name_ar": "درهم إماراتي (AED)", "name_en": "UAE Dirham (AED)", "rate_from_sar": 0.9790},
    "BHD": {"code": "BHD", "symbol": "د.ب", "name_ar": "دينار بحريني (BHD)", "name_en": "Bahraini Dinar (BHD)", "rate_from_sar": 0.1005},
    "KWD": {"code": "KWD", "symbol": "د.ك", "name_ar": "دينار كويتي (KWD)", "name_en": "Kuwaiti Dinar (KWD)", "rate_from_sar": 0.0820},
    "IQD": {"code": "IQD", "symbol": "د.ع", "name_ar": "دينار عراقي (IQD)", "name_en": "Iraqi Dinar (IQD)", "rate_from_sar": 349.30},
    "QAR": {"code": "QAR", "symbol": "ر.ق", "name_ar": "ريال قطري (QAR)", "name_en": "Qatari Riyal (QAR)", "rate_from_sar": 0.9700},
    "OMR": {"code": "OMR", "symbol": "ر.ع", "name_ar": "ريال عُماني (OMR)", "name_en": "Omani Rial (OMR)", "rate_from_sar": 0.1027},
    "JOD": {"code": "JOD", "symbol": "د.أ", "name_ar": "دينار أردني (JOD)", "name_en": "Jordanian Dinar (JOD)", "rate_from_sar": 0.1890},
    "EGP": {"code": "EGP", "symbol": "ج.م", "name_ar": "جنيه مصري (EGP)", "name_en": "Egyptian Pound (EGP)", "rate_from_sar": 13.10},
    "INR": {"code": "INR", "symbol": "₹", "name_ar": "روبية هندية (INR)", "name_en": "Indian Rupee (INR)", "rate_from_sar": 22.40},
    "RUB": {"code": "RUB", "symbol": "₽", "name_ar": "روبل روسي (RUB)", "name_en": "Russian Ruble (RUB)", "rate_from_sar": 26.50},
    "CNY": {"code": "CNY", "symbol": "¥", "name_ar": "يوان صيني (CNY)", "name_en": "Chinese Yuan (CNY)", "rate_from_sar": 1.93},
    "MXN": {"code": "MXN", "symbol": "MX$", "name_ar": "بيزو مكسيكي (MXN)", "name_en": "Mexican Peso (MXN)", "rate_from_sar": 5.3200},
    "COP": {"code": "COP", "symbol": "COL$", "name_ar": "بيزو كولومبي (COP)", "name_en": "Colombian Peso (COP)", "rate_from_sar": 1140.0},
    "ARS": {"code": "ARS", "symbol": "AR$", "name_ar": "بيزو أرجنتيني (ARS)", "name_en": "Argentine Peso (ARS)", "rate_from_sar": 265.0},
    "CLP": {"code": "CLP", "symbol": "CL$", "name_ar": "بيزو تشيلي (CLP)", "name_en": "Chilean Peso (CLP)", "rate_from_sar": 255.0},
}

# Each country defines its own independent market (multi-country, not 1 per language)
COUNTRY_MARKETS = [
    {"code": "SA", "name_en": "Saudi Arabia", "name_ar": "المملكة العربية السعودية", "region": "Gulf Market (GCC)", "currency": "SAR", "salary_multiplier": 1.00},
    {"code": "AE", "name_en": "United Arab Emirates", "name_ar": "الإمارات العربية المتحدة", "region": "Gulf Market (GCC)", "currency": "AED", "salary_multiplier": 1.12},
    {"code": "BH", "name_en": "Bahrain", "name_ar": "البحرين", "region": "Gulf Market (GCC)", "currency": "BHD", "salary_multiplier": 0.96},
    {"code": "KW", "name_en": "Kuwait", "name_ar": "الكويت", "region": "Gulf Market (GCC)", "currency": "KWD", "salary_multiplier": 1.05},
    {"code": "QA", "name_en": "Qatar", "name_ar": "قطر", "region": "Gulf Market (GCC)", "currency": "QAR", "salary_multiplier": 1.08},
    {"code": "OM", "name_en": "Oman", "name_ar": "عُمان", "region": "Gulf Market (GCC)", "currency": "OMR", "salary_multiplier": 0.90},
    {"code": "IQ", "name_en": "Iraq", "name_ar": "العراق", "region": "MENA Market", "currency": "IQD", "salary_multiplier": 0.55},
    {"code": "JO", "name_en": "Jordan", "name_ar": "الأردن", "region": "MENA Market", "currency": "JOD", "salary_multiplier": 0.65},
    {"code": "EG", "name_en": "Egypt", "name_ar": "مصر", "region": "MENA Market", "currency": "EGP", "salary_multiplier": 0.35},
    {"code": "IN", "name_en": "India", "name_ar": "الهند", "region": "South Asia Market", "currency": "INR", "salary_multiplier": 0.45},
    {"code": "CN", "name_en": "China", "name_ar": "الصين", "region": "East Asia Market", "currency": "CNY", "salary_multiplier": 1.10},
    {"code": "RU", "name_en": "Russia", "name_ar": "روسيا", "region": "Eurasia Market", "currency": "RUB", "salary_multiplier": 0.72},
    {"code": "ES", "name_en": "Spain", "name_ar": "إسبانيا", "region": "Spanish Market (Europe)", "currency": "EUR", "salary_multiplier": 1.05},
    {"code": "MX", "name_en": "Mexico", "name_ar": "المكسيك", "region": "Spanish Market (North America)", "currency": "MXN", "salary_multiplier": 0.62},
    {"code": "CO", "name_en": "Colombia", "name_ar": "كولومبيا", "region": "Spanish Market (South America)", "currency": "COP", "salary_multiplier": 0.50},
    {"code": "AR", "name_en": "Argentina", "name_ar": "الأرجنتين", "region": "Spanish Market (South America)", "currency": "ARS", "salary_multiplier": 0.48},
    {"code": "CL", "name_en": "Chile", "name_ar": "تشيلي", "region": "Spanish Market (South America)", "currency": "CLP", "salary_multiplier": 0.68},
    {"code": "US", "name_en": "United States", "name_ar": "الولايات المتحدة", "region": "North America Market", "currency": "USD", "salary_multiplier": 1.85},
    {"code": "GB", "name_en": "United Kingdom", "name_ar": "المملكة المتحدة", "region": "UK Market", "currency": "GBP", "salary_multiplier": 1.45},
]


def is_country_allowed(value: str | None) -> bool:
    """Reject unrecognized/excluded entity names, codes, or currencies."""
    raw = (value or "").strip().lower()
    return raw not in EXCLUDED_COUNTRIES and not any(tok in raw for tok in ("israel", "shekel"))


def resolve_market_by_country(country_value: str | None) -> dict:
    """Resolve country string (code, English, or Arabic name) to its exact country market config."""
    if not is_country_allowed(country_value):
        return COUNTRY_MARKETS[0]  # Fall back cleanly to Saudi Arabia
    raw = (country_value or "").strip().lower()
    for m in COUNTRY_MARKETS:
        if raw in (m["code"].lower(), m["name_en"].lower(), m["name_ar"].lower()):
            return m
    for m in COUNTRY_MARKETS:
        if raw and (m["name_en"].lower() in raw or m["name_ar"].lower() in raw):
            return m
    return COUNTRY_MARKETS[0]


def normalize_currency(currency: str | None, default: str = "USD") -> str:
    """Normalize and validate an ISO-4217 currency code against recognized currencies."""
    code = (currency or default).strip().upper()
    if code in ("ILS",) or not is_country_allowed(code):
        return default
    return code if code in SUPPORTED_CURRENCIES else default


def convert_from_sar(amount_sar: float, target_currency: str) -> float:
    """Convert an amount stored in SAR into the requested target currency."""
    code = normalize_currency(target_currency, "SAR")
    rate = SUPPORTED_CURRENCIES[code]["rate_from_sar"]
    return round(float(amount_sar or 0.0) * rate, 2)


def get_currency_list():
    """Return ordered list of recognized currency metadata dicts for API responses."""
    return list(SUPPORTED_CURRENCIES.values())
