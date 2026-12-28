export interface ProofEducationItem {
  id: string
  degree: string
  university: string
  major: string
  year: string
  verified: boolean
  points: number
}

export interface ProofCareerItem {
  id: string
  company: string
  title: string
  fromYear: string
  toYear: string
  companyTier: string
  roleLevel: string
  verified: boolean
  points: number
}

export interface ProofProjectItem {
  id: string
  name: string
  impact: string
  type: string
  scope: string
  verified: boolean
  points: number
}

export interface ProofIpItem {
  id: string
  title: string
  regNumber: string
  ipType: string
  status: string
  verified: boolean
  points: number
}

export interface ProofAwardItem {
  id: string
  title: string
  level: string
  verified: boolean
  points: number
}

export interface ProofCertItem {
  id: string
  name: string
  code: string
  verified: boolean
  points: number
}

export const MARKET_VALUE_DEMO_EDUCATION: ProofEducationItem[] = [
  {
    id: "edu-1",
    degree: "بكالوريوس",
    university: "[اسم الجامعة]",
    major: "التخصص",
    year: "٢٠٢١",
    verified: true,
    points: 29,
  },
]

export const MARKET_VALUE_DEMO_CAREER: ProofCareerItem[] = [
  {
    id: "car-1",
    company: "شركة — نموذج ١",
    title: "[المسمى الوظيفي]",
    fromYear: "٢٠١٨",
    toYear: "٢٠٢١",
    companyTier: "شركة متوسطة",
    roleLevel: "موظف",
    verified: true,
    points: 44,
  },
  {
    id: "car-2",
    company: "شركة — نموذج ٢",
    title: "[المسمى الوظيفي]",
    fromYear: "٢٠٢٢",
    toYear: "الآن",
    companyTier: "شركة كبرى محلية",
    roleLevel: "أخصائي أول",
    verified: false,
    points: 31,
  },
]

export const MARKET_VALUE_DEMO_PROJECTS: ProofProjectItem[] = [
  {
    id: "proj-1",
    name: "[اسم المشروع]",
    impact: "[وصف الأثر]",
    type: "منتج أطلق للسوق",
    scope: "على مستوى الجهة",
    verified: true,
    points: 11,
  },
]

export const MARKET_VALUE_DEMO_IP: ProofIpItem[] = [
  {
    id: "ip-1",
    title: "[اسم الابتكار]",
    regNumber: "[رقم التسجيل]",
    ipType: "براءة اختراع",
    status: "قيد التسجيل",
    verified: false,
    points: 6,
  },
]

export const MARKET_VALUE_DEMO_CERTS: ProofCertItem[] = [
  {
    id: "cert-pmp",
    name: "PMP",
    code: "PMP",
    verified: true,
    points: 21,
  },
]

export const MARKET_VALUE_CERT_CATALOG = [
  { id: "pmp", label: "PMP", bonusPts: 15, annualK: 15 },
  { id: "cpa", label: "محاسب قانوني", bonusPts: 22, annualK: 30 },
  { id: "cloud", label: "معماري سحابي", bonusPts: 25, annualK: 28 },
  { id: "cissp", label: "CISSP", bonusPts: 25, annualK: 31 },
  { id: "iso", label: "مدقق ISO", bonusPts: 12, annualK: 14 },
]

export const MARKET_VALUE_FACTOR_BREAKDOWN = [
  { key: "base", label: "أساس السوق", annualK: 105, pct: 0 },
  { key: "exp", label: "الخبرة", annualK: 67, pct: 22 },
  { key: "edu", label: "المؤهل العلمي", annualK: 29, pct: 10 },
  { key: "role", label: "المنصب والجهة", annualK: 24, pct: 8 },
  { key: "certs", label: "الشهادات المهنية", annualK: 21, pct: 7 },
  { key: "lead", label: "قيادة الفريق", annualK: 13, pct: 4 },
  { key: "id", label: "توثيق الهوية", annualK: 13, pct: 4 },
  { key: "proj", label: "المشاريع وأثرها", annualK: 11, pct: 4 },
  { key: "lang", label: "اللغات", annualK: 9, pct: 3 },
  { key: "ip", label: "الملكية الفكرية", annualK: 6, pct: 2 },
  { key: "rec", label: "توصيات الشبكة", annualK: 6, pct: 2 },
]

export const MARKET_VALUE_BOOST_OPTIONS = [
  { id: "verify-role2", label: "أرفق إثبات: [المسمى الوظيفي] · شركة — نموذج ٢", deltaK: 18 },
  { id: "upgrade-masters", label: "ارتقِ إلى ماجستير", deltaK: 35 },
  { id: "add-cissp", label: "أضف شهادة CISSP بإثباتها", deltaK: 31 },
  { id: "add-cpa", label: "أضف شهادة محاسب قانوني بإثباتها", deltaK: 30 },
]
