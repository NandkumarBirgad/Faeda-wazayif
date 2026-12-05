/**
 * PageTimeTracker.tsx
 *
 * Lightweight client telemetry component that records every visited page route
 * and sends real dwell-time heartbeats (seconds spent per page) to /api/v1/analytics/track.
 */
import { useEffect, useRef } from "react"
import { useLocation } from "react-router-dom"
import { API_CONFIG } from "@/config/api"
import { useAuthStore } from "@/store/auth.store"

function getOrCreateSessionId(): string {
  const key = "faeda_telemetry_sid"
  let sid = sessionStorage.getItem(key)
  if (!sid) {
    sid = `sid_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
    sessionStorage.setItem(key, sid)
  }
  return sid
}

export function PageTimeTracker() {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const lastFlushRef = useRef<number>(Date.now())
  const currentPathRef = useRef<string>(location.pathname)

  const sendTelemetry = (path: string, elapsedSeconds: number, useBeacon = false) => {
    const sid = getOrCreateSessionId()
    const payload = JSON.stringify({
      session_id: sid,
      page_path: path || "/",
      page_title: document.title || path,
      duration_seconds: Math.max(0, Math.min(Math.round(elapsedSeconds), 3600)),
      user_type: user?.role || "guest",
      user_id: user?.id ?? null,
      user_name: user?.name || "",
    })

    const url = `${API_CONFIG.BASE_URL || ""}/api/v1/analytics/track`
    if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" })
      navigator.sendBeacon(url, blob)
      return
    }

    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Non-blocking telemetry
    })
  }

  useEffect(() => {
    const prevPath = currentPathRef.current
    const now = Date.now()
    const elapsedOnPrev = (now - lastFlushRef.current) / 1000
    if (prevPath && elapsedOnPrev >= 1 && prevPath !== location.pathname) {
      sendTelemetry(prevPath, elapsedOnPrev, true)
    }

    currentPathRef.current = location.pathname
    lastFlushRef.current = now
    // Initial pageview ping
    sendTelemetry(location.pathname, 0, false)

    // Periodic 15s heartbeat while user keeps tab visible
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        const tickNow = Date.now()
        const delta = (tickNow - lastFlushRef.current) / 1000
        if (delta >= 5) {
          lastFlushRef.current = tickNow
          sendTelemetry(currentPathRef.current, delta, false)
        }
      }
    }, 15000)

    const handleBeforeUnload = () => {
      const leaveDelta = (Date.now() - lastFlushRef.current) / 1000
      lastFlushRef.current = Date.now()
      sendTelemetry(currentPathRef.current, leaveDelta, true)
    }

    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener("beforeunload", handleBeforeUnload)
      const cleanupDelta = (Date.now() - lastFlushRef.current) / 1000
      if (cleanupDelta >= 1) {
        lastFlushRef.current = Date.now()
        sendTelemetry(currentPathRef.current, cleanupDelta, true)
      }
    }
  }, [location.pathname, user?.id, user?.role])

  return null
}
