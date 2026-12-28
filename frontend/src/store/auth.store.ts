/**
 * store/auth.store.ts
 *
 * Authentication store backed strictly by verified backend sessions.
 * No auto-login, no fake demo tokens, and no ?role= query switching.
 */
import { create } from "zustand"
import { persist } from "zustand/middleware"
import { authService } from "@/features/auth/services/auth.service"
import type { AuthUser } from "@/features/auth/types/auth.types"

interface AuthStore {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isCheckingSession: boolean
  login: (user: AuthUser, token: string) => void
  logout: () => Promise<void>
  checkSession: () => Promise<void>
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isCheckingSession: true,

      login: (user, token) =>
        set({ user, token, isAuthenticated: true, isCheckingSession: false }),

      logout: async () => {
        try {
          await authService.logout()
        } finally {
          set({ user: null, token: null, isAuthenticated: false, isCheckingSession: false })
        }
      },

      checkSession: async () => {
        const currentToken = get().token
        // Reject any stale client-side demo tokens from older sessions
        if (currentToken && (currentToken.startsWith("demo-") || currentToken === "demo-token")) {
          set({ user: null, token: null, isAuthenticated: false, isCheckingSession: false })
          return
        }

        set({ isCheckingSession: true })
        try {
          const verifiedUser = await authService.checkSession(currentToken || undefined)
          if (verifiedUser) {
            set({
              user: verifiedUser,
              token: currentToken || "cookie-session-active",
              isAuthenticated: true,
              isCheckingSession: false,
            })
          } else {
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isCheckingSession: false,
            })
          }
        } catch {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isCheckingSession: false,
          })
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
