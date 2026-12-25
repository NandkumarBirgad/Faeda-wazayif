/**
 * features/university/layouts/UniversityLayout.tsx
 *
 * Authenticated Academic Institution / University Command Topbar Shell.
 * Unified with the 27 Reference Screenshots:
 * Full-width Midnight Navy #07152E horizontal icon+label navigation bar,
 * official FaedaBrandMark white card logo, Notifications, Language switcher, and #061329 canvas.
 */
import { useState } from "react"
import { Outlet, NavLink, Link, useNavigate, useLocation } from "react-router-dom"
import { ROUTES } from "@/config/routes"
import { useAuthStore } from "@/store/auth.store"
import { useTranslation } from "@/i18n"
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Lightbulb,
  GraduationCap,
  Mail,
  FileBarChart2,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ClipboardCheck,
  ShieldCheck,
  BarChart3,
  BookOpen,
  Building2,
  Landmark,
  ChevronDown,
} from "lucide-react"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import { NotificationsPopover } from "@/components/shared/NotificationsPopover"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { EcosystemHubDock } from "@/components/shared/EcosystemHubDock"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"

export function UniversityLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const { user, logout } = useAuthStore()
  const { isRTL, language } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate(ROUTES.AUTH.LOGIN)
  }

  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const navItems = [
    { to: ROUTES.UNIVERSITY.DASHBOARD, icon: LayoutDashboard, label: L("لوحة الجامعة", "Dashboard", "डैशबोर्ड"), match: "/university/dashboard" },
    { to: ROUTES.UNIVERSITY.STUDENTS, icon: Users, label: L("الخريجون", "Graduates", "स्नातक"), match: "/university/students" },
    { to: ROUTES.UNIVERSITY.COOP, icon: UserCheck, label: L("التدريب التعاوني", "Co-op", "प्रशिक्षण"), match: "/university/coop-supervision" },
    { to: "/university/coop-coordinator", icon: ShieldCheck, label: L("مسؤول التدريب", "Coordinator", "समन्वयक"), match: "/university/coop-coordinator" },
    { to: "/university/student-evaluation", icon: ClipboardCheck, label: L("تقييم الطالب", "Evaluate", "मूल्यांकन"), match: "/university/student-evaluation" },
    { to: ROUTES.UNIVERSITY.INCUBATOR, icon: Lightbulb, label: L("الابتكارات", "Innovations", "नवाचार"), match: "/university/incubator" },
    { to: "/university/structure", icon: GraduationCap, label: L("هيكل الجامعة", "Structure", "संरचना"), match: "/university/structure" },
    { to: "/university/kpis", icon: BarChart3, label: L("مؤشرات الأداء", "KPIs", "KPIs"), match: "/university/kpis" },
    { to: "/university/coop-reports", icon: FileBarChart2, label: L("تقارير الطلاب", "Reports", "रिपोर्ट"), match: "/university/coop-reports" },
    { to: "/university/mail", icon: Mail, label: L("البريد", "Mail", "मेल"), match: "/university/mail" },
    { to: "/university/chat", icon: MessageSquare, label: L("الدردشة", "Chat", "चैट"), match: "/university/chat" },
  ]

  const moreItems = [
    { to: "/university/department-head", icon: Building2, label: L("رئيس القسم — المخرجات", "Dept Head", "विभागाध्यक्ष") },
    { to: "/university/research", icon: BookOpen, label: L("الأبحاث العلمية", "Research", "अनुसंधान") },
    { to: "/university/vice-dean", icon: ShieldCheck, label: L("وكيل الكلية", "Vice Dean", "उपाधिष्ठाता") },
    { to: "/university/outputs", icon: Landmark, label: L("رئاسة الجامعة — المخرجات", "Univ Outputs", "आउटपुट") },
  ]

  const isNavItemActive = (to: string, match: string) => {
    if (match === "/university/dashboard") {
      return location.pathname === "/university" || location.pathname === "/university/dashboard"
    }
    return location.pathname.startsWith(to)
  }

  return (
    <div
      className="min-h-screen bg-[#061329] text-white flex flex-col font-sans relative selection:bg-[#2F6BF0]/30"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />

      {/* ── Single-Row Horizontal Topbar matching all 27 Reference Screenshots ── */}
      <header className="sticky top-0 z-40 border-b border-[#1E3B75] bg-[#07152E]/95 backdrop-blur-xl">
        <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 h-[68px] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl border border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:text-white cursor-pointer"
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to={ROUTES.PUBLIC.HOME} className="focus:outline-none shrink-0">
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
                  <Icon className={`w-4 h-4 ${active ? "text-[#8FB4FF]" : ""}`} />
                  <span className="text-[10.5px] whitespace-nowrap mt-1 leading-none">{item.label}</span>
                </Link>
              )
            })}

            {/* Academic Hierarchy Outputs Dropdown */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className={`flex flex-col items-center justify-center px-2 py-1.5 transition-all border-b-2 cursor-pointer ${
                  moreItems.some((m) => location.pathname.startsWith(m.to))
                    ? "border-[#2F6BF0] text-white font-bold"
                    : "border-transparent text-[#A9BCDC] hover:text-white font-medium"
                }`}
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${moreOpen ? "rotate-180" : ""}`} />
                <span className="text-[10.5px] whitespace-nowrap mt-1 leading-none">{L("المزيد", "Outputs", "अधिक")}</span>
              </button>
              {moreOpen && (
                <div
                  className="fixed top-[68px] z-50 w-52 rounded-2xl border border-[#1E3B75] bg-[#07152E] p-1.5 shadow-2xl"
                  style={isRTL ? { left: "16px" } : { right: "16px" }}
                  onMouseLeave={() => setMoreOpen(false)}
                >
                  {moreItems.map((m) => {
                    const Icon = m.icon
                    const active = location.pathname.startsWith(m.to)
                    return (
                      <Link
                        key={m.to}
                        to={m.to}
                        onClick={() => setMoreOpen(false)}
                        className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                          active ? "bg-[#2F6BF0] text-white" : "text-[#D7E3F8] hover:bg-[#0D234A]"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{m.label}</span>
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-1.5 shrink-0">
            <NotificationsPopover />
            <LanguageSelector variant="compact" dropdownAlign="end" />

            <Link
              to={ROUTES.UNIVERSITY.PROFILE}
              className="hidden sm:flex items-center gap-2 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface)] px-2.5 py-1 hover:border-[var(--faeda-stroke-strong)] transition-colors"
              title={user?.name || L("حساب جهة تعليمية", "University Profile")}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--faeda-brand)] text-xs font-extrabold text-white">
                ج
              </span>
              <span className="text-start leading-tight max-w-[140px]">
                <span className="block text-[11px] font-bold text-white truncate">
                  {user?.name || L("جامعة — نموذج", "University Hub")}
                </span>
                <span className="block text-[9px] text-[var(--faeda-ink-muted)] truncate">
                  {user?.email?.includes("sulaiman")
                    ? L("مشرف التدريب التعاوني", "Co-op Supervisor")
                    : L("حساب جهة تعليمية", "Academic Account")}
                </span>
              </span>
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
                {[...navItems, ...moreItems.map((m) => ({ ...m, match: m.to }))].map((item) => {
                  const Icon = item.icon
                  const active = isNavItemActive(item.to, item.match)
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold ${
                        active ? "bg-[#2F6BF0] text-white" : "text-[#D7E3F8] hover:bg-[#091936]"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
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
