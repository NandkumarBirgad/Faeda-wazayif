import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Type, Check, Sparkles, X, Palette } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"

export interface FontOption {
  key: string
  nameAr: string
  nameEn: string
  tagAr: string
  tagEn: string
  familyClass: string
  descriptionAr: string
  descriptionEn: string
  previewTextAr: string
  previewTextEn: string
}

export const ARABIC_FONTS: FontOption[] = [
  {
    key: "cairo",
    nameAr: "خط القاهرة (Cairo)",
    nameEn: "Cairo Font",
    tagAr: "الافتراضي المتوازن",
    tagEn: "Balanced Standard",
    familyClass: "font-['Cairo']",
    descriptionAr: "الخط الكلاسيكي العصري المعتمد والأكثر شعبية وتوازناً في المنصات السعودية والخليجية.",
    descriptionEn: "Modern balanced Arabic typeface popular across premier Gulf digital platforms.",
    previewTextAr: "منصة فائدة: بوابتك لربط الكفاءات الوطنية بالشركات والجامعات",
    previewTextEn: "Faeda Platform: Gateway to national talents and careers",
  },
  {
    key: "alexandria",
    nameAr: "خط الإسكندرية (Alexandria)",
    nameEn: "Alexandria Font",
    tagAr: "هندسي فائق التقنية",
    tagEn: "Geometric High-Tech",
    familyClass: "font-['Alexandria']",
    descriptionAr: "خط عربي هندسي معاصر يتميز بدقة الحروف والحدة البصرية للواجهات الرقمية المبتكرة.",
    descriptionEn: "Precision geometric Arabic typography engineered for tech-forward ecosystems.",
    previewTextAr: "ابتكارات الكوادر الإبداعية وحملات الاستقطاب الذكية",
    previewTextEn: "Creative talent innovations and smart campaigns",
  },
  {
    key: "readex",
    nameAr: "خط ريديكس برو (Readex Pro)",
    nameEn: "Readex Pro",
    tagAr: "تقني ومبسط لوادي السيليكون",
    tagEn: "Minimalist Silicon Valley",
    familyClass: "font-['Readex_Pro']",
    descriptionAr: "مستوحى من تصميم واجهات التطبيقات العالمية؛ انسيابي ومريح جداً على شاشات الجوال والتطبيقات.",
    descriptionEn: "Sleek, minimalist design tailored for mobile apps and high-performance UIs.",
    previewTextAr: "استوديو مقابلات الفيديو الشخصية والتقييم الفوري المعتمد",
    previewTextEn: "Video interview studio and instant verified scoring",
  },
  {
    key: "ibm",
    nameAr: "آي بي إم بلكس (IBM Plex Sans Arabic)",
    nameEn: "IBM Plex Sans Arabic",
    tagAr: "شركاتي ورسمي ومؤسسي",
    tagEn: "Enterprise & Corporate",
    familyClass: "font-['IBM_Plex_Sans_Arabic']",
    descriptionAr: "الخط الرسمي لقطاع الأعمال والمنصات المؤسسية والحكومية؛ رصين وموثوق وواضح في كافة الأحجام.",
    descriptionEn: "Corporate-grade typeface crafted for institutional trust and data readability.",
    previewTextAr: "مؤشرات تفاعل العملاء وتحليلات الأبحاث العلمية الميدانية",
    previewTextEn: "Client engagement metrics and scientific research insights",
  },
  {
    key: "almarai",
    nameAr: "خط المراعي (Almarai)",
    nameEn: "Almarai Font",
    tagAr: "إعلامي ومريح للقراءة",
    tagEn: "Editorial & High Legibility",
    familyClass: "font-['Almarai']",
    descriptionAr: "تصميم سلس يتمتع بوضوح استثنائي للنصوص الطويلة، المقالات المهنية، وقراءة السير الذاتية.",
    descriptionEn: "Optimized for long-form reading, candidate profiles, and career articles.",
    previewTextAr: "الملف المهني الموحد وشبكة العلاقات بين الشركات والجامعات",
    previewTextEn: "Unified professional network across companies and universities",
  },
  {
    key: "tajawal",
    nameAr: "خط تجوال (Tajawal)",
    nameEn: "Tajawal Font",
    tagAr: "انسيابي وأنيق",
    tagEn: "Fluid & Elegant",
    familyClass: "font-['Tajawal']",
    descriptionAr: "خط عربي ذو انحناءات متناسقة يمنح إحساساً بالفخامة وحداثة التجربة الرقمية في التطبيق.",
    descriptionEn: "Graceful curves imparting an elevated sense of luxury and polish.",
    previewTextAr: "رحلة توظيف استثنائية ترتقي بمعايير تجربة العميل والكوادر",
    previewTextEn: "Exceptional hiring experience elevating customer standards",
  },
]

interface FancyFontSwitcherModalProps {
  isOpen: boolean
  onClose: () => void
}

export function FancyFontSwitcherModal({ isOpen, onClose }: FancyFontSwitcherModalProps) {
  const { language } = useTranslation()
  const [selectedFont, setSelectedFont] = useState<string>("cairo")

  useEffect(() => {
    const saved = localStorage.getItem("faeda_font") || "cairo"
    setSelectedFont(saved)
  }, [])

  const handleApplyFont = (fontKey: string) => {
    setSelectedFont(fontKey)
    localStorage.setItem("faeda_font", fontKey)
    document.body.setAttribute("data-font", fontKey)

    const fontObj = ARABIC_FONTS.find((f) => f.key === fontKey)
    toast.success(
      language === "ar"
        ? `تم تفعيل ${fontObj?.nameAr || fontKey} بنجاح عبر المنصة! ✨`
        : `Applied ${fontObj?.nameEn || fontKey} across the platform! ✨`,
      { icon: "🎨" }
    )
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xl p-3 sm:p-6 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-3xl rounded-3xl bg-[#091830]/95 border border-primary/30 p-6 sm:p-8 shadow-2xl text-start space-y-6 relative max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 end-5 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-muted-foreground hover:text-white transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === "ar" ? "تخصيص الهوية والخطوط الفاخرة" : "Fancy Arabic Typography"}</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white font-heading">
            {language === "ar" ? "اختر الخط العربي الفاخر للمنصة" : "Select Platform Arabic Typeface"}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground">
            {language === "ar"
              ? "مجموعة متناسقة من أفخم الخطوط العربية الاحترافية لتخصيص الواجهة حسب ذوقك وضمان تجربة بصرية فائقة الجمال."
              : "Curated premium Arabic fonts designed to tailor platform aesthetics and mobile-app feel."}
          </p>
        </div>

        {/* Fonts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARABIC_FONTS.map((font) => {
            const isCurrent = selectedFont === font.key
            return (
              <div
                key={font.key}
                onClick={() => handleApplyFont(font.key)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between space-y-3 ${
                  isCurrent
                    ? "bg-primary/20 border-primary ring-2 ring-primary/40 shadow-xl shadow-primary/20"
                    : "bg-white/5 border-white/10 hover:border-white/25 hover:bg-white/[0.08]"
                }`}
              >
                {/* Header row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-white/10 text-primary">
                      <Type className="w-4 h-4" />
                    </span>
                    <span className="font-extrabold text-white text-sm">
                      {language === "ar" ? font.nameAr : font.nameEn}
                    </span>
                  </div>

                  {isCurrent ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                      <Check className="w-3 h-3" />
                      <span>{language === "ar" ? "مفعّل" : "Active"}</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-white/5 text-muted-foreground">
                      {language === "ar" ? font.tagAr : font.tagEn}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {language === "ar" ? font.descriptionAr : font.descriptionEn}
                </p>

                {/* Live Font Sample */}
                <div
                  className={`p-3 rounded-xl bg-[#07152E]/85 border border-white/5 text-slate-100 text-sm font-medium ${font.familyClass}`}
                  dir="rtl"
                >
                  {language === "ar" ? font.previewTextAr : font.previewTextEn}
                </div>
              </div>
            )
          })}
        </div>

        {/* Footer info & Apply button */}
        <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-primary" />
            <span>
              {language === "ar"
                ? "يتم حفظ اختيارك تلقائياً وتطبيقه على كافة الصفحات والحسابات"
                : "Choice is automatically preserved across all platform views."}
            </span>
          </span>

          <Button
            onClick={onClose}
            className="w-full sm:w-auto rounded-xl px-6 bg-primary hover:bg-primary/90 text-white font-bold text-xs"
          >
            {language === "ar" ? "إغلاق ومتابعة التصفح" : "Done"}
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
