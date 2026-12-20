import { useState } from "react"
import { X, Image, Video, FileText, Send, Bookmark, ThumbsUp, MessageCircle, Share2, Users } from "lucide-react"
import { ModalPortal } from "@/shared/components/ui/ModalPortal"
import toast from "react-hot-toast"

interface NetworkPostStudioModalProps {
  isOpen: boolean
  onClose: () => void
  onPublish?: (payload: {
    content: string
    audience: "all" | "companies" | "team"
    mediaCount: number
  }) => void
  isRtl: boolean
}

const DEFAULT_MEDIA_SLOTS = [
  { id: 1, labelAr: "الغلاف", labelEn: "Cover", type: "image", active: true },
  { id: 2, labelAr: "العنصر 2", labelEn: "Item 2", type: "image", active: true },
  { id: 3, labelAr: "العنصر 3", labelEn: "Video 3", type: "video", active: true },
  { id: 4, labelAr: "العنصر 4", labelEn: "Item 4", type: "image", active: false },
  { id: 5, labelAr: "العنصر 5", labelEn: "Item 5", type: "image", active: false },
]

export function NetworkPostStudioModal({
  isOpen,
  onClose,
  onPublish,
  isRtl,
}: NetworkPostStudioModalProps) {
  const [content, setContent] = useState(
    isRtl
      ? "أطلقنا اليوم النسخة الأولى من مشروع معرض الأعمال الذي عملنا عليه معاً كفريق."
      : "Launched the first release of our collaborative portfolio showcase today."
  )
  const [audience, setAudience] = useState<"all" | "companies" | "team">("all")
  const [slots, setSlots] = useState(DEFAULT_MEDIA_SLOTS)

  if (!isOpen) return null

  const activeMediaCount = slots.filter((s) => s.active).length

  const toggleSlot = (id: number) => {
    setSlots((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    )
  }

  const handlePublish = (draft = false) => {
    if (!content.trim()) {
      toast.error(isRtl ? "يرجى كتابة نص المنشور أولاً" : "Please enter post text")
      return
    }
    if (draft) {
      toast.success(isRtl ? "تم حفظ المسودة في حسابك" : "Saved as draft")
      onClose()
      return
    }
    onPublish?.({ content, audience, mediaCount: activeMediaCount })
    toast.success(isRtl ? "تم نشر المنشور في الشبكة المهنية!" : "Published to Professional Network!")
    onClose()
  }

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
        <div
          className="w-full max-w-5xl rounded-3xl border border-[#1E3B75] bg-[#0C1F44] shadow-2xl overflow-hidden"
          dir={isRtl ? "rtl" : "ltr"}
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3B75] bg-[#091936] px-6 py-4">
            <div>
              <div className="text-[11px] font-semibold text-[#8FB4FF]">
                {isRtl ? "الشبكة المهنية / منشور جديد" : "Professional Network / New Post"}
              </div>
              <h2 className="text-lg font-bold text-white font-heading">
                {isRtl ? "إنشاء منشور متعدد العناصر" : "Create Multi-Item Post"}
              </h2>
              <p className="text-xs text-[#A9BCDC]">
                {isRtl
                  ? "منشور واحد يضم حتى 5 عناصر (تصاميم، فيديو، أو مستندات) مع نص مرتب"
                  : "Up to 5 ordered media elements combined with structured narrative"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePublish(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#0C1F44] hover:border-[#2F6BF0] px-3.5 py-2 text-xs font-bold text-[#D7E3F8] cursor-pointer"
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isRtl ? "حفظ كمسودة" : "Save Draft"}</span>
              </button>
              <button
                type="button"
                onClick={() => handlePublish(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isRtl ? "نشر" : "Publish"}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#A9BCDC] hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 2-Column Body: Editor + Live Network Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-h-[78vh] overflow-y-auto">
            {/* Editor (7 cols) */}
            <div className="lg:col-span-7 space-y-5">
              {/* Text */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-2">
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  <span className="h-3.5 w-1 rounded-full bg-[#2F6BF0]" />
                  {isRtl ? "النص" : "Post Text"}
                </h3>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={isRtl ? "اكتب نص المنشور..." : "Write your post content..."}
                  className="w-full rounded-xl border border-[#1E3B75] bg-[#061329] p-3 text-sm text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                />
                <div className="text-[11px] text-[#A9BCDC]">
                  {isRtl
                    ? "يظهر باسم الفريق وشعاره، ثم اسمك ومسمّاك الوظيفي."
                    : "Displayed with Team identity banner followed by author name and role."}
                </div>
              </div>

              {/* 5-Slot Media Manager */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <span className="h-3.5 w-1 rounded-full bg-[#2F6BF0]" />
                    {isRtl ? "الوسائط (حتى 5 عناصر)" : "Media Slots (Up to 5)"}
                  </h3>
                  <span className="text-[11px] font-bold text-[#8FB4FF]">
                    {activeMediaCount} / 5 {isRtl ? "مفعّلة" : "active"}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => toggleSlot(slot.id)}
                      className={`aspect-square rounded-xl border flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-all cursor-pointer ${
                        slot.active
                          ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                          : "border-dashed border-[#1E3B75] bg-[#0C1F44] text-[#7A94C2] hover:border-[#2F6BF0]"
                      }`}
                    >
                      {slot.type === "video" ? (
                        <Video className="w-4 h-4" />
                      ) : (
                        <Image className="w-4 h-4" />
                      )}
                      <span>{isRtl ? slot.labelAr : slot.labelEn}</span>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => toast.success(isRtl ? "تم تجهيز إضافة صورة" : "Image slot ready")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-1.5 text-xs font-semibold text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer"
                  >
                    <Image className="w-3.5 h-3.5 text-[#8FB4FF]" />
                    {isRtl ? "رفع صورة" : "Upload Image"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.success(isRtl ? "تم تجهيز إضافة فيديو" : "Video slot ready")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-1.5 text-xs font-semibold text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5 text-[#8FB4FF]" />
                    {isRtl ? "رفع فيديو" : "Upload Video"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.success(isRtl ? "تم إرفاق مستند PDF" : "PDF attached")}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#0C1F44] px-3 py-1.5 text-xs font-semibold text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#8FB4FF]" />
                    {isRtl ? "إضافة مستند" : "Attach PDF"}
                  </button>
                </div>
              </div>

              {/* Audience & Reactions */}
              <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-2">
                  <span className="h-3.5 w-1 rounded-full bg-[#2F6BF0]" />
                  {isRtl ? "الجمهور والتفاعل" : "Audience & Engagement"}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: "all" as const, ar: "الجميع", en: "Everyone" },
                    { id: "companies" as const, ar: "الشركات فقط", en: "Companies Only" },
                    { id: "team" as const, ar: "فريقي", en: "My Team" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAudience(opt.id)}
                      className={`rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                        audience === opt.id
                          ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                          : "border-[#1E3B75] bg-[#0C1F44] text-[#A9BCDC]"
                      }`}
                    >
                      {isRtl ? opt.ar : opt.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Network Post Preview (5 cols) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3.5">
                <div className="text-[11px] font-bold text-[#8FB4FF]">
                  {isRtl ? "معاينة المنشور في الشبكة" : "Live Network Feed Preview"}
                </div>

                {/* Team + Author Identity */}
                <div className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2F6BF0] font-black text-white">
                        ف
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">
                          {isRtl ? "فريق فائدة" : "Faeda Squad"}
                        </div>
                        <div className="text-[10px] text-[#A9BCDC]">
                          {isRtl ? "فريق • تطوير المواقع • الآن" : "Squad • Platform Dev • Now"}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2 py-1 text-[10px] font-bold text-[#8FB4FF] inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {isRtl ? "عرض الفريق" : "View Team"}
                    </span>
                  </div>

                  <p className="text-xs text-[#D7E3F8] leading-relaxed">{content}</p>

                  {activeMediaCount > 0 && (
                    <div className="grid grid-cols-2 gap-1.5">
                      {slots
                        .filter((s) => s.active)
                        .slice(0, 4)
                        .map((s) => (
                          <div
                            key={s.id}
                            className="h-16 rounded-lg bg-[#2F6BF0]/25 border border-[#2F6BF0]/40 flex items-center justify-center text-[11px] font-bold text-[#8FB4FF]"
                          >
                            {isRtl ? s.labelAr : s.labelEn}
                          </div>
                        ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-[#1E3B75]/60 text-[11px] text-[#A9BCDC]">
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="w-3.5 h-3.5 text-[#8FB4FF]" />
                      {isRtl ? "تفاعل هادف" : "React"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      {isRtl ? "تعليق" : "Comment"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Share2 className="w-3.5 h-3.5" />
                      {isRtl ? "مشاركة" : "Share"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalPortal>
  )
}
