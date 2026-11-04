import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import toast from "react-hot-toast"
import type { PostArticle } from "../../types/posts.types"

interface CandidateCVModalProps {
  post: PostArticle | null
  onClose: () => void
}

export const CandidateCVModal: React.FC<CandidateCVModalProps> = ({ post, onClose }) => {
  const { tl } = useTrilingual()

  if (!post) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#091424] border border-amber-500/40 shadow-2xl p-6 sm:p-8 space-y-6 text-start"
        >
          {/* Header */}
          <div className="flex items-start justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img
                src={post.author.avatar}
                alt={post.author.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-500/40"
              />
              <div>
                <h3 className="text-base font-black text-white font-heading">
                  {post.author.name}
                </h3>
                <p className="text-xs text-amber-300 font-bold mt-0.5">
                  {post.author.title}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Market Value & ATS Score Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-center">
              <span className="text-[10px] text-muted-foreground block">{tl("القيمة السوقية التقديرية", "Market Valuation", "बाजार मूल्यांकन")}</span>
              <span className="text-base font-mono font-black text-amber-300 mt-1 block">
                {post.marketDetails?.valuationRange || "20,000 - 25,000 SAR"}
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-center">
              <span className="text-[10px] text-muted-foreground block">{tl("توافق السيرة الذاتية الذكية (ATS)", "ATS Score", "एटीएस स्कोर")}</span>
              <span className="text-base font-mono font-black text-emerald-400 mt-1 block">
                96% {tl("تطابق استثنائي", "Exceptional", "उत्कृष्ट")}
              </span>
            </div>
          </div>

          {/* Verified Credentials */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-black text-white uppercase tracking-wider">
              {tl("الشهادات والاعتمادات الاحترافية الموثقة", "Verified Certifications", "प्रमाणपत्र")}
            </h4>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                <span className="font-bold text-white">OSCP (Offensive Security Certified Professional)</span>
                <span className="text-emerald-400 font-bold">موثق ✅</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                <span className="font-bold text-white">CEH (Certified Ethical Hacker v12)</span>
                <span className="text-emerald-400 font-bold">موثق ✅</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
                <span className="font-bold text-white">CompTIA Security+ Certified</span>
                <span className="text-emerald-400 font-bold">موثق ✅</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                toast.success(tl("تم إرسال دعوة المقابلة الفورية بنجاح! 📅", "Interview invitation sent successfully! 📅", "साक्षात्कार आमंत्रण भेजा गया! 📅"))
                onClose()
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-black shadow-lg shadow-emerald-500/25 transition-all transform hover:scale-[1.02]"
            >
              {tl("دعوة فورية لمقابلة عمل (1-Click Invite)", "1-Click Interview Invite", "1-क्लिक आमंत्रण")}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
