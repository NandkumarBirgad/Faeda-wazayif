import { useState, useEffect } from "react"
import { Smartphone, Download, X, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"

export function PwaInstallBanner() {
  const { language } = useTranslation()
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Check if dismissed previously
    const dismissed = sessionStorage.getItem("faeda_app_banner_dismissed")
    if (dismissed) return

    const handleBeforeInstall = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setIsVisible(true)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstall)

    // Show banner after 3 seconds if not installed
    const timer = setTimeout(() => {
      if (!window.matchMedia("(display-mode: standalone)").matches && !sessionStorage.getItem("faeda_app_banner_dismissed")) {
        setIsVisible(true)
      }
    }, 3000)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall)
      clearTimeout(timer)
    }
  }, [])

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === "accepted") {
        toast.success(
          language === "ar"
            ? "شكراً لتثبيت تطبيق منصة فائدة! 🚀"
            : "Thank you for installing Faeda App! 🚀"
        )
      }
      setDeferredPrompt(null)
      setIsVisible(false)
    } else {
      // Manual instruction for iOS / Safari / Desktop
      toast(
        language === "ar"
          ? "يمكنك تثبيت التطبيق بالنقر على زر المشاركة ثم 'إضافة إلى الشاشة الرئيسية' 📲"
          : "Tap 'Share' and then 'Add to Home Screen' to install 📲",
        { icon: "📱", duration: 5000 }
      )
      setIsVisible(false)
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    sessionStorage.setItem("faeda_app_banner_dismissed", "true")
  }

  if (!isVisible) return null

  return (
    <div className="fixed bottom-16 lg:bottom-4 start-4 end-4 lg:start-auto lg:end-4 z-40 max-w-md bg-gradient-to-r from-[#0E244E] to-[#0A1A36] border border-primary/40 rounded-2xl p-4 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-indigo-600 flex items-center justify-center text-white shrink-0 shadow-lg shadow-primary/30">
          <Smartphone className="w-5 h-5" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white">
              {language === "ar" ? "تطبيق منصة فائدة الذكي" : "Faeda Native App"}
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" />
              <span>{language === "ar" ? "جاهز للتثبيت" : "PWA Ready"}</span>
            </span>
          </div>

          <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">
            {language === "ar"
              ? "ثبّت التطبيق الآن لتصفح أسرع، استوديو مقابلات الفيديو، وتنبيهات الوظائف المباشرة."
              : "Install our app now for faster access, video interview studio, and real-time job alerts."}
          </p>

          <div className="flex items-center gap-2 mt-2.5">
            <Button
              onClick={handleInstall}
              size="sm"
              className="rounded-xl px-3.5 py-1.5 h-8 bg-primary hover:bg-primary/90 text-white font-bold text-xs gap-1.5 shadow-md shadow-primary/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{language === "ar" ? "تثبيت التطبيق" : "Install App"}</span>
            </Button>

            <Button
              onClick={handleDismiss}
              variant="ghost"
              size="sm"
              className="rounded-xl px-2.5 h-8 text-xs text-muted-foreground hover:text-white"
            >
              <span>{language === "ar" ? "لاحقاً" : "Later"}</span>
            </Button>
          </div>
        </div>

        <button
          onClick={handleDismiss}
          className="text-muted-foreground hover:text-white p-1"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
