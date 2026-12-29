/**
 * shared mapping for translating raw English role, specialty, employment-type,
 * and domain codes from SQLite (e.g., ACCOUNTANT, SALES, ARTS, HR, full_time)
 * into clean Arabic labels for display.
 */
const CODE_TO_ARABIC: Record<string, string> = {
  ACCOUNTANT: "محاسب",
  ACCOUNTING: "المحاسبة والمالية",
  SALES: "المبيعات",
  ARTS: "الفنون والتصميم",
  HR: "الموارد البشرية",
  "HUMAN RESOURCES": "الموارد البشرية",
  IT: "تقنية المعلومات",
  TEACHER: "معلم / تدريب",
  DEVELOPER: "مطور برمجيات",
  DESIGNER: "مصمم واجهات وتجربة مستخدم",
  MARKETING: "التسويق",
  MANAGER: "مدير",
  ENGINEER: "مهندس",
  ENGINEERING: "الهندسة",
  FINANCE: "المالية والمحاسبة",
  PRODUCT: "إدارة المنتج",
  DATA: "تحليل البيانات",
  CYBERSECURITY: "الأمن السيبراني",
  FULL_TIME: "دوام كامل",
  PART_TIME: "دوام جزئي",
  REMOTE: "عن بُعد",
  CONTRACT: "عقد مؤقت",
  INTERNSHIP: "تدريب تعاوني",
  FREELANCE: "عمل حر",
  "SOFTWARE DEVELOPER": "مطور برمجيات",
  "SENIOR SOFTWARE DEVELOPER": "مطور برمجيات أول",
  "BUSINESS DEVELOPMENT EXECUTIVE": "أخصائي تطوير أعمال",
  "SALES ASSOCIATE": "أخصائي مبيعات",
  "FRONTEND DEVELOPER": "مطور واجهات أمامية",
  "BACKEND DEVELOPER": "مطور أنظمة خلفية",
  "UX DESIGNER": "مصمم تجربة مستخدم",
  "DATA ANALYST": "محلل بيانات",
  "PROJECT MANAGER": "مدير مشاريع",
  "PRODUCT MANAGER": "مدير منتج",
  "QUALITY ASSURANCE": "مهندس جودة",
  "QA ENGINEER": "مهندس جودة واختبار",
  BANKING: "الخدمات المصرفية",
  BPO: "إسناد العمليات",
  HEALTHCARE: "الرعاية الصحية",
  CHEF: "الضيافة والطهي",
  CONSTRUCTION: "البناء والإنشاءات",
  FITNESS: "اللياقة البدنية",
  DESIGNING: "التصميم والإبداع",
  BUSINESS: "إدارة الأعمال",
  EDUCATION: "التعليم والتدريب",
  LOGISTICS: "اللوجستيات وسلاسل الإمداد",
  RETAIL: "التجزئة",
}

export function localizeCodeLabel(raw?: string | null, lang: string = "ar"): string {
  if (!raw) return lang === "ar" ? "عضو فريق" : "Team Member"
  const trimmed = String(raw).trim()
  if (!trimmed) return lang === "ar" ? "عضو فريق" : "Team Member"
  if (lang !== "ar") return trimmed

  const upper = trimmed.toUpperCase()
  if (CODE_TO_ARABIC[upper]) return CODE_TO_ARABIC[upper]

  // Handle composite raw codes like "ACCOUNTANT / SALES" or concatenated "HRSALESARTS"
  if (upper === "HRSALESARTS") return "الموارد البشرية • المبيعات • الفنون"
  return trimmed
    .replace(/\bACCOUNTANT\b/gi, "محاسب")
    .replace(/\bSALES\b/gi, "المبيعات")
    .replace(/\bARTS\b/gi, "الفنون والتصميم")
    .replace(/\bTEACHER\b/gi, "تدريب وتعليم")
    .replace(/\bHR\b/gi, "الموارد البشرية")
    .replace(/\bfull_time\b/gi, "دوام كامل")
    .replace(/\bpart_time\b/gi, "دوام جزئي")
    .replace(/\bFRONTEND DEVELOPER\b/gi, "مطور واجهات أمامية")
    .replace(/\bBACKEND DEVELOPER\b/gi, "مطور أنظمة خلفية")
    .replace(/\bSENIOR SOFTWARE DEVELOPER\b/gi, "مطور برمجيات أول")
    .replace(/\bSoftware Developer\b/gi, "مطور برمجيات")
    .replace(/\bSales Associate\b/gi, "أخصائي مبيعات")
    .replace(/\bBusiness Development Executive\b/gi, "أخصائي تطوير أعمال")
}

export function localizeSpecialtyList(items: string[], lang: string = "ar"): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const item of items) {
    const clean = String(item || "").trim()
    if (!clean) continue
    // Split concatenated raw code if it ever arrives as "HRSALESARTS"
    if (clean.toUpperCase() === "HRSALESARTS") {
      for (const piece of ["الموارد البشرية", "المبيعات", "الفنون والتصميم"]) {
        if (!seen.has(piece)) {
          seen.add(piece)
          result.push(piece)
        }
      }
      continue
    }
    const mapped = localizeCodeLabel(clean, lang)
    if (!seen.has(mapped)) {
      seen.add(mapped)
      result.push(mapped)
    }
  }
  return result
}
