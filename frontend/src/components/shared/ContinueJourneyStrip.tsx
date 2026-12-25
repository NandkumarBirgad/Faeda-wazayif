import { Link } from "react-router-dom"
import { ArrowLeft, Compass, Sparkles } from "lucide-react"

export interface JourneyLink {
  title: string
  description: string
  to: string
  badge?: string
  accent?: "cobalt" | "emerald" | "sky"
}

export function ContinueJourneyStrip({
  items,
  title = "واصل رحلتك",
  subtitle = "صفحات مرتبطة بما تعمل عليه الآن",
}: {
  items: JourneyLink[]
  title?: string
  subtitle?: string
}) {
  return (
    <section
      dir="rtl"
      className="mt-8 rounded-2xl border border-white/10 bg-[#0A1D3D]/70 p-5 backdrop-blur-md"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2F6BF0]/20 text-blue-400">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">{title}</h3>
            <p className="text-xs text-slate-400">{subtitle}</p>
          </div>
        </div>
        <span className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300 sm:inline-flex">
          <Sparkles className="h-3 w-3 text-blue-400" />
          الخطوة التالية المقترحة
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {items.map((item) => {
          const accentClass =
            item.accent === "emerald"
              ? "hover:border-emerald-400/50 hover:bg-emerald-950/30"
              : item.accent === "sky"
                ? "hover:border-sky-400/50 hover:bg-sky-950/30"
                : "hover:border-blue-400/50 hover:bg-blue-950/30"
          const iconClass =
            item.accent === "emerald"
              ? "text-emerald-400"
              : item.accent === "sky"
                ? "text-sky-400"
                : "text-blue-400"

          return (
            <Link
              key={item.to}
              to={item.to}
              className={`group flex flex-col justify-between rounded-xl border border-white/10 bg-[#061329]/80 p-4 transition-all duration-200 ${accentClass}`}
            >
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white group-hover:text-blue-100">
                    {item.title}
                  </span>
                  <ArrowLeft className={`h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-1 ${iconClass}`} />
                </div>
                <p className="text-xs leading-relaxed text-slate-400">{item.description}</p>
              </div>
              {item.badge && (
                <span className="mt-3 inline-block w-fit rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                  {item.badge}
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
