/**
 * lib/api-client.ts
 * ==============================================================================
 * Centralized Axios client for Faeda Jobs React Frontend.
 * Automatically injects Bearer Authentication tokens and manages cross-origin credentials.
 * ==============================================================================
 */
import axios from "axios"
import { API_CONFIG } from "@/config/api"
import { env } from "@/config/env"

export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
  withCredentials: true,
})

const DEV_PORTAL_FALLBACKS: Record<string, { id: string; name: string; email: string; role: string; token: string }> = {
  "/admin": { id: "1", name: "ali (Super Admin)", email: "ali@faeda.com", role: "admin", token: "demo-admin-token" },
  "/company": { id: "1", name: "Aramco Digital Solutions", email: "info@aramco-digital.com", role: "company", token: "demo-company-token" },
  "/candidate": { id: "cand-101", name: "أحمد المنصور", email: "ahmed.almansour@example.com", role: "candidate", token: "demo-candidate-token" },
  "/university": { id: "univ-demo-kfu", name: "جامعة الملك فيصل", email: "careers@kfu.edu.sa", role: "university", token: "demo-university-token" },
}

// Request Interceptor: Automatically attach Bearer token to all outgoing API calls
apiClient.interceptors.request.use((config) => {
  try {
    const rawStorage = localStorage.getItem("auth-storage")
    if (rawStorage) {
      const parsed = JSON.parse(rawStorage)
      const token = parsed?.state?.token
      const role = parsed?.state?.user?.role
      if (role && !config.headers["X-Persona-Role"]) {
        config.headers["X-Persona-Role"] = role
      }
      if (token && token !== "cookie-session-active" && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
  } catch {
    // Non-blocking fallback
  }
  return config
})

// Response Interceptor: Auto-recover stale localStorage auth tokens in local/demo dev portals
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config as (typeof error.config & { _retry401?: boolean }) | undefined
    if (
      error?.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry401 &&
      env.VITE_APP_ENV === "development" &&
      typeof window !== "undefined"
    ) {
      const pathname = window.location.pathname
      const matchedPrefix = Object.keys(DEV_PORTAL_FALLBACKS).find((prefix) => pathname.startsWith(prefix))
      if (matchedPrefix) {
        const fallback = DEV_PORTAL_FALLBACKS[matchedPrefix]
        const currentAuthHeader = String(originalRequest.headers?.Authorization || "")
        if (!currentAuthHeader.includes(fallback.token)) {
          originalRequest._retry401 = true
          try {
            localStorage.setItem(
              "auth-storage",
              JSON.stringify({
                state: {
                  user: { id: fallback.id, name: fallback.name, email: fallback.email, role: fallback.role },
                  token: fallback.token,
                  isAuthenticated: true,
                  isCheckingSession: false,
                },
                version: 0,
              })
            )
          } catch {
            // Ignore storage errors
          }
          originalRequest.headers = originalRequest.headers || {}
          originalRequest.headers["Authorization"] = `Bearer ${fallback.token}`
          originalRequest.headers["X-Persona-Role"] = fallback.role
          return apiClient(originalRequest)
        }
      }
    }
    return Promise.reject(error)
  }
)
