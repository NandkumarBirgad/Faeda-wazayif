/**
 * features/admin/pages/AdminInterviewsPage.tsx
 *
 * Super Admin Control Center for conducting, scheduling, and monitoring
 * In-Person and Virtual Interviews across the entire platform.
 */
import { useTranslation } from "@/i18n"
import { StandardizedInterviewHub } from "@/features/interviews/components/StandardizedInterviewHub"
import { CalendarCheck2, MapPin, Video } from "lucide-react"

export function AdminInterviewsPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  return (
    <div className="space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#08162a] via-[#0d2241] to-[#050c18] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
              <CalendarCheck2 className="w-4 h-4" />
              <span>{L("مركز إدارة المقابلات الحضورية والمرئية", "In-Person & Live Interview Command")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
              {L("إدارة وجدولة المقابلات الشخصية عبر الموقع", "Platform Interviews (In-Person & Virtual)")}
            </h1>
            <p className="text-xs text-muted-foreground max-w-2xl">
              {L(
                "جدولة وإدارة المقابلات الحضورية في مقرات الشركات أو مقابلات الفيديو المباشرة على الموقع مع تسجيل التقييمات والحضور.",
                "Schedule and supervise physical in-person interviews with venue details and live on-site video interviews with ratings."
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold">
              <MapPin className="w-3.5 h-3.5" />
              {L("مقابلات حضورية", "In-Person")}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-300 font-bold">
              <Video className="w-3.5 h-3.5" />
              {L("مقابلات فيديو بالموقع", "On-Site Video")}
            </span>
          </div>
        </div>
      </div>

      <StandardizedInterviewHub userRole="admin" allowScheduling={true} />
    </div>
  )
}
