/**
 * mocks/teamAndNetwork.mock.ts
 * Clearly separated mock fallback data for PDF Pages 1, 2, 3, 4, 5, 18, 19, 25, 30, 31, 33, 39.
 */

export const MOCK_TEAM_TYPES = [
  {
    id: "collective_apply",
    title: "فريق تقديم جماعي",
    description: "فريق مهني يتقدم للوظائف كوحدة واحدة وتستقطبه الشركات.",
  },
  {
    id: "project_team",
    title: "فريق مشروع",
    description: "فريق يبني مشروعاً أو منتجاً ويعرض أعماله على الشبكة.",
  },
  {
    id: "interest_group",
    title: "مجموعة مهتمين",
    description: "مجموعة تجمع أصحاب اختصاص واحد للنقاش وتبادل الفرص.",
  },
  {
    id: "study_research",
    title: "فريق دراسي وبحثي",
    description: "طلاب وباحثون يعملون معاً بإشراف جهة تعليمية.",
  },
]

export const MOCK_TEAM_FIELDS = [
  "تطوير المواقع",
  "تصميم الواجهات",
  "تحليل البيانات",
  "المحتوى الرقمي",
  "الأمن السيبراني",
  "إدارة المشاريع",
  "الذكاء الاصطناعي",
  "التسويق الرقمي",
]

export const MOCK_COVER_GRADIENTS = [
  "from-[#1E40AF] via-[#2F6BF0] to-[#60A5FA]",
  "from-[#0F766E] via-[#10B981] to-[#3B82F6]",
  "from-[#312E81] via-[#4F46E5] to-[#2F6BF0]",
  "from-[#B45309] via-[#D97706] to-[#F59E0B]",
  "from-[#065F46] via-[#059669] to-[#10B981]",
  "from-[#172554] via-[#1E3B75] to-[#2F6BF0]",
]

export const MOCK_NETWORK_POSTS = [
  {
    id: "pdf-p1",
    kind: "team_showcase" as const,
    teamName: "فريق فائدة",
    teamInitial: "ف",
    authorName: "فاطمة محمد",
    authorRole: "مطورة مواقع",
    timeLabel: "منذ ساعتين · الرياض",
    body: "أطلقنا اليوم منصة الحجوزات بعد ستة أشهر من العمل. هذه خمس لقطات من رحلة المشروع، من الفكرة إلى الإطلاق.",
    mediaTiles: [
      { title: "لوحة الحجوزات", gradient: "from-[#2F6BF0] to-[#1E3B75]" },
      { title: "النماذج الأولية", gradient: "from-[#10B981] to-[#065F46]" },
      { title: "مؤشرات الأداء", gradient: "from-[#6366F1] to-[#312E81]" },
      { title: "فيديو الإطلاق", gradient: "from-[#2563EB] to-[#0C1F44]" },
      { title: "وثيقة المتطلبات", gradient: "from-[#1D4ED8] to-[#091936]" },
    ],
    reactions: 128,
    comments: 24,
    shares: 9,
  },
  {
    id: "pdf-p2",
    kind: "company_job" as const,
    teamName: "شركة — نموذج ١",
    teamInitial: "ش",
    authorName: "مسؤول التوظيف",
    authorRole: "إدارة استقطاب الكفاءات",
    timeLabel: "منذ ٥ ساعات · وظيفة جماعية",
    body: "نبحث عن فريق متكامل لبناء تجربة مستخدم ولوحة تحكم حديثة بعقد لمدة ١٢ شهراً مع إمكانية العمل الهجين.",
    jobCard: {
      title: "فريق تطوير ويب · ٣ إلى ٥ أعضاء",
      location: "الرياض · هجين · عقد ١٢ شهراً",
      tags: ["Node", "React", "تجربة مستخدم", "اختبار"],
      salary: "٢٥ – ٣٨ ألف ر.س شهرياً للفريق",
      teamFriendly: true,
    },
    reactions: 94,
    comments: 17,
    shares: 6,
  },
  {
    id: "pdf-p3",
    kind: "university_innovation" as const,
    teamName: "جامعة — نموذج ١",
    teamInitial: "ج",
    authorName: "المشرف الأكاديمي",
    authorRole: "مركز الابتكار الجامعي",
    timeLabel: "أمس · ابتكار جديد",
    body: "نظام الكشف المبكر عن الأعطال: ابتكار طلابي جاهز للتبني، ونبحث عن شركة لتجربته في بيئة تشغيل حقيقية.",
    innovationStage: "جاهز للتبني",
    modelLabel: "النموذج الأولي",
    reactions: 72,
    comments: 8,
    shares: 14,
  },
  {
    id: "pdf-p4",
    kind: "team_cert" as const,
    teamName: "فريق — نموذج ٢",
    teamInitial: "ن",
    authorName: "مصمم واجهات",
    authorRole: "عضو الفريق",
    timeLabel: "قبل يومين · إنجاز",
    body: "أنهينا الشهادة الاحترافية في إدارة المشاريع ضمن برنامج الفريق، ما تعلمناه غيّر طريقة توزيعنا للمهام الأسبوعية.",
    certTitle: "شهادة احترافية — نموذج",
    certSource: "من محاكي الشهادات في المنصة",
    reactions: 56,
    comments: 5,
    shares: 2,
  },
]

export const MOCK_GROUP_JOBS_SIDEBAR = [
  {
    id: 501,
    title: "مطور مواقع",
    company: "شركة كبرى — نموذج ١",
    city: "الرياض",
    badge: "فريق ٣–٥",
    structureMode: "بهيكلة",
    rolesCount: "٣ مناصب",
    accepts: "قبول جماعي",
    acceptsTeam: true,
  },
  {
    id: 502,
    title: "مصمم واجهات",
    company: "شركة — نموذج ٢",
    city: "الرياض",
    badge: "فريق أو فرد",
    structureMode: "بلا هيكلة",
    rolesCount: "٢ منصب",
    accepts: "مرن",
    acceptsTeam: true,
  },
  {
    id: 503,
    title: "مدير محتوى رقمي",
    company: "شركة — نموذج ٣",
    city: "جدة",
    badge: "فرد",
    structureMode: "منصب واحد",
    rolesCount: "١ منصب",
    accepts: "فردي",
    acceptsTeam: false,
  },
  {
    id: 504,
    title: "فريق منتج رقمي",
    company: "شركة كبرى — نموذج ٤",
    city: "الدمام",
    badge: "فريق كامل",
    structureMode: "بهيكلة",
    rolesCount: "٥ مناصب",
    accepts: "قبول جماعي",
    acceptsTeam: true,
  },
]

export const MOCK_MAIL_TEMPLATES = [
  { id: "apply_team", label: "التقدم على وظيفة كفريق", subject: "طلب تقديم كفريق متكامل — فريق فائدة", body: "السادة إدارة التوظيف المحترمين،\n\nيسر فريق فائدة التقدم لوظيفتكم المعلنة بكامل أعضائه الموثقين في المنصة، مرفق لكم ملف الأعمال والتقدير السوقي.\n\nمع التحية،" },
  { id: "confirm_interview", label: "تأكيد موعد مقابلة", subject: "رد على دعوة المقابلة الجماعية", body: "السادة شركة — نموذج ١ المحترمين،\n\nنشكركم على دعوتكم، ويسعدنا تأكيد حضور الفريق للمقابلة الجماعية عبر غرفة المقابلات في المنصة.\n\nمرفق ملف الفريق وأعمالنا المنجزة للاطلاع.\n\nمع خالص التحية،\nفاطمة محمد · فريق فائدة" },
  { id: "recruit_member", label: "طلب استقطاب عضو", subject: "دعوة للانضمام إلى فريق فائدة", body: "مرحباً،\n\nاطلعنا على ملفك وأعمالك المميزة في المنصة، ويسعدنا دعوتك للانضمام معنا ضمن مشاريعنا القادمة.\n\nتحياتنا،" },
  { id: "post_interview", label: "شكر بعد المقابلة", subject: "شكر وتقدير بعد المقابلة المهنية", body: "السادة لجنة المقابلة المحترمين،\n\nنشكركم على وقتكم المثمر خلال جلسة المقابلة، ونتطلع لاستكمال الخطوات القادمة.\n\nمع التحية،" },
  { id: "coop_report", label: "إرسال تقرير للمشرف", subject: "التقرير الأسبوعي للتدريب التعاوني", body: "سعادة المشرف الأكاديمي ومشرف جهة التدريب المحترمين،\n\nأرفق لكم ملخص المهام والساعات المنجزة لهذا الأسبوع.\n\nمع التقدير،" },
]
