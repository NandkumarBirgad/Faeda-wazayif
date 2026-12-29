/**
 * Dedicated demo seed for Screen #68 (Control Dashboard / لوحة التحكم).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 72 verbatim (Arabic-Indic digits, placeholder names).
 */
export const ADMIN_DASHBOARD_DEMO = {
  totalUsers: "٥٩٥",
  distribution: [
    { label: "كفاءات", count: "٥٢٢", pct: 88, pctDisplay: "٪٨٨", color: "#2F6BF0" },
    { label: "شركات", count: "٦٣", pct: 11, pctDisplay: "٪١١", color: "#60A5FA" },
    { label: "جامعات", count: "١٠", pct: 2, pctDisplay: "٪٢", color: "#F59E0B" },
  ],
  secondaryStrip: [
    { label: "وظائف مستحدثة هذا الشهر", value: "٦٢", sub: "من ١٨ جهة" },
    { label: "فرق تشكلت", value: "٧", sub: "داخل الشبكة المهنية" },
    { label: "ابتكارات جامعية", value: "٣٧", sub: "١٢ مرتبطة بجهات" },
    { label: "مشاريع في الحاضنات", value: "٢٤", sub: "في ٤ حاضنات" },
  ],
  kpis: [
    {
      label: "إجمالي مجتمع المنصة",
      value: "٥٩٥",
      badge: "+١٢,٨٪ هذا الشهر",
      sub: "٥٢٢ كفاءة · ٦٣ منشأة · ١٠ صروح",
      to: "/admin/users",
    },
    {
      label: "الوظائف النشطة",
      value: "٥٢٨",
      badge: "تفعيل ٪١٠٠",
      sub: "من أصل ٥٢٨ إعلان توظيف مدرج",
      to: "/admin/jobs",
    },
    {
      label: "الشركات المعتمدة والموثقة",
      value: "٩",
      badge: "موثق ٪١٤",
      sub: "٥٤ منشأة بانتظار استكمال التدقيق",
      to: "/admin/companies",
    },
    {
      label: "الجامعات والمراكز الأكاديمية",
      value: "١٠",
      badge: "شراكات نشطة",
      sub: "برامج تدريب تعاوني وبحوث تخرج وتوظيف",
      to: "/admin/users?type=university",
    },
    {
      label: "طلبات بانتظار الاعتماد",
      value: "صفر",
      badge: "محدث ونظيف",
      sub: "لا توجد طلبات معلقة حالياً",
      to: "/admin/approvals",
    },
    {
      label: "البلاغات وتذاكر النزاهة",
      value: "صفر",
      badge: "٠ بلاغ نشط",
      sub: "حماية المنصة من الاحتيال والمخالفات",
      to: "/admin/reports",
    },
  ],
  networkActivity: [
    { label: "منشورات جديدة اليوم", sub: "في الشبكة المهنية", value: "٣٤", key: "posts" as const },
    { label: "طلبات تواصل جديدة", sub: "بين الكفاءات والشركات", value: "١٢٨", key: "connections" as const },
    { label: "فرق أنشئت هذا الأسبوع", sub: "عبر استوديو الفرق", value: "٧", key: "teams" as const },
    { label: "رسائل مؤسسية مرسلة", sub: "من البريد المؤسسي", value: "٤٦", key: "messages" as const },
  ],
  recentSignups: [
    { initial: "ك", name: "[اسم المستخدم]", meta: "الجبيل · كفاءة", status: "موثق", tone: "teal" as const },
    { initial: "ش", name: "[اسم المستخدم]", meta: "الخبر · شركة", status: "قيد التدقيق", tone: "amber" as const },
    { initial: "ج", name: "[اسم المستخدم]", meta: "الأحساء · جامعة", status: "موثق", tone: "teal" as const },
    { initial: "ك", name: "[اسم المستخدم]", meta: "جدة · كفاءة", status: "جديد", tone: "blue" as const },
  ],
}
