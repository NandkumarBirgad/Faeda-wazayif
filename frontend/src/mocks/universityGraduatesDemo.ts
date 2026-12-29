/**
 * Dedicated demo seed for Screen #39 (Graduate Tracking / متابعة الخريجين).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 43 verbatim (12 rows, 4 KPI cards, Arabic-Indic digits).
 */
export interface GraduateTrackerDemoRow {
  id: number
  initial: string
  name: string
  role: string
  major: string
  college: string
  degree: string
  company: string
  sector: string
  hiredDate: string
  batch: string
  durationToHire: string
  status: "في التخصص" | "خارج التخصص" | "يبحث عن عمل"
  timeline: { title: string; date: string }[]
}

export const UNIVERSITY_GRADUATES_DEMO = {
  totalCountDisplay: "١٢,٤٨٠",
  kpis: [
    { label: "يعملون في تخصصهم", value: "٣,٦٤٠", key: "in_field" as const },
    { label: "يعملون خارج التخصص", value: "٩٨٤", key: "out_field" as const },
    { label: "يبحثون عن عمل", value: "١,١٢٠", key: "seeking" as const },
    { label: "شركة موظِّفة", value: "٣١٢", key: "companies" as const },
  ],
  rows: [
    {
      id: 1,
      initial: "أ",
      name: "أحمد العتيبي",
      role: "مطور برمجيات",
      major: "علوم الحاسب",
      college: "كلية علوم الحاسب",
      degree: "بكالوريوس",
      company: "شركة — نموذج ١",
      sector: "التقنية",
      hiredDate: "مارس ٢٠٢٦",
      batch: "٢٠٢٥",
      durationToHire: "٣ أشهر",
      status: "في التخصص",
      timeline: [
        { title: "بدأ العمل مطوراً في شركة — نموذج ١", date: "مارس ٢٠٢٦" },
        { title: "تلقى ٣ عروض استقطاب", date: "يناير ٢٠٢٦" },
        { title: "أكمل برنامج التدريب التعاوني", date: "٢٠٢٥" },
      ],
    },
    {
      id: 2,
      initial: "س",
      name: "سارة القحطاني",
      role: "مهندسة برمجيات أولى",
      major: "هندسة البرمجيات",
      college: "كلية علوم الحاسب",
      degree: "ماجستير",
      company: "شركة — نموذج ٢",
      sector: "المالية",
      hiredDate: "فبراير ٢٠٢٦",
      batch: "٢٠٢٥",
      durationToHire: "شهران",
      status: "في التخصص",
      timeline: [
        { title: "انضمت إلى فريق التطوير المالي", date: "فبراير ٢٠٢٦" },
        { title: "تخرجت بمرتبة الشرف", date: "٢٠٢٥" },
      ],
    },
    {
      id: 3,
      initial: "خ",
      name: "خالد الشمري",
      role: "محاسب",
      major: "المحاسبة",
      college: "كلية إدارة الأعمال",
      degree: "بكالوريوس",
      company: "جهة — نموذج ٦",
      sector: "الحكومي",
      hiredDate: "فبراير ٢٠٢٦",
      batch: "٢٠٢٥",
      durationToHire: "٣ أشهر",
      status: "في التخصص",
      timeline: [
        { title: "باشر العمل محاسباً في جهة — نموذج ٦", date: "فبراير ٢٠٢٦" },
      ],
    },
    {
      id: 4,
      initial: "ل",
      name: "لجين الدوسري",
      role: "منسقة مبيعات",
      major: "التسويق",
      college: "كلية إدارة الأعمال",
      degree: "بكالوريوس",
      company: "شركة — نموذج ٥",
      sector: "التجزئة",
      hiredDate: "يناير ٢٠٢٦",
      batch: "٢٠٢٥",
      durationToHire: "٤ أشهر",
      status: "خارج التخصص",
      timeline: [
        { title: "انتقلت لقسم المبيعات والتشغيل", date: "يناير ٢٠٢٦" },
      ],
    },
    {
      id: 5,
      initial: "م",
      name: "محمد الحربي",
      role: "مهندس مشاريع",
      major: "الهندسة الكهربائية",
      college: "كلية الهندسة",
      degree: "بكالوريوس",
      company: "شركة — نموذج ٣",
      sector: "الاتصالات",
      hiredDate: "يناير ٢٠٢٦",
      batch: "٢٠٢٥",
      durationToHire: "٣ أشهر",
      status: "في التخصص",
      timeline: [
        { title: "انضم إلى إدارة المشاريع الهندسية", date: "يناير ٢٠٢٦" },
      ],
    },
    {
      id: 6,
      initial: "ن",
      name: "نوف الغامدي",
      role: "محللة أعمال",
      major: "إدارة الأعمال",
      college: "كلية إدارة الأعمال",
      degree: "ماجستير",
      company: "شركة — نموذج ٤",
      sector: "الاستشارات",
      hiredDate: "ديسمبر ٢٠٢٥",
      batch: "٢٠٢٥",
      durationToHire: "شهران",
      status: "في التخصص",
      timeline: [
        { title: "انضمت لفريق الاستشارات والتحليل", date: "ديسمبر ٢٠٢٥" },
      ],
    },
    {
      id: 7,
      initial: "ف",
      name: "فهد المطيري",
      role: "أخصائي دعم فني",
      major: "علوم الحاسب",
      college: "كلية علوم الحاسب",
      degree: "دبلوم",
      company: "شركة — نموذج ١",
      sector: "التقنية",
      hiredDate: "ديسمبر ٢٠٢٥",
      batch: "٢٠٢٥",
      durationToHire: "٤ أشهر",
      status: "في التخصص",
      timeline: [
        { title: "بدأ العمل أخصائي دعم فني", date: "ديسمبر ٢٠٢٥" },
      ],
    },
    {
      id: 8,
      initial: "ر",
      name: "ريم السبيعي",
      role: "—",
      major: "علم النفس",
      college: "كلية العلوم الإنسانية",
      degree: "بكالوريوس",
      company: "—",
      sector: "—",
      hiredDate: "—",
      batch: "٢٠٢٥",
      durationToHire: "—",
      status: "يبحث عن عمل",
      timeline: [
        { title: "ملف الخريجة مفعّل في سوق العمل", date: "٢٠٢٥" },
      ],
    },
    {
      id: 9,
      initial: "ع",
      name: "عبدالله الزهراني",
      role: "مسؤول مشتريات",
      major: "إدارة الأعمال",
      college: "كلية إدارة الأعمال",
      degree: "بكالوريوس",
      company: "شركة — نموذج ٣",
      sector: "الاتصالات",
      hiredDate: "نوفمبر ٢٠٢٥",
      batch: "٢٠٢٤",
      durationToHire: "٣ أشهر",
      status: "في التخصص",
      timeline: [
        { title: "باشر العمل في إدارة المشتريات", date: "نوفمبر ٢٠٢٥" },
      ],
    },
    {
      id: 10,
      initial: "هـ",
      name: "هدى البقمي",
      role: "مدققة حسابات",
      major: "المحاسبة",
      college: "كلية إدارة الأعمال",
      degree: "بكالوريوس",
      company: "شركة — نموذج ٢",
      sector: "المالية",
      hiredDate: "نوفمبر ٢٠٢٥",
      batch: "٢٠٢٤",
      durationToHire: "٣ أشهر",
      status: "في التخصص",
      timeline: [
        { title: "انضمت إلى قسم التدقيق والمراجعة", date: "نوفمبر ٢٠٢٥" },
      ],
    },
    {
      id: 11,
      initial: "ي",
      name: "يوسف الرشيد",
      role: "مطور واجهات",
      major: "هندسة البرمجيات",
      college: "كلية علوم الحاسب",
      degree: "بكالوريوس",
      company: "شركة — نموذج ٥",
      sector: "التجزئة",
      hiredDate: "أكتوبر ٢٠٢٥",
      batch: "٢٠٢٤",
      durationToHire: "شهران",
      status: "في التخصص",
      timeline: [
        { title: "بدأ العمل مطوراً للواجهات الأمامية", date: "أكتوبر ٢٠٢٥" },
      ],
    },
    {
      id: 12,
      initial: "ج",
      name: "جود العنزي",
      role: "أخصائية محتوى",
      major: "التسويق",
      college: "كلية إدارة الأعمال",
      degree: "دبلوم",
      company: "شركة — نموذج ٤",
      sector: "الاستشارات",
      hiredDate: "أكتوبر ٢٠٢٥",
      batch: "٢٠٢٤",
      durationToHire: "٤ أشهر",
      status: "في التخصص",
      timeline: [
        { title: "بدأت العمل في صناعة المحتوى", date: "أكتوبر ٢٠٢٥" },
      ],
    },
  ] as GraduateTrackerDemoRow[],
}
