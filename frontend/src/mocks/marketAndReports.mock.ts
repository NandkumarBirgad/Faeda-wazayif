/**
 * mocks/marketAndReports.mock.ts
 * Mock fallback data matching PDF Pages 8, 24, and Admin Reports/Approvals (23, 26).
 */

export const MOCK_PEER_BENCHMARKS = [
  { label: "أعلى ١٠٪ من السوق", value: 15500, formatted: "١٥٬٥٠٠" },
  { label: "أنت", value: 10000, formatted: "١٠٬٠٠٠", highlight: true },
  { label: "متوسط التخصص", value: 8400, formatted: "٨٬٤٠٠" },
  { label: "حديثو التخرج", value: 5800, formatted: "٥٬٨٠٠" },
]

export const MOCK_CITY_VALUES = [
  { city: "الرياض", value: 10000, formatted: "١٠٬٠٠٠" },
  { city: "الخبر والدمام", value: 9600, formatted: "٩٬٦٠٠" },
  { city: "جدة", value: 9200, formatted: "٩٬٢٠٠" },
  { city: "دبي", value: 11200, formatted: "١١٬٢٠٠" },
  { city: "القاهرة", value: 5200, formatted: "٥٬٢٠٠" },
]

export const MOCK_WHAT_IF_SCENARIOS = [
  { id: "masters", title: "الحصول على الماجستير", desc: "يرفع وزن المؤهل العلمي في التقدير", delta: 950, badge: "+٩٥٠" },
  { id: "pm_cert", title: "شهادة احترافية في إدارة المشاريع", desc: "من محاكي الشهادات داخل المنصة", delta: 650, badge: "+٦٥٠" },
  { id: "enterprise_2y", title: "سنتان خبرة إضافيتان في شركة كبرى", desc: "تنتقل من شريحة متقدم إلى خبير", delta: 1900, badge: "+١٬٩٠٠" },
]

export const MOCK_GROWTH_ROADMAP = [
  { step: 1, title: "أضف مشروعاً كبيراً ناجحاً", desc: "وثق نتائجه وأرقامه في ملفك", delta: "+٧٠٠" },
  { step: 2, title: "احصل على شهادة احترافية", desc: "من محاكي الشهادات في المنصة", delta: "+٦٠٠" },
  { step: 3, title: "انتقل إلى جهة أكبر", desc: "خبرة في شركة كبرى ترفعك شريحة", delta: "+١٬١٠٠" },
  { step: 4, title: "أكمل الماجستير", desc: "مؤهل أعلى من جهة بتصنيف متقدم", delta: "+٩٥٠" },
]

export const MOCK_MY_REPORTS_DATA = {
  profileViewsSeries: [
    { label: "١", value: 85 },
    { label: "٢", value: 120 },
    { label: "٣", value: 105 },
    { label: "٤", value: 165 },
    { label: "٥", value: 155 },
    { label: "٦", value: 210 },
    { label: "٧", value: 245 },
    { label: "٨", value: 215 },
  ],
  marketValueSeries: [
    { label: "١", value: 7800 },
    { label: "٢", value: 8200 },
    { label: "٣", value: 8600 },
    { label: "٤", value: 9100 },
    { label: "٥", value: 9600 },
    { label: "٦", value: 10000 },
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
    version: "الإصدار ٢ · صفحة ١ من ٤",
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
    version: "الإصدار ١ · صفحة ١ من ٣",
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
    time: "قبل ٣ أيام",
    status: "معتمد",
    version: "الإصدار ١ · صفحة ١ من ٢",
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
    version: "الإصدار ١ · صفحة ١ من ٥",
    summary: "مراجعة مطابقة القيود اليومية وفواتير الجهات التعليمية والشركات مع توازن المدين والدائن (٦٤٬٧٠٠ ر.س).",
    metrics: [
      { label: "قيود", value: 42 },
      { label: "مرحّلة", value: 36 },
      { label: "معلقة", value: 6 },
      { label: "فواتير", value: 14 },
    ],
    comments: [],
  },
]
