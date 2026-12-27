/**
 * mocks/teamMembersDemo.ts
 *
 * Separate demo seed data for Screen #18 — Team Members (/candidate/teams/:id)
 * matching PDF page 22 ("أعضاء الفريق"). Kept out of UI components and never
 * touches or deletes real SQLite records.
 */

export interface TeamMemberSeed {
  id: string
  name: string
  initial: string
  role: string
  isLead?: boolean
  experienceLabel: string
  skills: string[]
  weeklyLoadCount: number
  weeklyLoadLabel: string
  weeklyLoadPct: number
  avatarTone: "lead" | "member"
}

export interface WeeklyTaskSeed {
  id: string
  day: "الأحد" | "الاثنين" | "الثلاثاء" | "الأربعاء" | "الخميس"
  title: string
  assignee: string
}

export const TEAM_DAYS: WeeklyTaskSeed["day"][] = [
  "الأحد",
  "الاثنين",
  "الثلاثاء",
  "الأربعاء",
  "الخميس",
]

export const TEAM_MEMBERS_DEMO_KPIS = {
  membersValue: "٣ من ٨",
  membersSub: "٢ دعوتان بانتظار القبول",
  tasksValue: "١٢",
  tasksSub: "٨ منجزة",
  structureValue: "هرمي",
  structureSub: "قائد وأعضاء",
  availabilityValue: "مرن",
  availabilitySub: "كفريق أو جزء منه",
}

export const TEAM_MEMBERS_DEMO_ROSTER: TeamMemberSeed[] = [
  {
    id: "tm-1",
    name: "[اسم العضو]",
    initial: "ف",
    role: "مطورة مواقع",
    isLead: true,
    experienceLabel: "الخبرة: ٤ سنوات",
    skills: ["واجهات", "React"],
    weeklyLoadCount: 5,
    weeklyLoadLabel: "5 مهام",
    weeklyLoadPct: 86,
    avatarTone: "lead",
  },
  {
    id: "tm-2",
    name: "[اسم العضو]",
    initial: "خ",
    role: "مطور خلفية",
    experienceLabel: "الخبرة: ٣ سنوات",
    skills: ["قواعد البيانات", "واجهات برمجية"],
    weeklyLoadCount: 4,
    weeklyLoadLabel: "4 مهام",
    weeklyLoadPct: 68,
    avatarTone: "member",
  },
  {
    id: "tm-3",
    name: "[اسم العضو]",
    initial: "س",
    role: "مصمم تجربة مستخدم",
    experienceLabel: "الخبرة: ٣ سنوات",
    skills: ["بحث المستخدم", "نماذج أولية"],
    weeklyLoadCount: 3,
    weeklyLoadLabel: "3 مهام",
    weeklyLoadPct: 52,
    avatarTone: "member",
  },
]

export const TEAM_WEEKLY_TASKS_DEMO: WeeklyTaskSeed[] = [
  { id: "wk-1", day: "الأحد", title: "تصميم الصفحة الرئيسية", assignee: "مصمم UX" },
  { id: "wk-2", day: "الأحد", title: "اجتماع الأسبوع", assignee: "الفريق" },
  { id: "wk-3", day: "الاثنين", title: "بناء الواجهة", assignee: "فاطمة" },
  { id: "wk-4", day: "الثلاثاء", title: "ربط قاعدة البيانات", assignee: "مطور الخلفية" },
  { id: "wk-5", day: "الثلاثاء", title: "اختبار النماذج", assignee: "مصمم UX" },
  { id: "wk-6", day: "الأربعاء", title: "مراجعة الجودة", assignee: "فاطمة" },
  { id: "wk-7", day: "الخميس", title: "تسليم وعرض النتيجة", assignee: "الفريق" },
]
