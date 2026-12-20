import React from "react"
import { Pencil } from "lucide-react"
import { useSitePreviewStore } from "@/store/sitePreview.store"

interface EditableRegionProps {
  pageKey: string
  sectionKey: string
  label: string
  valueAr: string
  valueEn?: string
  ctaLink?: string
  children: React.ReactNode
  className?: string
  asBlock?: boolean
}

export function EditableRegion({
  pageKey,
  sectionKey,
  label,
  valueAr,
  valueEn,
  ctaLink,
  children,
  className = "",
  asBlock = true,
}: EditableRegionProps) {
  const { isPreviewMode, viewAsVisitor, previewContext, overrides, openEditTarget } = useSitePreviewStore()
  const canEditUI = isPreviewMode && !viewAsVisitor && previewContext.authorized && previewContext.can_propose_edit

  const override = overrides[`${pageKey}:${sectionKey}`]
  const currentAr = override?.title_ar || valueAr
  const currentEn = override?.title_en || valueEn || valueAr

  if (!canEditUI) {
    return <>{children}</>
  }

  const Tag = asBlock ? "div" : "span"

  const handleTriggerEdit = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    openEditTarget({
      pageKey,
      sectionKey,
      label,
      currentAr,
      currentEn,
      ctaLink: override?.cta_link || ctaLink,
    })
  }

  return (
    <Tag
      onClick={handleTriggerEdit}
      title={`تعديل: ${label}`}
      className={`relative group/cmsedit rounded-xl border border-dashed border-[#5B8DEF]/70 bg-[#2F6BF0]/[0.06] hover:bg-[#2F6BF0]/[0.14] hover:border-[#8FB4FF] transition-all cursor-pointer p-1 -m-1 ${className}`}
    >
      <button
        type="button"
        onClick={handleTriggerEdit}
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#2F6BF0] text-white text-[10px] font-extrabold shadow-md mb-1 opacity-90 group-hover/cmsedit:opacity-100 cursor-pointer"
      >
        <Pencil className="w-2.5 h-2.5" />
        <span>تعديل · {label}</span>
      </button>
      {children}
    </Tag>
  )
}
