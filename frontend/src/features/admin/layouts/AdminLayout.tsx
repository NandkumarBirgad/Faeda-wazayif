/**
 * features/admin/layouts/AdminLayout.tsx
 *
 * Master layout for the Faeda Admin Governance Console.
 * Matches all 12 Admin reference screenshots:
 * Full-height Start Sidebar starting with the White Card FaedaBrandMark,
 * 4 grouped operational sections ("الإدارة", "أقسامنا", "التواصل", "المالية والموارد"),
 * slim search topbar beside the sidebar, and Midnight Navy #061329 workspace canvas.
 */
import { Suspense, useState } from "react"
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom"
import { RouteFallback } from "@/shared/components/RouteFallback"
import { ROUTES } from "@/config/routes"
import { useAuthStore } from "@/store/auth.store"
import { useTranslation } from "@/i18n"
import { getAvatarInitial } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import { adminService } from "../services/admin.service"
import {
  LayoutDashboard,
  Layers,
  BarChart3,
  FileText,
  ShieldCheck,
  Palette,
  Cpu,
  Users,
  Wallet,
  PenTool,
  Mail,
  Send,
  MessageSquare,
  UserCheck,
  BookOpen,
  GitFork,
  CalendarCheck2,
  Building2,
  Briefcase,
  Settings,
  Search,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Globe,
  Package,
} from "lucide-react"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import { NotificationsPopover } from "@/components/shared/NotificationsPopover"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"
import { useUnreadCount } from "@/features/chat/hooks/useChat"

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [topSearch, setTopSearch] = useState("")
  const { user, logout } = useAuthStore()
  const { isRTL, language } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()

  const { data: dashboardData } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminService.getDashboard(),
    staleTime: 60000,
  })

  const { data: adminMeData } = useQuery({
    queryKey: ["admin", "me"],
    queryFn: () => adminService.getAdminMe(),
    staleTime: 60000,
  })
  const { data: unreadChatCount = 0 } = useUnreadCount()

  const activePermissions = adminMeData?.admin?.permissions || []
  const isSuperAdmin = !adminMeData?.admin || adminMeData.admin.role === "super_admin"
  const canSee = (perm?: string) => !perm || isSuperAdmin || activePermissions.includes(perm)

  const pendingJobsCount = dashboardData?.stats?.pending_jobs || 0
  const pendingCompaniesCount = dashboardData?.stats?.pending_companies || 0

  const handleLogout = async () => {
    await logout()
    navigate(ROUTES.AUTH.LOGIN)
  }

  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  const navSections = [
    {
      title: L("الإدارة", "MANAGEMENT", "प्रबंधन"),
      items: [
        { to: ROUTES.ADMIN.DASHBOARD, icon: LayoutDashboard, label: L("لوحة التحكم", "Dashboard", "डैशबोर्ड"), match: "/admin/dashboard" },
        { to: "/admin/tasks", icon: Layers, label: L("الأقسام", "Departments", "विभाग"), match: "/admin/tasks" },
        { to: ROUTES.ADMIN.REPORTS, icon: BarChart3, label: L("التقارير", "Reports", "रिपोर्ट"), match: "/admin/reports" },
        { to: `${ROUTES.ADMIN.REPORTS}?tab=plans`, icon: FileText, label: L("الخطط والتقارير", "Plans & Reports", "योजनाएं"), match: "plans" },
        { to: ROUTES.ADMIN.APPROVALS, icon: ShieldCheck, label: L("الصلاحيات والموافقات", "Approvals & RBAC", "स्वीकृति"), match: "/admin/approvals" },
      ],
    },
    {
      title: L("أقسامنا", "DEPARTMENTS", "हमारे विभाग"),
      items: [
        { to: ROUTES.ADMIN.MARKETING, icon: Palette, label: L("التسويق • التصميم", "Marketing • Design", "डिजाइन"), perm: "marketing", match: "/admin/marketing" },
        { to: "/admin/it", icon: Cpu, label: L("تقنية المعلومات", "IT Department", "आईटी"), match: "dept=it" },
        { to: "/admin/tasks?dept=hr", icon: Users, label: L("الموارد البشرية", "Human Resources", "एचआर"), match: "dept=hr" },
        { to: ROUTES.ADMIN.FINANCE, icon: Wallet, label: L("المالية والمحاسبة", "Finance & Accounting", "वित्त"), perm: "billing", match: "/admin/finance" },
        { to: "/admin/content-editor", icon: PenTool, label: L("التسويق • المحتوى", "Marketing • Content", "सामग्री"), perm: "marketing", match: "tab=content" },
      ],
    },
    {
      title: L("التواصل", "COMMUNICATION", "संचार"),
      items: [
        { to: "/admin/mail", icon: Mail, label: L("البريد", "Mail", "मेल"), match: "/admin/mail" },
        { to: "/admin/message-to-clients", icon: Send, label: L("رسالة للعملاء", "Client Broadcast", "संदेश"), match: "tab=broadcast" },
        {
          to: "/admin/chat",
          icon: MessageSquare,
          label: L("الدردشة", "Chat", "चैट"),
          badge: unreadChatCount > 0 ? unreadChatCount : null,
          match: "/admin/chat",
        },
        { to: "/admin/client-hall", icon: UserCheck, label: L("العملاء", "Clients", "ग्राहक"), match: "/admin/client-hall" },
      ],
    },
    {
      title: L("المالية والموارد", "FINANCE & ORG", "वित्त और संगठन"),
      items: [
        { to: `${ROUTES.ADMIN.FINANCE}?tab=journal`, icon: BookOpen, label: L("المحاسبة والقيود", "Accounting & Entries", "लेखा"), perm: "billing", match: "tab=journal" },
        { to: "/admin/employees", icon: GitFork, label: L("الهيكل التنظيمي", "Org Chart", "संगठन चार्ट"), perm: "settings.admins", match: "/admin/employees" },
      ],
    },
    {
      title: L("النظام والمراجعة", "SYSTEM", "सिस्टम"),
      items: [
        { to: "/admin/interviews", icon: CalendarCheck2, label: L("المقابلات", "Interviews", "साक्षात्कार"), match: "/admin/interviews" },
        { to: ROUTES.ADMIN.COMPANIES, icon: Building2, label: L("الشركات", "Companies", "कंपनियां"), badge: pendingCompaniesCount > 0 ? pendingCompaniesCount : null, match: "/admin/companies" },
        { to: ROUTES.ADMIN.JOBS, icon: Briefcase, label: L("الوظائف", "Jobs", "नौकरियां"), badge: pendingJobsCount > 0 ? pendingJobsCount : null, match: "/admin/jobs" },
        { to: ROUTES.ADMIN.USERS, icon: Users, label: L("المستخدمون", "Users", "उपयोगकर्ता"), perm: "users", match: "/admin/users" },
        { to: ROUTES.ADMIN.SETTINGS, icon: Settings, label: L("الإعدادات", "Settings", "सेटिंग्स"), match: "/admin/settings" },
        { to: "/admin/sites", icon: Globe, label: L("المواقع المرتبطة", "Connected Sites", "जुड़ी साइटें"), perm: "settings.admins", match: "/admin/sites" },
        { to: "/admin/products", icon: Package, label: L("إدارة المنتجات", "Products Manager", "उत्पाद प्रबंधन"), perm: "billing", match: "/admin/products" },
      ],
    },
  ]

  const isItemActive = (to: string, match: string) => {
    const full = `${location.pathname}${location.search}`
    if (match === "plans") return full.includes("tab=plans")
    if (match === "dept=it") return location.pathname === "/admin/it" || full.includes("dept=it")
    if (match === "dept=hr") return full.includes("dept=hr")
    if (match === "tab=content") return location.pathname === "/admin/content-editor" || full.includes("tab=content")
    if (match === "/admin/mail") return location.pathname === "/admin/mail"
    if (match === "tab=broadcast") return location.pathname === "/admin/message-to-clients" || full.includes("tab=broadcast")
    if (match === "tab=journal") return full.includes("tab=journal")
    if (match === "/admin/chat") return location.pathname === "/admin/chat"
    if (match === "/admin/client-hall") return location.pathname === "/admin/client-hall" && !location.search.includes("tab=broadcast")
    if (match === "/admin/reports") return location.pathname === "/admin/reports" && !location.search.includes("tab=plans")
    if (match === "/admin/finance") return location.pathname === "/admin/finance" && !location.search.includes("tab=journal")
    if (match === "/admin/marketing") return location.pathname === "/admin/marketing" && !location.search.includes("tab=content")
    if (match === "/admin/tasks") return location.pathname === "/admin/tasks" && !location.search.includes("dept=")
    if (match === "/admin/dashboard") return location.pathname === "/admin" || location.pathname === "/admin/dashboard"
    return location.pathname.startsWith(to.split("?")[0])
  }

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden bg-[#061329] text-white flex font-sans relative selection:bg-[#2F6BF0]/30"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <BackPageWatermark />

      {/* ── Full-Height Desktop Sidebar matching Reference Admin Screenshots ── */}
      <aside className="hidden md:flex w-64 flex-col justify-between border-e border-[#1E3B75] bg-[#07152E] p-4 shrink-0 sticky top-0 h-screen overflow-y-auto z-30">
        <div className="space-y-5">
          {/* Official White Card Brand Mark at Top of Sidebar */}
          <Link to={ROUTES.ADMIN.DASHBOARD} className="block text-center focus:outline-none">
            <FaedaBrandMark className="w-full py-2.5" />
          </Link>

          {/* Navigation Menu */}
          <nav className="space-y-4">
            {navSections.map((section) => {
              const items = section.items.filter((item: any) => canSee(item.perm))
              if (items.length === 0) return null
              return (
                <div key={section.title} className="space-y-1">
                  <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#7C95BC]">
                    {section.title}
                  </div>
                  {items.map((item: any) => {
                    const Icon = item.icon
                    const active = isItemActive(item.to, item.match)
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                          active
                            ? "bg-[#2F6BF0] text-white shadow-md shadow-[#2F6BF0]/25"
                            : "text-[#D7E3F8] hover:text-white hover:bg-[#0C1F44]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-[#8FB4FF]"}`} />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {item.badge !== undefined && item.badge !== null && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF]">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              )
            })}
          </nav>
        </div>

        {/* Bottom Platform Admin Profile */}
        <div className="pt-4 mt-4 border-t border-[#1E3B75] space-y-2">
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2F6BF0] text-white font-bold text-xs">
              {getAvatarInitial(user?.name, language) || (language === "ar" ? "م" : "A")}
            </div>
            <div className="min-w-0 flex-1 text-start">
              <div className="text-xs font-bold text-white truncate">
                {user?.name || L("إدارة المنصة", "Platform Admin", "प्लेटफ़ॉर्म एडमिन")}
              </div>
              <div className="text-[10px] text-[#A9BCDC] truncate">
                {L("وظائف فائدة", "Faeda Jobs", "फ़ायदा जॉब्स")}
              </div>
            </div>
          </div>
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

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm md:hidden flex"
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
              <nav className="space-y-4">
                {navSections.map((section) => (
                  <div key={section.title} className="space-y-1">
                    <div className="px-3 text-[10px] font-bold uppercase text-[#7C95BC]">
                      {section.title}
                    </div>
                    {section.items.map((item: any) => {
                      const Icon = item.icon
                      const active = isItemActive(item.to, item.match)
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold ${
                            active ? "bg-[#2F6BF0] text-white" : "text-[#D7E3F8] hover:bg-[#0C1F44]"
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      )
                    })}
                  </div>
                ))}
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

      {/* ── Main Content Column (Search Header + Canvas) ── */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 max-w-full">
        {/* Top Utility & Centered Search Bar */}
        <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between gap-4 border-b border-[#1E3B75]/70 bg-[#061329]/90 px-4 md:px-6 backdrop-blur-xl">
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-xl border border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:text-white cursor-pointer"
              aria-label="Toggle Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <FaedaBrandMark compact />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (topSearch.trim()) {
                navigate(`/admin/tasks?q=${encodeURIComponent(topSearch.trim())}`)
              }
            }}
            className="hidden sm:flex flex-1 max-w-lg mx-auto relative"
          >
            <Search
              className={`w-4 h-4 text-[#8FB4FF] absolute top-1/2 -translate-y-1/2 ${
                isRTL ? "right-4" : "left-4"
              }`}
            />
            <input
              type="text"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              placeholder={L("ابحث في المهام والرسائل والعملاء", "Search tasks, messages & clients", "कार्य, संदेश और ग्राहक खोजें")}
              className={`w-full rounded-full border border-[#1E3B75] bg-[#091936] py-2 text-xs text-white placeholder-[#7C95BC] focus:border-[#2F6BF0] focus:outline-none ${
                isRTL ? "pr-10 pl-4" : "pl-10 pr-4"
              }`}
            />
          </form>

          <div className="flex items-center gap-2 shrink-0">
            {canSee("marketing") && (
              <Link
                to="/?preview=cms"
                className="hidden md:inline-flex items-center gap-1.5 text-xs font-extrabold text-white px-3 py-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] shadow-sm transition-colors"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>{L("معاينة وتعديل الموقع", "Preview & Edit Site", "साइट संपादित करें")}</span>
              </Link>
            )}
            <Link
              to={ROUTES.PUBLIC.HOME}
              target="_blank"
              className="hidden lg:inline-flex items-center gap-1.5 text-xs font-bold text-[#D7E3F8] hover:text-white px-3 py-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span>{L("الموقع", "Site", "साइट")}</span>
            </Link>
            <NotificationsPopover />
            <LanguageSelector variant="compact" dropdownAlign="end" showCurrency />
          </div>
        </header>

        <main className="flex-1 min-w-0 p-4 md:p-7">
          <div className="mx-auto max-w-[1260px] min-w-0">
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}
