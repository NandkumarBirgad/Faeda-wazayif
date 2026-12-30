/**
 * features/candidate/layouts/CandidateLayout.tsx
 *
 * PDF 81-Screen Authenticated Candidate Shell:
 * Fixed RTL Sidebar (matching PDF Screens #08, #10, #11, #19, #20, #31)
 * + slim sticky utility header + Midnight Navy #061329 canvas.
 */
import { Suspense, useState, useRef, useEffect } from "react"
import { Outlet, NavLink, Link, useNavigate, useLocation } from "react-router-dom"
import { RouteFallback } from "@/shared/components/RouteFallback"
import { ROUTES } from "@/config/routes"
import { useAuthStore } from "@/store/auth.store"
import { useTranslation } from "@/i18n"
import { getAvatarInitial } from "@/lib/utils"
import {
  LayoutDashboard,
  Newspaper,
  Users,
  Briefcase,
  Megaphone,
  Video,
  Mail,
  MessageSquare,
  TrendingUp,
  BarChart3,
  Menu,
  X,
  LogOut,
  User,
  CreditCard,
  ArrowLeftRight,
  Settings,
  ShieldCheck,
  Lightbulb,
  Globe2,
} from "lucide-react"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import { NotificationsPopover } from "@/components/shared/NotificationsPopover"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { useUnreadCount } from "@/features/chat/hooks/useChat"
import { UnreadBadge } from "@/features/chat/components/UnreadBadge"

export function CandidateLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false)
  const avatarMenuRef = useRef<HTMLDivElement>(null)
  const { user, logout } = useAuthStore()
  const { isRTL, language } = useTranslation()
  const { data: unreadCount = 0 } = useUnreadCount()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false)
      }
    }
    if (avatarMenuOpen) document.addEventListener("mousedown", onOutside)
    return () => document.removeEventListener("mousedown", onOutside)
  }, [avatarMenuOpen])

  const handleLogout = async () => {
    await logout()
    navigate(ROUTES.AUTH.LOGIN)
  }

  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const navItems = [
    { to: ROUTES.CANDIDATE.DASHBOARD, icon: LayoutDashboard, label: L("لوحتي", "Dashboard", "डैशबोर्ड"), match: "/candidate/dashboard" },
    { to: ROUTES.POSTS.LIST, icon: Newspaper, label: L("الشبكة المهنية", "Network", "नेटवर्क"), match: "/posts" },
    { to: ROUTES.CANDIDATE.TEAMS, icon: Users, label: L("الفرق", "Teams", "टीमें"), match: "/candidate/teams" },
    { to: ROUTES.CANDIDATE.JOBS, icon: Briefcase, label: L("الوظائف", "Jobs", "नौकरियां"), match: "/candidate/opportunities" },
    { to: "/global-jobs", icon: Globe2, label: L("وظائف عالمية", "Global Jobs", "वैश्विक नौकरियां"), match: "/global-jobs" },
    { to: "/global-universities", icon: Users, label: L("جامعات عالمية", "Global Universities", "वैश्विक विश्वविद्यालय"), match: "/global-universities" },
    { to: ROUTES.CANDIDATE.CAMPAIGNS, icon: Megaphone, label: L("الحملات", "Campaigns", "अभियान"), match: "/candidate/campaigns" },
    { to: ROUTES.CANDIDATE.INTERVIEWS, icon: Video, label: L("المقابلات", "Interviews", "साक्षात्कार"), match: "/candidate/interviews" },
    { to: "/candidate/mail", icon: Mail, label: L("البريد", "Mail", "मेल"), match: "/candidate/mail" },
    { to: ROUTES.CANDIDATE.CHAT, icon: MessageSquare, label: L("الدردشة", "Chat", "चैट"), badgeCount: unreadCount, match: "/candidate/chat" },
    { to: ROUTES.CANDIDATE.MARKET_VALUE, icon: TrendingUp, label: L("القيمة السوقية", "Market Value", "बाजार मूल्य"), match: "/candidate/market-value" },
    { to: "/candidate/reports", icon: BarChart3, label: L("تقاريري", "My Reports", "मेरी रिपोर्ट"), match: "/candidate/reports" },
  ]

  const accountItems = [
    { to: "/candidate/switch-accounts", icon: ArrowLeftRight, label: L("تحويل الحسابات", "Switch Accounts", "खाता बदलें") },
    { to: "/candidate/account", icon: Settings, label: L("لوحة تحكم حسابي", "Account Control", "खाता सेटिंग्स") },
    { to: "/language-region", icon: Globe2, label: L("اللغة والمنطقة", "Language & Region", "भाषा और क्षेत्र") },
  ]

  const avatarMenuItems = [
    { to: ROUTES.CANDIDATE.PROFILE, icon: User, label: L("الملف الشخصي", "My Profile", "मेरी प्रोफाइल") },
    { to: "/candidate/experience", icon: Briefcase, label: L("مساري المهني", "Career Path", "करियर") },
    { to: "/candidate/my-card", icon: CreditCard, label: L("بطاقتي", "My Card", "मेरा कार्ड") },
    { to: "/candidate/verification", icon: ShieldCheck, label: L("التوثيق", "Verification", "सत्यापन") },
    { to: "/candidate/innovation", icon: Lightbulb, label: L("ابتكاري", "Innovation", "नवाचार") },
  ]

  const isNavItemActive = (to: string, match: string) => {
    if (match === "/candidate/mail") return location.pathname.startsWith("/candidate/mail") || (location.pathname.includes("/chat") && location.search.includes("mode=mail"))
    if (match === "/candidate/chat") return location.pathname.includes("/chat") && !location.search.includes("mode=mail")
    if (match === "/candidate/dashboard") {
      return location.pathname === "/candidate" || location.pathname === "/candidate/dashboard" || location.pathname.startsWith("/candidate/coop")
    }
    if (match === "/candidate/opportunities") {
      return location.pathname.startsWith("/candidate/opportunities") || location.pathname.startsWith("/candidate/jobs")
    }
    return location.pathname.startsWith(to.split("?")[0])
  }

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-[#061329] text-white flex font-sans relative selection:bg-[#2F6BF0]/30"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />

      {/* ── Fixed PDF-Exact Sidebar (Desktop lg+) ── */}
      <aside className="hidden lg:flex w-60 flex-col border-e border-[#1E3B75] bg-[#07152E]/95 backdrop-blur-xl px-3.5 py-4 shrink-0 sticky top-0 h-screen overflow-y-auto z-30">
        <div className="space-y-4">
          <Link to={ROUTES.PUBLIC.HOME} className="flex justify-center pb-3 border-b border-[#1E3B75]/70 focus:outline-none">
            <FaedaBrandMark compact />
          </Link>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isNavItemActive(item.to, item.match)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-all ${
                    active
                      ? "bg-[#2F6BF0] text-white font-bold shadow-[0_6px_18px_-4px_rgba(47,107,240,0.5)]"
                      : "text-[#A9BCDC] hover:bg-[#0C1F44] hover:text-white font-medium"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {Boolean(item.badgeCount && item.badgeCount > 0) && (
                    <UnreadBadge count={item.badgeCount!} size="sm" />
                  )}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="pt-3 mt-4 border-t border-[#1E3B75]/70 space-y-1">
          {accountItems.map((item) => {
            const Icon = item.icon
            const active = location.pathname.startsWith(item.to)
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                  active ? "bg-[#2F6BF0] text-white font-bold" : "text-[#A9BCDC] hover:bg-[#0C1F44] hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </aside>

      {/* ── Content Column (Slim Header + Page Canvas) ── */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="sticky top-0 z-20 border-b border-[#1E3B75]/80 bg-[#07152E]/90 backdrop-blur-xl h-[64px] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:text-white cursor-pointer"
              aria-label="Toggle navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <FaedaBrandMark compact />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative" ref={avatarMenuRef}>
              <button
                type="button"
                onClick={() => setAvatarMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={avatarMenuOpen}
                aria-label={L("قائمة الحساب", "Account Menu")}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#244482] bg-[#E2ECFF] text-xs font-black text-[#07152E] hover:border-[#2F6BF0] transition-colors cursor-pointer"
                title={user?.name || L("الملف الشخصي", "Profile")}
              >
                {getAvatarInitial(user?.name, language) || <User className="w-4 h-4" />}
              </button>

              {avatarMenuOpen && (
                <div
                  role="menu"
                  className="absolute start-0 mt-2 w-56 rounded-2xl border border-[#1E3B75] bg-[#07152E]/98 backdrop-blur-2xl p-2 shadow-2xl z-50 space-y-1"
                >
                  <div className="px-3 py-2 border-b border-[#1E3B75]/70 mb-1 text-start">
                    <p className="text-xs font-extrabold text-white truncate">{user?.name || L("باحث عن عمل", "Candidate")}</p>
                    <p className="text-[10px] text-[#A9BCDC] truncate">{user?.email || L("حساب شخصي", "Personal Account")}</p>
                  </div>
                  {avatarMenuItems.map((item) => {
                    const Icon = item.icon
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setAvatarMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#D7E3F8] hover:bg-[#0C1F44] hover:text-white transition-colors"
                      >
                        <Icon className="w-4 h-4 text-[#8FB4FF] shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    )
                  })}
                  <div className="pt-1 mt-1 border-t border-[#1E3B75]/70">
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false)
                        handleLogout()
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>{L("تسجيل الخروج", "Sign Out", "साइन आउट")}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
            <NotificationsPopover />
            <LanguageSelector variant="compact" dropdownAlign="end" showCurrency />
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 py-6">
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#061329]/85 backdrop-blur-sm lg:hidden flex"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-72 max-w-[85%] bg-[#07152E] border-e border-[#1E3B75] h-full p-5 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#1E3B75] pb-3">
                <FaedaBrandMark compact />
                <button type="button" onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {[...navItems, ...accountItems.map((a) => ({ ...a, match: a.to, badgeCount: 0 })), ...avatarMenuItems.slice(1).map((a) => ({ ...a, match: a.to, badgeCount: 0 }))].map((item) => {
                  const Icon = item.icon
                  const active = isNavItemActive(item.to, item.match)
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold ${
                        active ? "bg-[#2F6BF0] text-white" : "text-[#D7E3F8] hover:bg-[#091936]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                      {Boolean(item.badgeCount && item.badgeCount > 0) && (
                        <UnreadBadge count={item.badgeCount!} size="sm" />
                      )}
                    </NavLink>
                  )
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="w-4 h-4" />
              <span>{L("تسجيل الخروج", "Sign Out")}</span>
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
