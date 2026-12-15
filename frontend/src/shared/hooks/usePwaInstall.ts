import { useState, useEffect } from "react"
import toast from "react-hot-toast"

/**
 * Shared hook to capture browser PWA install prompts (`beforeinstallprompt`)
 * and trigger app installation cleanly from non-intrusive UI placements.
 */
export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [isInstalled, setIsInstalled] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return

    if (window.matchMedia?.("(display-mode: standalone)").matches) {
      setIsInstalled(true)
    }

    const handleBeforeInstall = (e: any) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }

    const handleAppInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstall)
    window.addEventListener("appinstalled", handleAppInstalled)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall)
      window.removeEventListener("appinstalled", handleAppInstalled)
    }
  }, [])

  const promptInstall = async (language: string) => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === "accepted") {
        setIsInstalled(true)
        toast.success(
          language === "ar"
            ? "شكراً لتثبيت تطبيق منصة فائدة!"
            : language === "hi"
            ? "फ़ायदा ऐप इंस्टॉल करने के लिए धन्यवाद!"
            : "Thank you for installing Faeda App!"
        )
      }
      setDeferredPrompt(null)
      return
    }

    toast(
      language === "ar"
        ? "يمكنك تثبيت التطبيق من قائمة المتصفح (إضافة إلى الشاشة الرئيسية)"
        : language === "hi"
        ? "ऐप इंस्टॉल करने के लिए ब्राउज़र मेनू से 'Add to Home Screen' या 'Install App' चुनें"
        : "Open your browser menu and select 'Install App' or 'Add to Home Screen'",
      { icon: "📲", duration: 5000 }
    )
  }

  return {
    canPromptNative: Boolean(deferredPrompt),
    isInstalled,
    promptInstall,
  }
}
