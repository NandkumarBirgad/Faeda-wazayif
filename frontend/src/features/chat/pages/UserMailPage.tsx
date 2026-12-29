/**
 * features/chat/pages/UserMailPage.tsx
 *
 * Dedicated Mail Page for Candidate, Company, and University Portals
 * matching PDF Pages 20, 38 (Inbox, Interview Card Actions, Folders & Storage)
 * with link to Page 25 Full Compose Studio (/mail/compose).
 */
import { Link, useLocation } from "react-router-dom"
import { Plus, Mail } from "lucide-react"
import { useTranslation } from "@/i18n"
import { FaedaMailPanel } from "../components/FaedaMailPanel"
import { FaedaButton, FaedaStatusBadge } from "@/components/ui/faeda-system"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function UserMailPage() {
  const { language, isRTL } = useTranslation()
  const location = useLocation()
  const isAr = language === "ar"
  const L = (ar: string, en: string) => (isAr ? ar : en)

  const composePath = location.pathname.startsWith("/company")
    ? "/company/mail/compose"
    : location.pathname.startsWith("/university")
    ? "/university/mail/compose"
    : "/candidate/mail/compose"

  const portalTag = location.pathname.startsWith("/company")
    ? L("بريد فائدة · الشركة", "Faeda Mail · Company")
    : location.pathname.startsWith("/university")
    ? L("بريد فائدة · الجامعة", "Faeda Mail · University")
    : L("بريد فائدة", "Faeda Mail")

  const rolePrefix = location.pathname.startsWith("/company")
    ? "/company"
    : location.pathname.startsWith("/university")
    ? "/university"
    : "/candidate"
  const dashboardTitle = rolePrefix === "/company" ? "لوحة الشركة" : rolePrefix === "/university" ? "لوحة الجامعة" : "لوحتي"

  return (
    <div className="space-y-4 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
              <Mail className="w-6 h-6 text-[var(--faeda-brand-soft)]" />
              <span>{portalTag}</span>
            </h1>
            <FaedaStatusBadge tone="primary">{L("موثق عبر فائدة", "Verified via Faeda")}</FaedaStatusBadge>
          </div>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)]">
            {L(
              "رسائلك المهنية مع الشركات والجامعات وأعضاء فريقك في مكان واحد",
              "Official correspondence with companies, universities, and team members in one workspace."
            )}
          </p>
        </div>

        <Link to={composePath}>
          <FaedaButton size="sm">
            <Plus className="w-4 h-4" />
            <span>{L("رسالة جديدة (استوديو الإرسال)", "Full Compose Studio")}</span>
          </FaedaButton>
        </Link>
      </div>

      <FaedaMailPanel isAr={isAr} />
      <ContinueJourneyStrip
        items={[
          {
            title: "رسالة جديدة",
            description: "إنشاء وإرسال رسالة رسمية مع مرفقات",
            to: composePath,
            accent: "cobalt",
          },
          {
            title: "الدردشة المهنية",
            description: "المحادثات الفورية مع الشركات والفرق",
            to: `${rolePrefix}/chat`,
            accent: "sky",
          },
          {
            title: dashboardTitle,
            description: "العودة إلى لوحة التحكم",
            to: `${rolePrefix}/dashboard`,
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
