/**
 * Separate demo seed for Screen #38 (University Dashboard / لوحة الجامعة).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 42 verbatim.
 */
export const UNIVERSITY_DASHBOARD_DEMO = {
  cohortOptions: ["دفعة ٢٠٢٦", "دفعة ٢٠٢٥", "دفعة ٢٠٢٤"],
  kpis: [
    { label: "الخريجون المتابعون", value: "١٢,٤٨٠", sub: "في ٤٢ تخصصاً" },
    { label: "موظفون خلال ٦ أشهر", value: "٪٧٤", sub: "+٢٪ عن الدفعة السابقة" },
    { label: "يعملون في تخصصهم", value: "٪٥٨", sub: "٣,٦٤٠ خريجاً" },
    { label: "شركات موظِّفة", value: "٣١٢", sub: "٤٨ شركة جديدة" },
    { label: "متوسط مدة التوظيف", value: "٤,٢ شهر", sub: "بعد التخرج" },
  ],
  majors: [
    { major: "علوم الحاسب", graduates: "٣٢٠", employed: "٢٦٤", inMajor: "٢٢٩", rate: 82, displayRate: "٪٨٢", tone: "blue" as const },
    { major: "هندسة البرمجيات", graduates: "٢٤٠", employed: "٢٠٠", inMajor: "١٧٦", rate: 83, displayRate: "٪٨٣", tone: "blue" as const },
    { major: "إدارة الأعمال", graduates: "٤١٠", employed: "٢٩٥", inMajor: "٢١٣", rate: 72, displayRate: "٪٧٢", tone: "blue" as const },
    { major: "المحاسبة", graduates: "٢٨٠", employed: "٢١٠", inMajor: "١٦٨", rate: 75, displayRate: "٪٧٥", tone: "blue" as const },
    { major: "الهندسة الكهربائية", graduates: "٢٠٥", employed: "١٥٠", inMajor: "١٢٣", rate: 73, displayRate: "٪٧٣", tone: "blue" as const },
    { major: "التسويق", graduates: "٢٢٥", employed: "١٤٠", inMajor: "٨٥", rate: 62, displayRate: "٪٦٢", tone: "amber" as const },
    { major: "علم النفس", graduates: "١٩٠", employed: "٩٥", inMajor: "٥٣", rate: 50, displayRate: "٪٥٠", tone: "amber" as const },
  ],
  cohortTrend: [
    { year: "٢٠٢١", pct: 58, display: "٪٥٨" },
    { year: "٢٠٢٢", pct: 63, display: "٪٦٣" },
    { year: "٢٠٢٣", pct: 66, display: "٪٦٦" },
    { year: "٢٠٢٤", pct: 70, display: "٪٧٠" },
    { year: "٢٠٢٥", pct: 72, display: "٪٧٢" },
    { year: "٢٠٢٦", pct: 74, display: "٪٧٤" },
  ],
  sectorsTotal: "٣١٢",
  sectors: [
    { label: "التقنية", pct: 34, display: "٪٣٤", color: "#2F6BF0" },
    { label: "المالية", pct: 22, display: "٪٢٢", color: "#14B8A6" },
    { label: "الحكومي", pct: 16, display: "٪١٦", color: "#F59E0B" },
    { label: "الاتصالات", pct: 12, display: "٪١٢", color: "#60A5FA" },
    { label: "أخرى", pct: 16, display: "٪١٦", color: "#64748B" },
  ],
  topCompanies: [
    { rank: "١", name: "شركة — نموذج ١", field: "تقنية المعلومات", count: "٤٨", unit: "خريج" },
    { rank: "٢", name: "شركة — نموذج ٢", field: "الخدمات المالية", count: "٤١", unit: "خريج" },
    { rank: "٣", name: "شركة — نموذج ٣", field: "الاتصالات", count: "٣٦", unit: "خريج" },
    { rank: "٤", name: "شركة — نموذج ٤", field: "الاستشارات", count: "٢٩", unit: "خريج" },
    { rank: "٥", name: "شركة — نموذج ٥", field: "التجزئة", count: "٢٤", unit: "خريج" },
    { rank: "٦", name: "جهة — نموذج ٦", field: "حكومي", count: "٢٢", unit: "خريج" },
  ],
  recentGraduates: [
    { initial: "أ", name: "أحمد العتيبي", major: "علوم الحاسب", degree: "بكالوريوس", company: "شركة — نموذج ١", status: "في التخصص", inField: true },
    { initial: "س", name: "سارة القحطاني", major: "هندسة البرمجيات", degree: "ماجستير", company: "شركة — نموذج ٢", status: "في التخصص", inField: true },
    { initial: "خ", name: "خالد الشمري", major: "المحاسبة", degree: "بكالوريوس", company: "جهة — نموذج ٦", status: "في التخصص", inField: true },
    { initial: "ل", name: "لجين الدوسري", major: "التسويق", degree: "بكالوريوس", company: "شركة — نموذج ٥", status: "خارج التخصص", inField: false },
    { initial: "م", name: "محمد الحربي", major: "الهندسة الكهربائية", degree: "بكالوريوس", company: "شركة — نموذج ٣", status: "في التخصص", inField: true },
  ],
  newJobs: {
    total: "١٨٦",
    sub: "وظيفة استُحدثت في ٤٨ جهة هذا العام",
    bars: [
      { label: "التقنية والبيانات", value: 74, display: "٧٤", color: "#2F6BF0" },
      { label: "المالية والمحاسبة", value: 42, display: "٤٢", color: "#14B8A6" },
      { label: "الهندسة", value: 35, display: "٣٥", color: "#38BDF8" },
      { label: "الأعمال والتسويق", value: 35, display: "٣٥", color: "#F59E0B" },
    ],
  },
  incubators: {
    total: "٢٤",
    sub: "مشروعاً ناشئاً في ٤ حاضنات",
    items: [
      { name: "حاضنة — نموذج ١", detail: "مرحلة الفكرة · ٦ مشاريع", count: "٨" },
      { name: "حاضنة — نموذج ٢", detail: "مرحلة النموذج الأولي · ٥ مشاريع", count: "٧" },
      { name: "حاضنة — نموذج ٣", detail: "مرحلة الإطلاق · ٣ مشاريع", count: "٥" },
      { name: "حاضنة — نموذج ٤", detail: "مرحلة التوسع · مشروعان", count: "٤" },
    ],
  },
  innovations: {
    total: "٣٧",
    sub: "ابتكاراً مسجلاً · ١٢ منها مرتبط بجهة",
    bars: [
      { label: "فكرة وتقييم", value: 10, display: "١٠", color: "#2F6BF0" },
      { label: "نموذج أولي", value: 14, display: "١٤", color: "#38BDF8" },
      { label: "تجربة مع جهة", value: 8, display: "٨", color: "#F59E0B" },
      { label: "مُطلق في السوق", value: 5, display: "٥", color: "#14B8A6" },
    ],
  },
  alerts: [
    {
      title: "علم النفس والتسويق أقل التخصصات توظيفاً في المجال",
      desc: "نقترح شراكات تدريب مع الشركات النشطة في هذين المجالين.",
      tone: "amber" as const,
    },
    {
      title: "٦٨ خريجاً تلقوا استقطاباً من شركات هذا الشهر",
      desc: "يمكنك الاطلاع على العروض ودعم الخريجين في الرد.",
      tone: "blue" as const,
    },
    {
      title: "٣ تخصصات تجاوزت ٨٠٪ توظيفاً في المجال",
      desc: "يمكن عرضها في مؤشرات الجامعة للطلاب الجدد.",
      tone: "teal" as const,
    },
  ],
}
