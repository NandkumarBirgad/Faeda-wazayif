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
  TrendingUp,
  Newspaper,
  Info,
  Mail,
  Download,
  LogOut,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  BarChart3,
  Users,
  Briefcase,
  Video,
  Building2,
  GraduationCap,
  ShoppingBag,
} from "lucide-react"
import { cn, getAvatarInitial } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"
import { ROUTES } from "@/config/routes"
import { useTranslation } from "@/i18n"
import { useAuthStore } from "@/store/auth.store"
import { portalService } from "@/shared/services/portal.service"
import { LanguageSelector } from "@/components/shared/LanguageSelector"
import { NotificationsPopover } from "@/components/shared/NotificationsPopover"
import { FancyFontSwitcherModal } from "@/shared/components/FancyFontSwitcherModal"
import { usePwaInstall } from "@/shared/hooks/usePwaInstall"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const [isFontModalOpen, setIsFontModalOpen] = useState(false)
  const [connectedSites, setConnectedSites] = useState<Array<{
    id: string
    brand_key: "wazayif" | "seerat" | "incubator"
    name_ar: string
    name_en: string
    url: string
    is_active: boolean
  }>>([])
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

  useEffect(() => {
    portalService
      .getConnectedSites()
      .then((sites) => setConnectedSites(sites.filter((s) => s.is_active)))
      .catch(() => {})
  }, [])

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

  const primaryLinks = [
    { label: L("لوحتي", "Dashboard", "डैशबोर्ड"), href: isAuthenticated && user ? dashboardHref : ROUTES.AUTH.LOGIN, icon: LayoutDashboard, match: "/dashboard-link" },
    { label: L("الشبكة المهنية", "Network", "नेटवर्क"), href: ROUTES.POSTS.LIST, icon: Newspaper, match: "/posts" },
    { label: L("الفرق", "Teams", "टीमें"), href: "/teams", icon: Users, match: "/teams" },
    { label: L("الوظائف", "Jobs", "नौकरियां"), href: "/jobs", icon: Briefcase, match: "/jobs" },
    { label: L("الحملات", "Campaigns", "अभियान"), href: "/candidate/campaigns", icon: Megaphone, match: "/candidate/campaigns" },
    { label: L("المقابلات", "Interviews", "साक्षात्कार"), href: "/meeting", icon: Video, match: "/meeting" },
    {
      label: L("البريد", "Mail", "मेल"),
      href: user?.role === "company" ? "/company/mail" : user?.role === "university" ? "/university/mail" : "/candidate/mail",
      icon: Mail,
      match: "/mail",
    },
    {
      label: L("الدردشة", "Chat", "चैट"),
      href: user?.role === "company" ? "/company/chat" : user?.role === "university" ? "/university/chat" : "/candidate/chat",
      icon: MessageSquare,
      match: "/chat",
    },
    { label: L("القيمة السوقية", "Market Value", "बाजार मूल्य"), href: "/market-trends", icon: TrendingUp, match: "/market-trends" },
    {
      label: L("تقاريري", "My Reports", "मेरी रिपोर्ट"),
      href: user?.role === "university" ? "/university/coop-reports" : "/candidate/reports",
      icon: BarChart3,
      match: "/reports",
    },
  ]

  const exploreLinks = [
    {
      label: L("المتجر الموحد (سيرة ووظائف)", "Ecosystem Shop", "इकोसिस्टम शॉप"),
      desc: L("بطاقات سيرة NFC وباقات وظائف وحاضنة فائدة", "Seerat NFC cards, Jobs & Incubator packs", "NFC कार्ड और पैकेज"),
      href: "/shop",
      icon: ShoppingBag,
    },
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

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1E3B75] bg-[#07152E]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between gap-2 px-3 sm:px-6">
        {/* Start: Brand Logo Card (PDF Page 18) */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/" className="focus:outline-none">
            <FaedaBrandMark compact />
          </Link>
        </div>

        {/* Center: 10 Icon-Above-Label Nav Items matching PDF Page 18 */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center justify-center gap-0.5 overflow-x-auto scrollbar-none"
        >
          {primaryLinks.map((link) => {
            const Icon = link.icon
            const isActive =
              location.pathname === link.href ||
              (link.match !== "/dashboard-link" && location.pathname.startsWith(link.match))

            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "relative flex flex-col items-center justify-center px-2.5 py-1.5 min-w-[64px] transition-all border-b-2",
                  isActive
                    ? "border-[#2F6BF0] text-white font-bold"
                    : "border-transparent text-[#A9BCDC] hover:text-white font-medium"
                )}
              >
                <Icon className={cn("w-4 h-4", isActive && "text-[#8FB4FF]")} />
                <span className="text-[11px] whitespace-nowrap mt-1">{link.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* End: Language Switcher + Notifications Bell + Profile Avatar Menu */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <LanguageSelector variant="compact" dropdownAlign="end" />
          <NotificationsPopover />

          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setIsMoreOpen((prev) => !prev)}
              aria-expanded={isMoreOpen}
              title={isAuthenticated && user ? user.name || dashboardLabel : t("common.nav.login")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1E3B75] bg-[#0C1F44] text-xs font-extrabold text-white hover:border-[#2F6BF0] transition-colors overflow-hidden cursor-pointer"
            >
              {isAuthenticated && getAvatarInitial(user?.name, language) ? (
                getAvatarInitial(user?.name, language)
              ) : (
                <User className="w-4 h-4 text-[#8FB4FF]" />
              )}
            </button>

            <AnimatePresence>
              {isMoreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute top-full end-0 mt-3 w-72 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] z-50 space-y-1.5"
                >
                  {isAuthenticated && user ? (
                    <Link
                      to={dashboardHref}
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 bg-[#2F6BF0] text-white text-xs font-extrabold"
                    >
                      <User className="w-4 h-4 shrink-0" />
                      <span>{dashboardLabel}</span>
                    </Link>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      <Link
                        to={ROUTES.AUTH.LOGIN}
                        onClick={() => setIsMoreOpen(false)}
                        className="rounded-xl px-3 py-2 text-center border border-[#1E3B75] bg-[#091936] text-xs font-bold text-white"
                      >
                        {t("common.nav.login")}
                      </Link>
                      <Link
                        to={ROUTES.AUTH.REGISTER}
                        onClick={() => setIsMoreOpen(false)}
                        className="rounded-xl px-3 py-2 text-center bg-[#2F6BF0] text-xs font-extrabold text-white"
                      >
                        {t("common.nav.register")}
                      </Link>
                    </div>
                  )}

                  <div className="border-t border-[#1E3B75] pt-1.5 space-y-1">
                    {exploreLinks.map((item) => {
                      const Icon = item.icon
                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setIsMoreOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#D7E3F8] hover:bg-[#091936] hover:text-white transition-colors"
                        >
                          <Icon className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                          <span>{item.label}</span>
                        </Link>
                      )
                    })}
                    <Link
                      to="/companies"
                      onClick={() => setIsMoreOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-[#D7E3F8] hover:bg-[#091936] hover:text-white transition-colors"
                    >
                      <Building2 className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                      <span>{t("common.nav.companies")}</span>
                    </Link>
                  </div>

                  {connectedSites.length > 0 && (
                    <div className="border-t border-[#1E3B75] pt-1.5 space-y-1">
                      <div className="px-3 py-1 text-[10px] font-bold text-[#7C95BC]">
                        {L("مواقع منظومة فائدة", "Faeda Ecosystem Sites", "फ़ायदा साइटें")}
                      </div>
                      {connectedSites.map((site) => {
                        const dotColor =
                          site.brand_key === "seerat"
                            ? "bg-emerald-400"
                            : site.brand_key === "incubator"
                            ? "bg-sky-400"
                            : "bg-[#2F6BF0]"
                        return (
                          <a
                            key={site.id}
                            href={site.url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => setIsMoreOpen(false)}
                            className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#D7E3F8] hover:bg-[#091936] hover:text-white transition-colors"
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                              <span className="truncate">{language === "ar" ? site.name_ar : site.name_en}</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-[#7C95BC] shrink-0" />
                          </a>
                        )
                      })}
                    </div>
                  )}

                  <div className="border-t border-[#1E3B75] pt-2 px-1 flex items-center justify-between gap-2">
                    <LanguageSelector variant="compact" dropdownAlign="end" />
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreOpen(false)
                        setIsFontModalOpen(true)
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#1E3B75] bg-[#091936] text-[11px] font-bold text-[#8FB4FF] hover:text-white cursor-pointer"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      <span>{L("الخطوط", "Fonts", "फ़ॉन्ट")}</span>
                    </button>
                  </div>

                  {isAuthenticated && user && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreOpen(false)
                        logout()
                      }}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] py-2 text-xs font-bold text-rose-300 hover:bg-[#061329] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{t("common.nav.logout")}</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Mobile Language Switcher, Menu Button & Font Selector */}
        <div className="flex items-center gap-1.5 lg:hidden">
          <LanguageSelector variant="compact" dropdownAlign="end" />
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
            <div className="container mx-auto px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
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
