import { Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, Users } from "lucide-react"
import { useTranslation } from "@/i18n"

export interface JourneyLink {
  title: string
  description: string
  to: string
  badge?: string
  accent?: "cobalt" | "emerald" | "sky"
}

export function ContinueJourneyStrip({
  items,
  title,
  subtitle,
}: {
  items: JourneyLink[]
  title?: string
  subtitle?: string
}) {
  const { language, isRTL } = useTranslation()
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight
  const headingText =
    title ||
    (language === "ar"
      ? "واصل رحلتك"
      : language === "hi"
      ? "अपनी यात्रा जारी रखें"
      : "Continue Your Journey")
  const subText =
    subtitle ||
    (language === "ar"
      ? "صفحات مرتبطة بما تعمل عليه الآن"
      : language === "hi"
      ? "आपके वर्तमान कार्य से जुड़े संबंधित पृष्ठ"
      : "Related screens connected to what you are working on now")

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      className="pt-4 space-y-3"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-1 w-1 h-5 rounded-full bg-[#2F6BF0] shrink-0" />
        <div>
          <h3 className="text-sm sm:text-base font-extrabold text-white leading-tight">
            {headingText}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#A9BCDC] mt-0.5">{subText}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {items.map((item) => {
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex items-center justify-between gap-3 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 hover:bg-[#0F2652] hover:border-[#2F6BF0] px-4 py-3.5 transition-all duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#1E3B75] bg-[#091936] text-[#8FB4FF] group-hover:border-[#2F6BF0]/70 transition-colors">
                  <Users className="h-4 w-4 text-[#8FB4FF]" />
                </div>
                <div className="min-w-0 text-start">
                  <div className="text-sm font-extrabold text-white group-hover:text-[#D7E3F8] truncate">
                    {item.title}
                  </div>
                  <p className="text-[11px] text-[#A9BCDC] line-clamp-2 mt-0.5 leading-snug">
                    {item.description}
                  </p>
                  {item.badge && (
                    <span className="mt-1.5 inline-block rounded-md border border-[#1E3B75] bg-[#091936] px-2 py-0.5 text-[10px] font-bold text-[#8FB4FF]">
                      {item.badge}
                    </span>
                  )}
                </div>
              </div>
              <ArrowIcon
                className={`h-4 w-4 shrink-0 text-[#8FB4FF] transition-transform ${
                  isRTL ? "group-hover:-translate-x-1" : "group-hover:translate-x-1"
                }`}
              />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
