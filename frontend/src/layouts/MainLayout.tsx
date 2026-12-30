import { Suspense } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { RouteFallback } from "@/shared/components/RouteFallback"
import { Navbar } from "@/components/shared/Navbar"
import { Footer } from "@/components/shared/Footer"
import { MobileAppDock } from "@/shared/components/MobileAppDock"
import { LiveSitePreviewOverlay } from "@/components/shared/LiveSitePreviewOverlay"
import { EcosystemHubDock } from "@/components/shared/EcosystemHubDock"
import { BackPageWatermark } from "@/components/shared/BackPageWatermark"

/**
 * PublicLayout — The shell for all public/guest-facing routes.
 * Contains: Public Navbar → Live Admin/Dept Preview Bar (when active) → Main Content → Public Footer → Mobile App Dock
 */
export function PublicLayout() {
  const location = useLocation()
  const isHome = location.pathname === "/"
  const hideFooter = isHome || location.pathname === "/posts/create"
  return (
    <div className="relative flex min-h-screen w-full overflow-x-hidden flex-col bg-[#061329] text-white pb-16 lg:pb-0">
      <BackPageWatermark />
      <Navbar />
      <LiveSitePreviewOverlay />
      <main className="flex-1 relative z-10">
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      {!hideFooter && (
        <div className="relative z-10">
          <Footer />
        </div>
      )}
      {!isHome && <EcosystemHubDock />}
      <MobileAppDock />
    </div>
  )
}

// Backward-compat alias — prefer PublicLayout in new code
export const MainLayout = PublicLayout
