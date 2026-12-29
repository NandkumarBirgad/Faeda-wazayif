/**
 * Separate demo seed for Screen #12 (Company Dashboard / لوحة الشركة).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 16 verbatim.
 */
export const COMPANY_DASHBOARD_DEMO = {
  company: {
    name: "شركة كبرى — نموذج ١",
    subtitle: "شركة · الرياض",
    badge1: "حساب شركة كبرى",
    badge2: "موثّقة",
    completeness: 78,
  },
  kpis: {
    applications: "١٢٠",
    applicationsSub: "٢٨ هذا الأسبوع",
    teams: "٩",
    teamsSub: "٣ بمستوى نخبة",
    interviews: "٦",
    interviewsSub: "قادمة",
    campaigns: "٢",
    campaignsSub: "مشاهدات ٤,٦ ألف",
  },
  funnel: [
    { label: "طلبات", value: 120, display: "١٢٠" },
    { label: "فرز", value: 64, display: "٦٤" },
    { label: "مقابلة", value: 28, display: "٢٨" },
    { label: "عرض", value: 9, display: "٩" },
    { label: "قبول", value: 4, display: "٤" },
  ],
  topCandidates: [
    { id: "tc-1", name: "فريق فائدة", role: "فريق · مطورو مواقع", level: "نخبة", match: "٪٩٤", to: "/company/teams" },
    { id: "tc-2", name: "[اسم العضو]", role: "مطورة مواقع", level: "متقدم", match: "٪٨٨", to: "/company/talent/1" },
    { id: "tc-3", name: "فريق التصميم", role: "فريق · ٤ أعضاء", level: "متقدم", match: "٪٨٦", to: "/company/teams" },
  ],
  interviews: [
    { id: "iv-1", title: "مقابلة فريق فائدة", meta: "الخميس · مطور مواقع", hasJoin: true },
    { id: "iv-2", title: "مقابلة مرشح", meta: "السبت · مصمم واجهات", hasJoin: false },
  ],
  messages: [
    { id: "m-1", sender: "[اسم العضو]", preview: "شكراً لدعوتكم، أؤكد الحضور...", isNew: true },
    { id: "m-2", sender: "فريق فائدة", preview: "نرفق ملف أعمال الفريق...", isNew: false },
  ],
  campaigns: [
    { id: "c-1", title: "إعلان: مطور مواقع", meta: "مشاهدات ١,٢ ألف · تقديمات ٣٤", status: "نشطة", active: true },
    { id: "c-2", title: "التعريف بالعلامة", meta: "مشاهدات ٣,٤ ألف", status: "مجدولة", active: false },
  ],
}
