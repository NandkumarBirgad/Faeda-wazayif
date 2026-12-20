/**
 * DynamicShowcaseSection.tsx
 *
 * Live public showcase section synced directly with the Admin Content & Design CMS
 * (/api/v1/marketing/public-showcase). Any articles or visual designs added/deleted
 * by the Admin appear immediately on the public site.
 */
import { useEffect, useState } from "react"
import { apiClient } from "@/lib/api-client"
import { useTranslation } from "@/i18n"
import { CmsTargetHighlights } from "@/components/shared/CmsTargetHighlights"
import { FileText, Palette, Sparkles, Eye } from "lucide-react"

interface ShowcaseArticle {
  id: number
  title_ar: string
  title_en: string
  category: string
  author: string
  read_time: string
  views: number
}

interface ShowcaseDesign {
  id: number
  title: string
  designer: string
  file_url: string
  usage_tag: string
  dimensions: string
}

export function DynamicShowcaseSection() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [articles, setArticles] = useState<ShowcaseArticle[]>([])
  const [designs, setDesigns] = useState<ShowcaseDesign[]>([])

  useEffect(() => {
    apiClient
      .get<{
        success: boolean
        featured_articles: ShowcaseArticle[]
        featured_designs: ShowcaseDesign[]
      }>("/api/v1/marketing/public-showcase")
      .then((res) => {
        if (res.data?.success) {
          setArticles(res.data.featured_articles || [])
          setDesigns(res.data.featured_designs || [])
        }
      })
      .catch(() => {
        // Silent if offline
      })
  }, [])

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-14" dir={isRTL ? "rtl" : "ltr"}>
      {/* Dedicated Target Group Strategic Icons (Universities, Job Seekers, Companies) */}
      <CmsTargetHighlights
        pageKey="home"
        titleAr="منظومة فائدة لجميع الفئات المستهدفة"
        titleEn="Built for Educational Institutions, Job Seekers & Companies"
        subtitleAr="أيقونات ومسارات مخصصة تخدم الجامعات والباحثين عن عمل والشركات — قابلة للتطوير والتعديل مباشرة من لوحة التحكم"
        subtitleEn="Dedicated pathways connecting universities, career seekers, and employers — customizable from the Admin CMS"
      />

      {(articles.length > 0 || designs.length > 0) && (
      <div className="space-y-10">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-primary/15 border border-primary/30 text-secondary text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            {L("إصدارات وتصاميم المنصة المحدثة", "Live Editorial & Creative Showcase")}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-heading">
            {L("أحدث المقالات والتصاميم المعتمدة", "Latest Articles & Visual Campaigns")}
          </h2>
        </div>

        {designs.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {designs.map((d) => (
              <div
                key={d.id}
                className="rounded-3xl border border-white/10 bg-card/60 overflow-hidden shadow-xl hover:border-primary/40 transition-all"
              >
                <div className="h-44 relative overflow-hidden">
                  <img src={d.file_url} alt={d.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 start-3 px-2.5 py-0.5 rounded-full bg-black/70 text-[10px] font-bold text-white border border-white/10 flex items-center gap-1">
                    <Palette className="w-3 h-3 text-secondary" />
                    {d.usage_tag}
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="text-sm font-bold text-white">{d.title}</h3>
                  <p className="text-xs text-muted-foreground">
                    {d.designer} · <span className="font-mono">{d.dimensions}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {articles.length > 0 && (
          <div className="grid gap-5 md:grid-cols-3">
            {articles.map((a) => (
              <div
                key={a.id}
                className="p-5 rounded-3xl border border-white/10 bg-card/50 space-y-3 hover:border-secondary/40 transition-all"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-secondary font-bold inline-flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    {a.category}
                  </span>
                  <span className="text-muted-foreground font-mono flex items-center gap-1">
                    <Eye className="w-3 h-3" /> {a.views}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white leading-snug">
                  {language === "ar" ? a.title_ar : a.title_en || a.title_ar}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {a.author} · {a.read_time}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
      )}
    </section>
  )
}
