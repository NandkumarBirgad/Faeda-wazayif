import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { GraduationCap, Calendar, MessageSquare, Download, X } from "lucide-react"
import { Link } from "react-router-dom"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import toast from "react-hot-toast"
import type { PostArticle } from "../../types/posts.types"

interface CoopDossierModalProps {
  post: PostArticle | null
  onClose: () => void
}

export const CoopDossierModal: React.FC<CoopDossierModalProps> = ({ post, onClose }) => {
  const { tl } = useTrilingual()

  if (!post || !post.coopDetails) return null

  const coop = post.coopDetails
  const completionPct = Math.round((coop.completedHours / coop.totalHours) * 100)

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#091424] border border-secondary/40 shadow-2xl p-6 sm:p-8 space-y-6 text-start"
        >
          {/* Modal Header */}
          <div className="flex items-start justify-between pb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-secondary/20 text-secondary border border-secondary/35">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white font-heading">
                  {tl("سجل ساعات التدريب التعاوني المعتمد (400 ساعة)", "Accredited 400h Co-op Training Dossier", "400 घंटे का प्रशिक्षण रिकॉर्ड")}
                </h3>
                <p className="text-xs text-secondary font-bold mt-0.5">
                  {coop.universityName} • {coop.hostCompanyName}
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

          {/* Verified Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-2xl bg-card/60 border border-white/10 text-center">
              <span className="text-[10px] text-muted-foreground block">{tl("الساعات المنجزة", "Logged Hours", "घंटे")}</span>
              <span className="text-lg font-black text-emerald-400 font-mono mt-0.5 block">
                {coop.completedHours} / {coop.totalHours}h
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-card/60 border border-white/10 text-center">
              <span className="text-[10px] text-muted-foreground block">{tl("نسبة الإنجاز", "Completion", "प्रतिशत")}</span>
              <span className="text-lg font-black text-secondary font-mono mt-0.5 block">{completionPct}%</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-card/60 border border-white/10 text-center">
              <span className="text-[10px] text-muted-foreground block">{tl("التقييم النصفي", "Midterm Score", "मिडटर्म")}</span>
              <span className="text-lg font-black text-amber-400 font-mono mt-0.5 block">28 / 30</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-card/60 border border-white/10 text-center">
              <span className="text-[10px] text-muted-foreground block">{tl("حالة الاعتماد", "Accreditation", "स्थिति")}</span>
              <span className="text-xs font-bold text-emerald-400 mt-1 block">نشط ومعتمد ✅</span>
            </div>
          </div>

          {/* Week-by-Week Milestone Breakdown */}
          <div className="space-y-3">
            <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-secondary" />
              <span>{tl("سجل الأسابيع الميدانية والمهام المنجزة", "Weekly Logbook & Field Milestones", "साप्ताहिक विवरण")}</span>
            </h4>

            <div className="space-y-2 text-xs">
              {[
                { week: "الأسبوع 1 - 2", title: "التهيئة وهندسة البيئة السحابية للشركة", hours: "80h", status: "معتمد من المشرفين ✅" },
                { week: "الأسبوع 3 - 4", title: "بناء واجهات الحاويات والخدمات المصغرة Docker", hours: "80h", status: "معتمد من المشرفين ✅" },
                { week: "الأسبوع 5 - 6", title: "أتمتة خطوط الاختبار والتكامل المستمر CI/CD", hours: "80h", status: "معتمد من المشرفين ✅" },
                { week: "الأسبوع 7 - 8", title: "مراقبة واختبار أمان البنية التحتية", hours: "70h", status: "معتمد من المشرفين ✅" },
                { week: "الأسبوع 9 - 10", title: "مشروع التخرج الميداني النهائي (قيد الإنجاز)", hours: "90h", status: "جاري التنفيذ ⏳" },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="font-bold text-white block">{row.week}: {row.title}</span>
                    <span className="text-[10px] text-muted-foreground mt-0.5 block">{row.status}</span>
                  </div>
                  <span className="font-mono font-bold text-secondary text-xs">{row.hours}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Signatures & Official Faculty Seal */}
          <div className="p-4 rounded-2xl bg-[#07152E]/85 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-muted-foreground block text-[10px]">{tl("المشرف الأكاديمي المعتمد:", "Faculty Supervisor:", "पर्यवेक्षक:")}</span>
              <span className="font-bold text-white block mt-0.5">{coop.supervisorName}</span>
              <span className="text-[10px] text-slate-400">{coop.supervisorTitle}</span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/chat?conversationId=5"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition-all shadow-md"
              >
                <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                <span>{tl("مراسلة الدكتور في الشات", "Message Doctor", "चैट करें")}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  toast.success(tl("جاري تصدير وتحميل تقرير الاعتماد الأكاديمي المعتمد (PDF)...", "Downloading official accreditation report...", "रिपोर्ट डाउनलोड हो रही है..."))
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/90 text-primary-foreground text-xs font-black transition-all shadow-md"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{tl("تحميل التقرير (PDF)", "Download Report", "डाउनलोड")}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
