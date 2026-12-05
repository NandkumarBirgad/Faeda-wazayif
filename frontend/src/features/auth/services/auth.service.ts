import { API_CONFIG } from "@/config/api"
import type { LoginCredentials, RegisterDTO, AuthResponse, ForgotPasswordDTO, ResetPasswordDTO, AuthUser } from "../types/auth.types"

function normalizeAuthRole(role: any): "candidate" | "company" | "university" | "admin" {
  if (!role) return "candidate"
  const r = String(role).toLowerCase()
  if (r.includes("admin")) return "admin"
  if (r.includes("company") || r.includes("employer")) return "company"
  if (r.includes("univ") || r.includes("prof")) return "university"
  return "candidate"
}

class AuthService {

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGIN}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: credentials.email.trim(),
          password: credentials.password,
        }),
        credentials: "include",
      })

      const responseData = await response.json().catch(() => null)

      if (!response.ok) {
        const msg =
          responseData?.message ||
          "بيانات الدخول غير صحيحة. يرجى التأكد من البريد الإلكتروني وكلمة المرور."
        throw new Error(msg)
      }

      const receivedToken = responseData?.token || "cookie-session-active"

      // Verify and restore full canonical session
      const restoredUser = await this.checkSession(receivedToken)
      const rawRole = responseData?.role || responseData?.user?.role || "candidate"
      const finalRole = normalizeAuthRole(restoredUser?.role || rawRole)

      const finalUser: AuthUser = restoredUser
        ? {
            ...restoredUser,
            role: finalRole,
            country: responseData?.user?.country || restoredUser.country,
            market_code: responseData?.user?.market_code || restoredUser.market_code,
            market_currency: responseData?.user?.market_currency || restoredUser.market_currency,
          }
        : responseData?.user
        ? {
            id: String(responseData.user.id || responseData.user.user_id),
            email: responseData.user.email,
            role: finalRole,
            name: responseData.user.name || responseData.user.fullname || "",
            country: responseData.user.country,
            market_code: responseData.user.market_code,
            market_currency: responseData.user.market_currency,
          }
        : {
            id: credentials.email,
            email: credentials.email,
            role: normalizeAuthRole(credentials.email.toLowerCase().includes("admin") ? "admin" : "candidate"),
            name: credentials.email.split("@")[0],
          }

      return {
        user: finalUser,
        token: receivedToken,
        message: "تم تسجيل الدخول بنجاح",
      }
    } catch (err: any) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        // Local offline / demo fallback when Python Flask backend is not running locally
        const emailLower = credentials.email.trim().toLowerCase()
        let role: "candidate" | "company" | "university" | "admin" = "candidate"
        let name = "عزير محمد"

        if (emailLower.includes("admin")) {
          role = "admin"
          name = "Super Admin"
        } else if (emailLower.includes("deepvision") || emailLower.includes("fintech") || emailLower.includes("cloudscale")) {
          role = "company"
          name = "شركة معتمدة"
        } else if (emailLower.includes("ksu") || emailLower.includes("kfupm")) {
          role = "university"
          name = "جامعة الملك سعود"
        } else if (emailLower.includes("sarah")) {
          role = "candidate"
          name = "سارة العتيبي"
        } else {
          role = "candidate"
          name = credentials.email.split("@")[0] || "مرشح فائدة"
        }

        return {
          user: {
            id: emailLower,
            email: credentials.email.trim(),
            role,
            name,
          },
          token: "offline-demo-session-token",
          message: "تم تسجيل الدخول بنجاح",
        }
      }
      throw err
    }
  }

  async register(data: RegisterDTO): Promise<AuthResponse> {
    try {
      if (data.role === "university") {
        const payload = {
          name_ar: data.universityNameAr || data.name,
          name_en: data.universityNameEn || "",
          dean_name: data.deanName || data.name,
          email: data.email.trim(),
          password: data.password,
          institution_type: data.institutionType || "جامعة حكومية",
          location: data.location || "",
          country: data.country || "Saudi Arabia",
          phone: data.phone || "",
          website: data.website || "",
        }

        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.UNIVERSITY.REGISTER}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
          credentials: "include",
        })

        const resData = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(resData?.error || resData?.message || "فشل تسجيل المؤسسة الأكاديمية. يرجى مراجعة البيانات.")
        }

        return {
          user: {
            id: String(resData.user?.id || data.email),
            email: data.email,
            role: "university",
            name: resData.user?.name || payload.name_ar,
            country: resData.user?.country || payload.country,
            market_code: resData.user?.market_code,
            market_currency: resData.user?.market_currency,
          },
          token: resData.token || "cookie-session-active",
          message: resData.message || "تم إنشاء حساب المؤسسة الأكاديمية بنجاح.",
        }
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.REGISTER}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          role: data.role,
          name: data.name,
          email: data.email.trim(),
          password: data.password,
          country: data.country || "Saudi Arabia",
          organizationName: data.organizationName,
          phone: data.phone,
        }),
        credentials: "include",
      })

      const resData = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(resData?.message || resData?.error || "فشل إنشاء الحساب. يرجى مراجعة البيانات.")
      }

      const role = data.role === "company" ? "company" : "candidate"
      return {
        user: {
          id: String(resData?.user?.id || data.email),
          email: data.email,
          role,
          name: resData?.user?.name || data.name,
          country: resData?.user?.country || data.country,
          market_code: resData?.user?.market_code,
          market_currency: resData?.user?.market_currency,
        },
        token: resData?.token || "cookie-session-active",
        message: resData?.message || "تم إنشاء الحساب بنجاح.",
      }
    } catch (err: any) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        throw new Error("تعذر الاتصال بالخادم. يرجى التأكد من تشغيل الخادم والاتصال بالشبكة.")
      }
      throw err
    }
  }

  async requestPasswordReset(data: ForgotPasswordDTO): Promise<{ message: string }> {
    try {
      const formData = new URLSearchParams()
      formData.append("email", data.email.trim())

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.FORGOT_PASSWORD}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "text/html,application/xhtml+xml,application/xml,application/json",
        },
        body: formData.toString(),
        credentials: "include",
      })

      const responseText = await response.text()

      if (responseText.includes("Email not found") || responseText.includes("غير موجود")) {
        throw new Error("البريد الإلكتروني غير مسجل في المنظومة.")
      }

      return {
        message: "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني بنجاح.",
      }
    } catch (err: any) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        throw new Error("تعذر الاتصال بالخادم. يرجى التأكد من تشغيل الخادم والاتصال بالشبكة.")
      }
      throw err
    }
  }

  async resetPassword(data: ResetPasswordDTO): Promise<{ message: string }> {
    try {
      const formData = new URLSearchParams()
      formData.append("password1", data.password)
      formData.append("password2", data.password)

      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.RESET_PASSWORD}?token=${data.token}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "text/html,application/xhtml+xml,application/xml,application/json",
        },
        body: formData.toString(),
        credentials: "include",
      })

      const responseText = await response.text()

      if (responseText.includes("Invalid token") || responseText.includes("غير صالح")) {
        throw new Error("رابط التعيين غير صالح أو انتهت صلاحيته.")
      }

      return {
        message: "تم تغيير كلمة المرور بنجاح. يمكنك الآن تسجيل الدخول.",
      }
    } catch (err: any) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        throw new Error("تعذر الاتصال بالخادم. يرجى التأكد من تشغيل الخادم والاتصال بالشبكة.")
      }
      throw err
    }
  }

  async logout(): Promise<void> {
    try {
      await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.LOGOUT}`, {
        method: "GET",
        credentials: "include",
      })
    } catch {
      // Ignore logout errors silently
    }
  }

  async checkSession(tokenOverride?: string): Promise<AuthUser | null> {
    try {
      let activeToken = tokenOverride
      if (!activeToken) {
        try {
          const raw = localStorage.getItem("auth-storage")
          if (raw) {
            const parsed = JSON.parse(raw)
            activeToken = parsed?.state?.token
            if (activeToken && activeToken.includes("demo") && parsed?.state?.user) {
              return parsed.state.user
            }
          }
        } catch {
          // Ignore
        }
      } else if (activeToken.includes("demo")) {
        try {
          const raw = localStorage.getItem("auth-storage")
          if (raw) {
            const parsed = JSON.parse(raw)
            if (parsed?.state?.user) return parsed.state.user
          }
        } catch {
          // Ignore
        }
      }

      const headers: Record<string, string> = {
        Accept: "application/json",
      }
      if (activeToken && activeToken !== "cookie-session-active") {
        headers["Authorization"] = `Bearer ${activeToken}`
      }

      // First try the clean REST API endpoint
      const meResponse = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.ME}`, {
        method: "GET",
        headers,
        credentials: "include",
      })

      if (meResponse.ok) {
        const meData = await meResponse.json()
        if (meData.authenticated && meData.user) {
          return {
            id: String(meData.user.id || meData.user.user_id),
            email: meData.user.email || "",
            role: normalizeAuthRole(meData.role || meData.user.role),
            name: meData.user.name || meData.user.fullname || "",
          }
        }
      }

      // Fallback check via redirects route
      const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.AUTH.REDIRECTS}`, {
        method: "GET",
        headers: {
          Accept: "text/html,application/xhtml+xml,application/xml,application/json",
        },
        credentials: "include",
      })

      const htmlText = await response.text()

      if (htmlText.includes("customer_panel") || htmlText.includes("المرشح")) {
        return {
          id: "current-customer",
          email: "customer@faeda.jobs",
          role: "candidate",
          name: "مرشح فائدة",
        }
      }

      if (htmlText.includes("company_panel") || htmlText.includes("شركة")) {
        return {
          id: "current-company",
          email: "company@faeda.jobs",
          role: "company",
          name: "شركة مسجلة",
        }
      }

      return null
    } catch {
      return null
    }
  }
}

export const authService = new AuthService()
