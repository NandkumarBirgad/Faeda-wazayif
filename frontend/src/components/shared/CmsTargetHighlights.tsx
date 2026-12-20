/**
 * components/shared/CmsTargetHighlights.tsx
 *
 * Renders live client-editable CMS blocks (/api/v1/cms/blocks?page_key=...)
 * with dedicated target-group icons (Universities, Job Seekers, Companies)
 * and tidy full-width executive typography.
 */
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { apiClient } from "@/lib/api-client"
import { useTranslation } from "@/i18n"
import { EditableRegion } from "@/components/shared/EditableRegion"
import { useSitePreviewStore } from "@/store/sitePreview.store"
import {
  GraduationCap,
  Briefcase,
  Building2,
  Rocket,
  Award,
  Users,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  Video,
  Target,
  BookOpen,
  ArrowLeft,
  ArrowRight,
  type LucideIcon,
} from "lucide-react"

export const CMS_ICON_MAP: Record<string, LucideIcon> = {
  GraduationCap,
  Briefcase,
  Building2,
  Rocket,
  Award,
  Users,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  Video,
  Target,
  BookOpen,
}

export interface CmsPageBlock {
  id: number
  page_key: string
  section_key: string
  target_group: string
  icon_name: string
  badge_ar: string
  badge_en: string
  title_ar: string
  title_en: string
  body_ar: string
  body_en: string
  cta_text_ar: string
  cta_text_en: string
  cta_link: string
  display_order: number
  is_active: boolean
}

interface CmsTargetHighlightsProps {
  pageKey: "home" | "universities" | "companies" | "jobs" | "about"
  titleAr?: string
  titleEn?: string
  subtitleAr?: string
  subtitleEn?: string
}

export function CmsTargetHighlights({
  pageKey,
  titleAr,
  titleEn,
  subtitleAr,
  subtitleEn,
}: CmsTargetHighlightsProps) {
  const { language, isRTL } = useTranslation()
  const [blocks, setBlocks] = useState<CmsPageBlock[]>([])
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight
  const overrides = useSitePreviewStore((s) => s.overrides)

  useEffect(() => {
    let active = true
    apiClient
      .get<{ success: boolean; blocks: CmsPageBlock[] }>("/api/v1/cms/blocks", {
        params: { page_key: pageKey },
      })
      .then((res) => {
        if (active && res.data?.success && Array.isArray(res.data.blocks)) {
          setBlocks(res.data.blocks.filter((b) => !b.section_key.startsWith("hero_") && !b.section_key.startsWith("cta_")))
        }
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [pageKey, overrides])

  if (blocks.length === 0) return null

  return (
    <section className="my-10 w-full" dir={isRTL ? "rtl" : "ltr"}>
      {(titleAr || titleEn) && (
        <div className="mb-6 max-w-4xl">
          <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white tracking-tight">
            {language === "ar" ? titleAr : titleEn || titleAr}
          </h2>
          {(subtitleAr || subtitleEn) && (
            <p className="text-sm font-medium text-slate-300 mt-1.5 leading-relaxed">
              {language === "ar" ? subtitleAr : subtitleEn || subtitleAr}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {blocks.map((block) => {
          const IconComponent = CMS_ICON_MAP[block.icon_name] || Sparkles
          const badge = language === "ar" ? block.badge_ar : block.badge_en || block.badge_ar
          const title = language === "ar" ? block.title_ar : block.title_en || block.title_ar
          const body = language === "ar" ? block.body_ar : block.body_en || block.body_ar
          const ctaText = language === "ar" ? block.cta_text_ar : block.cta_text_en || block.cta_text_ar

          return (
            <EditableRegion
              key={block.id}
              pageKey={block.page_key}
              sectionKey={block.section_key}
              label={block.title_ar}
              valueAr={block.title_ar}
              valueEn={block.title_en}
              ctaLink={block.cta_link}
            >
              <div
                className="group relative h-full rounded-3xl border border-white/10 bg-gradient-to-b from-[#0F2247]/90 to-[#081628]/95 p-6 shadow-xl hover:border-[#22C7F2]/40 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-4 text-start"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#124BC9]/25 border border-[#22C7F2]/35 flex items-center justify-center text-[#22C7F2] shadow-md group-hover:scale-105 transition-transform">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    {badge && (
                      <span className="px-3 py-1 rounded-full bg-[#124BC9]/20 border border-[#22C7F2]/25 text-[#22C7F2] text-[11px] font-bold">
                        {badge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-extrabold font-heading text-white leading-snug">
                    {title}
                  </h3>

                  {body && (
                    <p className="text-xs sm:text-sm font-medium text-slate-300 leading-relaxed">
                      {body}
                    </p>
                  )}
                </div>

                {ctaText && block.cta_link && (
                  <Link
                    to={block.cta_link}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#22C7F2] hover:text-white transition-colors pt-2 border-t border-white/10"
                  >
                    <span>{ctaText}</span>
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </EditableRegion>
          )
        })}
      </div>
    </section>
  )
}
