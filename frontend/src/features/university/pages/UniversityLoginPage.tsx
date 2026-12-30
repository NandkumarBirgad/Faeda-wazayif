import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ShieldCheck, Lock, Fingerprint } from "lucide-react"
import { useTranslation } from "@/i18n"
import { apiClient } from "@/lib/api-client"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import toast from "react-hot-toast"

const ROLES = ["رئيس القسم", "مسؤول التدريب", "مشرف أكاديمي", "منسق التوظيف", "عميد الكلية"]

export function UniversityLoginPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [role, setRole] = useState(ROLES[0])
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      toast.error(L("يرجى إدخال البريد المؤسسي", "Please enter institutional email"))
      return
    }
    setSubmitting(true)
    try {
      const res = await apiClient.post("/api/v1/auth/login", {
        email: email.trim(),
        password,
        role: "university",
      })
      if (res.data?.success || res.data?.token) {
        toast.success(L(`مرحباً بك (${role}) — تم الدخول بنجاح`, `Signed in as ${role}`))
        navigate("/university/dashboard")
        return
      }
      toast.error(res.data?.error || L("تحقق من بيانات الدخول", "Check credentials"))
    } catch {
      toast.error(L("تعذر تسجيل الدخول — يمكنك المتابعة عبر صفحة الدخول الموحد", "Sign in failed — redirecting to unified login"))
      navigate("/auth/login")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#061329] text-white p-4 sm:p-8 flex flex-col" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-5xl w-full mx-auto space-y-8 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-3">
          <FaedaBrandMark compact />
          <div className="flex items-center gap-2">
            <LanguageSelector variant="compact" dropdownAlign="end" />
            <Link to="/register/university" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8]">
              {L("تسجيل جامعة جديدة", "Register University")}
            </Link>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <form onSubmit={handleSubmit} className="lg:col-span-8 faeda-card p-6 sm:p-8 space-y-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center">
                    <Lock className="w-4 h-4 text-[#8FB4FF]" />
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-black text-white">
                    {L("تسجيل دخول الجامعات", "University Portal Login")}
                  </h1>
                </div>
                <p className="text-xs text-[#A9BCDC]">{L("للمسؤولين والموظفين المعتمدين", "For authorized officials and academic staff")}</p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-[#D7E3F8]">{L("الدور", "Role")}</label>
                <div className="flex flex-wrap gap-1.5">
                  {ROLES.map((r) => (
                    <button key={r} type="button" onClick={() => setRole(r)} className={`px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${role === r ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#D7E3F8] mb-1.5">{L("البريد المؤسسي", "Institutional Email")}</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@university.edu.sa" className="w-full px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white focus:outline-none focus:border-[#2F6BF0]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#D7E3F8] mb-1.5">{L("كلمة المرور", "Password")}</label>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-sm text-white focus:outline-none focus:border-[#2F6BF0]" />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-[#D7E3F8] cursor-pointer">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[#2F6BF0]" />
                  {L("تذكر هذا الجهاز", "Remember this device")}
                </label>
                <Link to="/auth/forgot-password" className="text-[#8FB4FF] hover:underline">
                  {L("نسيت كلمة المرور؟", "Forgot password?")}
                </Link>
              </div>

              <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl faeda-btn-primary text-sm font-extrabold cursor-pointer disabled:opacity-60">
                {submitting ? L("جاري التحقق...", "Signing in...") : L("متابعة", "Continue")}
              </button>

              <div className="relative text-center text-[11px] text-[#7C95BC]">
                <span className="px-3 bg-[#0C1F44] relative z-10">{L("أو", "OR")}</span>
                <div className="absolute inset-x-0 top-1/2 h-px bg-[#1E3B75]" />
              </div>

              <button
                type="button"
                onClick={() => toast.success(L("تم بدء التحقق عبر النفاذ الوطني الموحد (عرض تجريبي)", "Nafath SSO initiated (Demo)"))}
                className="w-full py-3 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Fingerprint className="w-4 h-4 text-emerald-400" />
                {L("الدخول عبر النفاذ الوطني الموحد", "Sign in with Nafath (National SSO)")}
              </button>

              <div className="text-center text-xs text-[#A9BCDC]">
                {L("جامعتك غير مسجلة؟", "University not registered?")}{" "}
                <Link to="/register/university" className="text-[#8FB4FF] font-bold hover:underline">
                  {L("سجل جامعتك الآن", "Register now")}
                </Link>
              </div>
            </form>

            {/* Security Info Panel */}
            <aside className="lg:col-span-4 faeda-card p-6 space-y-5 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-sm font-black text-white">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                {L("وصول آمن بحسب الدور", "Role-Based Security")}
              </div>
              {[
                { t: L("صلاحيات محددة", "Scoped Permissions"), d: L("يرى كل دور بيانات قسمه أو كليته فقط.", "Each role accesses only its department or college.") },
                { t: L("سجل دخول كامل", "Full Audit Log"), d: L("تُسجل كل عملية دخول وتغيير في الصلاحيات.", "Every login and permission change is logged.") },
                { t: L("انتهاء الجلسة", "Session Timeout"), d: L("تنتهي الجلسة تلقائياً بعد فترة عدم نشاط.", "Auto-logout after inactivity period.") },
              ].map((item, i) => (
                <div key={i} className="space-y-1">
                  <div className="text-xs font-bold text-white">{item.t}</div>
                  <div className="text-[11px] text-[#A9BCDC]">{item.d}</div>
                </div>
              ))}
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}
