/**
 * features/auth/pages/Register.tsx
 *
 * Screens #02 & #03 — Job Seeker Registration (/auth/register) & Company Registration (/auth/register?role=company)
 * Rebuilt to match PDF pages 6 & 7:
 *   - Public top bar (FaedaBrandMark + 5 links + bell + guest pill "زائر / تسجيل جديد")
 *   - 4-step pill bar with Arabic-Indic digits:
 *       #02 Candidate: ١ بياناتك • ٢ التحقق • ٣ مسارك المهني • ٤ الموافقة
 *       #03 Company:   ١ بيانات الشركة • ٢ المسؤول • ٣ التوثيق • ٤ الباقة
 *       University:    ١ بيانات الجامعة • ٢ المسؤول • ٣ التوثيق • ٤ الموافقة (preserved)
 *   - Clean 2-column form card matching PDF p.6–7 geometry & Arabic copy
 *   - Calls real authService.register(...) on final step — no fake/demo registration
 *   - Country default: Saudi Arabia (السعودية)
 */
import { useState, useEffect } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import {
  UserPlus,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Bell,
  Home,
  Briefcase,
  Globe2,
  GraduationCap,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react"
import { useAuthStore } from "@/store/auth.store"
import { authService } from "../services/auth.service"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import type { RegisterRole } from "../types/auth.types"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { LanguageSelector } from "@/components/shared/LanguageSelector"

const COUNTRIES = [
  { value: "Saudi Arabia", label: "السعودية", dial: "+966" },
  { value: "United Arab Emirates", label: "الإمارات", dial: "+971" },
  { value: "Kuwait", label: "الكويت", dial: "+965" },
  { value: "Bahrain", label: "البحرين", dial: "+973" },
  { value: "Qatar", label: "قطر", dial: "+974" },
  { value: "Oman", label: "عُمان", dial: "+968" },
  { value: "Egypt", label: "مصر", dial: "+20" },
  { value: "Jordan", label: "الأردن", dial: "+962" },
]

export function Register() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const loginStore = useAuthStore((state) => state.login)
  const { isRTL, t } = useTranslation()

  const roleFromQuery = searchParams.get("role")?.toLowerCase()
  const [selectedRole, setSelectedRole] = useState<RegisterRole>(() => {
    if (roleFromQuery === "company") return "company"
    if (roleFromQuery === "university") return "university"
    return "candidate"
  })
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)

  useEffect(() => {
    const r = searchParams.get("role")?.toLowerCase()
    if (r === "company" || r === "university" || r === "candidate") {
      setSelectedRole(r)
      setStep(1)
      setErrorMessage(null)
    }
  }, [searchParams])

  // Candidate fields (#02)
  const [fullName, setFullName] = useState("")
  const [nationality, setNationality] = useState("Saudi Arabia")
  const [docType, setDocType] = useState("national_id")
  const [docNumber, setDocNumber] = useState("")
  const [countryCode, setCountryCode] = useState("+966")
  const [phone, setPhone] = useState("")
  const [careerTrack, setCareerTrack] = useState("تقنية المعلومات")
  const [experienceLevel, setExperienceLevel] = useState("حديث التخرج")
  const [otpCode, setOtpCode] = useState("")

  // Company fields (#03)
  const [companyName, setCompanyName] = useState("")
  const [companyCountry, setCompanyCountry] = useState("Saudi Arabia")
  const [crNumber, setCrNumber] = useState("")
  const [vatNumber, setVatNumber] = useState("")
  const [sector, setSector] = useState("تقنية")
  const [companySize, setCompanySize] = useState("1-50")
  const [city, setCity] = useState("")
  const [selectedPlan, setSelectedPlan] = useState("starter")

  // University fields (preserved)
  const [universityNameAr, setUniversityNameAr] = useState("")
  const [universityNameEn, setUniversityNameEn] = useState("")
  const [officialName, setOfficialName] = useState("")
  const [institutionType, setInstitutionType] = useState("جامعة حكومية")
  const [website, setWebsite] = useState("")

  // Shared auth fields
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const fmtDigits = (v: string | number) => (isRTL ? toArabicIndicDigits(v) : String(v))

  const stepLabels =
    selectedRole === "company"
      ? ["بيانات الشركة", "المسؤول", "التوثيق", "الباقة"]
      : selectedRole === "university"
      ? ["بيانات الجامعة", "المسؤول", "التوثيق", "الموافقة"]
      : ["بياناتك", "التحقق", "مسارك المهني", "الموافقة"]

  const pageHeading =
    selectedRole === "company"
      ? "سجّل شركتك"
      : selectedRole === "university"
      ? "سجّل جهتك التعليمية"
      : "سجّل كباحث عن عمل"

  const topNavItems = [
    { to: "/", label: "الرئيسية", icon: Home },
    { to: "/jobs", label: "الوظائف", icon: Briefcase },
    { to: "/posts", label: "الشبكة المهنية", icon: Globe2 },
    { to: "/universities-directory", label: "الجامعات", icon: GraduationCap },
    { to: "/plans", label: "الباقات", icon: CreditCard },
  ]

  const validateCurrentStep = (): boolean => {
    setErrorMessage(null)
    if (selectedRole === "candidate") {
      if (step === 1) {
        if (!fullName.trim()) {
          setErrorMessage("يرجى إدخال الاسم الكامل.")
          return false
        }
        if (!email.trim()) {
          setErrorMessage("يرجى إدخال البريد الإلكتروني.")
          return false
        }
        if (!password || password.length < 8) {
          setErrorMessage("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.")
          return false
        }
      }
      if (step === 4 && !acceptedTerms) {
        setErrorMessage("يرجى الموافقة على الشروط والأحكام وسياسة الخصوصية.")
        return false
      }
    } else if (selectedRole === "company") {
      if (step === 1 && !companyName.trim()) {
        setErrorMessage("يرجى إدخال اسم الشركة.")
        return false
      }
      if (step === 2) {
        if (!email.trim()) {
          setErrorMessage("يرجى إدخال البريد الإلكتروني للمسؤول.")
          return false
        }
        if (!password || password.length < 8) {
          setErrorMessage("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.")
          return false
        }
      }
      if (step === 4 && !acceptedTerms) {
        setErrorMessage("يرجى الموافقة على شروط استخدام المنصة للمنشآت.")
        return false
      }
    } else {
      if (step === 1 && !universityNameAr.trim()) {
        setErrorMessage("يرجى إدخال اسم الجامعة.")
        return false
      }
      if (step === 2) {
        if (!officialName.trim() || !email.trim() || password.length < 8) {
          setErrorMessage("يرجى استكمال بيانات المسؤول وكلمة المرور (8 أحرف على الأقل).")
          return false
        }
      }
      if (step === 4 && !acceptedTerms) {
        setErrorMessage("يرجى الموافقة على شروط اعتماد الجهات التعليمية.")
        return false
      }
    }
    return true
  }

  const handleNextOrSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!validateCurrentStep()) return

    if (step < 4) {
      setStep((s) => (s + 1) as 1 | 2 | 3 | 4)
      return
    }

    if (confirmPassword && password !== confirmPassword) {
      setErrorMessage("كلمتا المرور غير متطابقتين.")
      return
    }

    setIsLoading(true)
    try {
      if (selectedRole === "university") {
        const res = await authService.register({
          role: "university",
          name: universityNameAr.trim(),
          email: email.trim(),
          password,
          universityNameAr: universityNameAr.trim(),
          universityNameEn: universityNameEn.trim(),
          deanName: officialName.trim(),
          institutionType,
          location: city.trim(),
          country: companyCountry,
          phone: phone.trim(),
          website: website.trim(),
        })
        loginStore(res.user, res.token)
        navigate(ROUTES.UNIVERSITY.DASHBOARD, { replace: true })
        return
      }

      const nameToSubmit = selectedRole === "candidate" ? fullName.trim() : companyName.trim()
      const res = await authService.register({
        name: nameToSubmit,
        email: email.trim(),
        password,
        role: selectedRole === "company" ? "company" : "candidate",
        country: selectedRole === "company" ? companyCountry : nationality,
        organizationName: selectedRole === "company" ? companyName.trim() : undefined,
        phone: phone.trim() ? `${countryCode}${phone.trim()}` : undefined,
      })
      loginStore(res.user, res.token)
      navigate(
        selectedRole === "company" ? ROUTES.COMPANY.DASHBOARD : ROUTES.CANDIDATE.PROFILE,
        { replace: true }
      )
    } catch (err: any) {
      setErrorMessage(err?.message || t("auth.errors.generic"))
    } finally {
      setIsLoading(false)
    }
  }

  const inputCls =
    "w-full h-11 px-4 rounded-xl border border-[#244482] bg-[#091936] text-white text-xs sm:text-sm placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0] focus:ring-1 focus:ring-[#2F6BF0] transition-all"

  return (
    <div
      className="min-h-screen w-full bg-[#061329] text-white flex flex-col relative overflow-x-hidden font-sans selection:bg-[#2F6BF0]/30"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />

      {/* ── Top Public Bar matching PDF Pages 6 & 7 ── */}
      <header className="relative z-20 border-b border-[#1E3B75]/80 bg-[#07152E]/95 backdrop-blur-xl h-[74px] px-4 sm:px-8 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus:outline-none">
          <FaedaBrandMark compact />
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {topNavItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex flex-col items-center gap-1 text-[11px] font-bold text-[#D7E3F8] hover:text-white transition-colors whitespace-nowrap"
              >
                <Icon className="w-4 h-4 text-[#A9BCDC]" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <LanguageSelector variant="compact" dropdownAlign="end" />
          <button
            type="button"
            aria-label="الإشعارات"
            className="w-9 h-9 rounded-full border border-[#244482] bg-[#0B1E42] flex items-center justify-center text-[#A9BCDC] hover:text-white cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 rounded-full border border-[#244482] bg-[#0B1E42] ps-3.5 pe-1.5 py-1">
            <div className="text-start leading-tight">
              <p className="text-[11px] font-extrabold text-white">زائر</p>
              <p className="text-[10px] text-[#A9BCDC]">تسجيل جديد</p>
            </div>
            <span className="w-7 h-7 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center">
              ز
            </span>
          </div>
        </div>
      </header>

      {/* ── Centered 4-Step Registration Flow matching PDF Pages 6 & 7 ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-4 sm:px-6 py-10 sm:py-12">
        <div className="w-full max-w-[820px] space-y-5 text-start">
          {/* Heading */}
          <div className="space-y-1">
            <p className="text-xs text-[#A9BCDC]">حساب جديد</p>
            <div className="flex items-center gap-2.5">
              <span className="w-1 h-6 rounded-full bg-[#2F6BF0]" />
              <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                {pageHeading}
              </h1>
            </div>
          </div>

          {/* 4-Step Pill Stepper Bar */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/80 px-4 py-3 flex flex-wrap items-center gap-2">
            {stepLabels.map((label, idx) => {
              const sNum = (idx + 1) as 1 | 2 | 3 | 4
              const active = step === sNum
              const done = step > sNum
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (sNum <= step) setStep(sNum)
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition-all border whitespace-nowrap ${
                    active
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
                      : done
                      ? "bg-[#0D234D] border-[#2F6BF0]/50 text-[#D7E3F8] cursor-pointer"
                      : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                  }`}
                >
                  <span>{fmtDigits(sNum)}</span>
                  <span>{label}</span>
                </button>
              )
            })}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs font-semibold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Main Step Card */}
          <form
            onSubmit={handleNextOrSubmit}
            className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-6"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl border border-[#244482] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <UserPlus className="w-4 h-4" />
              </span>
              <span className="w-1 h-5 rounded-full bg-[#2F6BF0]" />
              <h2 className="text-lg font-extrabold text-white">{stepLabels[step - 1]}</h2>
            </div>

            {/* ═══ #02 CANDIDATE STEPS ═══ */}
            {selectedRole === "candidate" && step === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="cand-name" className="block text-xs font-bold text-[#D7E3F8]">
                    الاسم الكامل
                  </label>
                  <input
                    id="cand-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="[اسم المستخدم]"
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cand-nat" className="block text-xs font-bold text-[#D7E3F8]">
                    الجنسية
                  </label>
                  <select
                    id="cand-nat"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className={inputCls}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cand-doc-type" className="block text-xs font-bold text-[#D7E3F8]">
                    نوع الوثيقة
                  </label>
                  <select
                    id="cand-doc-type"
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="national_id">هوية وطنية</option>
                    <option value="iqama">إقامة</option>
                    <option value="passport">جواز سفر</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cand-doc-num" className="block text-xs font-bold text-[#D7E3F8]">
                    رقم الوثيقة
                  </label>
                  <input
                    id="cand-doc-num"
                    type="text"
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="١٠ أرقام للهوية والإقامة، و٦–٩ خانات للجواز"
                    className={inputCls}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cand-dial" className="block text-xs font-bold text-[#D7E3F8]">
                    رمز الدولة
                  </label>
                  <select
                    id="cand-dial"
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className={inputCls}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.dial} value={c.dial}>
                        {c.label} {c.dial}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cand-phone" className="block text-xs font-bold text-[#D7E3F8]">
                    رقم الجوال
                  </label>
                  <input
                    id="cand-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="5XXXXXXXX"
                    className={`${inputCls} text-start`}
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="cand-email" className="block text-xs font-bold text-[#D7E3F8]">
                    البريد الإلكتروني
                  </label>
                  <input
                    id="cand-email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className={`${inputCls} text-start`}
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="cand-pw" className="block text-xs font-bold text-[#D7E3F8]">
                    كلمة المرور ({fmtDigits(8)} أحرف على الأقل)
                  </label>
                  <div className="relative">
                    <input
                      id="cand-pw"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`${inputCls} pe-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                      className="absolute end-3.5 top-3 text-[#7C95BC] hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {selectedRole === "candidate" && step === 2 && (
              <div className="space-y-4">
                <p className="text-xs text-[#A9BCDC] leading-relaxed">
                  أدخل رمز التحقق المرسل إلى بريدك الإلكتروني أو جوالك لتأكيد هويتك (يمكنك تخطي الرمز محلياً إذا لم يكن مزوّد الرسائل مفعلاً).
                </p>
                <div className="max-w-xs space-y-1.5">
                  <label htmlFor="cand-otp" className="block text-xs font-bold text-[#D7E3F8]">
                    رمز التحقق (اختياري قبل الربط)
                  </label>
                  <input
                    id="cand-otp"
                    type="text"
                    dir="ltr"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="••••••"
                    className={`${inputCls} text-center tracking-[0.4em]`}
                  />
                </div>
              </div>
            )}

            {selectedRole === "candidate" && step === 3 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="cand-track" className="block text-xs font-bold text-[#D7E3F8]">
                    المجال المهني المستهدف
                  </label>
                  <select
                    id="cand-track"
                    value={careerTrack}
                    onChange={(e) => setCareerTrack(e.target.value)}
                    className={inputCls}
                  >
                    <option value="تقنية المعلومات">تقنية المعلومات</option>
                    <option value="الهندسة">الهندسة</option>
                    <option value="المالية والمحاسبة">المالية والمحاسبة</option>
                    <option value="الموارد البشرية">الموارد البشرية</option>
                    <option value="التسويق والتصميم">التسويق والتصميم</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cand-exp" className="block text-xs font-bold text-[#D7E3F8]">
                    مستوى الخبرة
                  </label>
                  <select
                    id="cand-exp"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className={inputCls}
                  >
                    <option value="حديث التخرج">حديث التخرج</option>
                    <option value="متوسط الخبرة (٢–٥ سنوات)">متوسط الخبرة (٢–٥ سنوات)</option>
                    <option value="خبير (+٥ سنوات)">خبير (+٥ سنوات)</option>
                  </select>
                </div>
              </div>
            )}

            {/* ═══ #03 COMPANY STEPS ═══ */}
            {selectedRole === "company" && step === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="comp-name" className="block text-xs font-bold text-[#D7E3F8]">
                    اسم الشركة
                  </label>
                  <input
                    id="comp-name"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="شركة — نموذج ١"
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="comp-country" className="block text-xs font-bold text-[#D7E3F8]">
                    دولة التأسيس
                  </label>
                  <select
                    id="comp-country"
                    value={companyCountry}
                    onChange={(e) => setCompanyCountry(e.target.value)}
                    className={inputCls}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="comp-cr" className="block text-xs font-bold text-[#D7E3F8]">
                    رقم التسجيل التجاري
                  </label>
                  <input
                    id="comp-cr"
                    type="text"
                    value={crNumber}
                    onChange={(e) => setCrNumber(e.target.value)}
                    placeholder="السعودية: ١٠ أرقام · غيرها: ٥–٢٠ خانة"
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="comp-vat" className="block text-xs font-bold text-[#D7E3F8]">
                    الرقم الضريبي (اختياري)
                  </label>
                  <input
                    id="comp-vat"
                    type="text"
                    value={vatNumber}
                    onChange={(e) => setVatNumber(e.target.value)}
                    placeholder=""
                    className={inputCls}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="comp-sector" className="block text-xs font-bold text-[#D7E3F8]">
                    القطاع
                  </label>
                  <select
                    id="comp-sector"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className={inputCls}
                  >
                    <option value="تقنية">تقنية</option>
                    <option value="مالية وبنوك">مالية وبنوك</option>
                    <option value="صناعة وطاقة">صناعة وطاقة</option>
                    <option value="تعليم وتدريب">تعليم وتدريب</option>
                    <option value="رعاية صحية">رعاية صحية</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="comp-size" className="block text-xs font-bold text-[#D7E3F8]">
                    حجم الشركة
                  </label>
                  <select
                    id="comp-size"
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className={inputCls}
                  >
                    <option value="1-50">{fmtDigits("1-50")}</option>
                    <option value="51-200">{fmtDigits("51-200")}</option>
                    <option value="201-500">{fmtDigits("201-500")}</option>
                    <option value="500+">{fmtDigits("500+")}</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="comp-city" className="block text-xs font-bold text-[#D7E3F8]">
                    المدينة
                  </label>
                  <input
                    id="comp-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="الرياض"
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {selectedRole === "company" && step === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="comp-resp-name" className="block text-xs font-bold text-[#D7E3F8]">
                    اسم المسؤول
                  </label>
                  <input
                    id="comp-resp-name"
                    type="text"
                    value={officialName}
                    onChange={(e) => setOfficialName(e.target.value)}
                    placeholder="الاسم الكامل"
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="comp-phone" className="block text-xs font-bold text-[#D7E3F8]">
                    رقم الجوال
                  </label>
                  <input
                    id="comp-phone"
                    type="tel"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="5XXXXXXXX"
                    className={`${inputCls} text-start`}
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="comp-email" className="block text-xs font-bold text-[#D7E3F8]">
                    البريد الإلكتروني الرسمي
                  </label>
                  <input
                    id="comp-email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hr@company.com"
                    className={`${inputCls} text-start`}
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="comp-pw" className="block text-xs font-bold text-[#D7E3F8]">
                    كلمة المرور ({fmtDigits(8)} أحرف على الأقل)
                  </label>
                  <input
                    id="comp-pw"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {selectedRole === "company" && step === 3 && (
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-5 space-y-2">
                <div className="flex items-center gap-2 text-[#8FB4FF]">
                  <ShieldCheck className="w-4 h-4" />
                  <h3 className="text-xs font-extrabold text-white">توثيق المنشأة</h3>
                </div>
                <p className="text-xs text-[#A9BCDC] leading-relaxed">
                  يمكنك استكمال رفع السجل التجاري والوثائق الرسمية لاحقاً من مركز التوثيق بعد إنشاء الحساب.
                </p>
              </div>
            )}

            {/* ═══ UNIVERSITY STEPS (Preserved Feature) ═══ */}
            {selectedRole === "university" && step === 1 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="uni-ar" className="block text-xs font-bold text-[#D7E3F8]">
                    اسم الجامعة بالعربية
                  </label>
                  <input
                    id="uni-ar"
                    type="text"
                    value={universityNameAr}
                    onChange={(e) => setUniversityNameAr(e.target.value)}
                    placeholder="جامعة الملك..."
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="uni-en" className="block text-xs font-bold text-[#D7E3F8]">
                    اسم الجامعة بالإنجليزية
                  </label>
                  <input
                    id="uni-en"
                    type="text"
                    dir="ltr"
                    value={universityNameEn}
                    onChange={(e) => setUniversityNameEn(e.target.value)}
                    placeholder="University Name"
                    className={`${inputCls} text-start`}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="uni-type" className="block text-xs font-bold text-[#D7E3F8]">
                    نوع المؤسسة
                  </label>
                  <select
                    id="uni-type"
                    value={institutionType}
                    onChange={(e) => setInstitutionType(e.target.value)}
                    className={inputCls}
                  >
                    <option value="جامعة حكومية">جامعة حكومية</option>
                    <option value="جامعة أهلية">جامعة أهلية</option>
                    <option value="معهد تقني">معهد تقني</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="uni-city" className="block text-xs font-bold text-[#D7E3F8]">
                    المدينة
                  </label>
                  <input
                    id="uni-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="الرياض"
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {selectedRole === "university" && step === 2 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="uni-official" className="block text-xs font-bold text-[#D7E3F8]">
                    اسم المسؤول الأكاديمي
                  </label>
                  <input
                    id="uni-official"
                    type="text"
                    value={officialName}
                    onChange={(e) => setOfficialName(e.target.value)}
                    placeholder="د. ..."
                    className={inputCls}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="uni-web" className="block text-xs font-bold text-[#D7E3F8]">
                    الموقع الإلكتروني
                  </label>
                  <input
                    id="uni-web"
                    type="url"
                    dir="ltr"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://university.edu.sa"
                    className={`${inputCls} text-start`}
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="uni-email" className="block text-xs font-bold text-[#D7E3F8]">
                    البريد الإلكتروني الرسمي
                  </label>
                  <input
                    id="uni-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="careers@university.edu.sa"
                    className={`${inputCls} text-start`}
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label htmlFor="uni-pw" className="block text-xs font-bold text-[#D7E3F8]">
                    كلمة المرور ({fmtDigits(8)} أحرف على الأقل)
                  </label>
                  <input
                    id="uni-pw"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {selectedRole === "university" && step === 3 && (
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-5 space-y-2">
                <div className="flex items-center gap-2 text-[#8FB4FF]">
                  <ShieldCheck className="w-4 h-4" />
                  <h3 className="text-xs font-extrabold text-white">توثيق الجهة التعليمية</h3>
                </div>
                <p className="text-xs text-[#A9BCDC] leading-relaxed">
                  يخضع حساب الجهة التعليمية للمراجعة بعد إنشاء الحساب لتفعيل كامل صلاحيات التدريب التعاوني والتقارير.
                </p>
              </div>
            )}

            {/* ═══ STEP 4 (Plan / Consent) ═══ */}
            {step === 4 && (
              <div className="space-y-5">
                {selectedRole === "company" && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { id: "starter", title: "الباقة الأساسية", price: "مجانية" },
                      { id: "pro", title: "باقة النمو", price: `${fmtDigits("1,299")} ر.س / شهر` },
                      { id: "enterprise", title: "باقة المؤسسات", price: `${fmtDigits("2,899")} ر.س / شهر` },
                    ].map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlan(plan.id)}
                        className={`rounded-xl border p-4 text-start space-y-1 cursor-pointer transition-all ${
                          selectedPlan === plan.id
                            ? "border-[#2F6BF0] bg-[#0D234D]"
                            : "border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-white">{plan.title}</span>
                          {selectedPlan === plan.id && (
                            <CheckCircle2 className="w-4 h-4 text-[#2F6BF0]" />
                          )}
                        </div>
                        <p className="text-[11px] text-[#A9BCDC]">{plan.price}</p>
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="reg-confirm-pw" className="block text-xs font-bold text-[#D7E3F8]">
                    تأكيد كلمة المرور
                  </label>
                  <input
                    id="reg-confirm-pw"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="أعد إدخال كلمة المرور"
                    className={inputCls}
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#D7E3F8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-[#244482] bg-[#091936] text-[#2F6BF0]"
                  />
                  <span>
                    أوافق على الشروط والأحكام وسياسة الخصوصية لمنصة وظائف فائدة.
                  </span>
                </label>
              </div>
            )}
          </form>

          {/* ── Bottom Navigation Row matching PDF Pages 6 & 7 ── */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isLoading}
                onClick={() => handleNextOrSubmit()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-6 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] disabled:opacity-50 cursor-pointer transition-all"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{step < 4 ? "التالي" : "إنشاء الحساب"}</span>
                    <ArrowLeft className="w-4 h-4" />
                  </>
                )}
              </button>

              {step > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null)
                    setStep((s) => (s - 1) as 1 | 2 | 3 | 4)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#0B1E42] hover:border-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>السابق</span>
                </button>
              )}
            </div>

            <div className="text-xs text-[#A9BCDC] flex flex-wrap items-center gap-3">
              {selectedRole !== "candidate" && (
                <Link to="/auth/register" className="hover:text-white font-bold">
                  باحث عن عمل
                </Link>
              )}
              {selectedRole !== "company" && (
                <Link to="/auth/register?role=company" className="hover:text-white font-bold">
                  شركة
                </Link>
              )}
              {selectedRole !== "university" && (
                <Link to="/auth/register?role=university" className="hover:text-white font-bold">
                  جامعة
                </Link>
              )}
              <span>•</span>
              <Link to={ROUTES.AUTH.LOGIN} className="text-[#8FB4FF] hover:text-white font-bold">
                لديك حساب؟ تسجيل الدخول
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
