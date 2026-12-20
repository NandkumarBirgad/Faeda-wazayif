import { Outlet, useLocation } from "react-router-dom"
import { Navbar } from "@/components/shared/Navbar"
import { Footer } from "@/components/shared/Footer"
import { MobileAppDock } from "@/shared/components/MobileAppDock"
import { LiveSitePreviewOverlay } from "@/components/shared/LiveSitePreviewOverlay"

/**
 * PublicLayout — The shell for all public/guest-facing routes.
 * Contains: Public Navbar → Live Admin/Dept Preview Bar (when active) → Main Content → Public Footer → Mobile App Dock
 */
export function PublicLayout() {
  const location = useLocation()
  const hideFooter = location.pathname === "/" || location.pathname === "/posts/create"
  return (
    <div className="relative flex min-h-screen w-full overflow-x-hidden flex-col bg-[#061329] text-white pb-16 lg:pb-0">
      <Navbar />
      <LiveSitePreviewOverlay />
      <main className="flex-1">
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
      <MobileAppDock />
    </div>
  )
}

// Backward-compat alias — prefer PublicLayout in new code
export const MainLayout = PublicLayout
