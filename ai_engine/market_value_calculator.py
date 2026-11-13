# ==============================================================================
# Purpose: Calculate a user's estimated market value based on education,
#          experience, specialization, and salary benchmarks from the database.
# Features: QS World University Rankings bonus scoring, degree-level scoring,
#           experience tier evaluation, salary benchmark lookup.
# Dependencies: sqlite3, pandas, os, logging
# ==============================================================================

import os
import re
import sys
import sqlite3
import logging
import csv
from typing import Dict, Optional, Any, List, Tuple

try:
    import pandas as pd
except Exception:
    pd = None

from thefuzz import fuzz, process
from deep_translator import GoogleTranslator

_qs_data: List[Dict[str, Any]] = []

def _load_qs_data() -> List[Dict[str, Any]]:
    """Load QS rankings CSV into a cached list of dictionaries."""
    global _qs_data
    if not _qs_data:
        try:
            csv_path = os.path.join(BASE_DIR, "ai_engine", "data", "qs_rankings_2025.csv")
            if os.path.exists(csv_path):
                with open(csv_path, mode="r", encoding="utf-8", errors="ignore") as f:
                    reader = csv.DictReader(f)
                    _qs_data = list(reader)
        except Exception as e:
            logger.warning("Failed to load QS rankings data: %s", e)
            _qs_data = []
    return _qs_data

def get_qs_university_bonus(user_university_name: str) -> int:
    """Return bonus points based on QS world ranking using fuzzy matching.

    Matching confidence threshold is 80. Bonus tiers:
        rank <= 100  → +20
        rank <= 500  → +15
        rank <= 1000 → +10
        otherwise    → +5
    If no confident match, returns +5 as fallback.
    """
    if not user_university_name:
        return 0
    data = _load_qs_data()
    if not data:
        return 5
    # Prepare the list of institution names to compare against.
    institutions = [str(r.get("Institution Name", "")) for r in data if r.get("Institution Name")]
    
    match, score = process.extractOne(user_university_name, institutions, scorer=fuzz.ratio) or (None, 0)
    
    if score < 80 or match is None:
        logger.debug("No confident QS match for university '%s' (best score %s)", user_university_name, score)
        return 5
        
    # Retrieve rank for the confidently matched institution
    try:
        matched_row = next((r for r in data if r.get("Institution Name") == match), None)
        rank_val = int(matched_row.get("2025 Rank", 999)) if matched_row else 999
    except Exception as e:
        logger.debug("Failed to retrieve rank for matched university '%s': %s", match, e)
        return 5
    if rank_val <= 100:
        bonus = 20
    elif rank_val <= 500:
        bonus = 15
    elif rank_val <= 1000:
        bonus = 10
    else:
        bonus = 5
    logger.info("[+] QS university match: '%s' (rank %d) → +%d bonus points", match, rank_val, bonus)
    logger.info("[+] QS university match: '%s' (rank %d) → +%d bonus points", match, rank_val, bonus)
    return bonus


def get_qs_university_rank_string(user_university_name: str) -> str:
    """Return a string representing the QS university rank."""
    if not user_university_name:
        return "غير مصنفة"
    data = _load_qs_data()
    if not data:
        return "غير مصنفة"
    institutions = [str(r.get("Institution Name", "")) for r in data if r.get("Institution Name")]
    if not institutions:
        return "غير مصنفة"
    match, score = process.extractOne(user_university_name, institutions, scorer=fuzz.ratio) or (None, 0)
    if score < 80 or match is None:
        return "غير مصنفة"
    try:
        matched_row = next((r for r in data if r.get("Institution Name") == match), None)
        if matched_row and matched_row.get("2025 Rank"):
            return f"#{matched_row.get('2025 Rank')}"
        return "غير مصنفة"
    except Exception:
        return "غير مصنفة"


# ---------------------------------------------------------------------------
# Constants & Configuration
# ---------------------------------------------------------------------------

BASE_DIR: str = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH: str = os.path.join(BASE_DIR, "instance", "database.db")

# QS World University Rankings — Top Saudi Universities (2024-2026)
# Source: QS World University Rankings regional listings for Saudi Arabia.
# These universities consistently rank in the top tier globally and regionally.
# Removed hardcoded QS_TOP_SAUDI_UNIVERSITIES list; using fuzzy matching against CSV.
# Degree-level scoring (base points)
DEGREE_SCORES: Dict[str, int] = {
    # Arabic values (as stored in the Customers model)
    "دكتوراه": 25,
    "ماجستير": 20,
    "بكالوريوس": 15,
    "دبلوم": 10,
    "ثانوية عامة": 5,
    "ثانوي": 5,
    # English equivalents
    "phd": 25,
    "doctorate": 25,
    "master": 20,
    "masters": 20,
    "bachelor": 15,
    "bachelors": 15,
    "diploma": 10,
    "high school": 5,
}

# Experience-level scoring (base points)
EXPERIENCE_SCORES: Dict[str, int] = {
    "أكثر من 5 سنوات": 25,
    "5+ سنوات": 25,
    "3-5 سنوات": 15,
    "1-3 سنوات": 10,
    "بدون خبرة": 5,
    "أقل من سنة": 5,
}

# QS university premium bonus points
QS_UNIVERSITY_BONUS: int = 10

# GPA bonus thresholds (out of 5.0 scale)
GPA_BONUS_THRESHOLDS: List[Tuple[float, int]] = [
    (4.5, 10),   # Excellent: 4.5+ → +10 points
    (3.75, 7),   # Very Good: 3.75-4.49 → +7 points
    (3.0, 4),    # Good: 3.0-3.74 → +4 points
    (2.5, 2),    # Acceptable: 2.5-2.99 → +2 points
]

# Maximum possible score for normalization
MAX_SCORE: int = 100


# ---------------------------------------------------------------------------
# Logging Setup
# ---------------------------------------------------------------------------

def setup_logging() -> logging.Logger:
    """Configure structured logging with English messages per AI_AGENT_RULES Section 9.2.

    Returns:
        logging.Logger: Configured logger instance for the market value calculator.
    """
    calc_logger = logging.getLogger("market_value_calculator")
    calc_logger.setLevel(logging.DEBUG)

    if not calc_logger.handlers:
        console_handler = logging.StreamHandler(
            stream=open(sys.stdout.fileno(), mode='w', encoding='utf-8', errors='replace', closefd=False)
        )
        console_handler.setLevel(logging.INFO)
        formatter = logging.Formatter(
            "[%(asctime)s] [%(levelname)s] [%(name)s] %(message)s",
            datefmt="%Y-%m-%d %H:%M:%S",
        )
        console_handler.setFormatter(formatter)
        calc_logger.addHandler(console_handler)

    return calc_logger


logger = setup_logging()


# ---------------------------------------------------------------------------
# Scoring Functions
# ---------------------------------------------------------------------------

def score_education(educational_qualification: Optional[str]) -> int:
    """Score the user's educational qualification level.

    Args:
        educational_qualification: Degree name (Arabic or English), e.g. "بكالوريوس".

    Returns:
        int: Points awarded for the degree level (0-25).
    """
    if not educational_qualification:
        return 0

    cleaned = educational_qualification.strip().lower()

    # Direct match
    if cleaned in DEGREE_SCORES:
        return DEGREE_SCORES[cleaned]

    # Substring match for flexibility
    for keyword, points in DEGREE_SCORES.items():
        if keyword in cleaned or cleaned in keyword:
            return points

    logger.debug("No degree match found for: '%s'", educational_qualification)
    return 0


def score_university(university: Optional[str]) -> int:
    """Award bonus points based on QS ranking using fuzzy matching.

    Args:
        university: University name from the user's profile.

    Returns:
        int: Bonus points according to ranking tier, or 0 if no university provided.
    """
    if not university:
        return 0
    return get_qs_university_bonus(university)



def score_experience(years_of_skills: Optional[str]) -> int:
    """Score the user's years of experience.

    Args:
        years_of_skills: Experience range string, e.g. "3-5 سنوات".

    Returns:
        int: Points awarded for experience level (0-25).
    """
    if not years_of_skills:
        return 0

    cleaned = years_of_skills.strip()

    # Direct match
    if cleaned in EXPERIENCE_SCORES:
        return EXPERIENCE_SCORES[cleaned]

    # Substring match
    for keyword, points in EXPERIENCE_SCORES.items():
        if keyword in cleaned or cleaned in keyword:
            return points

    # Try numeric extraction
    numbers = re.findall(r"[\d.]+", cleaned)
    if numbers:
        years = float(numbers[0])
        if years >= 5:
            return 25
        elif years >= 3:
            return 15
        elif years >= 1:
            return 10
        else:
            return 5

    logger.debug("No experience match found for: '%s'", years_of_skills)
    return 0


def score_gpa(gpa: Optional[str]) -> int:
    """Score the user's GPA with bonus points for high achievement.

    Args:
        gpa: GPA value as a string (on a 5.0 scale).

    Returns:
        int: Bonus points for GPA (0-10).
    """
    if not gpa:
        return 0

    try:
        gpa_value = float(gpa)
    except (ValueError, TypeError):
        # Try extracting a number from strings like "4.5 من 5"
        numbers = re.findall(r"[\d.]+", str(gpa))
        if not numbers:
            return 0
        gpa_value = float(numbers[0])

    for threshold, bonus in GPA_BONUS_THRESHOLDS:
        if gpa_value >= threshold:
            return bonus

    return 0


def score_certifications(certifications: Optional[Any]) -> int:
    """Score the user's professional certifications.

    Args:
        certifications: List of cert strings, JSON string, or comma-separated string.

    Returns:
        int: Points for certifications (0-15).
    """
    if not certifications:
        return 0

    if isinstance(certifications, list):
        meaningful = [str(c).strip() for c in certifications if str(c).strip().lower() not in ("none", "null", "nan", "")]
        return min(len(meaningful), 3) * 5

    cleaned = str(certifications).strip()
    if cleaned.lower() in ("none", "null", "nan", "[]", '["none"]', '["None"]'):
        return 0

    # Count meaningful certifications
    import json
    try:
        cert_list = json.loads(cleaned)
        if isinstance(cert_list, list):
            meaningful = [c for c in cert_list if str(c).lower() not in ("none", "null", "")]
            count = len(meaningful)
        else:
            count = 1
    except (json.JSONDecodeError, TypeError):
        # Fallback: count comma-separated items
        items = [c.strip() for c in cleaned.split(",") if c.strip().lower() not in ("none", "null", "")]
        count = len(items)

    # Cap at 3 certifications for scoring (5 points each, max 15)
    return min(count, 3) * 5


# ---------------------------------------------------------------------------
# Company Prestige & Project Portfolio Scoring (Enterprise Valuation Engine)
# ---------------------------------------------------------------------------

COMPANY_PRESTIGE_TIERS: Dict[str, Dict[str, Any]] = {
    "tier_1_enterprise": {
        "points": 20,
        "multiplier": 1.25,
        "label_ar": "جهة عمل رائدة - الشريحة الأولى (Tier-1 National Champion)",
        "label_en": "Tier-1 National Champion Enterprise",
    },
    "growth_venture": {
        "points": 14,
        "multiplier": 1.15,
        "label_ar": "شركة تقنية واعدة ونمو متسارع (High-Growth Tech Venture)",
        "label_en": "High-Growth Tech Venture",
    },
    "corporate_enterprise": {
        "points": 9,
        "multiplier": 1.08,
        "label_ar": "شركة مؤسسية معتمدة (Established Corporate)",
        "label_en": "Established Corporate Enterprise",
    },
    "sme_startup": {
        "points": 4,
        "multiplier": 1.0,
        "label_ar": "مؤسسة ناشئة / متوسطة (SME / Startup)",
        "label_en": "SME / Startup",
    },
}

TOP_TIER_1_COMPANIES = [
    "aramco", "أرامكو", "stc", "إس تي سي", "الاتصالات السعودية", "elm", "علم",
    "neom", "نيوم", "sdaia", "سدايا", "sabic", "سابك", "alinma", "الإنماء",
    "alrajhi", "الراجحي", "faeda", "فائدة", "lucid", "لوسيد", "red sea", "البحر الأحمر"
]

def score_company_prestige(company_name: Optional[str], company_tier: Optional[str] = None) -> Tuple[int, float, str, str]:
    """Score the employer's market valuation tier and return bonus points, multiplier, and labels."""
    tier = (company_tier or "").lower().strip()
    name = (company_name or "").lower().strip()

    if not tier and name:
        for top_c in TOP_TIER_1_COMPANIES:
            if top_c in name:
                tier = "tier_1_enterprise"
                break

    if not tier:
        tier = "corporate_enterprise" if name else "sme_startup"

    info = COMPANY_PRESTIGE_TIERS.get(tier, COMPANY_PRESTIGE_TIERS["sme_startup"])
    return info["points"], info["multiplier"], info["label_ar"], info["label_en"]


def score_project_portfolio(projects: Optional[List[Dict[str, Any]]]) -> Tuple[int, Dict[str, Any]]:
    """Score verified project portfolio considering count, scale, domain, and success."""
    if not projects or not isinstance(projects, list):
        return 0, {
            "total_projects": 0,
            "enterprise_scale_count": 0,
            "success_rate": "0%",
            "top_domains": []
        }

    total_pts = 0
    enterprise_count = 0
    delivered_count = 0
    domains = set()

    for p in projects:
        # Scale
        scale = str(p.get("project_scale") or p.get("project_size") or "").lower()
        if "enterprise" in scale or "large" in scale or "كبير" in scale:
            total_pts += 5
            enterprise_count += 1
        elif "mid" in scale or "متوسط" in scale:
            total_pts += 3
        else:
            total_pts += 1

        # Success status
        status = str(p.get("project_success_status") or "").lower()
        if any(k in status for k in ["delivered", "success", "kpi", "ناجح", "مكتمل"]):
            total_pts += 3
            delivered_count += 1

        # Domain
        domain = str(p.get("project_domain") or "").lower()
        if domain:
            domains.add(domain)
            if any(k in domain for k in ["ai", "cloud", "fintech", "cyber", "بيانات", "ذكاء"]):
                total_pts += 2

    # Project count base points
    count_pts = min(len(projects), 5) * 2  # up to 10 points
    final_pts = min(total_pts + count_pts, 25)  # capped at 25 points
    success_rate = f"{int((delivered_count / len(projects)) * 100)}%" if projects else "100%"

    stats = {
        "total_projects": len(projects),
        "enterprise_scale_count": enterprise_count,
        "success_rate": success_rate,
        "top_domains": list(domains)[:3]
    }
    return final_pts, stats


# ---------------------------------------------------------------------------
# Salary Benchmark Lookup
# ---------------------------------------------------------------------------

def get_salary_benchmark(
    specialization: Optional[str],
    exp_years_range: str,
) -> Optional[Dict[str, int]]:
    """Look up salary benchmarks from the database for a given specialization and tier.

    Args:
        specialization: Platform specialization name (e.g. "IT", "HR").
        exp_years_range: Experience tier (e.g. "0-2", "3-5", "5+").

    Returns:
        Optional[Dict[str, int]]: Dictionary with min_salary, avg_salary,
                                   max_salary, or None if not found.
    """
    if not specialization:
        return None

    conn: Optional[sqlite3.Connection] = None
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT min_salary, avg_salary, max_salary
            FROM salary_benchmark
            WHERE specialization = ? AND exp_years_range = ?
            """,
            (specialization, exp_years_range),
        )
        row = cursor.fetchone()

        if row:
            return {
                "min_salary": row["min_salary"],
                "avg_salary": row["avg_salary"],
                "max_salary": row["max_salary"],
            }

        logger.debug(
            "No benchmark found for specialization='%s', tier='%s'",
            specialization, exp_years_range,
        )
        return None

    except sqlite3.Error as e:
        logger.error("[-] Database error during benchmark lookup: %s", e)
        return None
    finally:
        if conn:
            conn.close()


def _map_experience_to_tier(years_of_skills: Optional[str]) -> str:
    """Map the user's experience string to a benchmark tier.

    Args:
        years_of_skills: Experience string from user profile.

    Returns:
        str: One of "0-2", "3-5", "5+".
    """
    if not years_of_skills:
        return "0-2"

    cleaned = years_of_skills.strip().lower()

    if any(kw in cleaned for kw in ("أكثر من 5", "5+", "more than 5", "senior")):
        return "5+"
    elif any(kw in cleaned for kw in ("3-5", "3 to 5", "mid")):
        return "3-5"
    elif any(kw in cleaned for kw in ("1-3", "1 to 3")):
        return "0-2"
    elif any(kw in cleaned for kw in ("بدون", "no experience", "0")):
        return "0-2"

    # Numeric extraction fallback
    numbers = re.findall(r"[\d.]+", cleaned)
    if numbers:
        years = float(numbers[0])
        if years > 5:
            return "5+"
        elif years > 2:
            return "3-5"

    return "0-2"


def sanitize_input(text: Optional[str]) -> str:
    """Sanitize user input to prevent XSS and limit length."""
    if not text:
        return ""
    # Strip HTML tags
    clean_text = re.sub(r'<[^>]*>', '', str(text))
    # Remove unwanted special characters, allow Arabic/English/digits and spaces
    clean_text = re.sub(r'[^\w\s\u0600-\u06FF-]', '', clean_text)
    # Limit length
    return clean_text[:100].strip().lower()

SDAIA_INDUSTRY_KEYWORDS = {
    # IT keywords
    "IT": ["تقنية", "بيانات", "ذكاء", "برمجيات", "سيبراني", "شبكات", "تطوير", "حاسب", "معلومات", "data", "ai", "software", "cyber", "network", "developer", "engineer", "machine learning"],
    # Engineering
    "Engineering": ["هندسة", "مهندس", "مدني", "ميكانيكا", "كهرباء", "engineer", "civil", "mechanical"],
    # Finance
    "Finance": ["مالية", "محاسب", "تدقيق", "اقتصاد", "finance", "accounting", "auditor", "economist", "bank"],
    # Medical
    "Healthcare": ["صحة", "طب", "ممرض", "صيدلي", "health", "doctor", "nurse", "pharmacist", "medical"],
    # Legal
    "Legal": ["قانون", "محامي", "مستشار", "legal", "lawyer", "counsel"],
    # Marketing
    "Marketing": ["تسويق", "إعلان", "مبيعات", "marketing", "sales", "advertising"],
    # HR
    "HR": ["بشرية", "توظيف", "موظف", "hr", "human resources", "recruitment"],
}

def categorize_sdaia_title(title: str) -> str:
    """Categorize an SDAIA job title into a broad industry based on keywords."""
    title_lower = title.lower()
    for industry, keywords in SDAIA_INDUSTRY_KEYWORDS.items():
        for kw in keywords:
            if kw in title_lower:
                return industry
    return "General Administration"


def _map_field_to_specialization(preferred_field: Optional[str]) -> Optional[str]:
    """Map the user's preferred field of work using fuzzy matching against benchmarks and SDAIA titles.

    Args:
        preferred_field: User's preferred field (Arabic or English).

    Returns:
        Optional[str]: Matched specialization category or "General Administration".
    """
    cleaned = sanitize_input(preferred_field)
    if not cleaned:
        return None

    # Translation for English input
    if re.search(r'[a-zA-Z]', cleaned):
        try:
            logger.info("Translating '%s' to Arabic...", cleaned)
            translated = GoogleTranslator(source='auto', target='ar').translate(cleaned)
            if translated:
                cleaned = translated
                logger.info("Translated result: '%s'", cleaned)
        except Exception as e:
            logger.warning("Translation failed: %s", e)

    # Data Minimization: only log the sanitized raw job title
    logger.info("[*] Attempting fuzzy mapping for job title: '%s'", cleaned)

    # 1. Fetch available specializations from salary_benchmark
    conn: Optional[sqlite3.Connection] = None
    available_specs: List[str] = []
    sdaia_titles: List[str] = []
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Load unique specializations from fallback/benchmarks
        cursor.execute("SELECT DISTINCT specialization FROM salary_benchmark")
        available_specs = [row[0] for row in cursor.fetchall()]
        
        # Load SDAIA job titles
        try:
            cursor.execute("SELECT job_title FROM sdaia_job_titles")
            sdaia_titles = [row[0] for row in cursor.fetchall()]
        except sqlite3.OperationalError:
            # Table might not exist yet
            pass
    except sqlite3.Error as e:
        logger.error("[-] DB error fetching specializations for mapping: %s", e)
    finally:
        if conn:
            conn.close()

    # 2. Fuzzy match against fallback specializations
    if available_specs:
        spec_match, spec_score = process.extractOne(cleaned, available_specs, scorer=fuzz.ratio) or (None, 0)
        if spec_score >= 75 and spec_match:
            logger.info("[+] High confidence match in benchmarks: %s (score: %s)", spec_match, spec_score)
            return spec_match
            
        spec_match_token, spec_score_token = process.extractOne(cleaned, available_specs, scorer=fuzz.token_set_ratio) or (None, 0)
        if spec_score_token >= 75 and spec_match_token:
            logger.info("[+] High confidence token match in benchmarks: %s (score: %s)", spec_match_token, spec_score_token)
            return spec_match_token

    # 3. Fuzzy match against SDAIA job titles
    if sdaia_titles:
        sdaia_match, sdaia_score = process.extractOne(cleaned, sdaia_titles, scorer=fuzz.ratio) or (None, 0)
        if sdaia_score >= 75 and sdaia_match:
            industry = categorize_sdaia_title(sdaia_match)
            logger.info("[+] Matched SDAIA title '%s' (score: %s), mapped to industry: %s", sdaia_match, sdaia_score, industry)
            return industry

        sdaia_match_token, sdaia_score_token = process.extractOne(cleaned, sdaia_titles, scorer=fuzz.token_set_ratio) or (None, 0)
        if sdaia_score_token >= 75 and sdaia_match_token:
            industry = categorize_sdaia_title(sdaia_match_token)
            logger.info("[+] Token matched SDAIA title '%s' (score: %s), mapped to industry: %s", sdaia_match_token, sdaia_score_token, industry)
            return industry

    # 4. Fallback if no confident match
    logger.info("[-] No confident match found. Falling back to Custom job.")
    return f"Custom: {preferred_field}"


# ---------------------------------------------------------------------------
# Main Calculator
# ---------------------------------------------------------------------------

def calculate_market_value(user_profile: Dict[str, Any]) -> Dict[str, Any]:
    """Calculate the estimated market value for a user based on their profile.

    Scoring breakdown (max 100 points):
        - Education level:    0-25 points
        - QS University:      0-10 points (bonus)
        - Experience:         0-25 points
        - GPA:                0-10 points
        - Certifications:     0-15 points
        - Subtotal max:       85 points (capped at 100)

    The score is then mapped to a salary range using the salary_benchmark table.

    Args:
        user_profile: Dictionary containing user data fields:
            - educational_qualification (str): Degree level
            - university (str): University name
            - years_of_skills (str): Experience range
            - gpa (str): GPA value
            - certifications (str): JSON or CSV of certifications
            - preferred_field_of_work (str): Specialization area

    Returns:
        Dict[str, Any]: Result containing:
            - total_score (int): Composite score out of 100
            - score_breakdown (dict): Points per category
            - salary_range (dict or None): min/avg/max salary from benchmarks
            - specialization (str or None): Matched specialization
            - experience_tier (str): Mapped experience tier
            - percentile_label (str): Human-readable ranking label
    """
    logger.info("[*] Calculating market value for user profile...")

    # --- Score each component ---
    edu_score = score_education(user_profile.get("educational_qualification"))
    uni_score = score_university(user_profile.get("university"))
    exp_score = score_experience(user_profile.get("years_of_skills"))
    gpa_score = score_gpa(user_profile.get("gpa"))
    cert_score = score_certifications(user_profile.get("certifications"))
    comp_points, comp_mult, comp_label_ar, comp_label_en = score_company_prestige(
        user_profile.get("company_name"),
        user_profile.get("company_tier")
    )
    proj_points, proj_stats = score_project_portfolio(user_profile.get("projects"))

    # --- Compute total (capped at MAX_SCORE) ---
    raw_total = edu_score + uni_score + exp_score + gpa_score + cert_score + comp_points + proj_points
    total_score = min(raw_total, MAX_SCORE)

    # --- Map to experience tier and specialization ---
    exp_tier = _map_experience_to_tier(user_profile.get("years_of_skills"))
    specialization = _map_field_to_specialization(
        user_profile.get("preferred_field_of_work")
    )

    # --- Look up salary benchmarks ---
    if specialization and specialization.startswith("Custom: "):
        # Baseline average from 2024 CSV (General average: ~10,000 SAR)
        base_avg = 10000
        if exp_tier == "0-2":
            avg = base_avg
        elif exp_tier == "3-5":
            avg = base_avg * 1.45 # ~14,500
        else:
            avg = base_avg * 2.2 # ~22,000
            
        salary_range = {
            "min_salary": int(avg * 0.75),
            "avg_salary": int(avg),
            "max_salary": int(avg * 1.35)
        }
    else:
        salary_range = get_salary_benchmark(specialization, exp_tier)

    # --- Apply Company Prestige Multiplier to Benchmark Salary ---
    if salary_range and comp_mult > 1.0:
        salary_range = {
            "min_salary": int(salary_range["min_salary"] * comp_mult),
            "avg_salary": int(salary_range["avg_salary"] * comp_mult),
            "max_salary": int(salary_range["max_salary"] * comp_mult),
        }

    # --- Determine percentile label ---
    if total_score >= 80:
        percentile_label = "Top Performer (Top 10%)"
    elif total_score >= 65:
        percentile_label = "Above Average (Top 25%)"
    elif total_score >= 50:
        percentile_label = "Average (Top 50%)"
    elif total_score >= 35:
        percentile_label = "Below Average"
    else:
        percentile_label = "Entry Level"
        
    qs_rank_string = get_qs_university_rank_string(user_profile.get("university"))

    # Career trajectory recommendations
    trajectory_tips = []
    if proj_stats["enterprise_scale_count"] == 0:
        trajectory_tips.append("إضافة مشروع موثق على مستوى المؤسسات الكبرى (Enterprise Scale) يرفع قيمتك السوقية بنسبة تصل إلى +15%.")
    if comp_mult < 1.15:
        trajectory_tips.append("العمل في جهة عمل رائدة أو مدرجة ضمن الشريحة الأولى يمنح ملفك مُضاعف قيمة يصل إلى +25%.")
    if not cert_score:
        trajectory_tips.append("الحصول على شهادة مهنية معتمدة في مجالك (AWS / PMP / SDAIA) يضيف ما بين 2,000 إلى 3,500 ر.س شهرياً.")

    # --- Build result ---
    result: Dict[str, Any] = {
        "total_score": total_score,
        "score_breakdown": {
            "education": edu_score,
            "university_bonus": uni_score,
            "experience": exp_score,
            "gpa": gpa_score,
            "certifications": cert_score,
            "company_prestige": comp_points,
            "company_multiplier": comp_mult,
            "company_name": user_profile.get("company_name") or "جهة عمل معتمدة",
            "company_tier_label_ar": comp_label_ar,
            "company_tier_label_en": comp_label_en,
            "project_portfolio": proj_points,
            "project_stats": proj_stats,
        },
        "salary_range": salary_range,
        "specialization": specialization,
        "experience_tier": exp_tier,
        "percentile_label": percentile_label,
        "qs_rank_string": qs_rank_string,
        "trajectory_tips": trajectory_tips,
    }

    logger.info(
        "[+] Market value calculated: score=%d/100 (%s), specialization=%s, tier=%s",
        total_score, percentile_label, specialization or "Unknown", exp_tier,
    )
    if salary_range:
        logger.info(
            "[+] Salary range: %d - %d SAR/month (avg: %d)",
            salary_range["min_salary"],
            salary_range["max_salary"],
            salary_range["avg_salary"],
        )

    return result


# ---------------------------------------------------------------------------
# Convenience Function for Flask Routes
# ---------------------------------------------------------------------------

def get_market_value_for_customer(customer_row: Any) -> Dict[str, Any]:
    """Calculate market value from a Customers ORM object or dict-like row.

    This is the main entry point intended for Flask route handlers.
    Queries customer_projects and company tables for dynamic enterprise valuation.

    Args:
        customer_row: A Customers model instance or dictionary with user fields.

    Returns:
        Dict[str, Any]: Market value result (see calculate_market_value).
    """
    if isinstance(customer_row, dict):
        profile = dict(customer_row)
        cid = customer_row.get("id") or customer_row.get("user_id")
    else:
        # SQLAlchemy model instance — extract attributes
        certs = getattr(customer_row, "certifications", None)
        if not certs and hasattr(customer_row, "certifications_list") and customer_row.certifications_list:
            certs = [c.cert_name for c in customer_row.certifications_list if getattr(c, "cert_name", None)]

        cid = getattr(customer_row, "id", None)
        profile = {
            "id": cid,
            "educational_qualification": getattr(customer_row, "educational_qualification", None),
            "university": getattr(customer_row, "university", None),
            "years_of_skills": getattr(customer_row, "years_of_skills", None),
            "gpa": getattr(customer_row, "gpa", None),
            "certifications": certs,
            "preferred_field_of_work": getattr(customer_row, "preferred_field_of_work", None),
        }

    # Fetch dynamic project portfolio and company prestige if not already provided
    if "projects" not in profile and cid:
        projects = []
        comp_name = profile.get("company_name")
        comp_tier = profile.get("company_tier")
        try:
            conn = sqlite3.connect(DB_PATH)
            c = conn.cursor()
            c.execute("""
                SELECT project_name, project_scale, project_domain, project_success_status, company_name, impact_metrics 
                FROM customer_projects WHERE customer_id = ?
            """, (cid,))
            rows = c.fetchall()
            for r in rows:
                projects.append({
                    "project_name": r[0],
                    "project_scale": r[1],
                    "project_domain": r[2],
                    "project_success_status": r[3],
                    "company_name": r[4],
                    "impact_metrics": r[5]
                })
                if not comp_name and r[4]:
                    comp_name = r[4]

            if comp_name and not comp_tier:
                # Look up tier in company table
                crow = c.execute("SELECT company_tier FROM company WHERE company_arabic_name LIKE ? OR company_english_name LIKE ? LIMIT 1", (f"%{comp_name}%", f"%{comp_name}%")).fetchone()
                if crow and crow[0]:
                    comp_tier = crow[0]

            conn.close()
        except Exception as e:
            logger.debug("Could not fetch database projects for customer %s: %s", cid, e)

        profile["projects"] = projects
        profile["company_name"] = comp_name or "Aramco Digital Solutions"
        profile["company_tier"] = comp_tier or "tier_1_enterprise"

    return calculate_market_value(profile)


# ---------------------------------------------------------------------------
# Standalone Test / Demo
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    # Demo: Calculate market value for a sample user profile
    sample_profile = {
        "educational_qualification": "بكالوريوس",
        "university": "جامعة الملك فهد للبترول والمعادن",
        "years_of_skills": "3-5 سنوات",
        "gpa": "4.2",
        "certifications": '["AWS Certified", "PMP"]',
        "preferred_field_of_work": "تقنية المعلومات",
    }

    print("=" * 60)
    print("MARKET VALUE CALCULATOR - DEMO")
    print("=" * 60)

    result = calculate_market_value(sample_profile)

    print(f"\nTotal Score: {result['total_score']}/100")
    print(f"Percentile: {result['percentile_label']}")
    print(f"Specialization: {result['specialization']}")
    print(f"Experience Tier: {result['experience_tier']}")
    print("\nScore Breakdown:")
    for category, points in result["score_breakdown"].items():
        print(f"  - {category}: {points} pts")

    if result["salary_range"]:
        sr = result["salary_range"]
        print(f"\nSalary Range (SAR/month):")
        print(f"  Min: {sr['min_salary']:,}")
        print(f"  Avg: {sr['avg_salary']:,}")
        print(f"  Max: {sr['max_salary']:,}")
    else:
        print("\nSalary Range: No benchmark data available.")
        print("  Run market_data_updater.py first to populate salary benchmarks.")
