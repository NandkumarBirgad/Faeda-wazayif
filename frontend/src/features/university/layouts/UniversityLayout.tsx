/**
 * features/university/layouts/UniversityLayout.tsx
 *
 * PDF 81-Screen Authenticated University Shell:
 * Fixed RTL Sidebar (matching PDF Screens #35–#57)
 * + slim sticky utility header + Midnight Navy #061329 canvas.
 * Zero clipping of Dashboard / Chat / Outputs links.
 */
import { Suspense, useState } from "react"
import { Outlet, NavLink, Link, useNavigate, useLocation } from "react-router-dom"
import { RouteFallback } from "@/shared/components/RouteFallback"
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
  ArrowLeftRight,
  Settings,
  Globe2,
} from "lucide-react"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import { NotificationsPopover } from "@/components/shared/NotificationsPopover"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { EcosystemHubDock } from "@/components/shared/EcosystemHubDock"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"

export function UniversityLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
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
    { to: "/university/department-head", icon: Building2, label: L("رئيس القسم — المخرجات", "Dept Head", "विभागाध्यक्ष"), match: "/university/department-head" },
    { to: "/university/research", icon: BookOpen, label: L("الأبحاث العلمية", "Research", "अनुसंधान"), match: "/university/research" },
    { to: "/university/vice-dean", icon: ShieldCheck, label: L("وكيل الكلية", "Vice Dean", "उपाधिष्ठाता"), match: "/university/vice-dean" },
    { to: "/university/outputs", icon: Landmark, label: L("رئاسة الجامعة", "Univ Outputs", "आउटपुट"), match: "/university/outputs" },
    { to: "/university/structure", icon: GraduationCap, label: L("هيكل الجامعة", "Structure", "संरचना"), match: "/university/structure" },
    { to: "/university/kpis", icon: BarChart3, label: L("مؤشرات الأداء", "KPIs", "KPIs"), match: "/university/kpis" },
    { to: "/university/coop-reports", icon: FileBarChart2, label: L("تقارير الطلاب", "Reports", "रिपोर्ट"), match: "/university/coop-reports" },
    { to: "/university/mail", icon: Mail, label: L("البريد", "Mail", "मेल"), match: "/university/mail" },
    { to: "/university/chat", icon: MessageSquare, label: L("الدردشة", "Chat", "चैट"), match: "/university/chat" },
  ]

  const accountItems = [
    { to: "/global-universities", icon: Globe2, label: L("جامعات عالمية", "Global Universities", "वैश्विक विश्वविद्यालय") },
    { to: "/switch-accounts", icon: ArrowLeftRight, label: L("تحويل الحسابات", "Switch Accounts", "खाता बदलें") },
    { to: "/account-control", icon: Settings, label: L("لوحة تحكم حسابي", "Account Control", "खाता सेटिंग्स") },
    { to: "/language-region", icon: Globe2, label: L("اللغة والمنطقة", "Language & Region", "भाषा और क्षेत्र") },
  ]

  const isNavItemActive = (to: string, match: string) => {
    if (match === "/university/dashboard") {
      return location.pathname === "/university" || location.pathname === "/university/dashboard"
    }
    return location.pathname.startsWith(to)
  }

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-[#061329] text-white flex font-sans relative selection:bg-[#2F6BF0]/30"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />

      {/* ── Fixed PDF-Exact Sidebar (Desktop lg+) ── */}
      <aside className="hidden lg:flex w-60 flex-col justify-between border-e border-[#1E3B75] bg-[#07152E]/95 backdrop-blur-xl px-3.5 py-4 shrink-0 sticky top-0 h-screen overflow-y-auto z-30">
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
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                    active
                      ? "bg-[#2F6BF0] text-white font-bold shadow-[0_6px_18px_-4px_rgba(47,107,240,0.5)]"
                      : "text-[#A9BCDC] hover:bg-[#0C1F44] hover:text-white font-medium"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="pt-3 mt-4 border-t border-[#1E3B75]/70 space-y-1">
          {accountItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#A9BCDC] hover:bg-[#0C1F44] hover:text-white transition-all"
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{L("تسجيل الخروج", "Sign Out", "साइन आउट")}</span>
          </button>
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
            <Link
              to={ROUTES.UNIVERSITY.PROFILE}
              className="flex items-center gap-2 rounded-full border border-[#1E3B75] bg-[#0C1F44] px-2.5 py-1 hover:border-[#2F6BF0] transition-colors"
              title={user?.name || L("حساب جهة تعليمية", "University Profile", "विश्वविद्यालय प्रोफ़ाइल")}
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E2ECFF] text-xs font-black text-[#07152E]">
                {language === "ar" ? "ج" : "U"}
              </span>
              <span className="hidden sm:block text-start leading-tight max-w-[140px]">
                <span className="block text-[11px] font-bold text-white truncate">
                  {user?.name || L("جامعة — نموذج", "University Hub", "विश्वविद्यालय केंद्र")}
                </span>
                <span className="block text-[9px] text-[#A9BCDC] truncate">
                  {user?.email?.includes("sulaiman")
                    ? L("مشرف التدريب التعاوني", "Co-op Supervisor", "प्रशिक्षण पर्यवेक्षक")
                    : L("حساب جهة تعليمية", "Academic Account", "शैक्षणिक खाता")}
                </span>
              </span>
            </Link>
            <NotificationsPopover />
            <LanguageSelector variant="compact" dropdownAlign="end" showCurrency />
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 pt-6 pb-24">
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
                {[...navItems, ...accountItems.map((a) => ({ ...a, match: a.to }))].map((item) => {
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
              <span>{L("تسجيل الخروج", "Sign Out", "साइन आउट")}</span>
            </button>
          </div>
        </div>
      )}

      <EcosystemHubDock />
    </div>
  )
}
