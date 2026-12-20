/**
 * Shared Horizontal Work / Diagonal-Hatched Break Timeline (7ص – 5م)
 * Matches PDF Pages 47, 48, and 50.
 */
import { useTranslation } from "@/i18n"

export interface TimelineDayEntry {
  day: string
  dateNum?: string
  start: string
  end: string
  netHours: number | string
  barStartPct?: number
  barWorkPct?: number
  barBreakPct?: number
  barEndWorkPct?: number
}

interface CoopAttendanceTimelineProps {
  days: TimelineDayEntry[]
}

export function CoopAttendanceTimeline({ days }: CoopAttendanceTimelineProps) {
  const { language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  return (
    <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/85 p-4 space-y-2.5">
      <div className="flex items-center justify-between text-[10px] text-[var(--faeda-ink-muted)] px-12 sm:px-14 font-mono">
        <span>٧ ص</span><span>٩ ص</span><span>١١ ص</span><span>١ م</span><span>٣ م</span><span>٥ م</span>
      </div>
      {days.map((d, idx) => {
        const startPct = d.barStartPct ?? (idx === 1 ? 14 : idx === 4 ? 10 : 8)
        const totalPct = Math.min(
          88,
          (d.barWorkPct ?? 34) + (d.barBreakPct ?? 12) + (d.barEndWorkPct ?? (idx === 3 ? 18 : 34))
        )
        return (
          <div key={d.day} className="flex items-center gap-3 text-xs">
            <div className="w-12 text-[11px] font-bold text-[var(--faeda-ink-soft)] shrink-0 text-start">
              <div>{d.day}</div>
              {d.dateNum && <div className="text-[9px] text-[var(--faeda-ink-dim)]">{d.dateNum}</div>}
            </div>
            <div className="flex-1 h-7 rounded-lg bg-[var(--faeda-surface)] border border-[var(--faeda-stroke)]/60 relative overflow-hidden flex items-center px-2">
              <div
                className="h-5 rounded-md overflow-hidden flex items-stretch text-[9px] font-bold text-white"
                style={{ width: `${totalPct}%`, marginInlineStart: `${startPct}%` }}
              >
                <div className="flex-1 bg-[var(--faeda-brand)] flex items-center ps-2 truncate">{d.start}</div>
                <div
                  className="w-10 sm:w-16 shrink-0 border-x border-[#061329]/50"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(135deg, rgba(143,180,255,0.22) 0px, rgba(143,180,255,0.22) 4px, rgba(9,25,54,0.85) 4px, rgba(9,25,54,0.85) 8px)",
                  }}
                  title={L("استراحة", "Break")}
                />
                <div className="flex-1 bg-[var(--faeda-brand)] flex items-center justify-end pe-2 truncate">{d.end}</div>
              </div>
            </div>
            <span className="w-14 text-end text-[11px] font-extrabold text-[var(--faeda-brand-soft)] shrink-0">
              {d.netHours} {L("ساعات", "hrs")}
            </span>
          </div>
        )
      })}
      <div className="flex items-center gap-4 pt-1 px-12 sm:px-14 text-[10px] text-[var(--faeda-ink-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-sm bg-[var(--faeda-brand)] inline-block" />
          <span>{L("فترة العمل", "Work Period")}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3 h-2 rounded-sm inline-block border border-[var(--faeda-stroke)]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(135deg, rgba(143,180,255,0.35) 0px, rgba(143,180,255,0.35) 2px, #091936 2px, #091936 4px)",
            }}
          />
          <span>{L("استراحة", "Break")}</span>
        </span>
      </div>
    </div>
  )
}
