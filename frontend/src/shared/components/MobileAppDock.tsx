import { Link, useLocation } from "react-router-dom"
import { Home, Briefcase, Newspaper, Video, User } from "lucide-react"
import { useTranslation } from "@/i18n"
import { useAuthStore } from "@/store/auth.store"
import { ROUTES } from "@/config/routes"

export function MobileAppDock() {
  const location = useLocation()
  const { language } = useTranslation()
  const { user, isAuthenticated } = useAuthStore()

  const userDashboardUrl = isAuthenticated && user
    ? user.role === "company"
      ? ROUTES.COMPANY.DASHBOARD
      : user.role === "university"
      ? ROUTES.UNIVERSITY.DASHBOARD
      : user.role === "admin"
      ? ROUTES.ADMIN.ROOT
      : ROUTES.CANDIDATE.DASHBOARD
    : ROUTES.AUTH.LOGIN

  const dockItems = [
    {
      to: "/",
      icon: Home,
      labelAr: "الرئيسية",
      labelEn: "Home",
      isActive: location.pathname === "/",
    },
    {
      to: "/jobs",
      icon: Briefcase,
      labelAr: "الوظائف",
      labelEn: "Jobs",
      isActive: location.pathname.startsWith("/jobs"),
    },
    {
      to: "/candidate/video-interview",
      icon: Video,
      labelAr: "المقابلات",
      labelEn: "Interview",
      isHero: true,
      isActive: location.pathname.includes("video-interview"),
    },
    {
      to: "/posts",
      icon: Newspaper,
      labelAr: "الحملات",
      labelEn: "Posts",
      isActive: location.pathname.startsWith("/posts"),
    },
    {
      to: userDashboardUrl,
      icon: User,
      labelAr: isAuthenticated ? "حسابي" : "دخول",
      labelEn: isAuthenticated ? "Account" : "Login",
      isActive:
        location.pathname.startsWith("/candidate") ||
        location.pathname.startsWith("/company") ||
        location.pathname.startsWith("/auth"),
    },
  ]

  return (
    <nav
      aria-label="Mobile Bottom App Dock"
      className="lg:hidden fixed bottom-0 start-0 end-0 z-40 bg-[#081628]/95 backdrop-blur-2xl border-t border-white/10 px-3 py-2 pb-safe shadow-[0_-8px_32px_rgba(0,0,0,0.5)]"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {dockItems.map((item, idx) => {
          const Icon = item.icon
          const label = language === "ar" ? item.labelAr : item.labelEn

          if (item.isHero) {
            return (
              <Link
                key={idx}
                to={item.to}
                className="relative -top-3 flex flex-col items-center group focus:outline-none"
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform active:scale-95 ${
                    item.isActive
                      ? "bg-gradient-to-tr from-primary to-indigo-600 text-white shadow-primary/50 ring-2 ring-white/30"
                      : "bg-primary text-white shadow-primary/30"
                  }`}
                >
                  <Icon className="w-5 h-5 animate-pulse" />
                </div>
                <span className="text-[10px] font-bold text-primary mt-1">
                  {label}
                </span>
              </Link>
            )
          }

          return (
            <Link
              key={idx}
              to={item.to}
              className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all active:scale-95 ${
                item.isActive
                  ? "text-primary font-bold"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] font-medium leading-none">
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
