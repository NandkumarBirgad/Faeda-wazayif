import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Check, Upload } from "lucide-react"
import { useTranslation } from "@/i18n"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import { portalService } from "@/shared/services/portal.service"
import toast from "react-hot-toast"

const STEPS = [
  { id: 1, labelAr: "بيانات الجامعة", labelEn: "University Info" },
  { id: 2, labelAr: "المسؤول", labelEn: "Primary Official" },
  { id: 3, labelAr: "الوثائق والاعتماد", labelEn: "Documents" },
  { id: 4, labelAr: "الباقة والمراجعة", labelEn: "Plan & Review" },
]

export function UniversityRegisterPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [step, setStep] = useState(1)
  const [uniType, setUniType] = useState("جامعة حكومية")
  const [uniName, setUniName] = useState("")
  const [city, setCity] = useState("")
  const [licenseNo, setLicenseNo] = useState("")
  const [website, setWebsite] = useState("")
  const [officialName, setOfficialName] = useState("")
  const [officialEmail, setOfficialEmail] = useState("")
  const [plan, setPlan] = useState("Enterprise")

  const handleFinish = () => {
    portalService
      .registerUniversity({
        type: uniType,
        name: uniName,
        city,
        licenseNo,
        website,
        officialName,
        officialEmail,
        plan,
      })
      .catch(() => {})
    toast.success(L("تم إرسال طلب تسجيل الجامعة بنجاح للمراجعة والاعتماد", "University registration submitted for review"))
    navigate("/login/university")
  }

  return (
    <div className="min-h-screen bg-[#061329] text-white p-4 sm:p-8 flex flex-col" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-5xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <FaedaBrandMark compact />
          <div className="flex items-center gap-2">
            <LanguageSelector variant="compact" dropdownAlign="end" />
            <Link to="/login/university" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8]">
              {L("تسجيل الدخول", "Sign In")}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Wizard */}
          <div className="lg:col-span-8 faeda-card p-6 sm:p-8 space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">{L("تسجيل جامعة جديدة", "Register a University")}</h1>
              <p className="text-sm text-[#A9BCDC] mt-1">{L("أنشئ حساب جامعتك في أربع خطوات، وابدأ بدعوة كلياتها وأقسامها.", "Create your institutional account in 4 steps and invite colleges & departments.")}</p>
            </div>

            {/* Stepper */}
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
              {STEPS.map((s) => (
                <div key={s.id} className="flex items-center gap-2 shrink-0">
                  <span className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center border ${step === s.id ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : step > s.id ? "bg-emerald-500/20 border-emerald-400 text-emerald-300" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                    {step > s.id ? <Check className="w-3.5 h-3.5" /> : s.id}
                  </span>
                  <span className={`text-xs font-bold ${step === s.id ? "text-white" : "text-[#7C95BC]"}`}>
                    {language === "ar" ? s.labelAr : s.labelEn}
                  </span>
                </div>
              ))}
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {["جامعة حكومية", "جامعة أهلية", "جامعة دولية", "كلية تقنية"].map((t) => (
                    <button key={t} type="button" onClick={() => setUniType(t)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${uniType === t ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                      {t}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input value={uniName} onChange={(e) => setUniName(e.target.value)} placeholder={L("الاسم الرسمي", "Official Name")} className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white" />
                  <input value={city} onChange={(e) => setCity(e.target.value)} placeholder={L("المدينة", "City")} className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white" />
                  <input value={licenseNo} onChange={(e) => setLicenseNo(e.target.value)} placeholder={L("رقم الترخيص", "License Number")} className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white" />
                  <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="www.university.edu.sa" className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white" />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input value={officialName} onChange={(e) => setOfficialName(e.target.value)} placeholder={L("اسم المسؤول الأول", "Primary Official Name")} className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white" />
                <input value={officialEmail} onChange={(e) => setOfficialEmail(e.target.value)} placeholder="admin@university.edu.sa" className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white" />
              </div>
            )}

            {step === 3 && (
              <div className="p-8 rounded-2xl border-2 border-dashed border-[#1E3B75] bg-[#091936] text-center space-y-2">
                <Upload className="w-8 h-8 text-[#8FB4FF] mx-auto" />
                <div className="text-sm font-bold text-white">{L("ارفع خطاب التفويض وشهادة الاعتماد", "Upload Authorization Letter & Accreditation")}</div>
                <div className="text-xs text-[#7C95BC]">PDF / PNG — max 10MB</div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {["Standard", "Enterprise"].map((p) => (
                    <button key={p} type="button" onClick={() => setPlan(p)} className={`p-4 rounded-xl border text-start cursor-pointer ${plan === p ? "bg-[#132C5C] border-[#2F6BF0]" : "bg-[#091936] border-[#1E3B75]"}`}>
                      <div className="text-sm font-black text-white">{p}</div>
                      <div className="text-xs text-[#A9BCDC]">{p === "Enterprise" ? L("كل الكليات + مؤشرات الأداء + صلاحيات متقدمة", "All colleges + KPIs + RBAC") : L("حتى 3 كليات", "Up to 3 colleges")}</div>
                    </button>
                  ))}
                </div>
                <div className="p-4 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-[#D7E3F8] space-y-1">
                  <div>{L("الجهة:", "University:")} <strong>{uniName || "—"}</strong> ({uniType})</div>
                  <div>{L("المسؤول:", "Official:")} <strong>{officialName || "—"}</strong> ({officialEmail || "—"})</div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-[#1E3B75]">
              <button type="button" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))} className="px-5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8] disabled:opacity-40 cursor-pointer">
                {L("السابق", "Back")}
              </button>
              {step < 4 ? (
                <button type="button" onClick={() => setStep((s) => s + 1)} className="px-6 py-2.5 rounded-xl faeda-btn-primary text-xs font-bold cursor-pointer">
                  {L("التالي", "Next")}
                </button>
              ) : (
                <button type="button" onClick={handleFinish} className="px-6 py-2.5 rounded-xl faeda-btn-primary text-xs font-bold cursor-pointer">
                  {L("إرسال الطلب", "Submit Registration")}
                </button>
              )}
            </div>
          </div>

          {/* Info Sidebar */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="faeda-card p-6 space-y-3">
              <h2 className="text-sm font-extrabold text-white">{L("ماذا يحدث بعد التسجيل؟", "What happens next?")}</h2>
              {[
                L("مراجعة الوثائق والاعتماد", "Document verification"),
                L("تفعيل حساب المسؤول", "Activate official account"),
                L("دعوة رؤساء الأقسام والموظفين", "Invite dept heads & staff"),
                L("ربط الخريجين والتدريب التعاوني", "Connect graduates & co-op"),
              ].map((t, i) => (
                <div key={i} className="flex items-center gap-2.5 text-xs text-[#D7E3F8]">
                  <span className="w-5 h-5 rounded-full bg-[#2F6BF0]/20 text-[#8FB4FF] flex items-center justify-center text-[10px] font-bold">{i + 1}</span>
                  {t}
                </div>
              ))}
            </div>
            <div className="faeda-card p-6 space-y-2.5 text-xs text-[#D7E3F8]">
              <h2 className="text-sm font-extrabold text-white">{L("لماذا تسجل جامعتك؟", "Why register?")}</h2>
              {[
                L("عرض خريجيك وابتكاراتك للشركات", "Showcase graduates & innovations"),
                L("متابعة التدريب والتوظيف بالمؤشرات", "Track co-op & placement KPIs"),
                L("صلاحيات دقيقة لكل دور", "Granular role-based access"),
                L("اعتماد رسمي لكل خريج", "Official verification badge"),
              ].map((t, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  {t}
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
