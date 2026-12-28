/**
 * layouts/AdaptivePortalLayout.tsx
 *
 * Wraps cross-portal routes (/teams/:id, /posts, /posts/create, /org-chart, etc.)
 * with the authenticated user's right-hand PDF sidebar layout when signed in,
 * or falls back cleanly to PublicLayout when browsing as a guest.
 */
import { useAuthStore } from "@/store/auth.store"
import { CandidateLayout } from "@/features/candidate/layouts/CandidateLayout"
import { CompanyLayout } from "@/features/company/layouts/CompanyLayout"
import { UniversityLayout } from "@/features/university/layouts/UniversityLayout"
import { AdminLayout } from "@/features/admin/layouts/AdminLayout"
import { PublicLayout } from "./MainLayout"

export function AdaptivePortalLayout() {
  const { isAuthenticated, user } = useAuthStore()

  if (isAuthenticated && user) {
    if (user.role === "candidate") return <CandidateLayout />
    if (user.role === "company") return <CompanyLayout />
    if (user.role === "university") return <UniversityLayout />
    if (user.role === "admin") return <AdminLayout />
  }

  return <PublicLayout />
}
