/**
 * Separate demo seed for Screen #11 (Job Seeker Dashboard / لوحة الباحث عن عمل).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 15 verbatim.
 */
export const CANDIDATE_DASHBOARD_DEMO = {
  profile: {
    name: "[اسم العضو]",
    subtitle: "مطورة مواقع · مستوى متقدم",
    completeness: 85,
  },
  kpis: {
    views: "٤٠",
    invites: "٥",
    invitesNewSub: "٢ جديدة",
    applications: "٣",
    interviews: "٢",
  },
  companyInvites: [
    {
      id: "ci-1",
      company: "شركة كبرى — نموذج ١",
      detail: "دعوة لمقابلة: مطور مواقع (مستوى متقدم)",
      hasDecision: true,
    },
    {
      id: "ci-2",
      company: "شركة كبرى — نموذج ٢",
      detail: "عرض للانضمام إلى فريق المنتج",
      hasDecision: false,
    },
  ],
  applications: [
    { role: "مطور مواقع", company: "شركة — نموذج ١", stage: "مقابلة", progress: 75 },
    { role: "مصمم واجهات", company: "شركة — نموذج ٢", stage: "فرز", progress: 45 },
    { role: "مطور واجهات", company: "شركة — نموذج ٣", stage: "عرض", progress: 92 },
  ],
  weeklyViews: [12, 16, 14, 24, 28, 26, 38],
  marketValue: {
    range: "٨,٠٠٠ – ١٢,٠٠٠ ر.س",
    level: "المستوى: متقدم",
    percentile: "أعلى من ٧٢٪ من الباحثين في تخصصك",
    pct: 72,
  },
  recentMail: [
    { id: "m1", avatar: "ش", sender: "مسؤول توظيف — شركة كبرى", preview: "نرغب بتحديد موعد للمقابلة...", isNew: true },
    { id: "m2", avatar: "ع", sender: "فريق التوظيف", preview: "شكراً لتقديمكم، سنوافيكم...", isNew: false },
  ],
  careerSummary: "٨ سنوات خبرة · ٣ ترقيات · ٣ من ٥ أدوار موثّقة",
  careerSteps: [
    { year: "٢٠١٨", role: "متدرب تطوير برمجيات", company: "شركة — نموذج ٣", badge: "بانتظار الرد", verified: false },
    { year: "٢٠١٩", role: "مطور برمجيات", company: "شركة — نموذج ٢", badge: "موثّق", verified: true },
    { year: "٢٠٢١", role: "مطور متقدم", company: "شركة — نموذج ٢", badge: "موثّق · ترقية", verified: true },
    { year: "٢٠٢٣", role: "مطور أول", company: "شركة — نموذج ١", badge: "موثّق رسمياً", verified: true },
    { year: "٢٠٢٦", role: "قائد فريق تقني", company: "شركة — نموذج ١", badge: "بانتظار الرد · ترقية", verified: false },
  ],
}
