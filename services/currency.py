# ==============================================================================
# services/currency.py
# ==============================================================================
# Shared Multi-Currency & Country-Market Registry for Faeda Platform.
# Distinguishes language from country-specific markets (e.g. Spanish market is
# multi-country: Spain/EUR, Mexico/MXN, Colombia/COP, Argentina/ARS, Chile/CLP).
# ==============================================================================

SUPPORTED_CURRENCIES = {
    "USD": {"code": "USD", "symbol": "$", "name_ar": "دولار أمريكي (USD)", "name_en": "US Dollar (USD)", "rate_from_sar": 0.2666},
    "EUR": {"code": "EUR", "symbol": "€", "name_ar": "يورو (EUR)", "name_en": "Euro (EUR)", "rate_from_sar": 0.2460},
    "AED": {"code": "AED", "symbol": "د.إ", "name_ar": "درهم إماراتي (AED)", "name_en": "UAE Dirham (AED)", "rate_from_sar": 0.9790},
    "GBP": {"code": "GBP", "symbol": "£", "name_ar": "جنيه إسترليني (GBP)", "name_en": "British Pound (GBP)", "rate_from_sar": 0.2100},
    "MXN": {"code": "MXN", "symbol": "MX$", "name_ar": "بيزو مكسيكي (MXN)", "name_en": "Mexican Peso (MXN)", "rate_from_sar": 5.3200},
    "COP": {"code": "COP", "symbol": "COL$", "name_ar": "بيزو كولومبي (COP)", "name_en": "Colombian Peso (COP)", "rate_from_sar": 1140.0},
    "ARS": {"code": "ARS", "symbol": "AR$", "name_ar": "بيزو أرجنتيني (ARS)", "name_en": "Argentine Peso (ARS)", "rate_from_sar": 265.0},
    "CLP": {"code": "CLP", "symbol": "CL$", "name_ar": "بيزو تشيلي (CLP)", "name_en": "Chilean Peso (CLP)", "rate_from_sar": 255.0},
    "EGP": {"code": "EGP", "symbol": "E£", "name_ar": "جنيه مصري (EGP)", "name_en": "Egyptian Pound (EGP)", "rate_from_sar": 13.10},
    "QAR": {"code": "QAR", "symbol": "ر.ق", "name_ar": "ريال قطري (QAR)", "name_en": "Qatari Riyal (QAR)", "rate_from_sar": 0.9700},
    "INR": {"code": "INR", "symbol": "₹", "name_ar": "روبية هندية (INR)", "name_en": "Indian Rupee (INR)", "rate_from_sar": 22.40},
    "SAR": {"code": "SAR", "symbol": "ر.س", "name_ar": "ريال سعودي (SAR)", "name_en": "Saudi Riyal (SAR)", "rate_from_sar": 1.0},
}

# Each country defines its own independent market (multi-country, not 1 per language)
COUNTRY_MARKETS = [
    {"code": "ES", "name_en": "Spain", "name_ar": "إسبانيا", "region": "Spanish Market (Europe)", "currency": "EUR", "salary_multiplier": 1.05},
    {"code": "MX", "name_en": "Mexico", "name_ar": "المكسيك", "region": "Spanish Market (North America)", "currency": "MXN", "salary_multiplier": 0.62},
    {"code": "CO", "name_en": "Colombia", "name_ar": "كولومبيا", "region": "Spanish Market (South America)", "currency": "COP", "salary_multiplier": 0.50},
    {"code": "AR", "name_en": "Argentina", "name_ar": "الأرجنتين", "region": "Spanish Market (South America)", "currency": "ARS", "salary_multiplier": 0.48},
    {"code": "CL", "name_en": "Chile", "name_ar": "تشيلي", "region": "Spanish Market (South America)", "currency": "CLP", "salary_multiplier": 0.68},
    {"code": "SA", "name_en": "Saudi Arabia", "name_ar": "المملكة العربية السعودية", "region": "Gulf Market (GCC)", "currency": "SAR", "salary_multiplier": 1.00},
    {"code": "AE", "name_en": "United Arab Emirates", "name_ar": "الإمارات العربية المتحدة", "region": "Gulf Market (GCC)", "currency": "AED", "salary_multiplier": 1.12},
    {"code": "QA", "name_en": "Qatar", "name_ar": "قطر", "region": "Gulf Market (GCC)", "currency": "QAR", "salary_multiplier": 1.08},
    {"code": "EG", "name_en": "Egypt", "name_ar": "مصر", "region": "MENA Market", "currency": "EGP", "salary_multiplier": 0.35},
    {"code": "US", "name_en": "United States", "name_ar": "الولايات المتحدة", "region": "North America Market", "currency": "USD", "salary_multiplier": 1.85},
    {"code": "GB", "name_en": "United Kingdom", "name_ar": "المملكة المتحدة", "region": "UK Market", "currency": "GBP", "salary_multiplier": 1.45},
    {"code": "IN", "name_en": "India", "name_ar": "الهند", "region": "South Asia Market", "currency": "INR", "salary_multiplier": 0.45},
]


def resolve_market_by_country(country_value: str | None) -> dict:
    """Resolve country string (code, English, or Arabic name) to its exact country market config."""
    raw = (country_value or "").strip().lower()
    for m in COUNTRY_MARKETS:
        if raw in (m["code"].lower(), m["name_en"].lower(), m["name_ar"].lower()):
            return m
    # Fuzzy match
    for m in COUNTRY_MARKETS:
        if raw and (m["name_en"].lower() in raw or m["name_ar"].lower() in raw):
            return m
    return COUNTRY_MARKETS[5]  # Default Saudi Arabia if unspecified


def normalize_currency(currency: str | None, default: str = "USD") -> str:
    """Normalize and validate an ISO-4217 currency code against supported currencies."""
    code = (currency or default).strip().upper()
    return code if code in SUPPORTED_CURRENCIES else default


def convert_from_sar(amount_sar: float, target_currency: str) -> float:
    """Convert an amount stored in SAR into the requested target currency."""
    code = normalize_currency(target_currency, "SAR")
    rate = SUPPORTED_CURRENCIES[code]["rate_from_sar"]
    return round(float(amount_sar or 0.0) * rate, 2)


def get_currency_list():
    """Return ordered list of currency metadata dicts for API responses."""
    return list(SUPPORTED_CURRENCIES.values())
