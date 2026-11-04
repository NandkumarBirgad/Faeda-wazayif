import React, { useState } from "react"
import { motion } from "framer-motion"
import { Send, GraduationCap, BarChart2, FileText, Image as ImageIcon, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTrilingual } from "@/shared/hooks/useTrilingual"

interface PostComposerCardProps {
  activePersonaRole: "university" | "company" | "candidate"
  onPublish: (content: string, mediaUrl?: string, quickType?: string) => void
  onOpenCreateModal: () => void
}

export const PostComposerCard: React.FC<PostComposerCardProps> = ({
  activePersonaRole,
  onPublish,
  onOpenCreateModal,
}) => {
  const { tl } = useTrilingual()
  const [quickPostContent, setQuickPostContent] = useState("")
  const [quickMediaUrl, setQuickMediaUrl] = useState("")
  const [quickPostType, setQuickPostType] = useState<"general" | "coop" | "job" | "poll">("general")
  const [isComposerExpanded, setIsComposerExpanded] = useState(false)

  const handlePublish = () => {
    if (!quickPostContent.trim()) return
    onPublish(quickPostContent, quickMediaUrl, quickPostType)
    setQuickPostContent("")
    setQuickMediaUrl("")
    setIsComposerExpanded(false)
    setQuickPostType("general")
  }

  const userAvatar =
    activePersonaRole === "university"
      ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop"
      : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop"

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#0c1626]/95 via-[#0a1322]/90 to-[#081120]/95 border border-white/10 shadow-2xl backdrop-blur-2xl transition-all hover:border-emerald-500/35">
      <div className="flex items-start gap-4">
        <div className="relative shrink-0">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-500/50 ring-4 ring-emerald-500/10 shadow-lg">
            <img src={userAvatar} alt="User Avatar" className="w-full h-full object-cover" />
          </div>
          <div className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-[#0c1626] animate-pulse" />
        </div>

        <div className="flex-1 space-y-3 min-w-0">
          <div onClick={() => setIsComposerExpanded(true)} className="relative cursor-text">
            <textarea
              value={quickPostContent}
              onChange={(e) => setQuickPostContent(e.target.value)}
              onFocus={() => setIsComposerExpanded(true)}
              rows={isComposerExpanded ? 3 : 2}
              placeholder={
                quickPostType === "coop"
                  ? tl(
                      "وثق تقدمك الأسبوعي في التدريب التعاوني (400 ساعة)، المشروع الميداني، أو تقييم المشرف...",
                      "Document your weekly 400h co-op progress, field project, or supervisor review...",
                      "400 घंटे के प्रशिक्षण की प्रगति दर्ज करें..."
                    )
                  : tl(
                      "شارك تحديثاتك المهنية، إنجازات التدريب التعاوني (400 ساعة)، أو مشاريعك...",
                      "Share your professional updates, 400h co-op milestones, or projects...",
                      "अपने पेशेवर अपडेट, 400 घंटे के प्रशिक्षण की प्रगति या प्रोजेक्ट साझा करें..."
                    )
              }
              className="w-full p-3.5 rounded-2xl bg-black/45 border border-white/10 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30 transition-all resize-none shadow-inner"
            />
          </div>

          {isComposerExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5"
            >
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <input
                  type="text"
                  value={quickMediaUrl}
                  onChange={(e) => setQuickMediaUrl(e.target.value)}
                  placeholder={tl("رابط صورة أو مشروع اختياري (URL)...", "Optional Image or Project URL...", "वैकल्पिक छवि URL...")}
                  className="w-full px-3.5 py-2 rounded-xl bg-black/35 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/40"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsComposerExpanded(false)
                    setQuickPostContent("")
                    setQuickMediaUrl("")
                    setQuickPostType("general")
                  }}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                >
                  {tl("إلغاء", "Cancel", "रद्द करें")}
                </button>
                <Button
                  onClick={handlePublish}
                  disabled={!quickPostContent.trim()}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all transform hover:scale-[1.02]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{tl("نشر التحديث", "Publish Post", "पोस्ट प्रकाशित करें")}</span>
                </Button>
              </div>
            </motion.div>
          )}

          {/* Action Buttons: انشر وظيفة, استطلاع, مستند, فيديو, صورة */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={onOpenCreateModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/35 text-xs font-bold transition-all transform hover:scale-[1.02] shadow-sm"
              >
                <Send className="w-3.5 h-3.5 rotate-45" />
                <span>{tl("انشر وظيفة / حملة", "Post Job / Drive", "नौकरी पोस्ट करें")}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickPostType("coop")
                  setIsComposerExpanded(true)
                  setQuickPostContent(
                    "🎓 تقرير التدريب التعاوني (400 ساعة):\nتم بحمد الله اعتماد إنجاز ساعات هذا الأسبوع بمقر الشركة تحت إشراف سعادة المشرف الأكاديمي، وتم الانتهاء من تطوير النموذج الأولي لمشروع التخرج الميداني."
                  )
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary/15 hover:bg-secondary/25 text-secondary border border-secondary/30 text-xs font-bold transition-all transform hover:scale-[1.02]"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{tl("إنجاز تعاوني (400h)", "Co-op 400h Milestone", "सहकारी 400h")}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuickPostType("poll")
                  setIsComposerExpanded(true)
                  setQuickPostContent(
                    "📊 استطلاع رأي لسوق العمل السعودي: ما هي أهم مهارة تقنية تبحث عنها الشركات في 2026؟\n1. هندسة الذكاء الاصطناعي (LLMOps)\n2. الحوسبة السحابية (AWS/Azure)\n3. الأمن السيبراني واختبار الاختراق"
                  )
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 text-xs font-semibold transition-all"
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>{tl("استطلاع", "Poll", "पोल")}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsComposerExpanded(true)
                  setQuickPostContent("📄 تقرير التدريب التعاوني المعتمد: تم توثيق إنجاز الساعات الميدانية بنجاح.")
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-xs font-semibold transition-all"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{tl("مستند", "Document", "दस्तावेज़")}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsComposerExpanded(true)
                  setQuickMediaUrl("https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&h=600&fit=crop")
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 text-xs font-semibold transition-all"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{tl("صورة", "Photo", "फोटो")}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenCreateModal}
              className="text-xs text-secondary font-bold hover:underline flex items-center gap-1"
            >
              <span>{tl("المعالج المتقدم", "Advanced Wizard", "उन्नत विज़ार्ड")}</span>
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
