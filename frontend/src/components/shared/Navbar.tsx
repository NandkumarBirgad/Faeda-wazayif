/**
 * components/shared/Navbar.tsx
 *
 * Sticky top navigation bar for Faeda Jobs.
 * Features a sleek glass-pill desktop navigation bar with single-line non-wrapping links,
 * a grouped "Explore" dropdown (Campaigns, Market Trends, Digital Incubator, About, Contact, Install App),
 * trilingual language switcher (AR / EN / HI), notifications, font customizer, and auth CTAs.
 */
import { useState, useRef, useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
  Menu,
  X,
  User,
  ExternalLink,
  Palette,
  ChevronDown,
  TrendingUp,
  Newspaper,
  Info,
  Mail,
  Download,
  LogOut,
  Rocket,
  Home,
  Users,
  Briefcase,
  Video,
  Building2,
  GraduationCap,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { useAuthStore } from "@/store/auth.store"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import { NotificationsPopover } from "@/components/shared/NotificationsPopover"
import { FancyFontSwitcherModal } from "@/shared/components/FancyFontSwitcherModal"
import { usePwaInstall } from "@/shared/hooks/usePwaInstall"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const [isFontModalOpen, setIsFontModalOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const { t, language, setLanguage } = useTranslation()
  const { user, isAuthenticated, logout } = useAuthStore()
  const { isInstalled, promptInstall } = usePwaInstall()

  const L = (ar: string, en: string, hi: string) =>
    language === "ar" ? ar : language === "hi" ? hi : en

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMoreOpen(false)
    }
    document.addEventListener("mousedown", handleOutside)
    document.addEventListener("keydown", handleEsc)
    return () => {
      document.removeEventListener("mousedown", handleOutside)
      document.removeEventListener("keydown", handleEsc)
    }
  }, [])

  // Close menus on route change
  useEffect(() => {
    setIsMoreOpen(false)
    setIsOpen(false)
  }, [location.pathname])

  const primaryLinks = [
    { label: t("common.nav.home"), href: "/", icon: Home },
    { label: t("common.nav.jobs"), href: "/jobs", icon: Briefcase },
    { label: t("common.nav.companies"), href: "/companies", icon: Building2 },
    { label: t("common.nav.teams"), href: "/teams", icon: Users },
    {
      label: L("المقابلات", "Interviews", "इंटरव्यू"),
      href: "/candidate/video-interview",
      icon: Video,
    },
  ]

  const exploreLinks = [
    {
      label: L("الجامعات والمؤسسات", "Universities", "विश्वविद्यालय"),
      desc: L("شراكات الجامعات والتدريب التعاوني", "Academic hubs & co-op programs", "शैक्षणिक केंद्र और को-ऑप"),
      href: "/universities",
      icon: GraduationCap,
    },
    {
      label: L("الحملات والمحتوى", "Campaigns & Posts", "अभियान और पोस्ट"),
      desc: L("آخر الحملات والمقالات المهنية", "Social feed & career articles", "करियर लेख और पोस्ट"),
      href: "/posts",
      icon: Newspaper,
    },
    {
      label: L("مؤشرات السوق", "Market Trends", "बाज़ार के रुझान"),
      desc: L("تحليلات الرواتب والطلب", "Live salary & hiring analytics", "वेतन और भर्ती विश्लेषण"),
      href: "/market-trends",
      icon: TrendingUp,
    },
    {
      label: t("common.nav.about"),
      desc: L("تعرف على منصة فائدة", "Learn about Faeda Jobs", "फ़ायदा के बारे में"),
      href: "/about",
      icon: Info,
    },
    {
      label: t("common.nav.contact"),
      desc: L("تواصل مع فريق الدعم", "Get in touch with us", "हमसे संपर्क करें"),
      href: "/contact",
      icon: Mail,
    },
  ]

  const dashboardHref =
    user?.role === "company"
      ? ROUTES.COMPANY.DASHBOARD
      : user?.role === "university"
      ? ROUTES.UNIVERSITY.DASHBOARD
      : user?.role === "admin"
      ? ROUTES.ADMIN.ROOT
      : ROUTES.CANDIDATE.DASHBOARD

  const dashboardLabel =
    user?.role === "company"
      ? L("لوحة الشركة", "Company", "कंपनी")
      : user?.role === "university"
      ? L("بوابة الجامعة", "University", "यूनिवर्सिटी")
      : user?.role === "admin"
      ? L("لوحة الإدارة", "Admin", "एडमिन")
      : L("لوحتي", "Dashboard", "डैशबोर्ड")

  const isExploreActive = exploreLinks.some(
    (item) => location.pathname === item.href || location.pathname.startsWith(item.href + "/")
  )

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#1E3B75] bg-[#07152E]/95 backdrop-blur-2xl shadow-[0_4px_24px_rgba(0,0,0,0.35)]">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Official White Card Brand Logo */}
        <Link to="/" className="flex items-center shrink-0 group py-1">
          <FaedaBrandMark compact className="transition-transform duration-300 group-hover:scale-105" />
        </Link>

        {/* Center Executive Navigation Pill (NO overflow-x-auto so dropdowns never clip!) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 rounded-2xl bg-[#091936] border border-[#1E3B75] p-1"
        >
          {primaryLinks.map((link) => {
            const Icon = link.icon
            const isActive =
              link.href === "/"
                ? location.pathname === "/"
                : location.pathname === link.href || location.pathname.startsWith(link.href + "/")

            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150",
                  isActive
                    ? "bg-[#2F6BF0] text-white shadow-sm"
                    : "text-[#D7E3F8] hover:text-white hover:bg-[#0C1F44]"
                )}
              >
                <Icon className={cn("w-3.5 h-3.5 shrink-0", isActive ? "text-white" : "text-[#8FB4FF]")} />
                <span>{link.label}</span>
              </Link>
            )
          })}

          {/* Grouped Explore Dropdown ("المزيد") */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen((prev) => !prev)}
              aria-expanded={isMoreOpen}
              className={cn(
                "whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer",
                isMoreOpen || isExploreActive
                  ? "bg-[#2F6BF0] text-white shadow-sm"
                  : "text-[#D7E3F8] hover:text-white hover:bg-[#0C1F44]"
              )}
            >
              <span>{L("المزيد", "More", "अधिक")}</span>
              <ChevronDown
                className={cn("w-3.5 h-3.5 transition-transform duration-200", isMoreOpen && "rotate-180")}
              />
            </button>

            <AnimatePresence>
              {isMoreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full end-0 mt-3 w-80 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] z-50"
                >
                  <div className="space-y-1">
                    {exploreLinks.map((item) => {
                      const Icon = item.icon
                      const active = location.pathname === item.href
                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setIsMoreOpen(false)}
                          className={cn(
                            "flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors border",
                            active
                              ? "bg-[#2F6BF0] text-white border-[#2F6BF0]"
                              : "border-transparent text-[#D7E3F8] hover:bg-[#091936] hover:border-[#1E3B75] hover:text-white"
                          )}
                        >
                          <div
                            className={cn(
                              "w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5",
                              active
                                ? "bg-white/15 border-white/25 text-white"
                                : "bg-[#091936] border-[#1E3B75] text-[#8FB4FF]"
                            )}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold leading-tight text-white">{item.label}</p>
                            <p
                              className={cn(
                                "text-[11px] mt-0.5 truncate",
                                active ? "text-white/85" : "text-[#A9BCDC]"
                              )}
                            >
                              {item.desc}
                            </p>
                          </div>
                        </Link>
                      )
                    })}

                    <div className="my-1.5 border-t border-[#1E3B75]" />

                    {/* Digital Incubator Bridge inside Explore */}
                    <a
                      href="https://faedadigitalincubator2.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-white transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 flex items-center justify-center shrink-0">
                          <Rocket className="w-4 h-4 text-[#8FB4FF]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold flex items-center gap-1.5 text-white">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#2F6BF0]" />
                            <span>{L("حاضنة فائدة الرقمية", "Digital Incubator", "डिजिटल इनक्यूबेटर")}</span>
                          </p>
                          <p className="text-[10px] text-[#A9BCDC]">
                            {L("بوابة الابتكار والمشاريع", "Startup & innovation portal", "स्टार्टअप पोर्टल")}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[#8FB4FF]" />
                    </a>

                    {!isInstalled && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMoreOpen(false)
                          promptInstall(language)
                        }}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-start text-[#D7E3F8] hover:bg-[#091936] border border-transparent hover:border-[#1E3B75] hover:text-white transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] shrink-0">
                          <Download className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-white">{L("تثبيت التطبيق", "Install App (PWA)", "ऐप इंस्टॉल करें")}</p>
                          <p className="text-[10px] text-[#A9BCDC]">{L("أضف فائدة إلى جهازك", "Quick desktop & mobile access", "त्वरित एक्सेस")}</p>
                        </div>
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Right/End Utilities & Auth Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {/* Font Switcher Icon Button */}
          <button
            type="button"
            onClick={() => setIsFontModalOpen(true)}
            title={L("تغيير الخط العربي الفاخر", "Customize Fonts", "फ़ॉन्ट बदलें")}
            aria-label={L("تغيير الخط العربي الفاخر", "Customize Fonts", "फ़ॉन्ट बदलें")}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[#8FB4FF] hover:text-white transition-all cursor-pointer"
          >
            <Palette className="w-4 h-4" />
          </button>

          {/* Compact Language Selector */}
          <LanguageSelector variant="compact" dropdownAlign="end" />

          {/* Social Notifications */}
          <NotificationsPopover />

          {/* Auth Buttons */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-1.5">
              <Button
                asChild
                size="sm"
                className="h-9 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-3.5 text-xs font-extrabold text-white whitespace-nowrap"
              >
                <Link to={dashboardHref}>
                  <User className="h-3.5 w-3.5 me-1.5 shrink-0" />
                  <span>{dashboardLabel}</span>
                </Link>
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => logout()}
                title={t("common.nav.logout")}
                className="h-9 rounded-xl border-[#1E3B75] bg-[#091936] hover:bg-[#0C1F44] px-2.5 text-xs text-rose-300 hover:text-rose-200 whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="sr-only xl:not-sr-only xl:ms-1.5">{t("common.nav.logout")}</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-9 rounded-xl border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] hover:bg-[#0C1F44] px-3.5 text-xs font-bold text-[#D7E3F8] hover:text-white whitespace-nowrap"
              >
                <Link to={ROUTES.AUTH.LOGIN}>{t("common.nav.login")}</Link>
              </Button>

              <Button
                asChild
                size="sm"
                className="h-9 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 text-xs font-extrabold text-white whitespace-nowrap"
              >
                <Link to={ROUTES.AUTH.REGISTER}>{t("common.nav.register")}</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button & Font Selector */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setIsFontModalOpen(true)}
            aria-label="Fonts"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#1E3B75] bg-[#091936] text-[#8FB4FF]"
          >
            <Palette className="w-4 h-4" />
          </button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
            className="text-white hover:bg-[#091936]"
            aria-label="Toggle Menu"
          >
            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-b border-[#1E3B75] bg-[#07152E] lg:hidden overflow-hidden"
          >
            <div className="container mx-auto px-4 py-5 space-y-4">
              <div className="flex flex-col space-y-1.5">
                {[...primaryLinks, ...exploreLinks].map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "px-4 py-2.5 text-sm font-bold rounded-xl transition-colors",
                      location.pathname === link.href
                        ? "bg-[#2F6BF0] text-white"
                        : "text-[#D7E3F8] hover:text-white hover:bg-[#091936]"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}

                <a
                  href="https://faedadigitalincubator2.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-white font-bold text-sm"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#2F6BF0]" />
                    <span>{L("حاضنة فائدة الرقمية", "Digital Incubator", "डिजिटल इनक्यूबेटर")}</span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#8FB4FF]" />
                </a>

                {!isInstalled && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false)
                      promptInstall(language)
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-white font-bold text-sm text-start cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#8FB4FF]" />
                    <span>{L("تثبيت التطبيق", "Install App (PWA)", "ऐप इंस्टॉल करें")}</span>
                  </button>
                )}
              </div>

              {/* Mobile Language Switcher */}
              <div className="pt-3 border-t border-[#1E3B75] space-y-2.5">
                <span className="text-xs text-[#A9BCDC] px-1 font-semibold">{t("common.nav.language")}:</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { code: "ar" as const, label: "🇸🇦 العربية" },
                    { code: "en" as const, label: "🇺🇸 English" },
                    { code: "hi" as const, label: "🇮🇳 हिन्दी" },
                  ].map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLanguage(opt.code)}
                      className={cn(
                        "py-2 rounded-xl text-xs font-bold transition-all border text-center",
                        language === opt.code
                          ? "bg-[#2F6BF0] text-white border-[#2F6BF0]"
                          : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                {isAuthenticated && user ? (
                  <>
                    <Button asChild className="w-full justify-center rounded-xl bg-[#2F6BF0] text-white font-bold">
                      <Link to={dashboardHref} onClick={() => setIsOpen(false)}>
                        <User className="h-4 w-4 me-2" />
                        {dashboardLabel}
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        logout()
                        setIsOpen(false)
                      }}
                      className="w-full justify-center rounded-xl border-[#1E3B75] bg-[#091936] text-rose-300"
                    >
                      {t("common.nav.logout")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="w-full justify-center rounded-xl border-[#1E3B75] bg-[#091936] text-white">
                      <Link to={ROUTES.AUTH.LOGIN} onClick={() => setIsOpen(false)}>
                        <User className="h-4 w-4 me-2" />
                        {t("common.nav.login")}
                      </Link>
                    </Button>
                    <Button asChild className="w-full justify-center rounded-xl bg-[#2F6BF0] text-white font-bold">
                      <Link to={ROUTES.AUTH.REGISTER} onClick={() => setIsOpen(false)}>
                        {t("common.nav.register")}
                      </Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fancy Arabic Font Customizer Modal */}
      <FancyFontSwitcherModal
        isOpen={isFontModalOpen}
        onClose={() => setIsFontModalOpen(false)}
      />
    </header>
  )
}
