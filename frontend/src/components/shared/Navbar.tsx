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
import faedaWhiteLogo from "@/assets/logos/faeda_white_logo.png"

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
    { label: t("common.nav.home"), href: "/" },
    { label: t("common.nav.jobs"), href: "/jobs" },
    { label: t("common.nav.companies"), href: "/companies" },
    { label: t("common.nav.teams"), href: "/teams" },
    {
      label: L("المقابلات", "Interviews", "इंटरव्यू"),
      href: "/candidate/video-interview",
    },
  ]

  const exploreLinks = [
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
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.07] bg-[#060f20]/85 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.35)]">
      {/* Subtle top glow accent */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent" />

      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center shrink-0 group py-1">
          <img
            src={faedaWhiteLogo}
            alt="Faeda Jobs Logo"
            className="h-10 sm:h-11 lg:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_2px_10px_rgba(255,255,255,0.12)]"
          />
        </Link>

        {/* Center Glass-Pill Navigation (Single line, zero wrapping) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-1.5 py-1 shadow-inner"
        >
          {primaryLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? location.pathname === "/"
                : location.pathname === link.href || location.pathname.startsWith(link.href + "/")

            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "whitespace-nowrap shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all duration-200",
                  isActive
                    ? "bg-primary/20 text-white border border-primary/40 shadow-[0_0_16px_rgba(59,130,246,0.22)]"
                    : "text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
                )}
              >
                {link.label}
              </Link>
            )
          })}

          {/* Grouped Explore Dropdown (keeps Navbar sleek & uncluttered) */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen((prev) => !prev)}
              aria-expanded={isMoreOpen}
              className={cn(
                "whitespace-nowrap shrink-0 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-all duration-200 cursor-pointer",
                isMoreOpen || isExploreActive
                  ? "bg-primary/20 text-white border border-primary/40"
                  : "text-slate-300 hover:text-white hover:bg-white/[0.06] border border-transparent"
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
                  className="absolute top-full end-0 mt-2.5 w-72 rounded-2xl border border-white/10 bg-[#0a162b]/95 backdrop-blur-2xl p-2 shadow-2xl z-50"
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
                            "flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors",
                            active
                              ? "bg-primary/15 text-white border border-primary/30"
                              : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                          )}
                        >
                          <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold leading-tight">{item.label}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{item.desc}</p>
                          </div>
                        </Link>
                      )
                    })}

                    <div className="my-1.5 border-t border-white/10" />

                    {/* Digital Incubator Bridge inside Explore */}
                    <a
                      href="https://faedadigitalincubator2.vercel.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 bg-gradient-to-r from-emerald-500/10 to-sky-500/10 hover:from-emerald-500/20 hover:to-sky-500/20 border border-emerald-500/25 text-emerald-300 hover:text-white transition-all"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center shrink-0">
                          <Rocket className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>{L("حاضنة فائدة الرقمية", "Digital Incubator", "डिजिटल इनक्यूबेटर")}</span>
                          </p>
                          <p className="text-[10px] text-emerald-200/70">
                            {L("بوابة الابتكار والمشاريع", "Startup & innovation portal", "स्टार्टअप पोर्टल")}
                          </p>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                    </a>

                    {!isInstalled && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsMoreOpen(false)
                          promptInstall(language)
                        }}
                        className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-start text-slate-300 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
                      >
                        <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center text-primary shrink-0">
                          <Download className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold">{L("تثبيت التطبيق", "Install App (PWA)", "ऐप इंस्टॉल करें")}</p>
                          <p className="text-[10px] text-muted-foreground">{L("أضف فائدة إلى جهازك", "Quick desktop & mobile access", "त्वरित एक्सेस")}</p>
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
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] hover:bg-white/10 text-slate-200 hover:text-white transition-all cursor-pointer"
          >
            <Palette className="w-4 h-4 text-primary" />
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
                className="h-9 rounded-xl bg-gradient-to-r from-primary to-blue-600 hover:opacity-95 px-3.5 text-xs font-bold text-white shadow-md shadow-primary/25 whitespace-nowrap"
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
                className="h-9 rounded-xl border-white/10 bg-white/[0.04] px-2.5 text-xs text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 whitespace-nowrap"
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
                className="h-9 rounded-xl border-white/15 bg-white/[0.04] px-3.5 text-xs font-semibold text-white hover:bg-white/10 whitespace-nowrap"
              >
                <Link to={ROUTES.AUTH.LOGIN}>{t("common.nav.login")}</Link>
              </Button>

              <Button
                asChild
                size="sm"
                className="h-9 rounded-xl bg-gradient-to-r from-primary to-blue-600 hover:opacity-95 px-4 text-xs font-bold text-white shadow-md shadow-primary/25 whitespace-nowrap"
              >
                <Link to={ROUTES.AUTH.REGISTER}>{t("common.nav.register")}</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Button & Compact Language Selector */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setIsFontModalOpen(true)}
            aria-label="Fonts"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white"
          >
            <Palette className="w-4 h-4 text-primary" />
          </button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsOpen(!isOpen)}
            className="text-white"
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
            className="border-b border-white/10 bg-[#060f20]/95 backdrop-blur-2xl lg:hidden overflow-hidden"
          >
            <div className="container mx-auto px-4 py-5 space-y-4">
              <div className="flex flex-col space-y-1.5">
                {[...primaryLinks, ...exploreLinks].map((link) => (
                  <Link
                    key={link.href}
                    to={link.href}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "px-4 py-2.5 text-sm font-medium rounded-xl transition-colors",
                      location.pathname === link.href
                        ? "bg-primary/20 text-white font-bold"
                        : "text-muted-foreground hover:text-white hover:bg-white/5"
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
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500/15 to-sky-500/15 border border-emerald-500/30 text-emerald-300 font-bold text-sm"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{L("حاضنة فائدة الرقمية", "Digital Incubator", "डिजिटल इनक्यूबेटर")}</span>
                  </span>
                  <ExternalLink className="w-4 h-4 text-emerald-400" />
                </a>

                {!isInstalled && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false)
                      promptInstall(language)
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary/15 border border-primary/30 text-white font-bold text-sm text-start"
                  >
                    <Download className="w-4 h-4 text-primary" />
                    <span>{L("تثبيت التطبيق", "Install App (PWA)", "ऐप इंस्टॉल करें")}</span>
                  </button>
                )}
              </div>

              {/* Mobile Language Switcher */}
              <div className="pt-3 border-t border-white/10 space-y-2.5">
                <span className="text-xs text-muted-foreground px-1 font-semibold">{t("common.nav.language")}:</span>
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
                          ? "bg-primary text-white border-primary shadow-sm"
                          : "bg-white/5 border-white/10 text-muted-foreground"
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
                    <Button asChild className="w-full justify-center rounded-xl bg-primary text-white font-semibold">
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
                      className="w-full justify-center rounded-xl border-white/10 bg-white/5 text-rose-300"
                    >
                      {t("common.nav.logout")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button asChild variant="outline" className="w-full justify-center rounded-xl border-white/10 bg-white/5 text-white">
                      <Link to={ROUTES.AUTH.LOGIN} onClick={() => setIsOpen(false)}>
                        <User className="h-4 w-4 me-2" />
                        {t("common.nav.login")}
                      </Link>
                    </Button>
                    <Button asChild className="w-full justify-center rounded-xl bg-primary text-white font-semibold">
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
