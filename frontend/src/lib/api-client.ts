/**
 * lib/api-client.ts
 * ==============================================================================
 * Centralized Axios client for Faeda Jobs React Frontend.
 * Sends credentials and real Bearer tokens only — never demo tokens or client-sent roles.
 * ==============================================================================
 */
import axios from "axios"
import { API_CONFIG } from "@/config/api"

export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
  withCredentials: true,
})

// Request Interceptor: Attach verified Bearer token only (reject demo tokens & never send X-Persona-Role)
apiClient.interceptors.request.use((config) => {
  try {
    const rawStorage = localStorage.getItem("auth-storage")
    if (rawStorage) {
      const parsed = JSON.parse(rawStorage)
      const token = parsed?.state?.token
      if (
        typeof token === "string" &&
        token.length > 0 &&
        token !== "cookie-session-active" &&
        !token.startsWith("demo-") &&
        token !== "demo-token" &&
        !config.headers.Authorization
      ) {
        config.headers.Authorization = `Bearer ${token}`
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return config
})
