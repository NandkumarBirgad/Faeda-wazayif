import { Outlet, useLocation } from "react-router-dom"
import { Navbar } from "@/components/shared/Navbar"
import { Footer } from "@/components/shared/Footer"
import { MobileAppDock } from "@/shared/components/MobileAppDock"

/**
 * PublicLayout — The shell for all public/guest-facing routes.
 * Contains: Public Navbar → Main Content → Public Footer (on secondary public routes; omitted on `/` to match PDF Page 18) → Mobile App Dock
 */
export function PublicLayout() {
  const location = useLocation()
  const hideFooter = location.pathname === "/" || location.pathname === "/posts/create"
  return (
    <div className="relative flex min-h-screen w-full overflow-x-hidden flex-col bg-[#061329] text-white pb-16 lg:pb-0">
      <Navbar />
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
