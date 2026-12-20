import {
  Check,
  Flag,
  Eye,
  Clock,
  CalendarCheck,
  FileCheck2,
  Briefcase,
  Target,
  Award,
  type LucideIcon,
} from "lucide-react"

export interface PurposefulReaction {
  key: string
  insertTagAr: string
  insertTagEn: string
  labelAr: string
  labelEn: string
  colorClass: string
  icon: LucideIcon
}

/**
 * Purposeful professional reactions & status markers for Faeda Career Chat.
 * Replaces casual social/WhatsApp emojis with meaningful hiring & collaboration signals.
 */
export const PURPOSEFUL_CHAT_REACTIONS: PurposefulReaction[] = [
  {
    key: "✅",
    insertTagAr: "[موافق] ",
    insertTagEn: "[Approved] ",
    labelAr: "موافق",
    labelEn: "Approved",
    colorClass: "text-[#8FB4FF]",
    icon: Check,
  },
  {
    key: "🤝",
    insertTagAr: "[مهم] ",
    insertTagEn: "[Important] ",
    labelAr: "مهم",
    labelEn: "Important",
    colorClass: "text-[#8FB4FF]",
    icon: Flag,
  },
  {
    key: "📋",
    insertTagAr: "[يحتاج مراجعة] ",
    insertTagEn: "[Needs Review] ",
    labelAr: "يحتاج مراجعة",
    labelEn: "Needs Review",
    colorClass: "text-[#8FB4FF]",
    icon: Eye,
  },
  {
    key: "⏱️",
    insertTagAr: "[قيد التنفيذ] ",
    insertTagEn: "[In Progress] ",
    labelAr: "قيد التنفيذ",
    labelEn: "In Progress",
    colorClass: "text-[#8FB4FF]",
    icon: Clock,
  },
  {
    key: "📅",
    insertTagAr: "[موعد مقابلة] ",
    insertTagEn: "[Interview Scheduled] ",
    labelAr: "موعد مقابلة",
    labelEn: "Interview",
    colorClass: "text-indigo-300",
    icon: CalendarCheck,
  },
  {
    key: "📄",
    insertTagAr: "[ملف موثق] ",
    insertTagEn: "[Document Verified] ",
    labelAr: "مستند موثق",
    labelEn: "Verified Doc",
    colorClass: "text-teal-300",
    icon: FileCheck2,
  },
  {
    key: "💼",
    insertTagAr: "[عرض وظيفي] ",
    insertTagEn: "[Job Offer] ",
    labelAr: "عرض ومهمة",
    labelEn: "Offer / Role",
    colorClass: "text-blue-300",
    icon: Briefcase,
  },
  {
    key: "🎯",
    insertTagAr: "[مرشح مطابق] ",
    insertTagEn: "[Shortlisted] ",
    labelAr: "مرشح مطابق",
    labelEn: "Shortlisted",
    colorClass: "text-cyan-300",
    icon: Target,
  },
  {
    key: "🏆",
    insertTagAr: "[إنجاز معتمد] ",
    insertTagEn: "[Milestone] ",
    labelAr: "إنجاز معتمد",
    labelEn: "Milestone",
    colorClass: "text-emerald-300",
    icon: Award,
  },
]

const LEGACY_MAP: Record<string, string> = {
  "👍": "✅",
  "❤️": "🤝",
  "👏": "🏆",
  "🔥": "🏆",
  "✨": "🎯",
  "🚀": "🏆",
  "💯": "✅",
  "🎓": "📄",
}

export function resolvePurposefulReaction(key: string): PurposefulReaction {
  const mappedKey = LEGACY_MAP[key] || key
  return (
    PURPOSEFUL_CHAT_REACTIONS.find((r) => r.key === mappedKey) ||
    PURPOSEFUL_CHAT_REACTIONS[0]
  )
}
