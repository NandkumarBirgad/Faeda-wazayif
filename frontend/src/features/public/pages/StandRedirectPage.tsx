/**
 * features/public/pages/StandRedirectPage.tsx
 *
 * Live Faeda Smart Stand Landing & Application Hub (/stand/:standId).
 * Connects directly to GET /api/v1/stand/:standId and POST /api/v1/stand/:standId/tap
 * so tapping a Seerat Faeda Card or submitting a quick walk-in form routes the candidate
 * straight into the host Company's or University's dedicated Faeda page.
 */
import { useState, useEffect } from "react"
import { useParams, Link } from "react-router-dom"
import { motion } from "framer-motion"
import { useTranslation } from "@/i18n"
import { apiClient } from "@/lib/api-client"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import {
  MapPin,
  Briefcase,
  Wifi,
  CheckCircle2,
  Send,
  User,
  ArrowRight,
  ArrowLeft,
  Laptop,
  GraduationCap,
  Building2,
  Zap,
  ShieldCheck,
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

interface StandDataState {
  standId: string
  standType: string
  companyId: number
  companyName: string
  companyNameEn: string
  location: string
  totalWalkins: number
  vacancies: StandVacancy[]
}

const DEFAULT_STAND_DATA: StandDataState = {
  standId: "SF-ALAHSA-01",
  standType: "company",
  companyId: 1,
  companyName: "أرامكو الرقمية والابتكار التقني",
  companyNameEn: "Aramco Digital Innovation Hub",
  location: "الأحساء - واحة الابتكار التقني",
  totalWalkins: 12,
  vacancies: [
    {
      id: 1,
      title: "مهندس نظم أمنية وسحابية (Cloud Security Engineer)",
      title_en: "Cloud Security Solutions Engineer",
      department: "الهندسة الرقمية والأمن السيبراني",
      job_type: "دوام كامل",
      location: "الأحساء / الظهران",
      experience: "2-5 سنوات",
      salary: "16,000 - 22,000 SAR",
    },
  ],
}

export function StandRedirectPage() {
  const { standId } = useParams<{ standId: string }>()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const [standData, setStandData] = useState<StandDataState>({
    ...DEFAULT_STAND_DATA,
    standId: standId || "SF-ALAHSA-01",
  })
  const [selectedJob, setSelectedJob] = useState<StandVacancy | null>(DEFAULT_STAND_DATA.vacancies[0])
  const [applyMode, setApplyMode] = useState<"card" | "form">("card")

  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [mobile, setMobile] = useState("")
  const [cardUidInput, setCardUidInput] = useState("SF-NFC-9821")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedEvent, setSubmittedEvent] = useState<{
    candidate_name: string
    job_title: string
    card_uid: string
  } | null>(null)

  useEffect(() => {
    let active = true
    const cleanStand = encodeURIComponent(standId || "SF-ALAHSA-01")
    apiClient
      .get<{
        success: boolean
        stand_id: string
        stand_type: string
        total_walkin_cvs: number
        company: {
          id: number
          name_ar: string
          name_en: string
          location: string
        }
        vacancies: StandVacancy[]
      }>(`/api/v1/stand/${cleanStand}`)
      .then((res) => {
        if (!active || !res.data?.success) return
        const vacs = res.data.vacancies?.length ? res.data.vacancies : DEFAULT_STAND_DATA.vacancies
        setStandData({
          standId: res.data.stand_id || standId || "SF-ALAHSA-01",
          standType: res.data.stand_type || "company",
          companyId: res.data.company?.id || 1,
          companyName: res.data.company?.name_ar || DEFAULT_STAND_DATA.companyName,
          companyNameEn: res.data.company?.name_en || res.data.company?.name_ar || DEFAULT_STAND_DATA.companyNameEn,
          location: res.data.company?.location || DEFAULT_STAND_DATA.location,
          totalWalkins: res.data.total_walkin_cvs || 0,
          vacancies: vacs,
        })
        setSelectedJob(vacs[0] || null)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [standId])

  const submitToStandApi = async (payload: Record<string, any>) => {
    setIsSubmitting(true)
    try {
      const cleanStand = encodeURIComponent(standData.standId)
      const res = await apiClient.post<{
        success: boolean
        event: { candidate_name: string; job_title: string; card_uid: string }
      }>(`/api/v1/stand/${cleanStand}/tap`, payload)
      if (res.data?.success) {
        setSubmittedEvent(res.data.event)
        setStandData((prev) => ({ ...prev, totalWalkins: prev.totalWalkins + 1 }))
        toast.success(
          L(
            "تم تسجيل ملفك عبر الستاند وإرساله مباشرة لنظام المنشأة والجامعة!",
            "Profile captured via Smart Stand and routed to Company/University ATS!"
          )
        )
      }
    } catch {
      toast.error(L("تعذر تسجيل المسح بالستاند", "Could not register stand tap"))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCardApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!cardUidInput.trim()) return
    await submitToStandApi({
      card_uid: cardUidInput.trim(),
      job_id: selectedJob?.id,
      job_title: selectedJob ? (language === "ar" ? selectedJob.title : selectedJob.title_en) : "",
    })
  }

  const handleWalkInFormApply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !mobile.trim()) {
      toast.error(L("يرجى ملء الاسم ورقم الجوال", "Please provide full name and mobile"))
      return
    }
    await submitToStandApi({
      full_name: fullName.trim(),
      email: email.trim(),
      mobile: mobile.trim(),
      job_id: selectedJob?.id,
      job_title: selectedJob ? (language === "ar" ? selectedJob.title : selectedJob.title_en) : "",
    })
  }

  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight

  return (
    <div
      className="min-h-screen bg-gradient-to-b from-[#030712] via-[#071325] to-[#030712] text-white py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />
      <div className="absolute top-1/4 -right-24 w-[450px] h-[450px] bg-[#22C7F2]/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 -left-24 w-[450px] h-[450px] bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10 space-y-6">
        {/* Stand Header Banner */}
        <div className="rounded-[2rem] border border-[#22C7F2]/30 bg-gradient-to-r from-[#0A1A36]/95 via-[#0F2247]/95 to-[#081628]/95 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-white/10">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#124BC9]/25 border border-[#22C7F2]/35 flex items-center justify-center text-[#22C7F2] shrink-0">
                {standData.standType === "university" ? <GraduationCap className="w-6 h-6" /> : <Building2 className="w-6 h-6" />}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[#22C7F2] tracking-wider uppercase">
                    {L("ستاند فائدة الذكي • سيرة فائدة", "FAEDA SMART STAND • SEERAT FAEDA")}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold font-mono">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>ONLINE</span>
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5 font-heading">
                  {language === "ar" ? standData.companyName : standData.companyNameEn}
                </h1>
                <p className="text-[11px] font-bold text-emerald-400 mt-0.5">
                  {L("مكانك ليس هنا فقط، مكانك حيث ينمو طموحك", "Your place isn't just here — your place is where your ambition grows")}
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1.5">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#081628] text-[#22C7F2] border border-[#22C7F2]/30 text-xs font-mono font-bold">
                <Laptop className="h-3.5 w-3.5" />
                <span>STAND: {standData.standId}</span>
              </span>
              <span className="text-[11px] text-slate-300 font-semibold">
                {standData.totalWalkins} {L("سيرة ذاتية مستلمة عبر الستاند", "CVs captured via this Stand")}
              </span>
            </div>
          </div>

          {/* Brochure 3-Step Mechanism Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#081628]/80 border border-white/10">
              <Wifi className="w-4 h-4 text-emerald-400 rotate-90 shrink-0" />
              <div>
                <div className="font-extrabold text-white">{L("١. تقريب البطاقة", "1. Tap Seerat Card")}</div>
                <div className="text-[11px] text-slate-400">{L("من ستاند فائدة", "Near Faeda Stand")}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#081628]/80 border border-white/10">
              <Zap className="w-4 h-4 text-[#22C7F2] shrink-0" />
              <div>
                <div className="font-extrabold text-white">{L("٢. قراءة فورية", "2. Instant Scan")}</div>
                <div className="text-[11px] text-slate-400">{L("لا ورق، لا فوضى", "Zero paper, seconds")}</div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#081628]/80 border border-white/10">
              <ShieldCheck className="w-4 h-4 text-sky-400 shrink-0" />
              <div>
                <div className="font-extrabold text-white">{L("٣. عرض الملف المهني", "3. Direct ATS Profile")}</div>
                <div className="text-[11px] text-slate-400">{L("في صفحة وظائف فائدة", "In dedicated Faeda Hub")}</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
            <MapPin className="h-4 w-4 text-[#22C7F2] shrink-0" />
            <span>{standData.location}</span>
          </div>
        </div>

        {/* Main Work Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Open Vacancies */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-extrabold text-sm font-heading">
                <Briefcase className="h-4 w-4 text-[#22C7F2]" />
                <span>{L("الفرص المتاحة في هذا الستاند", "Open Roles at this Stand")}</span>
              </div>
              <span className="text-xs text-slate-300 font-mono font-bold px-2.5 py-0.5 rounded-md bg-[#0F2247] border border-white/10">
                {standData.vacancies.length} {L("فرص", "roles")}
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
                      setSubmittedEvent(null)
                    }}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? "border-[#22C7F2] bg-gradient-to-r from-[#124BC9]/30 via-[#0F2247] to-[#081628] text-white shadow-xl"
                        : "border-white/10 bg-[#0F2247]/60 hover:border-white/25 text-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-extrabold text-white font-heading">
                          {language === "ar" ? job.title : job.title_en}
                        </h3>
                        <div className="text-[11px] text-slate-300 mt-1 flex flex-wrap items-center gap-2">
                          <span>{job.department}</span>
                          <span>•</span>
                          <span className="text-[#22C7F2] font-bold">{job.job_type}</span>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="h-6 w-6 rounded-full bg-[#22C7F2]/20 text-[#22C7F2] flex items-center justify-center shrink-0 border border-[#22C7F2]">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      )}
                    </div>

                    <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300 font-mono">
                      <span>{job.experience}</span>
                      <span className="font-bold text-emerald-400">{job.salary}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Instant Apply Panel */}
          <div className="lg:col-span-6">
            <div className="rounded-[2rem] border border-white/15 bg-[#0A1935]/95 backdrop-blur-2xl p-6 sm:p-7 shadow-2xl space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-white/10 gap-2">
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold text-white font-heading">
                    {L("التقديم الفوري عبر الستاند", "Instant Stand Submission")}
                  </h3>
                  <p className="text-[11px] text-[#22C7F2] mt-0.5 font-semibold truncate">
                    {selectedJob ? (language === "ar" ? selectedJob.title : selectedJob.title_en) : ""}
                  </p>
                </div>

                <div className="flex p-1 rounded-xl bg-[#081628] border border-white/10 shrink-0">
                  <button
                    type="button"
                    onClick={() => setApplyMode("card")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      applyMode === "card"
                        ? "bg-[#124BC9] text-white shadow-md"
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
                        ? "bg-[#124BC9] text-white shadow-md"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <User className="h-3 w-3" />
                    <span>{L("نموذج سريع", "Form")}</span>
                  </button>
                </div>
              </div>

              {submittedEvent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-6 text-center space-y-4"
                >
                  <div className="h-16 w-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-400 mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div>
                    <h4 className="text-lg font-extrabold text-white">
                      {L("تم تسجيل تقديمك وحفظه بالنظام!", "Saved Live in Faeda ATS!")}
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {L(
                        `المرشح: ${submittedEvent.candidate_name} — تم ربط ملفك مباشرة بصفحة المنشأة والجامعة للمراجعة والتواصل.`,
                        `Candidate: ${submittedEvent.candidate_name} — routed straight into the host's Faeda Stand pipeline.`
                      )}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link
                      to={submittedEvent.card_uid ? `/card/${submittedEvent.card_uid}` : "/candidate/applications"}
                      className="px-4 py-2 rounded-xl bg-[#124BC9]/30 border border-[#22C7F2]/35 text-[#22C7F2] text-xs font-bold"
                    >
                      {L("عرض البطاقة الموثقة", "View Card Identity")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSubmittedEvent(null)}
                      className="px-4 py-2 rounded-xl border border-white/15 bg-white/5 text-white text-xs font-bold cursor-pointer"
                    >
                      {L("تقديم طلب آخر", "Submit Another")}
                    </button>
                  </div>
                </motion.div>
              ) : applyMode === "card" ? (
                <form onSubmit={handleCardApply} className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#124BC9]/15 border border-[#22C7F2]/30 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-[#22C7F2]">
                      <Wifi className="h-4 w-4 rotate-90 animate-pulse" />
                      <span>{L("الربط اللاتلامسي الفوري (Card -> Stand -> ATS)", "Instant NFC Sync (Card -> Stand -> ATS)")}</span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">
                      {L(
                        "عند تقريب بطاقة 'سيرة فائدة' من الستاند، ينتقل ملفك الكامل تلقائياً إلى لوحة الشركة أو الجامعة بدون أوراق.",
                        "Tapping your Seerat Faeda Card routes your verified digital CV directly into the company/university hub."
                      )}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5 font-mono">
                      {L("معرّف بطاقة سيرة فائدة (جرب SF-NFC-9821 أو SF-CARD-8832):", "Seerat Faeda Card UID (try SF-NFC-9821):")}
                    </label>
                    <input
                      type="text"
                      value={cardUidInput}
                      onChange={(e) => setCardUidInput(e.target.value)}
                      placeholder="SF-NFC-9821"
                      required
                      className="w-full px-4 py-2.5 rounded-xl bg-[#081628] border border-white/15 text-white text-xs font-mono focus:border-[#22C7F2] focus:outline-none uppercase"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#124BC9] to-cyan-600 hover:brightness-110 text-white font-extrabold text-xs shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Wifi className="h-4 w-4 rotate-90" />
                    <span>
                      {isSubmitting
                        ? L("جاري التسجيل بالستاند...", "Recording Tap...")
                        : L("تقريب البطاقة والتقديم الفوري", "Tap Card & Apply Instantly")}
                    </span>
                    <ArrowIcon className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleWalkInFormApply} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {L("الاسم الكامل:", "Full Name:")}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#081628] border border-white/15 text-white text-xs focus:border-[#22C7F2] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        {L("رقم الجوال:", "Mobile:")}
                      </label>
                      <input
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#081628] border border-white/15 text-white text-xs font-mono focus:border-[#22C7F2] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        {L("البريد الإلكتروني:", "Email:")}
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#081628] border border-white/15 text-white text-xs focus:border-[#22C7F2] focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#124BC9] to-cyan-600 hover:brightness-110 text-white font-extrabold text-xs shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    <span>
                      {isSubmitting
                        ? L("جاري الحفظ...", "Saving...")
                        : L("إرسال التقديم المباشر عبر الستاند", "Submit Direct Stand Profile")}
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
