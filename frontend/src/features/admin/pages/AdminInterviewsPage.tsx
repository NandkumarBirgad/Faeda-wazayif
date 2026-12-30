/**
 * features/admin/pages/AdminInterviewsPage.tsx
 *
 * Super Admin Control Center for conducting, scheduling, and monitoring
 * In-Person and Virtual Interviews across the entire platform.
 */
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { StandardizedInterviewHub } from "@/features/interviews/components/StandardizedInterviewHub"
import { CalendarCheck2, MapPin, Video } from "lucide-react"

export function AdminInterviewsPage() {
  const { isRTL, tl } = useTrilingual()

  return (
    <div className="space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-xs font-bold">
            <CalendarCheck2 className="w-3.5 h-3.5 text-[#2F6BF0]" />
            <span>{tl("مركز إدارة المقابلات الحضورية والمرئية", "In-Person & Live Interview Command", "व्यक्तिगत और लाइव साक्षात्कार केंद्र")}</span>
          </div>
          <p className="text-xs text-[#A9BCDC]">
            {tl(
              "جدولة وإدارة المقابلات الحضورية ومقابلات الفيديو المباشرة مع التقييم المباشر والمحضر الرسمي.",
              "Supervise on-site video & in-person interviews with live committee evaluation and minutes.",
              "लाइव समिति मूल्यांकन और आधिकारिक विवरण के साथ ऑन-साइट वीडियो और व्यक्तिगत साक्षात्कार प्रबंधित करें।"
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] font-bold">
            <MapPin className="w-3.5 h-3.5 text-[#8FB4FF]" />
            {tl("مقابلات حضورية", "In-Person", "व्यक्तिगत")}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] font-bold">
            <Video className="w-3.5 h-3.5" />
            {tl("مقابلات فيديو بالموقع", "On-Site Video", "ऑन-साइट वीडियो")}
          </span>
        </div>
      </div>

      <StandardizedInterviewHub userRole="admin" allowScheduling={true} />
    </div>
  )
}
