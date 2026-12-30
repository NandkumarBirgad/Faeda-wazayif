/**
 * features/auth/pages/Login.tsx
 *
 * Screen #01 — Unified Login (/auth/login)
 * Rebuilt to match PDF page 5 ("تسجيل الدخول الموحد"):
 *   - Public top bar (FaedaBrandMark + 5 nav links + bell + guest pill)
 *   - Centered 2-card layout on Midnight Navy canvas with BackPageWatermark:
 *       Right card: تسجيل الدخول (role selector, empty email/password, forgot password + Nafath SSO, دخول, register links)
 *       Left card: لماذا حساب واحد (3 security/identity rows)
 *   - Security preserved:
 *       • Empty email & password fields (no prefilled credentials)
 *       • NO hardcoded passwords anywhere
 *       • NO fake or offline login fallback
 *       • Quick demo login buttons strictly behind import.meta.env.DEV (tree-shaken in prod)
 *       • AiChatbotWidget hidden on auth pages only
 */
import { useState } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import {
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Fingerprint,
  RefreshCw,
  ShieldCheck,
  Lock,
  Bell,
  Home,
  Briefcase,
  Globe2,
  GraduationCap,
  CreditCard,
} from "lucide-react"
import { useAuthStore } from "@/store/auth.store"
import { authService } from "../services/auth.service"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { LanguageSelector } from "@/components/shared/LanguageSelector"

export function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const loginStore = useAuthStore((state) => state.login)
  const { t, language, isRTL } = useTranslation()

  // Strictly empty — never prefill credentials
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [selectedRoleTab, setSelectedRoleTab] = useState<"candidate" | "company" | "university" | "team">("candidate")
  const [showPassword, setShowPassword] = useState(false)

  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    if (!email.trim()) {
      setErrorMessage(t("auth.errors.invalidEmail"))
      return
    }
    if (!password) {
      setErrorMessage(t("auth.errors.shortPassword"))
      return
    }

    setIsLoading(true)
    try {
      const res = await authService.login({ email: email.trim(), password })
      loginStore(res.user, res.token)

      const rawFrom = (location.state as { from?: string })?.from
      let targetPath: string = ROUTES.CANDIDATE.PROFILE
      if (res.user.role === "company") targetPath = ROUTES.COMPANY.DASHBOARD
      else if (res.user.role === "university") targetPath = ROUTES.UNIVERSITY.DASHBOARD
      else if (res.user.role === "admin") targetPath = ROUTES.ADMIN.ROOT

      if (rawFrom && rawFrom !== "/" && !rawFrom.startsWith("/auth") && rawFrom !== "/login" && rawFrom !== "/register") {
        if (
          (res.user.role === "candidate" && (rawFrom.startsWith("/candidate") || rawFrom.startsWith("/jobs") || rawFrom.startsWith("/applyjob"))) ||
          (res.user.role === "company" && rawFrom.startsWith("/company")) ||
          (res.user.role === "university" && rawFrom.startsWith("/university")) ||
          (res.user.role === "admin" && rawFrom.startsWith("/admin"))
        ) {
          targetPath = rawFrom
        }
      }

      navigate(targetPath, { replace: true })
    } catch (err: any) {
      setErrorMessage(err?.message || t("auth.errors.generic"))
    } finally {
      setIsLoading(false)
    }
  }

  const handleNafathClick = () => {
    setErrorMessage(
      language === "ar"
        ? "الدخول عبر النفاذ الوطني الموحد يتطلب ربطاً حكومياً مفعلاً. يرجى تسجيل الدخول بالبريد الإلكتروني وكلمة المرور."
        : "Nafath SSO requires an active government integration. Please sign in with email and password."
    )
  }

  const topNavItems = [
    { to: "/", label: "الرئيسية", icon: Home },
    { to: "/jobs", label: "الوظائف", icon: Briefcase },
    { to: "/posts", label: "الشبكة المهنية", icon: Globe2 },
    { to: "/universities-directory", label: "الجامعات", icon: GraduationCap },
    { to: "/plans", label: "الباقات", icon: CreditCard },
  ]

  const roleTabs = [
    { key: "candidate" as const, label: "باحث عن عمل" },
    { key: "company" as const, label: "شركة" },
    { key: "university" as const, label: "جامعة" },
    { key: "team" as const, label: "فريق" },
  ]

  const whyItems = [
    {
      icon: RefreshCw,
      title: "تحويل بين الأدوار",
      desc: "فرد وفريق وشركة وجامعة بهوية واحدة",
    },
    {
      icon: Lock,
      title: "حماية متقدمة",
      desc: "إنهاء الجلسات من لوحة التحكم",
    },
  ]

  return (
    <div
      className="min-h-screen w-full bg-[#061329] text-white flex flex-col relative overflow-x-hidden font-sans selection:bg-[#2F6BF0]/30"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />

      {/* ── Top Public Navigation Bar matching PDF Page 5 ── */}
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
            className="w-9 h-9 rounded-full border border-[#244482] bg-[#0B1E42] flex items-center justify-center text-[#A9BCDC] hover:text-white transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2.5 rounded-full border border-[#244482] bg-[#0B1E42] ps-3.5 pe-1.5 py-1">
            <div className="text-start leading-tight">
              <p className="text-[11px] font-extrabold text-white">زائر</p>
              <p className="text-[10px] text-[#A9BCDC]">تسجيل الدخول</p>
            </div>
            <span className="w-7 h-7 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center">
              ز
            </span>
          </div>
        </div>
      </header>

      {/* ── Centered Two-Card Unified Login Workspace matching PDF Page 5 ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-[920px] grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Right Card (Wider 7/12): Sign In Form */}
          <section className="lg:col-span-7 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl space-y-5 text-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-[#2F6BF0]" />
                <h1 className="text-2xl font-black text-white leading-tight">تسجيل الدخول</h1>
              </div>
              <p className="text-xs text-[#A9BCDC]">
                ادخل بحسابك، وبدّل بين أدوارك بعد الدخول.
              </p>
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

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* 4-Role Selector Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {roleTabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setSelectedRoleTab(tab.key)}
                    className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition-all border whitespace-nowrap ${
                      selectedRoleTab === tab.key
                        ? "bg-[#2F6BF0] border-[#2F6BF0] text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)]"
                        : "bg-[#091936] border-[#244482] text-[#D7E3F8] hover:border-[#2F6BF0] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Email Field — backend supports email login only (no mobile login yet) */}
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-xs font-bold text-[#D7E3F8]">
                  البريد الإلكتروني
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 px-4 rounded-xl border border-[#244482] bg-[#091936] text-white text-xs sm:text-sm placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0] focus:ring-1 focus:ring-[#2F6BF0] transition-all text-start"
                />
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label htmlFor="login-password" className="block text-xs font-bold text-[#D7E3F8]">
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 ps-4 pe-11 rounded-xl border border-[#244482] bg-[#091936] text-white text-xs sm:text-sm placeholder:text-[#7C95BC] focus:outline-none focus:border-[#2F6BF0] focus:ring-1 focus:ring-[#2F6BF0] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                    className="absolute end-3.5 top-3 text-[#7C95BC] hover:text-white transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Forgot Password & Nafath SSO Side-by-Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                <Link
                  to={ROUTES.AUTH.FORGOT_PASSWORD}
                  className="inline-flex items-center justify-center rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white transition-colors"
                >
                  نسيت كلمة المرور؟
                </Link>
                <button
                  type="button"
                  onClick={handleNafathClick}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white transition-colors cursor-pointer"
                >
                  <Fingerprint className="w-3.5 h-3.5 text-[#8FB4FF]" />
                  <span>الدخول عبر النفاذ الوطني</span>
                </button>
              </div>

              {/* Primary Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-extrabold text-sm shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري الدخول...</span>
                  </>
                ) : (
                  <span>دخول</span>
                )}
              </button>

              {/* Register Callout */}
              <p className="text-center text-xs text-[#A9BCDC] pt-1">
                ليس لديك حساب؟{" "}
                <Link to={ROUTES.AUTH.REGISTER} className="text-[#D7E3F8] hover:text-white font-bold hover:underline">
                  باحث عن عمل
                </Link>
                {" • "}
                <Link
                  to={`${ROUTES.AUTH.REGISTER}?role=company`}
                  className="text-[#D7E3F8] hover:text-white font-bold hover:underline"
                >
                  شركة
                </Link>
                {" • "}
                <Link to="/login/university" className="text-[#D7E3F8] hover:text-white font-bold hover:underline">
                  جامعة
                </Link>
              </p>
            </form>
          </section>

          {/* Left Card (Narrower 5/12): Why One Account */}
          <aside className="lg:col-span-5 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 backdrop-blur-xl p-6 shadow-2xl space-y-5 text-start">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-1 h-5 rounded-full bg-[#2F6BF0]" />
                <h2 className="text-lg font-extrabold text-white">لماذا حساب واحد</h2>
              </div>
              <span className="w-9 h-9 rounded-xl border border-[#244482] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
            </div>

            <div className="divide-y divide-[#1E3B75]/70">
              {whyItems.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.title} className="flex items-start gap-3 py-3.5 first:pt-1 last:pb-0">
                    <span className="w-8 h-8 rounded-xl border border-[#244482] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="space-y-0.5 min-w-0">
                      <h3 className="text-xs font-extrabold text-white">{item.title}</h3>
                      <p className="text-[11px] text-[#A9BCDC] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </aside>
        </div>

        {/* Strictly DEV-only notice (no hardcoded passwords, tree-shaken in production) */}
        {import.meta.env.DEV && (
          <div className="mt-6 w-full max-w-[920px] rounded-xl border border-dashed border-[#244482] bg-[#091936]/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#A9BCDC]">
            <span>وضع التطوير (DEV): تسجيل الدخول يتطلب جلسة حقيقية من الخادم — لا توجد أزرار دخول وهمية.</span>
            <Link to="/market-trends" className="text-[#8FB4FF] font-bold hover:text-white">
              مؤشرات السوق ←
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
