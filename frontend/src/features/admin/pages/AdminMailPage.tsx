/**
 * features/admin/pages/AdminMailPage.tsx
 *
 * Dedicated Gmail-Style Official Mail Section for Platform Administration (/admin/mail).
 * Completely separated from WhatsApp-style Live Chat (/admin/chat).
 */
import { useTranslation } from "@/i18n"
import { FaedaMailPanel } from "@/features/chat/components/FaedaMailPanel"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function AdminMailPage() {
  const { language, isRTL } = useTranslation()
  const isAr = language === "ar"
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  return (
    <div className="space-y-4" dir={isRTL ? "rtl" : "ltr"}>
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {L("البريد", "Faeda Mail", "मेल")}
        </h1>
        <p className="text-xs sm:text-sm text-[#A9BCDC] mt-0.5">
          {L(
            "وارد وصادر الشركة بين الأقسام ومع الشركات والجامعات والعملاء — بنظام البريد الكامل (بحث، نجوم، مسودات، وردود متسلسلة)",
            "Official threaded correspondence across departments, companies, universities, and clients"
          )}
        </p>
      </div>

      <FaedaMailPanel isAr={isAr} />
      <ContinueJourneyStrip
        items={[
          {
            title: "قاعة العملاء",
            description: "رسائل جماعية ودليل العملاء",
            to: "/admin/client-hall",
            accent: "cobalt",
          },
          {
            title: "الدردشة الإدارية",
            description: "التواصل الفوري بين أعضاء الإدارة",
            to: "/admin/chat",
            accent: "sky",
          },
          {
            title: "لوحة الإدارة",
            description: "العودة إلى لوحة التحكم الرئيسية",
            to: "/admin/dashboard",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}

