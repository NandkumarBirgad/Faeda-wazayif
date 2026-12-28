/**
 * Separate demo seed for Screen #20 (Team Dashboard / لوحة الفريق).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 24 verbatim.
 */
export const TEAM_DASHBOARD_DEMO = {
  teamName: "فريق فائدة",
  subtitle: "تطوير المواقع · ٣ أعضاء",
  completeness: 90,
  kpis: {
    views: "٦٨",
    invites: "٢",
    applications: "٢",
    interviews: "١",
  },
  hireRequests: [
    { id: "hr-1", initial: "ش", company: "شركة كبرى — نموذج ١", note: "ترغب باستقطاب الفريق كاملاً" },
    { id: "hr-2", initial: "ش", company: "شركة — نموذج ٢", note: "ترغب باثنين من الأعضاء" },
  ],
  applications: [
    { role: "مطور مواقع", company: "شركة — نموذج ١", stage: "مقابلة", members: "٣ من ٣" },
    { role: "مصمم واجهات", company: "شركة — نموذج ٢", stage: "فرز", members: "٢ من ٣" },
  ],
  weeklyTasks: [
    { day: "الأحد", task: "تصميم الصفحة", owner: "مصمم UX" },
    { day: "الثلاثاء", task: "ربط البيانات", owner: "مطور" },
    { day: "الخميس", task: "تسليم", owner: "الفريق" },
  ],
  postsEngagement: [42, 67, 31, 55, 48],
  marketValue: "٢٤,٠٠٠ – ٣٥,٠٠٠ ر.س شهرياً",
  marketSub: "مجموع الأعضاء الثلاثة",
  members: [
    { id: "tm1", initial: "؟", name: "[اسم العضو]", role: "قائدة · مطورة مواقع", status: "متاحة", available: true },
    { id: "tm2", initial: "؟", name: "[عضو]", role: "مطور خلفية", status: "متاح", available: true },
    { id: "tm3", initial: "؟", name: "[عضو]", role: "مصمم تجربة مستخدم", status: "مشغول", available: false },
  ],
}
