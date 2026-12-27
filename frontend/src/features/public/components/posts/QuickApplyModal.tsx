import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import toast from "react-hot-toast"
import type { PostArticle } from "../../types/posts.types"

interface QuickApplyModalProps {
  post: PostArticle | null
  user: any
  onClose: () => void
}

export const QuickApplyModal: React.FC<QuickApplyModalProps> = ({ post, user, onClose }) => {
  const { tl } = useTrilingual()

  if (!post) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg rounded-3xl bg-[#0a1526] border border-emerald-500/40 shadow-2xl p-6 sm:p-8 space-y-5 text-start"
        >
          <div className="flex items-start justify-between pb-3 border-b border-white/10">
            <div>
              <h3 className="text-base font-black text-white font-heading">
                {tl("التقديم السريع المباشر (1-Click Fast Apply)", "Fast Application", "त्वरित आवेदन")}
              </h3>
              <p className="text-xs text-emerald-400 font-bold mt-0.5">
                {post.companyDetails?.jobRole || post.title}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-[#07152E]/85 border border-white/10 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{tl("المتقدم:", "Applicant:", "आवेदक:")}</span>
              <span className="font-bold text-white">{user?.name || "عمر بن خالد المنصور"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{tl("المسار:", "Track:", "ट्रैक:")}</span>
              <span className="font-bold text-secondary">{tl("تدريب تعاوني 400 ساعة معتمد", "400h Co-op Program", "सहकारी 400h")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{tl("السيرة الذاتية الذكية:", "Smart ATS CV:", "सीवी:")}</span>
              <span className="font-mono text-emerald-400 font-bold">Omar_Almansour_2026.pdf (ATS 96%)</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs text-slate-400 hover:text-white"
            >
              {tl("إلغاء", "Cancel", "रद्द करें")}
            </button>
            <Button
              onClick={() => {
                toast.success(tl("تم إرسال طلب التقديم المباشر بنجاح إلى شركة أرامكو الرقمية! 🎉", "Application dispatched to Aramco Digital! 🎉", "आवेदन भेजा गया! 🎉"))
                onClose()
              }}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs shadow-lg shadow-emerald-500/25 flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>{tl("تأكيد وإرسال التقديم الفوري", "Confirm & Submit", "पुष्टि करें")}</span>
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
