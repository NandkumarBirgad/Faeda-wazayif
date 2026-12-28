/**
 * Separate demo seed for Screen #16 (Choose Team Members / اختيار الأعضاء).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 20 verbatim.
 */
export interface CertifiedTalentDemo {
  id: string
  initial: string
  name: string
  title: string
  domain: string
  level: "A+" | "A" | "B"
  city: string
  availability: "now" | "30d"
  marketValue: number
  fit: number
  yearsExp: number
  skills: string[]
  company: string
}

export const CHOOSE_TEAM_MEMBERS_DEMO: CertifiedTalentDemo[] = [
  {
    id: "t1",
    initial: "م",
    name: "[اسم العضو]",
    title: "مدير منتج أول",
    domain: "المنتج",
    level: "A+",
    city: "الرياض · المنطقة الوسطى",
    availability: "now",
    marketValue: 340,
    fit: 96,
    yearsExp: 12,
    skills: ["استراتيجية المنتج", "إدارة أصحاب المصلحة", "OKR"],
    company: "شركة — نموذج ١",
  },
  {
    id: "t2",
    initial: "ه",
    name: "[اسم العضو]",
    title: "مهندس برمجيات رئيسي",
    domain: "الهندسة",
    level: "A+",
    city: "جدة · المنطقة الغربية",
    availability: "30d",
    marketValue: 310,
    fit: 94,
    yearsExp: 10,
    skills: ["معمارية الأنظمة", "الحوسبة السحابية", "Java"],
    company: "شركة — نموذج ٢",
  },
  {
    id: "t3",
    initial: "س",
    name: "[اسم العضو]",
    title: "محلل بيانات أول",
    domain: "البيانات",
    level: "A",
    city: "الرياض · المنطقة الوسطى",
    availability: "now",
    marketValue: 245,
    fit: 88,
    yearsExp: 7,
    skills: ["SQL", "Python", "لوحات القياس"],
    company: "شركة — نموذج ٣",
  },
  {
    id: "t4",
    initial: "ن",
    name: "[اسم العضو]",
    title: "مدير تجربة المستخدم",
    domain: "التصميم",
    level: "A+",
    city: "الخبر · المنطقة الشرقية",
    availability: "30d",
    marketValue: 255,
    fit: 91,
    yearsExp: 9,
    skills: ["بحث المستخدم", "نظم التصميم", "Figma"],
    company: "شركة — نموذج ٤",
  },
  {
    id: "t5",
    initial: "ك",
    name: "[اسم العضو]",
    title: "مدير مشاريع PMP",
    domain: "إدارة المشاريع",
    level: "A",
    city: "الدمام · المنطقة الشرقية",
    availability: "now",
    marketValue: 270,
    fit: 90,
    yearsExp: 11,
    skills: ["PMP", "إدارة المخاطر", "Agile"],
    company: "شركة — نموذج ١",
  },
  {
    id: "t6",
    initial: "ف",
    name: "[اسم العضو]",
    title: "مهندس أمن معلومات",
    domain: "الأمن السيبراني",
    level: "A+",
    city: "الرياض · المنطقة الوسطى",
    availability: "30d",
    marketValue: 325,
    fit: 95,
    yearsExp: 8,
    skills: ["اختبار الاختراق", "ISO 27001", "SOC"],
    company: "جهة — نموذج ٥",
  },
  {
    id: "t7",
    initial: "ر",
    name: "[اسم العضو]",
    title: "مدير مالي",
    domain: "المالية",
    level: "A",
    city: "المدينة المنورة · منطقة المدينة",
    availability: "30d",
    marketValue: 295,
    fit: 91,
    yearsExp: 13,
    skills: ["التخطيط المالي", "التدقيق", "IFRS"],
    company: "شركة — نموذج ٦",
  },
  {
    id: "t8",
    initial: "ل",
    name: "[اسم العضو]",
    title: "مسؤول استقطاب المواهب",
    domain: "الموارد البشرية",
    level: "B",
    city: "أبها · منطقة عسير",
    availability: "now",
    marketValue: 190,
    fit: 86,
    yearsExp: 6,
    skills: ["الاستقطاب التنفيذي", "تقييم الكفاءات", "التوطين"],
    company: "شركة — نموذج ٧",
  },
]
