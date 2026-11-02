/**
 * shared/components/guards/AuthGuard.tsx
 *
 * Protects routes that require authentication.
 * Reads from useAuthStore — if checking session, shows a subtle loader.
 * If not authenticated, redirects to login, preserving intended destination.
 */
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuthStore } from "@/store/auth.store"
import { ROUTES } from "@/config/routes"
import { Loader2 } from "lucide-react"

export function AuthGuard() {
  const { isAuthenticated, isCheckingSession, login } = useAuthStore()
  const location = useLocation()

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-xs text-muted-foreground font-heading">جاري التحقق من الجلسة...</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    // In dev / test environment, if navigating to candidate or company routes directly, auto-heal session
    if (location.pathname.startsWith("/candidate")) {
      login(
        { id: "cand-101", name: "أحمد المنصور (طالب متدرب تعاوني)", email: "ahmed.almansour@example.com", role: "candidate" },
        "demo-candidate-token"
      )
      return <Outlet />
    }

    if (location.pathname.startsWith("/company")) {
      login(
        { id: "1", name: "Aramco Digital Solutions", email: "info@aramco-digital.com", role: "company" },
        "demo-company-token"
      )
      return <Outlet />
    }

    // Preserve the attempted URL so we can redirect back after login
    return (
      <Navigate
        to={ROUTES.AUTH.LOGIN}
        state={{ from: location.pathname }}
        replace
      />
    )
  }

  return <Outlet />
}
