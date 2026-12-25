/**
 * features/company/layouts/CompanyLayout.tsx
 *
 * Employer / Company Command Horizontal Topbar Shell matching the 27 Reference Screenshots.
 */
import { useState } from "react"
import { Outlet, NavLink, Link, useNavigate, useLocation } from "react-router-dom"
import { ROUTES } from "@/config/routes"
import { useAuthStore } from "@/store/auth.store"
import { useTranslation } from "@/i18n"
import {
  LayoutDashboard,
  Newspaper,
  Users,
  Briefcase,
  Megaphone,
  Video,
  Mail,
  MessageSquare,
  Building2,
  CreditCard,
  Radio,
  Menu,
  X,
  LogOut,
} from "lucide-react"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import { NotificationsPopover } from "@/components/shared/NotificationsPopover"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { EcosystemHubDock } from "@/components/shared/EcosystemHubDock"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { useUnreadCount } from "@/features/chat/hooks/useChat"
import { UnreadBadge } from "@/features/chat/components/UnreadBadge"

export function CompanyLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const { isRTL, language } = useTranslation()
  const { data: unreadCount = 0 } = useUnreadCount()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate(ROUTES.AUTH.LOGIN)
  }

  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const navItems = [
    { to: ROUTES.COMPANY.DASHBOARD, icon: LayoutDashboard, label: L("لوحتي", "Dashboard", "डैशबोर्ड"), match: "/company/dashboard" },
    { to: ROUTES.POSTS.LIST, icon: Newspaper, label: L("الشبكة المهنية", "Network", "नेटवर्क"), match: "/posts" },
    { to: ROUTES.COMPANY.TEAMS, icon: Users, label: L("الفرق", "Teams", "टीमें"), match: "/company/teams" },
    { to: ROUTES.COMPANY.JOBS, icon: Briefcase, label: L("الوظائف", "Jobs", "नौकरियां"), match: "/company/jobs" },
    { to: ROUTES.COMPANY.CAMPAIGNS, icon: Megaphone, label: L("الحملات", "Campaigns", "अभियान"), match: "/company/campaigns" },
    { to: "/company/interviews", icon: Video, label: L("المقابلات", "Interviews", "साक्षात्कार"), match: "/company/interviews" },
    { to: "/company/stand", icon: Radio, label: L("ستاند فائدة", "Stand", "स्टैंड"), match: "/company/stand" },
    { to: "/company/mail", icon: Mail, label: L("البريد", "Mail", "मेल"), match: "/company/mail" },
    { to: ROUTES.COMPANY.CHAT, icon: MessageSquare, label: L("الدردشة", "Chat", "चैट"), badgeCount: unreadCount, match: "/company/chat" },
    { to: ROUTES.COMPANY.PROFILE, icon: Building2, label: L("المنشأة", "Company", "कंपनी"), match: "/company/profile" },
    { to: "/universities-directory", icon: Users, label: L("الجامعات", "Universities", "विश्वविद्यालय"), match: "/universities-directory" },
    { to: ROUTES.COMPANY.BILLING, icon: CreditCard, label: L("الاشتراك", "Billing", "बिलिंग"), match: "/company/billing" },
  ]

  const isNavItemActive = (to: string, match: string) => {
    if (match === "/company/mail") return location.pathname.startsWith("/company/mail") || (location.pathname.includes("/chat") && location.search.includes("mode=mail"))
    if (match === "/company/chat") return location.pathname.includes("/chat") && !location.search.includes("mode=mail")
    if (match === "/company/dashboard") {
      return location.pathname === "/company" || location.pathname === "/company/dashboard"
    }
    return location.pathname.startsWith(to.split("?")[0])
  }

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-[#061329] text-white flex flex-col font-sans relative selection:bg-[#2F6BF0]/30"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />

      {/* ── Single-Row Horizontal Topbar ── */}
      <header className="sticky top-0 z-40 border-b border-[#1E3B75] bg-[#07152E]/95 backdrop-blur-xl">
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 h-[68px] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl border border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:text-white cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to={ROUTES.PUBLIC.HOME} className="focus:outline-none">
              <FaedaBrandMark compact />
            </Link>
          </div>

          <nav className="hidden lg:flex flex-1 min-w-0 mx-2 items-center justify-start 2xl:justify-center gap-0.5 overflow-x-auto scrollbar-none">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isNavItemActive(item.to, item.match)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative shrink-0 flex flex-col items-center justify-center px-2 py-1.5 transition-all border-b-2 ${
                    active
                      ? "border-[#2F6BF0] text-white font-bold"
                      : "border-transparent text-[#A9BCDC] hover:text-white font-medium"
                  }`}
                >
                  <div className="relative">
                    <Icon className={`w-4 h-4 ${active ? "text-[#8FB4FF]" : ""}`} />
                    {Boolean(item.badgeCount && item.badgeCount > 0) && (
                      <span className="absolute -top-1.5 -end-2.5">
                        <UnreadBadge count={item.badgeCount!} size="sm" />
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] whitespace-nowrap mt-1">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <NotificationsPopover />
            <LanguageSelector variant="compact" dropdownAlign="end" />

            <Link
              to={ROUTES.COMPANY.PROFILE}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1E3B75] bg-[#0C1F44] text-xs font-extrabold text-white hover:border-[#2F6BF0] transition-colors overflow-hidden"
              title={user?.name || L("حساب الشركة", "Company Profile")}
            >
              {user?.name ? user.name.slice(0, 1).toUpperCase() : <Building2 className="w-4 h-4 text-[#8FB4FF]" />}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-xl border border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
              title={L("تسجيل الخروج", "Sign Out", "साइन आउट")}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm lg:hidden flex"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="w-72 max-w-[85%] bg-[#07152E] border-e border-[#1E3B75] h-full p-5 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#1E3B75] pb-3">
                <FaedaBrandMark compact />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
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

      <main className="relative z-10 flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 py-6">
        <Outlet />
      </main>
      <EcosystemHubDock />
    </div>
  )
}
