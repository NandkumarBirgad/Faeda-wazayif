import { Outlet } from "react-router-dom"
import { Navbar } from "@/components/shared/Navbar"
import { Footer } from "@/components/shared/Footer"
import { MobileAppDock } from "@/shared/components/MobileAppDock"
import { PwaInstallBanner } from "@/shared/components/PwaInstallBanner"

/**
 * PublicLayout — The shell for all public/guest-facing routes.
 * Contains: Public Navbar → Main Content → Public Footer → Mobile App Dock
 */
export function PublicLayout() {
  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground pb-16 lg:pb-0">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileAppDock />
      <PwaInstallBanner />
    </div>
  )
}

// Backward-compat alias — prefer PublicLayout in new code
export const MainLayout = PublicLayout
