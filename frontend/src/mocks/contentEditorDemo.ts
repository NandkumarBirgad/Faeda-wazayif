/**
 * Separate demo seed for Screen #75 (Content Editor / محرر المحتوى).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 79 verbatim.
 */
export interface ContentBlockDraft {
  id: string
  tag: string
  value: string
  beforeValue: string
}

export const CONTENT_EDITOR_DEMO_BLOCKS: ContentBlockDraft[] = [
  {
    id: "hero-title",
    tag: "العنوان",
    value: "وظائف فائدة: شبكة مهنية تربط الكفاءات بالفرص",
    beforeValue: "منصة توظيف.",
  },
  {
    id: "hero-desc",
    tag: "الوصف",
    value: "كوّن فريقك أو ابنِ ملفك، وتواصل مع الشركات داخل المنصة من أول فكرة حتى المقابلة.",
    beforeValue: "ابحث عن وظيفة وقدّم سيرتك الذاتية.",
  },
  {
    id: "hero-cta",
    tag: "الزر",
    value: "ابدأ الآن",
    beforeValue: "سجّل",
  },
]

export const CONTENT_EDITOR_DEMO_DIFF = {
  before: "منصة توظيف.",
  after: "شبكة مهنية تربط الكفاءات بالفرص.",
}
