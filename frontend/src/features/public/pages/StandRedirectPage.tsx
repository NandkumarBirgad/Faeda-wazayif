/**
 * features/public/pages/StandRedirectPage.tsx
 *
 * Fast Walk-in Stand Landing & Application Hub (/stand/:standId).
 * Loads instantly when a job seeker or professional scans/taps the physical desktop
 * "Faeda Smart Stand" displayed at company receptions, booths, or university incubators.
 * Displays host company vacancies and allows 1-click apply with Seerat Faeda Card or quick walk-in form.
 */
import { useState } from "react"
import { useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { useTranslation } from "@/i18n"
import {
  MapPin,
  Briefcase,
  Wifi,
  Sparkles,
  CheckCircle2,
  Send,
  User,
  Upload,
  ArrowRight,
  ArrowLeft,
  Laptop,
} from "lucide-react"
import toast from "react-hot-toast"

interface StandVacancy {
  id: number
  title: string
  title_en: string
  department: string
  job_type: string
  location: string
  experience: string
  salary: string
}

export function StandRedirectPage() {
  const { standId } = useParams<{ standId: string }>()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? (hi || en) : en

  // Simulated host company where the stand is installed
  const standData = {
    standId: standId || "SF-ALAHSA-01",
    companyName: "شركة أرامكو الرقمية والابتكار التقني (Aramco Digital)",
    companyNameEn: "Aramco Digital Innovation Hub",
    location: "الأحساء - واحة الابتكار التقني / الجناح الرئيسي",
    locationEn: "Al-Ahsa Innovation Oasis / Main Executive Booth",
    receptionNote:
      "أهلاً بك في جناحنا التوظيفي! ضع بطاقة 'سيرة فائدة' في الستاند أو قدّم طلبك مباشرة هنا للانضمام إلى فرقنا الرقمية.",
    receptionNoteEn:
      "Welcome to our talent booth! Tap your Seerat Faeda Card on the desk stand or submit a fast walk-in application directly below.",
    vacancies: [
      {
        id: 101,
        title: "مهندس نظم أمنية وسحابية (Cloud Security Engineer)",
        title_en: "Cloud Security Solutions Engineer",
        department: "الهندسة الرقمية والأمن السيبراني",
        job_type: "دوام كامل (مقر العمل)",
        location: "الأحساء / الظهران",
        experience: "2-5 سنوات",
        salary: "16,000 - 22,000 SAR",
      },
      {
        id: 102,
        title: "مطور واجهات ومصمم تجربة مستخدم (Senior Fullstack/UI)",
        title_en: "Senior Fullstack / UI Engineer",
        department: "الابتكار الرقمي والتطبيقات الذكية",
        job_type: "دوام كامل (هجين)",
        location: "الأحساء",
        experience: "3+ سنوات",
        salary: "14,000 - 19,000 SAR",
      },
      {
        id: 103,
        title: "أخصائي علم بيانات وذكاء اصطناعي (AI & Data Scientist)",
        title_en: "AI & Machine Learning Specialist",
        department: "حلول الذكاء الاصطناعي التوليدي",
        job_type: "دوام كامل",
        location: "الأحساء / الرياض",
        experience: "1-4 سنوات",
        salary: "15,000 - 21,000 SAR",
      },
    ] as StandVacancy[],
  }

  // Selected job for application
  const [selectedJob, setSelectedJob] = useState<StandVacancy | null>(standData.vacancies[0])
  const [applyMode, setApplyMode] = useState<"card" | "form">("card")

  // Fast form state
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [mobile, setMobile] = useState("")
  const [cardUidInput, setCardUidInput] = useState("SF-CARD-8832")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedSuccessfully, setSubmittedSuccessfully] = useState(false)

  const handleCardApply = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    setTimeout(() => {
      setIsSubmitting(false)
      setSubmittedSuccessfully(true)
      toast.success(
        L(
          "تم إرسال سيرتك الذاتية الموثقة عبر الستاند بنجاح!",
          "Verified CV submitted via Stand successfully!",
          "सैरत फ़ायदा स्टैंड से आवेदन सफल रहा!"
        )
      )
    }, 1200)
  }

  const handleWalkInFormApply = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName || !mobile) {
      toast.error(L("يرجى ملء الاسم ورقم الجوال", "Please provide name and mobile number"))
      return
    }

    setIsSubmitting(true)
    setTimeout(() => {
      setIsSubmitting(false)
      setSubmittedSuccessfully(true)
      toast.success(
        L(
          "تم تسجيل طلبك المباشر في لوحة تحكم المنشأة!",
          "Walk-in candidate profile registered successfully!",
          "आवेदन सफलतापूर्वक प्राप्त हुआ!"
        )
      )
    }, 1200)
  }

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#030712] via-[#071325] to-[#030712] text-white py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Background glow effects */}
      <div className="absolute top-1/4 -right-24 w-[450px] h-[450px] bg-cyan-500/12 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-24 w-[450px] h-[450px] bg-emerald-500/12 rounded-full blur-[150px] pointer-events-none" />

      {/* Grid texture */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b08_1px,transparent_1px),linear-gradient(to_bottom,#1e293b08_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10 space-y-8">
        {/* ── Stand Hardware Banner ─────────────────────────────────────── */}
        <div className="rounded-[2.2rem] border-2 border-cyan-500/30 bg-gradient-to-r from-slate-900/95 via-[#0A1A2F]/95 to-slate-900/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          {/* Subtle top edge shine */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />

          {/* Top Stand Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 pb-6 border-b border-slate-800">
            <div className="flex items-center gap-3.5">
              {/* 3 Hexagons Brand */}
              <div className="flex items-center gap-1.5 p-1 rounded-lg bg-black/40 border border-white/10 shadow-inner">
                <span className="w-3.5 h-4.5 rounded-sm bg-[#801B2B] inline-block shadow-md transform -skew-x-2" />
                <span className="w-3.5 h-4.5 rounded-sm bg-[#1E429F] inline-block shadow-md transform -skew-x-2" />
                <span className="w-3.5 h-4.5 rounded-sm bg-[#046C4E] inline-block shadow-md transform -skew-x-2" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-cyan-400 font-mono tracking-wider">
                    {L("ستاند التوظيف الذكي المباشر", "FAEDA SMART DESK STAND HUB")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>ONLINE</span>
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black text-white mt-0.5 font-heading">
                  {language === "ar" ? standData.companyName : standData.companyNameEn}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-950/80 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold shadow-inner">
                <Laptop className="h-3.5 w-3.5 text-cyan-400" />
                <span>STAND: {standData.standId}</span>
              </span>
            </div>
          </div>

          {/* Location and Welcome Note */}
          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300 font-semibold">
              <MapPin className="h-4 w-4 text-cyan-400 shrink-0" />
              <span>{language === "ar" ? standData.location : standData.locationEn}</span>
            </div>
            <div className="text-emerald-400 font-bold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 animate-pulse" />
              <span>{L("استقبال فوري مباشر بدون انتظار", "Fast Walk-in Priority Ingestion")}</span>
            </div>
          </div>

          <p className="mt-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed font-sans bg-slate-950/60 p-4 rounded-2xl border border-slate-800 shadow-inner">
            {language === "ar" ? standData.receptionNote : standData.receptionNoteEn}
          </p>
        </div>

        {/* ── Main Work Area: Select Vacancy & Apply ─────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Open Vacancies (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold text-sm font-heading">
                <Briefcase className="h-4 w-4 text-cyan-400" />
                <span>{L("الفرص المتاحة في هذا الجناح", "Active Vacancies at this Stand")}</span>
              </div>
              <span className="text-xs text-slate-400 font-mono font-bold px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800">
                {standData.vacancies.length} {L("وظائف", "jobs")}
              </span>
            </div>

            <div className="space-y-3">
              {standData.vacancies.map((job) => {
                const isSelected = selectedJob?.id === job.id
                return (
                  <div
                    key={job.id}
                    onClick={() => {
                      setSelectedJob(job)
                      setSubmittedSuccessfully(false)
                    }}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 shadow-md ${
                      isSelected
                        ? "border-cyan-400 bg-gradient-to-r from-cyan-950/70 via-slate-900 to-slate-900 text-white shadow-xl shadow-cyan-950/40 ring-1 ring-cyan-400/50 scale-[1.01]"
                        : "border-slate-800/80 bg-slate-900/60 hover:border-slate-700 text-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-white font-heading">
                          {language === "ar" ? job.title : job.title_en}
                        </h3>
                        <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                          <span>{job.department}</span>
                          <span>•</span>
                          <span className="text-cyan-300 font-semibold">{job.job_type}</span>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="h-6 w-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 border border-cyan-400">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>{job.experience}</span>
                      <span className="font-bold text-cyan-300">{job.salary}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right: Instant Application Box (6 cols) */}
          <div className="lg:col-span-6">
            <div className="rounded-[2.2rem] border-2 border-slate-700/80 bg-slate-900/95 backdrop-blur-2xl p-6 sm:p-7 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white font-heading">
                    {L("التقديم السريع للمرشحين", "Fast Walk-in Submission")}
                  </h3>
                  <p className="text-[11px] text-cyan-300 mt-0.5 font-semibold truncate max-w-xs">
                    {selectedJob
                      ? language === "ar"
                        ? selectedJob.title
                        : selectedJob.title_en
                      : ""}
                  </p>
                </div>

                {/* Switch Apply Method */}
                <div className="flex p-1 rounded-xl bg-slate-950 border border-slate-800 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setApplyMode("card")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      applyMode === "card"
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <Wifi className="h-3 w-3 rotate-90" />
                    <span>{L("بطاقة سيرة", "NFC Card")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setApplyMode("form")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      applyMode === "form"
                        ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <User className="h-3 w-3" />
                    <span>{L("نموذج سريع", "Form")}</span>
                  </button>
                </div>
              </div>

              {submittedSuccessfully ? (
                /* Success Screen with Luxury Receipt */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-8 text-center space-y-4"
                >
                  <div className="h-16 w-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 mx-auto shadow-lg shadow-emerald-950/60">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white font-heading">
                      {L("تم تسجيل تقديمك بنجاح في نظام المنشأة!", "Application Registered Successfully!")}
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 max-w-sm mx-auto leading-relaxed font-sans">
                      {L(
                        "تم إرسال بياناتك وسيرتك الذاتية الموثقة إلى مسؤولي التوظيف في الجناح، وستصلك إشعارات المتابعة عبر الرسائل والبريد.",
                        "Your verified credentials have been dispatched directly to the booth hiring team. You will receive real-time status updates via SMS and email."
                      )}
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-mono shadow-inner">
                    TAGGED: VIA FAEDA SMART STAND #{standData.standId}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSubmittedSuccessfully(false)}
                    className="py-2.5 px-6 rounded-xl border border-slate-700 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    {L("تقديم طلب آخر", "Submit Another Application")}
                  </button>
                </motion.div>
              ) : applyMode === "card" ? (
                /* Mode 1: 1-Tap Apply via Seerat Faeda Card */
                <form onSubmit={handleCardApply} className="space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-2 shadow-inner">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                      <Wifi className="h-4 w-4 rotate-90 text-emerald-400 animate-pulse" />
                      <span>{L("الربط اللاتلامسي الفوري عبر NFC", "Instant Contactless NFC Sync")}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {L(
                        "عند إدخال بطاقة 'سيرة فائدة' في الستاند، يقرأ النظام معرف البطاقة ويربط سيرتك الذاتية المعتمدة فوراً دون كتابة يدوية.",
                        "When your Seerat Faeda Card is inserted in the stand, the system matches your verified cloud resume directly."
                      )}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1.5 font-mono">
                      {L("معرّف بطاقة سيرة فائدة (Card UID):", "Seerat Faeda Card UID:")}
                    </label>
                    <input
                      type="text"
                      value={cardUidInput}
                      onChange={(e) => setCardUidInput(e.target.value)}
                      placeholder="SF-CARD-XXXX"
                      required
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-mono focus:border-emerald-500 focus:outline-none uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs shadow-xl shadow-emerald-950/60 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Wifi className="h-4 w-4 rotate-90" />
                    <span>
                      {isSubmitting
                        ? L("جاري إرسال الطلب عبر الستاند...", "Submitting via Stand...")
                        : L("إرسال التقديم الفوري بالبطاقة (Instant Apply)", "Submit Instant Application")}
                    </span>
                    <ArrowIcon className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                /* Mode 2: Quick Walk-in Candidate Form */
                <form onSubmit={handleWalkInFormApply} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-1">
                      {L("الاسم الكامل:", "Full Name:")}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثال: عبد الله بن فهد"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-cyan-500 focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        {L("رقم الجوال:", "Mobile Number:")}
                      </label>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="05XXXXXXXX"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-mono focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        {L("البريد الإلكتروني:", "Email:")}
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 text-center cursor-pointer hover:border-cyan-500/50 transition-colors">
                    <Upload className="h-4 w-4 text-cyan-400 mx-auto mb-1" />
                    <span className="text-[11px] text-slate-300 block font-semibold">
                      {L("أرفق السيرة الذاتية PDF (اختياري)", "Attach Resume PDF (Optional)")}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs shadow-xl shadow-cyan-950/60 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {isSubmitting
                        ? L("جاري حفظ الطلب بالستاند...", "Submitting walk-in profile...")
                        : L("إرسال طلب التقديم المباشر", "Submit Walk-in Application")}
                    </span>
                    <ArrowIcon className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
