import { create } from "zustand"
import { apiClient } from "@/lib/api-client"

export interface CmsOverrideItem {
  id?: number
  page_key: string
  section_key: string
  title_ar: string
  title_en: string
  body_ar?: string
  cta_text_ar?: string
  cta_link?: string
}

export interface PreviewContextState {
  authorized: boolean
  can_preview: boolean
  can_propose_edit: boolean
  can_publish_direct: boolean
  can_approve: boolean
  admin_name?: string
  role?: string
  role_label?: string
}

export interface EditTarget {
  pageKey: string
  sectionKey: string
  label: string
  currentAr: string
  currentEn?: string
  ctaLink?: string
}

interface SitePreviewState {
  isPreviewMode: boolean
  viewAsVisitor: boolean
  contextLoaded: boolean
  previewContext: PreviewContextState
  overrides: Record<string, CmsOverrideItem>
  overridesLoaded: boolean
  activeEditTarget: EditTarget | null

  setPreviewMode: (enabled: boolean) => void
  setViewAsVisitor: (visitor: boolean) => void
  openEditTarget: (target: EditTarget | null) => void
  loadOverrides: (force?: boolean) => Promise<void>
  loadPreviewContext: (force?: boolean) => Promise<PreviewContextState>
  getCopy: (pageKey: string, sectionKey: string, fallbackAr: string, fallbackEn?: string, lang?: string) => string
}

export const useSitePreviewStore = create<SitePreviewState>((set, get) => ({
  isPreviewMode: false,
  viewAsVisitor: false,
  contextLoaded: false,
  previewContext: {
    authorized: false,
    can_preview: false,
    can_propose_edit: false,
    can_publish_direct: false,
    can_approve: false,
  },
  overrides: {},
  overridesLoaded: false,
  activeEditTarget: null,

  setPreviewMode: (enabled) => set({ isPreviewMode: enabled, viewAsVisitor: false }),
  setViewAsVisitor: (visitor) => set({ viewAsVisitor: visitor }),
  openEditTarget: (target) => set({ activeEditTarget: target }),

  loadOverrides: async (force = false) => {
    if (get().overridesLoaded && !force) return
    try {
      const res = await apiClient.get<{ success: boolean; overrides: Record<string, CmsOverrideItem> }>("/api/v1/cms/page-copy")
      if (res.data?.success && res.data.overrides) {
        set({ overrides: res.data.overrides, overridesLoaded: true })
      }
    } catch {
      set({ overridesLoaded: true })
    }
  },

  loadPreviewContext: async (force = false) => {
    if (get().contextLoaded && !force) return get().previewContext
    try {
      const res = await apiClient.get<PreviewContextState>("/api/v1/cms/preview-context")
      if (res.data) {
        set({ previewContext: res.data, contextLoaded: true })
        return res.data
      }
    } catch {
      // ignore unauthenticated
    }
    set({ contextLoaded: true })
    return get().previewContext
  },

  getCopy: (pageKey, sectionKey, fallbackAr, fallbackEn, lang = "ar") => {
    const item = get().overrides[`${pageKey}:${sectionKey}`]
    if (!item) return lang === "ar" ? fallbackAr : fallbackEn || fallbackAr
    if (lang === "ar") return item.title_ar || fallbackAr
    return item.title_en || fallbackEn || item.title_ar || fallbackAr
  },
}))
