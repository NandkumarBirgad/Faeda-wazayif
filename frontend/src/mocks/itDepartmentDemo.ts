/**
 * Separate demo seed for Screen #72 (IT Department / قسم تقنية المعلومات).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 76 verbatim.
 */
export interface ItKanbanTaskDemo {
  id: string
  column: "requests" | "in_progress" | "completed"
  category: string
  priority: "عالية" | "متوسطة" | "منخفضة"
  title: string
  description: string
  assignee: string
  assigneeInitial: string
  progressLabel: string
  dueLabel: string
}

export const IT_DEPT_DEMO_KPIS = {
  pendingAccess: "٣",
  systemsOnline: "٤ من ٤",
  openTasks: "١١",
  lastBackup: "اليوم",
}

export const IT_DEPT_DEMO_TASKS: ItKanbanTaskDemo[] = [
  {
    id: "it-req-1",
    column: "requests",
    category: "الصلاحيات",
    priority: "عالية",
    title: "طلب صلاحية: تعديل صفحات الموقع",
    description: "من قسم التسويق، يحتاج مراجعة وموافقة.",
    assignee: "مسؤول الصلاحيات",
    assigneeInitial: "م",
    progressLabel: "٠/٣",
    dueLabel: "اليوم",
  },
  {
    id: "it-req-2",
    column: "requests",
    category: "الصلاحيات",
    priority: "متوسطة",
    title: "طلب صلاحية: عرض القيود",
    description: "من قسم المالية والمحاسبة.",
    assignee: "مسؤول الصلاحيات",
    assigneeInitial: "م",
    progressLabel: "٠/٢",
    dueLabel: "غداً",
  },
  {
    id: "it-prog-1",
    column: "in_progress",
    category: "الصلاحيات",
    priority: "متوسطة",
    title: "ضبط أدوار المشرفين",
    description: "تحديد ما يعدّله المشرف وما يعتمده.",
    assignee: "مسؤول الصلاحيات",
    assigneeInitial: "م",
    progressLabel: "٢/٤",
    dueLabel: "٤ أيام",
  },
  {
    id: "it-prog-2",
    column: "in_progress",
    category: "الأنظمة",
    priority: "عالية",
    title: "نسخ احتياطي لبيانات الموقع",
    description: "جدولة نسخة يومية واختبار الاستعادة.",
    assignee: "مسؤول الأنظمة",
    assigneeInitial: "م",
    progressLabel: "٣/٤",
    dueLabel: "٣ أيام",
  },
  {
    id: "it-done-1",
    column: "completed",
    category: "الأمان",
    priority: "منخفضة",
    title: "تدقيق سجل الدخول",
    description: "مراجعة محاولات الدخول غير المعتادة.",
    assignee: "مسؤول الأنظمة",
    assigneeInitial: "م",
    progressLabel: "٣/٣",
    dueLabel: "تم",
  },
]

export const IT_DEPT_SYSTEMS_DEMO = [
  { id: "web", name: "الموقع الإلكتروني", status: "يعمل", uptime: "٩٩.٩٪", latency: "٤٢ مللي ثانية" },
  { id: "mail", name: "بريد فائدة", status: "يعمل", uptime: "٩٩.٨٪", latency: "٦٥ مللي ثانية" },
  { id: "chat", name: "الدردشة والمقابلات", status: "يعمل", uptime: "٩٩.٧٪", latency: "٥٨ مللي ثانية" },
  { id: "db", name: "قاعدة البيانات", status: "يعمل", uptime: "٩٩.٩٩٪", latency: "١٢ مللي ثانية" },
]

export const IT_DEPT_TEAM_DEMO = [
  { id: "perm", name: "مسؤول الصلاحيات", initial: "ص", role: "إدارة الأدوار والموافقات", tone: "teal" as const },
  { id: "sys", name: "مسؤول الأنظمة", initial: "ن", role: "البنية التحتية والنسخ الاحتياطي", tone: "blue" as const },
]
