export interface CareerPathRoleItem {
  id: string
  company: string
  cityAndType: string
  title: string
  fromYear: string
  toYear: string
  durationLabel: string
  isPromotion?: boolean
  verificationStatus: "verified_gosi" | "verified_employer" | "pending_employer"
  verificationLabel: string
  description: string
  impactMetric?: string
  skills: string[]
  proofsCount: number
}

export interface CareerChainNode {
  id: string
  year: string
  title: string
}

export const CAREER_PATH_CHAIN_DEMO: CareerChainNode[] = [
  { id: "c1", year: "٢٠١٨", title: "متدرب تطوير برمجيات" },
  { id: "c2", year: "٢٠١٩", title: "مطور برمجيات" },
  { id: "c3", year: "٢٠٢١", title: "مطور برمجيات متقدم" },
  { id: "c4", year: "٢٠٢٣", title: "مطور برمجيات أول" },
  { id: "c5", year: "٢٠٢٦", title: "قائد فريق تقني" },
]

export const CAREER_PATH_ROLES_DEMO: CareerPathRoleItem[] = [
  {
    id: "role-1",
    company: "شركة — نموذج ١",
    cityAndType: "الرياض · دوام كامل",
    title: "قائد فريق تقني",
    fromYear: "٢٠٢٦",
    toYear: "الآن",
    durationLabel: "أقل من سنة",
    isPromotion: true,
    verificationStatus: "pending_employer",
    verificationLabel: "بانتظار جهة العمل",
    description: "قيادة فريق من ٦ مطورين وتخطيط الإصدارات.",
    impactMetric: "قيادة فريق تطوير — ٦ مطورين",
    skills: ["قيادة الفريق", "التخطيط"],
    proofsCount: 1,
  },
  {
    id: "role-2",
    company: "شركة — نموذج ١",
    cityAndType: "الرياض · دوام كامل",
    title: "مطور برمجيات أول",
    fromYear: "٢٠٢٣",
    toYear: "٢٠٢٥",
    durationLabel: "سنتان",
    isPromotion: false,
    verificationStatus: "verified_gosi",
    verificationLabel: "موثّقة رسمياً عبر التأمينات",
    description: "قيادة تطوير منصة الخدمات الرقمية للعملاء.",
    impactMetric: "خفض زمن الاستجابة للخدمات — ٤٠٪",
    skills: ["Node.js", "AWS"],
    proofsCount: 2,
  },
  {
    id: "role-3",
    company: "شركة — نموذج ٢",
    cityAndType: "جدة · دوام كامل",
    title: "مطور برمجيات متقدم",
    fromYear: "٢٠٢١",
    toYear: "٢٠٢٣",
    durationLabel: "سنة",
    isPromotion: true,
    verificationStatus: "verified_employer",
    verificationLabel: "موثّقة من جهة العمل",
    description: "تطوير خدمات لأنظمة إدارة العملاء.",
    impactMetric: "تسليم مشاريع في موعدها — ١٢ مشروعاً",
    skills: ["React", "SQL"],
    proofsCount: 2,
  },
  {
    id: "role-4",
    company: "شركة — نموذج ٢",
    cityAndType: "جدة · دوام كامل",
    title: "مطور برمجيات",
    fromYear: "٢٠١٩",
    toYear: "٢٠٢٠",
    durationLabel: "سنة",
    isPromotion: false,
    verificationStatus: "verified_employer",
    verificationLabel: "موثّقة من جهة العمل",
    description: "تطوير واجهات لأنظمة العملاء.",
    skills: ["React"],
    proofsCount: 1,
  },
  {
    id: "role-5",
    company: "شركة — نموذج ٣",
    cityAndType: "الرياض · تدريب تعاوني",
    title: "متدرب تطوير برمجيات",
    fromYear: "٢٠١٨",
    toYear: "٢٠١٨",
    durationLabel: "أقل من سنة",
    isPromotion: false,
    verificationStatus: "pending_employer",
    verificationLabel: "بانتظار جهة العمل",
    description: "تدريب تعاوني ضمن برنامج الجامعة.",
    skills: ["Python"],
    proofsCount: 0,
  },
]

export const CAREER_NEXT_ROLE_DEMO = {
  roleName: "مدير هندسة",
  readinessPct: 68,
  requirements: [
    { label: "قيادة الفريق", status: "متوفرة", available: true },
    { label: "البنية السحابية", status: "متوفرة", available: true },
    { label: "إدارة الميزانيات", status: "مطلوبة في ٦٨٪ من الإعلانات", available: false },
  ],
}
