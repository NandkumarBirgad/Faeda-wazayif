/**
 * mocks/marketAndReports.mock.ts
 * Mock fallback data matching PDF Pages 8, 24, and Admin Reports/Approvals (23, 26).
 */

export const MOCK_PEER_BENCHMARKS = [
  { label: "أعلى 10% من السوق", value: 15500, formatted: "15,500" },
  { label: "أنت", value: 10000, formatted: "10,000", highlight: true },
  { label: "متوسط التخصص", value: 8400, formatted: "8,400" },
  { label: "حديثو التخرج", value: 5800, formatted: "5,800" },
]

export const MOCK_CITY_VALUES = [
  { city: "الرياض", value: 10000, formatted: "10,000" },
  { city: "الخبر والدمام", value: 9600, formatted: "9,600" },
  { city: "جدة", value: 9200, formatted: "9,200" },
  { city: "دبي", value: 11200, formatted: "11,200" },
  { city: "القاهرة", value: 5200, formatted: "5,200" },
]

export const MOCK_WHAT_IF_SCENARIOS = [
  { id: "masters", title: "الحصول على الماجستير", desc: "يرفع وزن المؤهل العلمي في التقدير", delta: 950, badge: "+950" },
  { id: "pm_cert", title: "شهادة احترافية في إدارة المشاريع", desc: "من محاكي الشهادات داخل المنصة", delta: 650, badge: "+650" },
  { id: "enterprise_2y", title: "سنتان خبرة إضافيتان في شركة كبرى", desc: "تنتقل من شريحة متقدم إلى خبير", delta: 1900, badge: "+1,900" },
]

export const MOCK_GROWTH_ROADMAP = [
  { step: 1, title: "أضف مشروعاً كبيراً ناجحاً", desc: "وثق نتائجه وأرقامه في ملفك", delta: "+700" },
  { step: 2, title: "احصل على شهادة احترافية", desc: "من محاكي الشهادات في المنصة", delta: "+600" },
  { step: 3, title: "انتقل إلى جهة أكبر", desc: "خبرة في شركة كبرى ترفعك شريحة", delta: "+1,100" },
  { step: 4, title: "أكمل الماجستير", desc: "مؤهل أعلى من جهة بتصنيف متقدم", delta: "+950" },
]

export const MOCK_MY_REPORTS_DATA = {
  profileViewsSeries: [
    { label: "1", value: 85 },
    { label: "2", value: 120 },
    { label: "3", value: 105 },
    { label: "4", value: 165 },
    { label: "5", value: 155 },
    { label: "6", value: 210 },
    { label: "7", value: 245 },
    { label: "8", value: 215 },
  ],
  marketValueSeries: [
    { label: "1", value: 7800 },
    { label: "2", value: 8200 },
    { label: "3", value: 8600 },
    { label: "4", value: 9100 },
    { label: "5", value: 9600 },
    { label: "6", value: 10000 },
  ],
  campaignPerformanceBars: [
    { label: "الوظيفة", value: 14 },
    { label: "الخدمات", value: 9 },
    { label: "العلامة", value: 5 },
    { label: "الفريق", value: 3 },
  ],
  teamPipelineFunnel: [
    { label: "أُرسلت", value: 5, pct: 100 },
    { label: "اطّلعت عليها الشركات", value: 4, pct: 80 },
    { label: "مقابلة", value: 2, pct: 40 },
    { label: "عرض استقطاب", value: 1, pct: 20 },
  ],
}

export const MOCK_ADMIN_PERMISSIONS_MATRIX = [
  { id: 1, dept: "التسويق", resource: "المحتوى الخارجي للموقع", view: "مباشر", add: "بموافقة", edit: "مباشر", del: "مباشر", approver: "مدير الموقع" },
  { id: 2, dept: "التسويق", resource: "التصميم في الصفحات", view: "مباشر", add: "بموافقة", edit: "مباشر", del: "مباشر", approver: "مدير التصميم" },
  { id: 3, dept: "تقنية المعلومات", resource: "المستخدمون والصلاحيات", view: "مباشر", add: "مباشر", edit: "بموافقة", del: "بموافقة", approver: "الإدارة" },
  { id: 4, dept: "الموارد البشرية", resource: "ملفات الموظفين", view: "مباشر", add: "مباشر", edit: "مباشر", del: "ممنوع", approver: "مدير الموارد البشرية" },
  { id: 5, dept: "المالية والمحاسبة", resource: "القيود المحاسبية", view: "مباشر", add: "مباشر", edit: "بموافقة", del: "ممنوع", approver: "مدير المالية" },
]

export const MOCK_ADMIN_DOCS_REPORTS = [
  {
    id: 1,
    dept: "الموارد البشرية",
    title: "تقرير التوظيف الشهري",
    author: "أخصائي التوظيف · ديسمبر",
    time: "اليوم",
    status: "قيد المراجعة",
    version: "الإصدار 2 · صفحة 1 من 4",
    summary: "يستعرض هذا التقرير حركة التوظيف خلال الشهر: الطلبات الواردة، والمرشحين الذين وصلوا إلى المقابلة، والعروض المرسلة.",
    metrics: [
      { label: "طلبات", value: 120 },
      { label: "فرز", value: 64 },
      { label: "مقابلة", value: 28 },
      { label: "عروض", value: 9 },
      { label: "قبول", value: 4 },
    ],
    comments: [
      { author: "مدير الموارد البشرية", text: "يرجى إرفاق معدل سرعة إغلاق الشواغر التقنية مقارنة بالشهر السابق." },
    ],
  },
  {
    id: 2,
    dept: "التسويق",
    title: "تقرير أداء الحملات",
    author: "فريق التسويق",
    time: "أمس",
    status: "معتمد",
    version: "الإصدار 1 · صفحة 1 من 3",
    summary: "تحليل أداء حملات استقطاب الفرق والجامعات عبر المنصة ومعدلات التحويل الأسبوعية.",
    metrics: [
      { label: "ظهور", value: 180 },
      { label: "نقرات", value: 75 },
      { label: "تسجيل", value: 34 },
      { label: "حملات", value: 14 },
    ],
    comments: [],
  },
  {
    id: 3,
    dept: "تقنية المعلومات",
    title: "تقرير الصلاحيات والأمان",
    author: "مسؤول الأنظمة",
    time: "قبل 3 أيام",
    status: "معتمد",
    version: "الإصدار 1 · صفحة 1 من 2",
    summary: "تدقيق سجلات الدخول، النسخ الاحتياطي، وحالة استقرار الخدمات الأربع الرئيسية في المنصة.",
    metrics: [
      { label: "تذاكر", value: 11 },
      { label: "صلاحيات", value: 3 },
      { label: "نشر", value: 6 },
      { label: "نسخ", value: 30 },
    ],
    comments: [],
  },
  {
    id: 4,
    dept: "المالية والمحاسبة",
    title: "ميزان المراجعة الشهري",
    author: "المحاسب العام",
    time: "الأسبوع الماضي",
    status: "مسودة",
    version: "الإصدار 1 · صفحة 1 من 5",
    summary: "مراجعة مطابقة القيود اليومية وفواتير الجهات التعليمية والشركات مع توازن المدين والدائن (64,700 ر.س).",
    metrics: [
      { label: "قيود", value: 42 },
      { label: "مرحّلة", value: 36 },
      { label: "معلقة", value: 6 },
      { label: "فواتير", value: 14 },
    ],
    comments: [],
  },
]
