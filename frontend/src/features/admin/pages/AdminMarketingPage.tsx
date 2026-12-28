/**
 * features/admin/pages/AdminMarketingPage.tsx
 *
 * Marketing Operations & Creative Assets Governance Center.
 * Organizes:
 * 1. Content Writing (Drafting blogs, articles, employer announcements)
 * 2. Design Assets Hub (Creative repository, banners, branding)
 * 3. Advertising Campaigns (Paid ad tracking, budgets & ROI)
 * Elevated with luxury dark-navy aesthetics, luminous telemetry, and rich creative previews.
 */
import { useState, useEffect, useRef } from "react"
import { useSearchParams, Link } from "react-router-dom"
import { apiClient } from "@/lib/api-client"
import { motion } from "framer-motion"
import { useTranslation } from "@/i18n"
import {
  FileText,
  Palette,
  Megaphone,
  Plus,
  Users,
  Eye,
  Download,
  TrendingUp,
  Sparkles,
  Copy,
  X,
  Target,
  Upload,
  Rocket,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Trash2,
  Pencil,
  LayoutTemplate,
  EyeOff,
} from "lucide-react"
import { CMS_ICON_MAP } from "@/components/shared/CmsTargetHighlights"
import { MarketingDesignStudioPanel } from "../components/MarketingDesignStudioPanel"
import { AdminContentEditorPage } from "./AdminContentEditorPage"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface SitePageBlockItem {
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
  updated_by?: string
  updated_at?: string
}

interface ContentArticle {
  id: number
  title_ar: string
  title_en: string
  author: string
  category: string
  status: "published" | "draft" | "review"
  views: number
  read_time: string
  updated_at: string
}

interface DesignAsset {
  id: number
  title: string
  designer: string
  dimensions: string
  format: string
  file_url: string
  usage_tag: string
  downloads_count: number
  created_at: string
}

interface AdCampaign {
  id: number
  name: string
  platform: string
  platform_key: "linkedin" | "google" | "x" | "meta"
  budget_sar: number
  spent_sar: number
  impressions: number
  clicks: number
  ctr: string
  status: "active" | "planned" | "completed"
  roi: string
}

const DEFAULT_ARTICLES: ContentArticle[] = [
  {
    id: 1,
    title_ar: "دليل التوظيف في واحة الأحساء: كيف تجذب الكفاءات التقنية الصاعدة وتستبقيها؟",
    title_en: "Employer Guide: Attracting Tech Talent in Al-Ahsa Innovation Oasis",
    author: "أحمد بن عبد الله",
    category: "أدلة أصحاب الأعمال",
    status: "published",
    views: 1420,
    read_time: "5 دقائق",
    updated_at: "2026-10-20",
  },
  {
    id: 2,
    title_ar: "أهم المهارات المطلوبة في خريجي التدريب التعاوني لعام 2026 وفق معايير NCAAA",
    title_en: "Top In-Demand Skills for Co-op Graduates in 2026",
    author: "سارة المنصور",
    category: "إرشاد مهني وأكاديمي",
    status: "published",
    views: 890,
    read_time: "4 دقائق",
    updated_at: "2026-10-23",
  },
  {
    id: 3,
    title_ar: "قصة نجاح حاضنة منشآت جامعة الملك فيصل: من مشروع تخرج إلى تمويل 2.6 مليون",
    title_en: "Success Story: From Graduation Project to SAR 2.6M Funding",
    author: "د. طارق العيسى",
    category: "قصص نجاح وابتكار",
    status: "draft",
    views: 310,
    read_time: "6 دقائق",
    updated_at: "2026-10-24",
  },
]

const DEFAULT_DESIGNS: DesignAsset[] = [
  {
    id: 1,
    title: "بانر إطلاق حاضنة الأعمال والشركات المتخرجة والشركات الشريكة",
    designer: "منى الشمري (مصممة واجهات)",
    dimensions: "1920x1080 px",
    format: "PNG / WebP",
    file_url: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80",
    usage_tag: "حملات لينكد إن وجوجل",
    downloads_count: 58,
    created_at: "2026-10-18",
  },
  {
    id: 2,
    title: "مجموعة أيقونات ورموز القطاعات التنموية (Vision 2030 Icons)",
    designer: "فهد العتيبي (مصمم هويات)",
    dimensions: "Vector SVG",
    format: "SVG / AI",
    file_url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80",
    usage_tag: "واجهات الموقع والتقارير",
    downloads_count: 142,
    created_at: "2026-10-15",
  },
  {
    id: 3,
    title: "دليل الهوية البصرية للشركات المحتضنة (Brand Guidelines & Social Kit)",
    designer: "نورة القحطاني (مصممة جرافيك)",
    dimensions: "PDF / Figma",
    format: "Figma / PDF",
    file_url: "https://images.unsplash.com/photo-1542744094-3a3172720a63?w=800&auto=format&fit=crop&q=80",
    usage_tag: "قوالب السوشيال ميديا",
    downloads_count: 94,
    created_at: "2026-10-10",
  },
]

const DEFAULT_CAMPAIGNS: AdCampaign[] = [
  {
    id: 1,
    name: "حملة استقطاب الشركات الشريكة المستهدفة (مستهدف 30 شركة)",
    platform: "LinkedIn Ads + X Pro",
    platform_key: "linkedin",
    budget_sar: 15000,
    spent_sar: 11200,
    impressions: 89400,
    clicks: 3420,
    ctr: "3.82%",
    status: "active",
    roi: "3.8x",
  },
  {
    id: 2,
    name: "حملة استقطاب الكوادر الوطنية لبرنامج التدريب التعاوني المرموق",
    platform: "Google Search + Instagram Ads",
    platform_key: "google",
    budget_sar: 8000,
    spent_sar: 7850,
    impressions: 124000,
    clicks: 8190,
    ctr: "6.60%",
    status: "active",
    roi: "4.5x",
  },
  {
    id: 3,
    name: "حملة الترويج لخدمة باقة المنشآت الناشئة (Starter Plan Q4)",
    platform: "Meta Ads (Facebook & IG)",
    platform_key: "meta",
    budget_sar: 5000,
    spent_sar: 2100,
    impressions: 45000,
    clicks: 1850,
    ctr: "4.11%",
    status: "active",
    roi: "3.2x",
  },
]

export function AdminMarketingPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? (hi || en) : en

  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState<"studio" | "content" | "design" | "ads" | "cms">(() =>
    searchParams.get("tab") === "content" ? "content" : "studio"
  )

  useEffect(() => {
    const t = searchParams.get("tab")
    if (t === "content" || t === "design" || t === "ads" || t === "cms" || t === "studio") {
      setActiveTab(t)
    } else {
      setActiveTab("studio")
    }
  }, [searchParams])
  const [articles, setArticles] = useState<ContentArticle[]>(DEFAULT_ARTICLES)
  const [designs, setDesigns] = useState<DesignAsset[]>(DEFAULT_DESIGNS)
  const [campaigns] = useState<AdCampaign[]>(DEFAULT_CAMPAIGNS)
  const [cmsBlocks, setCmsBlocks] = useState<SitePageBlockItem[]>([])
  const [cmsPageFilter, setCmsPageFilter] = useState<string>("all")
  const [isCmsModalOpen, setIsCmsModalOpen] = useState(false)
  const [editingCmsId, setEditingCmsId] = useState<number | null>(null)
  const [isSavingCms, setIsSavingCms] = useState(false)
  const [cmsForm, setCmsForm] = useState({
    page_key: "universities",
    target_group: "universities",
    icon_name: "GraduationCap",
    badge_ar: "",
    badge_en: "",
    title_ar: "",
    title_en: "",
    body_ar: "",
    body_en: "",
    cta_text_ar: "",
    cta_text_en: "",
    cta_link: "/universities",
    display_order: 1,
    is_active: true,
  })
  const [isDesignModalOpen, setIsDesignModalOpen] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [designForm, setDesignForm] = useState({
    title: "",
    designer: "فريق التصميم والتسويق",
    dimensions: "1920x1080 px",
    format: "PNG / WebP",
    file_url: "",
    usage_tag: "واجهات الموقع والحملات",
    target_site: "both",
  })

  // Load live marketing data from backend
  useEffect(() => {
    const fetchBackendData = async () => {
      try {
        const [resArticles, resDesigns, resCms] = await Promise.all([
          apiClient.get<{ success: boolean; articles: ContentArticle[] }>("/api/v1/marketing/articles"),
          apiClient.get<{ success: boolean; designs: DesignAsset[] }>("/api/v1/marketing/designs"),
          apiClient.get<{ success: boolean; blocks: SitePageBlockItem[] }>("/api/v1/cms/blocks?include_inactive=true"),
        ])
        if (resArticles.data?.success && resArticles.data.articles.length > 0) {
          setArticles(resArticles.data.articles)
        }
        if (resDesigns.data?.success && resDesigns.data.designs.length > 0) {
          setDesigns(resDesigns.data.designs)
        }
        if (resCms.data?.success && Array.isArray(resCms.data.blocks)) {
          setCmsBlocks(resCms.data.blocks)
        }
      } catch {
        // Fallback to defaults
      }
    }
    fetchBackendData()
  }, [])

  // Draft/Edit article & design modals
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false)
  const [editingArticleId, setEditingArticleId] = useState<number | null>(null)
  const [editingDesignId, setEditingDesignId] = useState<number | null>(null)
  const [articleForm, setArticleForm] = useState({
    title_ar: "",
    title_en: "",
    content_ar: "",
    category: "أدلة أصحاب الأعمال",
    author: "أحمد بن عبد الله (محرر محتوى)",
    read_time: "5 دقائق",
  })

  const openEditArticle = (art: ContentArticle & { content_ar?: string }) => {
    setEditingArticleId(art.id)
    setArticleForm({
      title_ar: art.title_ar || "",
      title_en: art.title_en || "",
      content_ar: art.content_ar || "",
      category: art.category || "أدلة أصحاب الأعمال",
      author: art.author || "Admin",
      read_time: art.read_time || "5 دقائق",
    })
    setIsArticleModalOpen(true)
  }

  const openEditDesign = (des: DesignAsset) => {
    setEditingDesignId(des.id)
    setDesignForm({
      title: des.title || "",
      designer: des.designer || "فريق التصميم والتسويق",
      dimensions: des.dimensions || "1920x1080 px",
      format: des.format || "PNG / WebP",
      file_url: des.file_url || "",
      usage_tag: des.usage_tag || "واجهات الموقع والحملات",
      target_site: "both",
    })
    setIsDesignModalOpen(true)
  }

  const openNewCmsModal = () => {
    setEditingCmsId(null)
    setCmsForm({
      page_key: cmsPageFilter !== "all" ? cmsPageFilter : "universities",
      target_group: cmsPageFilter === "companies" ? "companies" : cmsPageFilter === "jobs" ? "job_seekers" : "universities",
      icon_name: cmsPageFilter === "companies" ? "Building2" : cmsPageFilter === "jobs" ? "Briefcase" : "GraduationCap",
      badge_ar: "",
      badge_en: "",
      title_ar: "",
      title_en: "",
      body_ar: "",
      body_en: "",
      cta_text_ar: "",
      cta_text_en: "",
      cta_link: cmsPageFilter === "companies" ? "/companies" : cmsPageFilter === "jobs" ? "/jobs" : "/universities",
      display_order: cmsBlocks.length + 1,
      is_active: true,
    })
    setIsCmsModalOpen(true)
  }

  const openEditCmsBlock = (block: SitePageBlockItem) => {
    setEditingCmsId(block.id)
    setCmsForm({
      page_key: block.page_key,
      target_group: block.target_group,
      icon_name: block.icon_name,
      badge_ar: block.badge_ar,
      badge_en: block.badge_en,
      title_ar: block.title_ar,
      title_en: block.title_en,
      body_ar: block.body_ar,
      body_en: block.body_en,
      cta_text_ar: block.cta_text_ar,
      cta_text_en: block.cta_text_en,
      cta_link: block.cta_link,
      display_order: block.display_order,
      is_active: block.is_active,
    })
    setIsCmsModalOpen(true)
  }

  const handleSaveCmsBlock = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cmsForm.title_ar.trim() && !cmsForm.title_en.trim()) {
      toast.error(L("أدخل عنوان القسم أولاً", "Please enter a section title"))
      return
    }
    setIsSavingCms(true)
    try {
      if (editingCmsId !== null) {
        const res = await apiClient.put<{ success: boolean; block: SitePageBlockItem }>(
          `/api/v1/cms/blocks/${editingCmsId}`,
          cmsForm
        )
        if (res.data?.success && res.data.block) {
          setCmsBlocks((prev) => prev.map((b) => (b.id === editingCmsId ? res.data.block : b)))
          toast.success(L("تم تحديث قسم الموقع بنجاح!", "Site section updated cleanly!"))
        }
      } else {
        const res = await apiClient.post<{ success: boolean; block: SitePageBlockItem }>(
          "/api/v1/cms/blocks",
          cmsForm
        )
        if (res.data?.success && res.data.block) {
          setCmsBlocks((prev) => [...prev, res.data.block])
          toast.success(L("تمت إضافة القسم الجديد للموقع بنجاح!", "New site section added live!"))
        }
      }
      setIsCmsModalOpen(false)
    } catch {
      toast.error(L("تعذر حفظ التعديلات (تأكد من الصلاحيات)", "Could not save changes"))
    } finally {
      setIsSavingCms(false)
    }
  }

  const handleToggleCmsActive = async (block: SitePageBlockItem) => {
    try {
      const res = await apiClient.put<{ success: boolean; block: SitePageBlockItem }>(
        `/api/v1/cms/blocks/${block.id}`,
        { is_active: !block.is_active }
      )
      if (res.data?.success && res.data.block) {
        setCmsBlocks((prev) => prev.map((b) => (b.id === block.id ? res.data.block : b)))
        toast.success(
          res.data.block.is_active
            ? L("تم إظهار القسم على الموقع", "Section published on site")
            : L("تم إخفاء القسم مؤقتاً", "Section hidden from public site")
        )
      }
    } catch {
      toast.error(L("تعذر تغيير الحالة", "Could not toggle visibility"))
    }
  }

  const handleDeleteCmsBlock = async (blockId: number) => {
    try {
      await apiClient.delete(`/api/v1/cms/blocks/${blockId}`)
      setCmsBlocks((prev) => prev.filter((b) => b.id !== blockId))
      toast.success(L("تم حذف القسم", "Section deleted"))
    } catch {
      toast.error(L("تعذر الحذف", "Delete failed"))
    }
  }

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!articleForm.title_ar.trim()) return

    try {
      if (editingArticleId !== null) {
        const res = await apiClient.put<{ success: boolean; article: ContentArticle }>(
          `/api/v1/marketing/articles/${editingArticleId}`,
          {
            title_ar: articleForm.title_ar,
            title_en: articleForm.title_en || articleForm.title_ar,
            content_ar: articleForm.content_ar,
            category: articleForm.category,
            read_time: articleForm.read_time,
          }
        )
        if (res.data?.success && res.data.article) {
          setArticles((prev) => prev.map((a) => (a.id === editingArticleId ? res.data.article : a)))
          toast.success(L("تم تعديل المقال بنجاح!", "Article updated on live site!"))
        }
      } else {
        const res = await apiClient.post<{ success: boolean; article: ContentArticle }>("/api/v1/marketing/articles", {
          title_ar: articleForm.title_ar,
          title_en: articleForm.title_en || articleForm.title_ar,
          content_ar: articleForm.content_ar,
          category: articleForm.category,
          author: articleForm.author,
          read_time: articleForm.read_time,
          status: "published",
        })

        if (res.data?.success && res.data.article) {
          setArticles((prev) => [res.data.article, ...prev])
          toast.success(L("تم حفظ المقال ونشره في الموقع مباشرة!", "Article saved to database & published!"))
        }
      }
    } catch {
      const localArticle: ContentArticle = {
        id: editingArticleId || Date.now(),
        title_ar: articleForm.title_ar,
        title_en: articleForm.title_en,
        author: articleForm.author,
        category: articleForm.category,
        status: "published",
        views: 0,
        read_time: articleForm.read_time,
        updated_at: new Date().toISOString().split("T")[0],
      }
      if (editingArticleId !== null) {
        setArticles((prev) => prev.map((a) => (a.id === editingArticleId ? localArticle : a)))
      } else {
        setArticles((prev) => [localArticle, ...prev])
      }
      toast.success(L("تم حفظ التغييرات!", "Changes saved!"))
    }

    setIsArticleModalOpen(false)
    setEditingArticleId(null)
    setArticleForm({
      title_ar: "",
      title_en: "",
      content_ar: "",
      category: "أدلة أصحاب الأعمال",
      author: "أحمد بن عبد الله (محرر محتوى)",
      read_time: "5 دقائق",
    })
  }

  const handleCreateDesign = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!designForm.title.trim()) {
      toast.error(L("يرجى إدخال عنوان التصميم", "Please enter design title"))
      return
    }

    try {
      setIsUploading(true)
      let finalFileUrl = designForm.file_url

      if (selectedFile) {
        const formData = new FormData()
        formData.append("file", selectedFile)
        const uploadRes = await apiClient.post<{ success: boolean; file_url: string }>("/api/v1/marketing/upload-asset", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
        if (uploadRes.data?.success) {
          finalFileUrl = uploadRes.data.file_url
        }
      }

      if (!finalFileUrl) {
        finalFileUrl = "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80"
      }

      if (editingDesignId !== null) {
        const res = await apiClient.put<{ success: boolean; design: DesignAsset }>(
          `/api/v1/marketing/designs/${editingDesignId}`,
          {
            title: designForm.title,
            designer: designForm.designer,
            dimensions: designForm.dimensions,
            format: designForm.format,
            file_url: finalFileUrl,
            usage_tag: designForm.usage_tag,
            target_site: designForm.target_site,
          }
        )
        if (res.data?.success && res.data.design) {
          setDesigns((prev) => prev.map((d) => (d.id === editingDesignId ? res.data.design : d)))
          toast.success(L("تم تعديل التصميم بنجاح!", "Design asset updated!"))
        }
      } else {
        const res = await apiClient.post<{ success: boolean; design: DesignAsset }>("/api/v1/marketing/designs", {
          title: designForm.title,
          designer: designForm.designer,
          dimensions: designForm.dimensions,
          format: designForm.format,
          file_url: finalFileUrl,
          usage_tag: designForm.usage_tag,
          target_site: designForm.target_site,
        })

        if (res.data?.success && res.data.design) {
          setDesigns((prev) => [res.data.design, ...prev])
          toast.success(L("تم حفظ التصميم ورفعه بنجاح للموقع!", "Design asset uploaded and published!"))
        }
      }
    } catch {
      const fallbackDesign: DesignAsset = {
        id: editingDesignId || Date.now(),
        title: designForm.title,
        designer: designForm.designer,
        dimensions: designForm.dimensions,
        format: designForm.format,
        file_url: designForm.file_url || "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80",
        usage_tag: designForm.usage_tag,
        downloads_count: 0,
        created_at: new Date().toISOString().split("T")[0],
      }
      if (editingDesignId !== null) {
        setDesigns((prev) => prev.map((d) => (d.id === editingDesignId ? fallbackDesign : d)))
      } else {
        setDesigns((prev) => [fallbackDesign, ...prev])
      }
      toast.success(L("تم حفظ التصميم بنجاح!", "Design saved successfully!"))
    } finally {
      setIsUploading(false)
      setIsDesignModalOpen(false)
      setEditingDesignId(null)
      setSelectedFile(null)
      setDesignForm({
        title: "",
        designer: "فريق التصميم والتسويق",
        dimensions: "1920x1080 px",
        format: "PNG / WebP",
        file_url: "",
        usage_tag: "واجهات الموقع والحملات",
        target_site: "both",
      })
    }
  }

  const handleDeleteArticle = async (id: number) => {
    if (!window.confirm(L("هل تريد حذف هذا المقال نهائياً؟", "Permanently delete this article?"))) return
    try {
      await apiClient.delete(`/api/v1/marketing/articles/${id}`)
      setArticles((prev) => prev.filter((a) => a.id !== id))
      toast.success(L("تم حذف المقال بنجاح!", "Article deleted from site!"))
    } catch {
      setArticles((prev) => prev.filter((a) => a.id !== id))
      toast.success(L("تم إزالة المقال!", "Article removed!"))
    }
  }

  const handleToggleArticleStatus = async (art: ContentArticle) => {
    const nextStatus = art.status === "published" ? "draft" : "published"
    try {
      await apiClient.put(`/api/v1/marketing/articles/${art.id}`, { status: nextStatus })
      setArticles((prev) => prev.map((a) => (a.id === art.id ? { ...a, status: nextStatus } : a)))
      toast.success(L("تم تحديث حالة النشر!", "Publish status updated!"))
    } catch {
      toast.error(L("تعذر التحديث", "Failed to update article"))
    }
  }

  const handleDeleteDesign = async (id: number) => {
    if (!window.confirm(L("هل تريد حذف هذا التصميم نهائياً؟", "Permanently delete this design?"))) return
    try {
      await apiClient.delete(`/api/v1/marketing/designs/${id}`)
      setDesigns((prev) => prev.filter((d) => d.id !== id))
      toast.success(L("تم حذف التصميم من الموقع!", "Design deleted successfully!"))
    } catch {
      setDesigns((prev) => prev.filter((d) => d.id !== id))
      toast.success(L("تم إزالة التصميم!", "Design removed!"))
    }
  }

  const handleCopyLink = (title: string) => {
    navigator.clipboard.writeText(window.location.href)
    toast.success(L(`تم نسخ رابط "${title}" إلى الحافظة!`, "Link copied to clipboard!"))
  }

  // Aggregate stats
  const totalImpressions = campaigns.reduce((acc, c) => acc + c.impressions, 0)
  const totalBudget = campaigns.reduce((acc, c) => acc + c.budget_sar, 0)
  const totalDownloads = designs.reduce((acc, d) => acc + d.downloads_count, 0)

  const isDedicatedContentEditor = searchParams.get("tab") === "content"
  if (isDedicatedContentEditor) {
    return <AdminContentEditorPage />
  }

  return (
    <div className="space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      {activeTab === "studio" ? (
        /* Clean PDF Page 11 Header (Studio starts directly above the fold) */
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#A9BCDC] mb-1">{L("الأقسام / التسويق · استوديو التصميم", "Departments / Marketing · Design Studio")}</div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">{L("استوديو التسويق", "Marketing Design Studio")}</h1>
            <p className="text-xs sm:text-sm text-[#A9BCDC]">
              {L("ينزل المصمم التصميم هنا مباشرة، ويراجعه الفريق ويعتمده قبل نشره على الموقع", "Upload, annotate pins, compare versions & send for approval.")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/?preview=cms"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-xs font-extrabold text-emerald-300 transition-all"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{L("معاينة وتعديل الموقع مباشرة", "Live Preview & Edit Site")}</span>
            </Link>
            <Link
              to="/admin/content-editor"
              className="px-4 py-2 rounded-xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] text-xs font-bold text-white"
            >
              {L("محرر المحتوى", "Content Editor")}
            </Link>
            <button
              type="button"
              onClick={() => setIsDesignModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-xs font-extrabold text-white cursor-pointer"
            >
              + {L("رفع تصميم", "Upload Design")}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* ── EXECUTIVE MARKETING & PLANS HEADER ── */}
          <div className="relative overflow-hidden rounded-3xl border border-[#1E3B75] bg-[#0C1F44] p-7 md:p-9 shadow-xl transition-all">
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#091936] text-[#8FB4FF] border border-[#1E3B75]">
                    <Megaphone className="w-3.5 h-3.5 text-[#2F6BF0]" />
                    <span>{L("مركز العمليات التسويقية والمحتوى البصري", "Marketing & Creative Operations Hub", "विपणन एवं रचनात्मक संचालन")}</span>
                  </span>
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#091936] text-[#D7E3F8] border border-[#1E3B75] flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-[#2F6BF0]" />
                    <span>{L("صناعة الهوية ونمو الاستقطاب", "Brand Identity & Talent Acquisition Growth", "ब्रांड पहचान और विकास")}</span>
                  </span>
                </div>

                <h1 className="text-2xl font-black text-white md:text-4xl tracking-tight font-heading leading-tight">
                  {L("إدارة كتابة المحتوى، التصاميم، والحملات الإعلانية", "Content Studio, Creative Assets & Ad Campaigns", "सामग्री, डिज़ाइन और विज्ञापन प्रबंधन")}
                </h1>

                <p className="text-xs md:text-sm text-slate-300/90 leading-relaxed font-normal">
                  {L(
                    "مركز تنفيذي متكامل يربط بين كتّاب المحتوى، مصممي الهوية البصرية، ومديري الحملات الإعلانية المدفوعة لحوكمة التسويق ومضاعفة العائد الاستثماري (ROI).",
                    "Unified command center orchestrating content copywriters, visual branding designers, and paid ad media buyers for maximum marketing ROI and compliance.",
                    "लेखकों, डिजाइनरों और विज्ञापन प्रबंधकों के लिए पूरक अनुमतियों کے साथ एकीकृत केंद्र।"
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://faedadigitalincubator2.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#091936] hover:bg-[#112A5A] text-white border border-[#1E3B75] text-xs font-bold transition-all"
                >
                  <Rocket className="w-4 h-4 text-[#8FB4FF]" />
                  <span>{L("بوابة حاضنة فائدة الرقمية", "Faeda Digital Incubator", "डिजिटल इनक्यूबेटर")}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>

                <button
                  type="button"
                  onClick={() => setIsDesignModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#091936] hover:bg-[#112A5A] text-white border border-[#1E3B75] text-xs font-bold transition-all cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#8FB4FF]" />
                  <span>{L("رفع وتحديث تصميم", "Upload Design", "नया डिज़ाइन अपलोड करें")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsArticleModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-black transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{L("إنشاء مسودة محتوى جديدة", "Draft New Content", "नया ड्राफ्ट बनाएं")}</span>
                </button>
              </div>
            </div>
          </div>

          {/* ── MARKETING TELEMETRY CARDS ── */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] shadow-lg space-y-3 hover:border-[#2F6BF0] transition-all">
              <div className="flex items-center justify-between text-xs font-bold text-[#8FB4FF]">
                <span className="font-heading">{L("المقالات والخطط المنشورة", "Articles & Plans Hub", "लेख और सामग्री")}</span>
                <div className="p-2 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30">
                  <FileText className="w-4 h-4 text-[#2F6BF0]" />
                </div>
              </div>
              <div className="text-3xl font-black text-white font-mono tracking-tight">
                {articles.length} <span className="text-xs text-[#A9BCDC] font-normal font-sans">{L("مقالات", "articles", "लेख")}</span>
              </div>
              <p className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-[#2F6BF0]" />
                <span>2,620 {L("مشاهدة تراكمية", "cumulative reads", "कुल पाठक")}</span>
              </p>
            </div>

            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] shadow-lg space-y-3 hover:border-[#2F6BF0] transition-all">
              <div className="flex items-center justify-between text-xs font-bold text-[#8FB4FF]">
                <span className="font-heading">{L("الأصول البصرية والتصاميم", "Design & Brand Assets", "डिज़ाइन फ़ाइलें")}</span>
                <div className="p-2 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30">
                  <Palette className="w-4 h-4 text-[#2F6BF0]" />
                </div>
              </div>
              <div className="text-3xl font-black text-white font-mono tracking-tight">
                {designs.length} <span className="text-xs text-[#A9BCDC] font-normal font-sans">{L("أصول معتمدة", "creative kits", "फ़ाइलें")}</span>
              </div>
              <p className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-[#2F6BF0]" />
                <span>{totalDownloads} {L("عملية تحميل واستخدام", "downloads", "डाउनलोड")}</span>
              </p>
            </div>

            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] shadow-lg space-y-3 hover:border-[#2F6BF0] transition-all">
              <div className="flex items-center justify-between text-xs font-bold text-[#8FB4FF]">
                <span className="font-heading">{L("إجمالي وصول الحملات", "Total Ad Impressions", "कुल विज्ञापन पहुंच")}</span>
                <div className="p-2 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30">
                  <Users className="w-4 h-4 text-[#2F6BF0]" />
                </div>
              </div>
              <div className="text-3xl font-black text-white font-mono tracking-tight">
                {totalImpressions.toLocaleString()}+
              </div>
              <p className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-[#2F6BF0]" />
                <span>13,460 {L("نقرة وتحويل تفاعلي", "engaged clicks", "क्लिक")}</span>
              </p>
            </div>

            <div className="relative overflow-hidden p-6 rounded-3xl bg-[#0C1F44] border border-[#1E3B75] shadow-lg space-y-3 hover:border-[#2F6BF0] transition-all">
              <div className="flex items-center justify-between text-xs font-bold text-[#8FB4FF]">
                <span className="font-heading">{L("الميزانية ومتوسط العائد (ROI)", "Blended Budget & ROI", "विज्ञापन बजट एवं आरओआई")}</span>
                <div className="p-2 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30">
                  <TrendingUp className="w-4 h-4 text-[#2F6BF0]" />
                </div>
              </div>
              <div className="text-3xl font-black text-white font-mono tracking-tight">
                {totalBudget.toLocaleString()} <span className="text-xs text-[#A9BCDC] font-normal font-sans">{L("ر.س", "SAR", "SAR")}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-white font-bold">
                <span className="px-2.5 py-0.5 rounded-full bg-[#2F6BF0] text-white">
                  3.8x {L("عائد استثماري مدمج", "blended ROI", "आरओआई")}
                </span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── SEGMENTED NAVIGATION TABS ── */}
      <div className="flex items-center justify-between border-b border-[#1E3B75] pb-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-[#091936] border border-[#1E3B75]">
          <button
            type="button"
            onClick={() => setActiveTab("studio")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "studio" ? "bg-[#2F6BF0] text-white font-black" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>{L("استوديو التسويق والتصميم", "Design Studio", "डिज़ाइन स्टूडियो")}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("content")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "content" ? "bg-[#2F6BF0] text-white font-black" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{L("كتابة المحتوى", "Content & Articles", "सामग्री लेखन")}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#0C1F44] border border-[#1E3B75] text-white font-mono">{articles.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("design")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "design" ? "bg-[#2F6BF0] text-white font-black" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>{L("مكتبة التصاميم", "Design Assets", "डिज़ाइन हब")}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#0C1F44] border border-[#1E3B75] text-white font-mono">{designs.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("ads")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "ads" ? "bg-[#2F6BF0] text-white font-black" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>{L("الحملات الإعلانية", "Paid Ad Campaigns", "विज्ञापन अभियान")}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#0C1F44] border border-[#1E3B75] text-white font-mono">{campaigns.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("cms")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "cms" ? "bg-[#2F6BF0] text-white font-black" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <LayoutTemplate className="w-4 h-4" />
            <span>{L("صفحات الموقع (CMS)", "Site Builder (CMS)", "साइट पेज बिल्डर")}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#0C1F44] border border-[#1E3B75] text-white font-mono">{cmsBlocks.length}</span>
          </button>
        </div>

        <span className="text-xs text-[#A9BCDC] hidden sm:inline">
          {L("نظام إدارة التسويق الرقمي الموحد", "Unified Marketing Operations System", "एकीकृत विपणन प्रणाली")}
        </span>
      </div>

      {/* ── DESIGN STUDIO TAB (Screenshot #10) ── */}
      {activeTab === "studio" && <MarketingDesignStudioPanel />}

      {/* ── TAB 1: CONTENT & ARTICLES ── */}
      {activeTab === "content" && (
        <div className="grid gap-5 md:grid-cols-3">
          {articles.map((art, index) => (
            <motion.div
              key={art.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="group p-6 rounded-[2rem] bg-gradient-to-b from-slate-900/90 to-slate-950/95 border border-white/10 hover:border-indigo-500/40 transition-all duration-300 shadow-xl backdrop-blur-2xl flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-black px-3 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 uppercase font-mono">
                    {art.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleArticleStatus(art)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border cursor-pointer ${
                        art.status === "published"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                      }`}
                      title={L("تبديل حالة النشر", "Toggle publish status")}
                    >
                      {art.status === "published" ? L("منشور رسمي", "Published", "प्रकाशित") : L("مسودة قيد التحرير", "Draft", "ड्राफ्ट")}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditArticle(art)}
                      className="p-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/30 text-sky-400 transition-colors cursor-pointer"
                      title={L("تعديل المقال", "Edit article")}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteArticle(art.id)}
                      className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 transition-colors cursor-pointer"
                      title={L("حذف المقال", "Delete article")}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-black text-white group-hover:text-indigo-300 transition-colors leading-snug">
                  {art.title_ar}
                </h3>
                {art.title_en && (
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {art.title_en}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-2 text-xs text-slate-400">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="font-semibold text-white truncate">{art.author}</span>
                  <span className="text-slate-600 shrink-0">•</span>
                  <span className="text-[11px] font-mono text-slate-400 whitespace-nowrap shrink-0">{art.read_time}</span>
                </div>
                <div className="flex items-center gap-1 text-slate-300 font-mono whitespace-nowrap shrink-0">
                  <Eye className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{art.views}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── TAB 2: DESIGN ASSETS ── */}
      {activeTab === "design" && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {designs.map((des, index) => (
            <motion.div
              key={des.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="group rounded-[2.5rem] border border-white/10 bg-slate-900/90 overflow-hidden shadow-xl hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between p-5 backdrop-blur-2xl hover:shadow-2xl"
            >
              <div className="space-y-4">
                <div className="relative h-48 rounded-2xl overflow-hidden border border-white/10 group-hover:border-purple-500/30 transition-all">
                  <img
                    src={des.file_url}
                    alt={des.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold bg-black/75 text-white backdrop-blur-md border border-white/15">
                    {des.dimensions}
                  </span>
                  <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-purple-500 text-white font-mono shadow-md">
                    {des.format}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-sm font-black text-white group-hover:text-purple-300 transition-colors leading-snug">
                    {des.title}
                  </h3>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-slate-300">{des.designer}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{des.created_at}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-3 border-t border-white/5 flex items-center justify-between text-xs">
                <span className="text-slate-400 text-[11px]">{des.usage_tag}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyLink(des.title)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all"
                    title={L("نسخ الرابط", "Copy link", "लिंक कॉपी करें")}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.success(L("جاري تنزيل الملف الأصلي...", "Downloading file..."))}
                    className="px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500 text-purple-300 hover:text-white border border-purple-500/30 text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{des.downloads_count}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditDesign(des)}
                    className="p-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/30 text-sky-400 transition-all cursor-pointer"
                    title={L("تعديل التصميم", "Edit design")}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteDesign(des.id)}
                    className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-400 transition-all cursor-pointer"
                    title={L("حذف التصميم", "Delete design")}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── TAB 3: AD CAMPAIGNS ── */}
      {activeTab === "ads" && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-[2rem] border border-[#1E3B75] bg-[#0A1D3D]/85 shadow-2xl backdrop-blur-2xl">
            <table className="w-full min-w-[900px] text-start text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#1E3B75] bg-[#07152E] text-slate-300 text-[11px] font-bold uppercase tracking-wider">
                  <th className="px-5 py-4 text-start whitespace-nowrap">{L("اسم الحملة التسويقية", "Campaign Name", "अभियान")}</th>
                  <th className="px-5 py-4 text-start whitespace-nowrap">{L("المنصة الإعلانية", "Platform", "मंच")}</th>
                  <th className="px-5 py-4 text-center whitespace-nowrap">{L("الميزانية المعتمدة", "Allocated Budget", "बजट")}</th>
                  <th className="px-5 py-4 text-center whitespace-nowrap">{L("المصروف الفعلي", "Spent Amount", "खर्च")}</th>
                  <th className="px-5 py-4 text-center whitespace-nowrap">{L("الوصول (Impressions)", "Impressions", "दिखाया गया")}</th>
                  <th className="px-5 py-4 text-center whitespace-nowrap">{L("النقرات و CTR", "Clicks & CTR", "क्लिक")}</th>
                  <th className="px-5 py-4 text-center whitespace-nowrap">{L("العائد الاستثماري ROI", "ROI Multiplier", "आरओआई")}</th>
                  <th className="px-5 py-4 text-end whitespace-nowrap">{L("الحالة", "Status", "स्थिति")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {campaigns.map((camp) => {
                  const percentSpent = Math.round((camp.spent_sar / camp.budget_sar) * 100)
                  return (
                    <tr key={camp.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-5 py-4 font-bold text-white">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 shrink-0">
                            <Megaphone className="w-4 h-4" />
                          </div>
                          <span>{camp.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#07152E] text-slate-200 border border-[#1E3B75] font-semibold whitespace-nowrap text-[11px]">
                          {camp.platform}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-center font-mono font-bold text-white whitespace-nowrap">
                        {camp.budget_sar.toLocaleString()} SAR
                      </td>
                      <td className="px-5 py-4 text-center whitespace-nowrap">
                        <div className="font-mono text-slate-300 font-semibold">
                          {camp.spent_sar.toLocaleString()} SAR
                        </div>
                        <div className="w-24 mx-auto mt-1 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                            style={{ width: `${percentSpent}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{percentSpent}% مستهلك</span>
                      </td>
                      <td className="px-5 py-4 text-center font-mono text-slate-300 whitespace-nowrap">
                        {camp.impressions.toLocaleString()}
                      </td>
                      <td className="px-5 py-4 text-center whitespace-nowrap">
                        <span className="font-mono font-bold text-emerald-400 block">{camp.clicks.toLocaleString()}</span>
                        <span className="text-[10px] font-mono text-slate-400">CTR {camp.ctr}</span>
                      </td>
                      <td className="px-5 py-4 text-center whitespace-nowrap">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-black font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm whitespace-nowrap">
                          {camp.roi}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-end whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>{L("نشطة", "Active", "सक्रिय")}</span>
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 4: SELF-SERVICE CLIENT PAGE & TARGET AUDIENCE CMS BUILDER ── */}
      {activeTab === "cms" && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl border border-[#22C7F2]/25 bg-gradient-to-r from-[#124BC9]/20 via-[#0F2247] to-[#081628]">
            <div>
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <LayoutTemplate className="w-5 h-5 text-[#22C7F2]" />
                <span>{L("صلاحية إدارة وتطوير صفحات الموقع للعميل", "Client Self-Service Site & Page Builder")}</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {L(
                  "يمكنك تعديل النصوص والأيقونات والروابط أو إضافة أقسام جديدة لصفحات الرئيسية والجامعات والشركات والوظائف مباشرة بدون مبرمج.",
                  "Add, edit, toggle visibility, and customize target-group icons & copy across Home, Universities, Companies, and Jobs directly."
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={openNewCmsModal}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#124BC9] to-cyan-600 hover:brightness-110 text-white text-xs font-extrabold shadow-lg shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{L("إضافة قسم / أيقونة جديدة", "Add New Page Block")}</span>
            </button>
          </div>

          {/* Live Direct Click-to-Edit Page Preview Launcher */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs">
              <div className="font-extrabold text-white">{L("الدخول وتعديل الصفحات مباشرة على الموقع", "Open Live Site in Click-to-Edit Preview")}</div>
              <div className="text-[11px] text-[#A9BCDC]">{L("اختر أي صفحة للدخول بصفة القسم المصرح له والنقر لتعديل النصوص مع إرسال التعديل للاعتماد.", "Open any public page with Admin/Department Click-to-Edit mode.")}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[
                { to: "/?preview=cms", label: L("الرئيسية", "Home") },
                { to: "/posts?preview=cms", label: L("الشبكة المهنية", "Network") },
                { to: "/universities?preview=cms", label: L("الجامعات", "Universities") },
                { to: "/companies?preview=cms", label: L("الشركات", "Companies") },
                { to: "/jobs?preview=cms", label: L("الوظائف", "Jobs") },
              ].map((pg) => (
                <Link
                  key={pg.to}
                  to={pg.to}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{pg.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Filter by Page */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: "all", label: L("كل الصفحات", "All Pages") },
              { key: "home", label: L("الصفحة الرئيسية", "Home") },
              { key: "universities", label: L("صفحة الجامعات والمؤسسات التعليمية", "Universities") },
              { key: "companies", label: L("صفحة الشركات", "Companies") },
              { key: "jobs", label: L("صفحة الوظائف والباحثين", "Jobs / Job Seekers") },
              { key: "about", label: L("صفحة من نحن", "About") },
            ].map((pg) => (
              <button
                key={pg.key}
                type="button"
                onClick={() => setCmsPageFilter(pg.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  cmsPageFilter === pg.key
                    ? "bg-[#124BC9] text-white shadow-md"
                    : "bg-[#0F2247] text-slate-300 border border-white/10 hover:text-white"
                }`}
              >
                {pg.label}
              </button>
            ))}
          </div>

          {/* Editable CMS Blocks Grid */}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {cmsBlocks
              .filter((b) => cmsPageFilter === "all" || b.page_key === cmsPageFilter)
              .map((block) => {
                const BlockIcon = CMS_ICON_MAP[block.icon_name] || Sparkles
                return (
                <div
                  key={block.id}
                  className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 transition-all ${
                    block.is_active
                      ? "border-white/15 bg-[#0F2247]/80"
                      : "border-white/5 bg-slate-900/40 opacity-60"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-[#124BC9]/25 border border-[#22C7F2]/30 flex items-center justify-center text-[#22C7F2]">
                          <BlockIcon className="w-4 h-4" />
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-[#124BC9]/25 border border-[#22C7F2]/30 text-[#22C7F2] text-[10px] font-extrabold uppercase">
                          {block.page_key} • {block.target_group}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        #{block.display_order}
                      </span>
                    </div>

                    <div>
                      {(block.badge_ar || block.badge_en) && (
                        <span className="text-[11px] font-bold text-sky-300 block mb-1">
                          {language === "ar" ? block.badge_ar : block.badge_en || block.badge_ar}
                        </span>
                      )}
                      <h3 className="text-base font-extrabold text-white leading-snug">
                        {language === "ar" ? block.title_ar : block.title_en || block.title_ar}
                      </h3>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1.5">
                        {language === "ar" ? block.body_ar : block.body_en || block.body_ar}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCmsActive(block)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer ${
                        block.is_active
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-slate-800 text-slate-300 border border-white/10"
                      }`}
                    >
                      {block.is_active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{block.is_active ? L("منشور", "Visible") : L("مخفي", "Hidden")}</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditCmsBlock(block)}
                        className="p-2 rounded-xl bg-[#124BC9]/25 hover:bg-[#124BC9]/40 text-[#22C7F2] border border-[#22C7F2]/30 cursor-pointer"
                        title={L("تعديل القسم", "Edit Block")}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCmsBlock(block.id)}
                        className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 cursor-pointer"
                        title={L("حذف", "Delete")}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
                )
              })}
          </div>
        </div>
      )}

      {/* ── CREATE CONTENT MODAL ── */}
      {isArticleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl border border-indigo-500/40 bg-slate-900 p-6 sm:p-8 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    {editingArticleId !== null
                      ? L("تعديل المحتوى والمقال", "Edit Content / Article", "संपादित करें")
                      : L("إنشاء محتوى تسويقي جديد", "Add New Content", "नया कंटेंट ड्राफ्ट")}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {L("تحديث مباشر على الموقع الإلكتروني", "Synced directly with the live site", "प्रकाशन से पहले समीक्षा")}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsArticleModalOpen(false)
                  setEditingArticleId(null)
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateArticle} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1">
                  {L("عنوان المقال (بالعربية)", "Article Title (Arabic)", "शीर्षक (अरबी)")} *
                </label>
                <input
                  type="text"
                  required
                  value={articleForm.title_ar}
                  onChange={(e) => setArticleForm({ ...articleForm, title_ar: e.target.value })}
                  placeholder={L("عنوان المقال التسويقي...", "Title in Arabic...", "शीर्षक...")}
                  className="w-full px-4 py-3 rounded-2xl bg-[#061329] border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1">
                  {L("العنوان بالإنجليزية (اختياري)", "Title (English)", "शीर्षक (अंग्रेजी)")}
                </label>
                <input
                  type="text"
                  value={articleForm.title_en}
                  onChange={(e) => setArticleForm({ ...articleForm, title_en: e.target.value })}
                  placeholder="English title..."
                  className="w-full px-4 py-3 rounded-2xl bg-[#061329] border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1">
                  {L("نص المحتوى (اختياري)", "Article Content Body (Optional)")}
                </label>
                <textarea
                  rows={3}
                  value={articleForm.content_ar}
                  onChange={(e) => setArticleForm({ ...articleForm, content_ar: e.target.value })}
                  placeholder={L("أضف تفاصيل أو نص المقال الذي سيظهر للزوار...", "Write article body...")}
                  className="w-full px-4 py-3 rounded-2xl bg-[#061329] border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    {L("التصنيف", "Category", "श्रेणी")}
                  </label>
                  <select
                    value={articleForm.category}
                    onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-[#061329] border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                  >
                    <option value="أدلة أصحاب الأعمال">{L("أدلة أصحاب الأعمال", "Employer Guides", "गाइड")}</option>
                    <option value="إرشاد مهني وأكاديمي">{L("إرشاد مهني وأكاديمي", "Career & Academic", "मार्गदर्शन")}</option>
                    <option value="قصص نجاح وابتكار">{L("قصص نجاح وابتكار", "Success Stories", "सफलता")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1">
                    {L("وقت القراءة التقديري", "Estimated Read Time", "समय")}
                  </label>
                  <input
                    type="text"
                    value={articleForm.read_time}
                    onChange={(e) => setArticleForm({ ...articleForm, read_time: e.target.value })}
                    className="w-full px-4 py-3 rounded-2xl bg-[#061329] border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsArticleModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition-all"
                >
                  {L("إلغاء", "Cancel", "रद्द करें")}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white text-xs font-black shadow-lg shadow-indigo-500/25 transition-all"
                >
                  {editingArticleId !== null ? L("حفظ التعديلات", "Save Changes") : L("نشر وحفظ المحتوى", "Save & Publish")}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      {/* ── DESIGN ASSET UPLOAD MODAL ── */}
      {isDesignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl rounded-[2rem] bg-gradient-to-b from-slate-900 via-slate-950 to-black border border-purple-500/30 p-6 sm:p-8 text-white shadow-2xl">
            <button
              onClick={() => setIsDesignModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-purple-500/15 border border-purple-500/30">
                <Palette className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white font-heading">
                  {L("رفع وتحديث أصل بصري / تصميم جديد", "Upload & Publish Creative Design Asset")}
                </h2>
                <p className="text-xs text-slate-400">
                  {L("يتم نشر التصميم مباشرة على واجهات الموقع وحاضنة فائدة الرقمية", "Asset is published live across Faeda Wazayif & Digital Incubator")}
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateDesign} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {L("عنوان التصميم أو البانر", "Design Title / Banner Name")}
                </label>
                <input
                  type="text"
                  required
                  value={designForm.title}
                  onChange={(e) => setDesignForm({ ...designForm, title: e.target.value })}
                  placeholder={L("مثال: بانر إطلاق الدفعة الجديدة لحاضنة الأعمال", "e.g. Incubator Cohort Launch Banner")}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("اسم المصمم / الجهة", "Designer Name")}
                  </label>
                  <input
                    type="text"
                    value={designForm.designer}
                    onChange={(e) => setDesignForm({ ...designForm, designer: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("أبعاد التصميم", "Dimensions")}
                  </label>
                  <input
                    type="text"
                    value={designForm.dimensions}
                    onChange={(e) => setDesignForm({ ...designForm, dimensions: e.target.value })}
                    placeholder="1920x1080 px"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("صيغة الملف", "Format")}
                  </label>
                  <select
                    value={designForm.format}
                    onChange={(e) => setDesignForm({ ...designForm, format: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 focus:border-purple-500 text-white text-xs"
                  >
                    <option value="PNG / WebP">PNG / WebP</option>
                    <option value="SVG / AI">SVG / AI Vector</option>
                    <option value="Figma / PDF">Figma / PDF Kit</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    {L("الموقع المستهدف", "Target Ecosystem")}
                  </label>
                  <select
                    value={designForm.target_site}
                    onChange={(e) => setDesignForm({ ...designForm, target_site: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 focus:border-purple-500 text-white text-xs"
                  >
                    <option value="both">{L("كلا المنصتين (وظائف + الحاضنة)", "Both (Wazayif + Incubator)")}</option>
                    <option value="wazayif">{L("فائدة وظائف فقط", "Faeda Wazayif Only")}</option>
                    <option value="incubator">{L("حاضنة فائدة الرقمية فقط", "Faeda Incubator Only")}</option>
                  </select>
                </div>
              </div>

              {/* File Upload / Drag & Drop */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {L("رفع ملف التصميم من الجهاز", "Upload Creative Asset File")}
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer border-2 border-dashed border-white/15 hover:border-purple-500/50 rounded-2xl p-4 text-center transition-colors bg-white/[0.02] hover:bg-white/[0.04]"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,.pdf,.svg"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setSelectedFile(e.target.files[0])
                      }
                    }}
                  />
                  <Upload className="w-6 h-6 text-purple-400 mx-auto mb-1" />
                  <p className="text-xs font-bold text-slate-200">
                    {selectedFile ? selectedFile.name : L("انقر هنا لاختيار ملف من جهازك", "Click to choose file or drag & drop")}
                  </p>
                  <span className="text-[10px] text-slate-500">PNG, WebP, JPG, SVG, PDF (Max 25MB)</span>
                </div>
              </div>

              {/* Or Direct Image URL */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {L("أو رابط مباشر للتصميم (URL)", "Or Direct Image URL")}
                </label>
                <input
                  type="url"
                  value={designForm.file_url}
                  onChange={(e) => setDesignForm({ ...designForm, file_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:border-purple-500 text-white text-xs font-mono"
                />
              </div>

              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-purple-500/25 disabled:opacity-50 transition-all"
                >
                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{L("حفظ ونشر التصميم في المنصة", "Save & Publish Design Asset")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDesignModalOpen(false)}
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-medium transition-colors"
                >
                  {L("إلغاء", "Cancel")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── CMS PAGE BLOCK BUILDER MODAL ── */}
      {isCmsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="w-full max-w-2xl rounded-3xl border border-[#22C7F2]/35 bg-[#081628] p-6 sm:p-7 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#124BC9]/25 border border-[#22C7F2]/30 text-[#22C7F2]">
                  <LayoutTemplate className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">
                    {editingCmsId !== null
                      ? L("تعديل قسم الصفحة", "Edit Site Page Block")
                      : L("إضافة قسم / أيقونة جديدة للموقع", "Add New Site Page Block")}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {L("ينعكس التحديث مباشرة على الصفحة المحددة في الموقع العام", "Updates reflect immediately on the selected public page")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCmsModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCmsBlock} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    {L("الصفحة المستهدفة", "Target Page")}
                  </label>
                  <select
                    value={cmsForm.page_key}
                    onChange={(e) => setCmsForm({ ...cmsForm, page_key: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  >
                    <option value="home">{L("الرئيسية", "Home")}</option>
                    <option value="universities">{L("الجامعات", "Universities")}</option>
                    <option value="companies">{L("الشركات", "Companies")}</option>
                    <option value="jobs">{L("الوظائف", "Jobs")}</option>
                    <option value="about">{L("من نحن", "About")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    {L("الفئة المستهدفة", "Target Audience")}
                  </label>
                  <select
                    value={cmsForm.target_group}
                    onChange={(e) => setCmsForm({ ...cmsForm, target_group: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  >
                    <option value="universities">{L("المؤسسات التعليمية والجامعات", "Universities")}</option>
                    <option value="job_seekers">{L("الباحثون عن عمل", "Job Seekers")}</option>
                    <option value="companies">{L("الشركات وأصحاب العمل", "Companies")}</option>
                    <option value="all">{L("الجميع", "All Groups")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    {L("الأيقونة المميزة", "Featured Icon")}
                  </label>
                  <select
                    value={cmsForm.icon_name}
                    onChange={(e) => setCmsForm({ ...cmsForm, icon_name: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  >
                    {["GraduationCap", "Briefcase", "Building2", "Rocket", "Award", "Users", "ShieldCheck", "TrendingUp", "Sparkles", "Video", "Target", "BookOpen"].map((ic) => (
                      <option key={ic} value={ic}>{ic}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("العنوان (عربي)", "Title (Arabic)")}</label>
                  <input
                    type="text"
                    value={cmsForm.title_ar}
                    onChange={(e) => setCmsForm({ ...cmsForm, title_ar: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("العنوان (إنجليزي)", "Title (English)")}</label>
                  <input
                    type="text"
                    value={cmsForm.title_en}
                    onChange={(e) => setCmsForm({ ...cmsForm, title_en: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("الشارة (عربي)", "Badge (Arabic)")}</label>
                  <input
                    type="text"
                    value={cmsForm.badge_ar}
                    onChange={(e) => setCmsForm({ ...cmsForm, badge_ar: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("الشارة (إنجليزي)", "Badge (English)")}</label>
                  <input
                    type="text"
                    value={cmsForm.badge_en}
                    onChange={(e) => setCmsForm({ ...cmsForm, badge_en: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("الوصف الكامل (عربي)", "Full Description (Arabic)")}</label>
                  <textarea
                    rows={3}
                    value={cmsForm.body_ar}
                    onChange={(e) => setCmsForm({ ...cmsForm, body_ar: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("الوصف الكامل (إنجليزي)", "Full Description (English)")}</label>
                  <textarea
                    rows={3}
                    value={cmsForm.body_en}
                    onChange={(e) => setCmsForm({ ...cmsForm, body_en: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("نص الزر (عربي)", "CTA Label (AR)")}</label>
                  <input
                    type="text"
                    value={cmsForm.cta_text_ar}
                    onChange={(e) => setCmsForm({ ...cmsForm, cta_text_ar: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("نص الزر (إنجليزي)", "CTA Label (EN)")}</label>
                  <input
                    type="text"
                    value={cmsForm.cta_text_en}
                    onChange={(e) => setCmsForm({ ...cmsForm, cta_text_en: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">{L("الرابط عند النقر", "Target URL")}</label>
                  <input
                    type="text"
                    value={cmsForm.cta_link}
                    onChange={(e) => setCmsForm({ ...cmsForm, cta_link: e.target.value })}
                    placeholder="/jobs"
                    className="w-full px-3 py-2 rounded-xl bg-[#0F2247] border border-white/15 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsCmsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                >
                  {L("إلغاء", "Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isSavingCms}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#124BC9] to-cyan-600 text-white text-xs font-extrabold shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSavingCms ? L("جاري الحفظ...", "Saving...") : L("حفظ ونشر على الموقع", "Save & Publish Live")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ContinueJourneyStrip
        items={[
          {
            title: "الباقات والمنتجات",
            description: "إدارة الخطط المعروضة في المتجر",
            to: "/admin/products",
            accent: "cobalt",
          },
          {
            title: "قاعة العملاء",
            description: "إرسال الحملات والرسائل للعملاء",
            to: "/admin/client-hall",
            accent: "sky",
          },
          {
            title: "التقارير",
            description: "تحليل النقرات والتحويلات",
            to: "/admin/reports",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
