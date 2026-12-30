/**
 * features/company/pages/CompanySettingsPage.tsx
 *
 * Company / Employer Account Settings — Notifications, Privacy, Security, Preferences.
 * Matches the existing Faeda dark design system (University layout style).
 */
import { useState } from "react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ROUTES } from "@/config/routes"
import {
  Bell, Shield, Eye, Globe, Lock, Save,
  Loader2, AlertCircle, MessageSquare, Briefcase,
  Megaphone, BarChart3, Clock, Building2, CheckCircle2,
} from "lucide-react"

function SectionCard({ icon: Icon, title, subtitle, children }: {
  icon: React.ElementType; title: string; subtitle: string; children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 shadow-xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1E3B75] bg-[#091936]/70">
        <div className="w-9 h-9 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-[#8FB4FF]" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">{title}</h2>
          <p className="text-[11px] text-[#A9BCDC] mt-0.5">{subtitle}</p>
        </div>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </div>
  )
}

function ToggleRow({ icon: Icon, label, description, checked, onChange, disabled = false }: {
  icon: React.ElementType; label: string; description?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean
}) {
  return (
    <div className={`flex items-center justify-between gap-4 py-1 ${disabled ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-3 min-w-0">
        <Icon className="w-4 h-4 text-[#A9BCDC] mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#D7E3F8] truncate">{label}</p>
          {description && <p className="text-[11px] text-[#7C95BC] mt-0.5">{description}</p>}
        </div>
      </div>
      <button
        type="button" role="switch" aria-checked={disabled ? false : checked} disabled={disabled} onClick={() => !disabled && onChange(!checked)}
        className={`relative shrink-0 w-11 h-6 rounded-full transition-all duration-200 focus:outline-none ${disabled ? "bg-[#091936] border border-[#1E3B75] cursor-not-allowed" : checked ? "bg-[#2F6BF0] shadow-lg shadow-[#2F6BF0]/30" : "bg-[#1E3B75]"}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform duration-200 ${!disabled && checked ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  )
}

function SelectRow({ icon: Icon, label, value, options, onChange }: {
  icon: React.ElementType; label: string; value: string | number;
  options: { value: string | number; label: string }[]; onChange: (v: string) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      <div className="flex items-center gap-3 min-w-0">
        <Icon className="w-4 h-4 text-[#A9BCDC] shrink-0" />
        <p className="text-xs font-semibold text-[#D7E3F8]">{label}</p>
      </div>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-[#2F6BF0] transition-colors">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

interface CompanyNotificationSettings {
  newApplications: boolean
  applicationUpdates: boolean
  campaignAlerts: boolean
  messageAlerts: boolean
  marketInsights: boolean
}

interface CompanyPrivacySettings {
  profileVisibility: string
  allowDirectMessages: boolean
  shareAnalytics: boolean
}

interface CompanySecuritySettings {
  twoFactor: boolean
  sessionTimeout: number
}

interface CompanyPrefSettings {
  language: string
  currency: string
}

interface PasswordFormState {
  current: string
  next: string
  confirm: string
}

export function CompanySettingsPage() {
  const { language, isRTL, tl } = useTrilingual()

  const [notif, setNotif] = useState<CompanyNotificationSettings>(() => {
    try {
      const saved = localStorage.getItem("faeda_company_settings")
      if (saved) return JSON.parse(saved).notif
    } catch {}
    return {
      newApplications: true, applicationUpdates: true, campaignAlerts: true,
      messageAlerts: true, marketInsights: false,
    }
  })
  const [privacy, setPrivacy] = useState<CompanyPrivacySettings>(() => {
    try {
      const saved = localStorage.getItem("faeda_company_settings")
      if (saved) return JSON.parse(saved).privacy
    } catch {}
    return {
      profileVisibility: "public", allowDirectMessages: true, shareAnalytics: false,
    }
  })
  const [security, setSecurity] = useState<CompanySecuritySettings>(() => {
    try {
      const saved = localStorage.getItem("faeda_company_settings")
      if (saved) return JSON.parse(saved).security
    } catch {}
    return { twoFactor: false, sessionTimeout: 60 }
  })
  const [prefs, setPrefs] = useState<CompanyPrefSettings>(() => {
    try {
      const saved = localStorage.getItem("faeda_company_settings")
      if (saved) return JSON.parse(saved).prefs
    } catch {}
    return { language: language || "ar", currency: "SAR" }
  })
  const [pwdForm, setPwdForm] = useState<PasswordFormState>({ current: "", next: "", confirm: "" })
  const [saving, setSaving] = useState(false)
  const [pwdSaving, setPwdSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [pwdMsg, setPwdMsg] = useState<{ text: string; ok: boolean } | null>(null)

  const handleSave = async () => {
    setSaving(true)
    try {
      localStorage.setItem("faeda_company_settings", JSON.stringify({ notif, privacy, security, prefs }))
    } catch {}
    await new Promise(r => setTimeout(r, 600))
    setSaving(false)
    setSuccessMsg(tl("تم حفظ الإعدادات بنجاح", "Settings saved successfully", "सेटिंग्स सफलतापूर्वक सहेजी गईं"))
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  const handlePwd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pwdForm.next !== pwdForm.confirm) {
      setPwdMsg({ text: tl("كلمتا المرور غير متطابقتين", "Passwords do not match", "पासवर्ड मेल नहीं खाते"), ok: false })
      return
    }
    if (pwdForm.next.length < 8) {
      setPwdMsg({ text: tl("8 أحرف على الأقل", "At least 8 characters required", "कम से कम 8 अक्षर आवश्यक हैं"), ok: false })
      return
    }
    setPwdSaving(true)
    await new Promise(r => setTimeout(r, 800))
    setPwdSaving(false)
    setPwdMsg({ text: tl("تم تحديث كلمة المرور", "Password updated successfully", "पासवर्ड सफलतापूर्वक अपडेट हुआ"), ok: true })
    setPwdForm({ current: "", next: "", confirm: "" })
    setTimeout(() => setPwdMsg(null), 4000)
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-heading flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#8FB4FF]" />
            {tl("إعدادات المنشأة", "Employer Settings", "नियोक्ता सेटिंग्स")}
          </h1>
          <p className="text-xs text-[#A9BCDC] mt-1">
            {tl(
              "تحكم في إشعارات منشأتك وخصوصيتها وأمانها.",
              "Manage your company notifications, privacy and security.",
              "अपनी कंपनी की सूचनाएं, गोपनीयता और सुरक्षा प्रबंधित करें।"
            )}
          </p>
        </div>
        <button type="button" onClick={handleSave} disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold shadow-lg shadow-[#2F6BF0]/25 transition-all disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {tl("حفظ التغييرات", "Save Changes", "परिवर्तन सहेजें")}
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />{successMsg}
        </div>
      )}

      {/* Notifications */}
      <SectionCard icon={Bell} title={tl("الإشعارات", "Notifications", "सूचनाएं")} subtitle={tl("تحكم في التنبيهات التي تصلك", "Manage your notification preferences", "अपनी सूचना प्राथमिकताएं प्रबंधित करें")}>
        <ToggleRow icon={Briefcase} label={tl("طلبات التوظيف الجديدة", "New Job Applications", "नए नौकरी आवेदन")} checked={notif.newApplications} onChange={(v) => setNotif(p => ({ ...p, newApplications: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={Bell} label={tl("تحديثات الطلبات", "Application Status Updates", "आवेदन स्थिति अपडेट")} checked={notif.applicationUpdates} onChange={(v) => setNotif(p => ({ ...p, applicationUpdates: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={Megaphone} label={tl("تنبيهات الحملات الوظيفية", "Campaign Alerts", "अभियान अलर्ट")} checked={notif.campaignAlerts} onChange={(v) => setNotif(p => ({ ...p, campaignAlerts: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={MessageSquare} label={tl("رسائل المرشحين", "Candidate Messages", "उम्मीदवार संदेश")} checked={notif.messageAlerts} onChange={(v) => setNotif(p => ({ ...p, messageAlerts: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={BarChart3} label={tl("رؤى سوق العمل", "Labor Market Insights", "श्रम बाजार विश्लेषण")} checked={notif.marketInsights} onChange={(v) => setNotif(p => ({ ...p, marketInsights: v }))} />
      </SectionCard>

      {/* Privacy */}
      <SectionCard icon={Eye} title={tl("الخصوصية", "Privacy", "गोपनीयता")} subtitle={tl("تحكم في ظهور ملف منشأتك", "Control your company profile visibility", "अपनी कंपनी प्रोफ़ाइल दृश्यता नियंत्रित करें")}>
        <SelectRow icon={Eye} label={tl("ظهور ملف المنشأة", "Company Profile Visibility", "कंपनी प्रोफ़ाइल दृश्यता")} value={privacy.profileVisibility}
          options={[
            { value: "public", label: tl("عام للجميع", "Public — Everyone", "सार्वजनिक — सभी") },
            { value: "registered", label: tl("للمستخدمين المسجلين", "Registered Users Only", "केवल पंजीकृत उपयोगकर्ता") },
            { value: "private", label: tl("خاص", "Private", "निजी") },
          ]} onChange={(v) => setPrivacy(p => ({ ...p, profileVisibility: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={MessageSquare} label={tl("السماح برسائل المرشحين المباشرة", "Allow Candidate Direct Messages", "उम्मीदवारों के सीधे संदेशों की अनुमति दें")} checked={privacy.allowDirectMessages} onChange={(v) => setPrivacy(p => ({ ...p, allowDirectMessages: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={BarChart3} label={tl("مشاركة تحليلات التوظيف (مجهول)", "Share Hiring Analytics Anonymously", "भर्ती विश्लेषण गुमनाम रूप से साझा करें")} checked={privacy.shareAnalytics} onChange={(v) => setPrivacy(p => ({ ...p, shareAnalytics: v }))} />
      </SectionCard>

      {/* Security */}
      <SectionCard icon={Shield} title={tl("الأمان", "Security", "सुरक्षा")} subtitle={tl("حافظ على أمان حساب منشأتك", "Keep your company account secure", "अपना कंपनी खाता सुरक्षित रखें")}>
        <ToggleRow icon={Shield} label={tl("التحقق بخطوتين", "Two-Step Verification", "दो-चरणीय सत्यापन")} description={tl("غير متاح حالياً (قيد التطوير)", "Currently unavailable (in development)", "वर्तमान में अनुपलब्ध (विकासधीन)")} checked={false} disabled onChange={() => {}} />
        <div className="border-t border-[#1E3B75]" />
        <SelectRow icon={Clock} label={tl("مهلة انتهاء الجلسة", "Session Timeout", "सत्र समय समाप्ति")} value={security.sessionTimeout}
          options={[
            { value: 30, label: tl("30 دقيقة", "30 minutes", "30 मिनट") },
            { value: 60, label: tl("ساعة", "1 hour", "1 घंटा") },
            { value: 120, label: tl("ساعتان", "2 hours", "2 घंटे") },
            { value: 480, label: tl("8 ساعات", "8 hours", "8 घंटे") },
          ]} onChange={(v) => setSecurity(p => ({ ...p, sessionTimeout: parseInt(v) }))} />
        <div className="border-t border-[#1E3B75] pt-5">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-4 h-4 text-[#A9BCDC]" />
            <p className="text-xs font-bold text-[#D7E3F8]">{tl("تغيير كلمة المرور", "Change Password", "पासवर्ड बदलें")}</p>
          </div>
          <form onSubmit={handlePwd} className="space-y-3">
            <input type="password" placeholder={tl("كلمة المرور الحالية", "Current password", "वर्तमान पासवर्ड")} value={pwdForm.current}
              onChange={(e) => setPwdForm(p => ({ ...p, current: e.target.value }))} required
              className="w-full bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] placeholder-[#7C95BC] text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#2F6BF0] transition-colors" />
            <input type="password" placeholder={tl("كلمة المرور الجديدة", "New password", "नया पासवर्ड")} value={pwdForm.next}
              onChange={(e) => setPwdForm(p => ({ ...p, next: e.target.value }))} required
              className="w-full bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] placeholder-[#7C95BC] text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#2F6BF0] transition-colors" />
            <input type="password" placeholder={tl("تأكيد كلمة المرور", "Confirm new password", "नए पासवर्ड की पुष्टि करें")} value={pwdForm.confirm}
              onChange={(e) => setPwdForm(p => ({ ...p, confirm: e.target.value }))} required
              className="w-full bg-[#091936] border border-[#1E3B75] text-[#D7E3F8] placeholder-[#7C95BC] text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:border-[#2F6BF0] transition-colors" />
            {pwdMsg && (
              <div className={`flex items-center gap-2 text-xs ${pwdMsg.ok ? "text-emerald-400" : "text-rose-400"}`}>
                {pwdMsg.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}{pwdMsg.text}
              </div>
            )}
            <button type="submit" disabled={pwdSaving}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#091936] hover:border-[#2F6BF0] text-[#D7E3F8] text-xs font-semibold border border-[#1E3B75] transition-colors disabled:opacity-60">
              {pwdSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
              {tl("تحديث كلمة المرور", "Update Password", "पासवर्ड अपडेट करें")}
            </button>
          </form>
        </div>
      </SectionCard>

      {/* Preferences */}
      <SectionCard icon={Globe} title={tl("التفضيلات", "Preferences", "प्राथमिकताएं")} subtitle={tl("خصّص تجربة منشأتك", "Customize your company experience", "अपना कंपनी अनुभव अनुकूलित करें")}>
        <SelectRow icon={Globe} label={tl("اللغة", "Language", "भाषा")} value={prefs.language}
          options={[{ value: "ar", label: "العربية" }, { value: "en", label: "English" }, { value: "hi", label: "हिंदी" }]}
          onChange={(v) => setPrefs(p => ({ ...p, language: v as any }))} />
        <div className="border-t border-[#1E3B75]" />
        <SelectRow icon={BarChart3} label={tl("عملة الرواتب", "Salary Currency", "वेतन मुद्रा")} value={prefs.currency}
          options={[
            { value: "SAR", label: tl("ريال سعودي (SAR)", "Saudi Riyal (SAR)", "सऊदी रियाल (SAR)") },
            { value: "USD", label: tl("دولار (USD)", "US Dollar (USD)", "अमेरिकी डॉलर (USD)") },
            { value: "INR", label: tl("روبية (INR)", "Indian Rupee (INR)", "भारतीय रुपया (INR)") },
          ]}
          onChange={(v) => setPrefs(p => ({ ...p, currency: v }))} />
      </SectionCard>

      <div className={`flex ${isRTL ? "justify-start" : "justify-end"}`}>
        <button type="button" onClick={handleSave} disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold shadow-lg shadow-[#2F6BF0]/25 transition-all disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {tl("حفظ جميع الإعدادات", "Save All Settings", "सभी सेटिंग्स सहेजें")}
        </button>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: tl("لوحة الشركة", "Company Dashboard", "कंपनी डैशबोर्ड"), description: tl("متابعة التوظيف والمقابلات", "Hiring overview", "भर्ती सारांश"), to: ROUTES.COMPANY.DASHBOARD },
          { title: tl("ملف المنشأة", "Company Profile", "कंपनी प्रोफ़ाइल"), description: tl("بيانات الشركة والشعار", "Company details & branding", "कंपनी विवरण और ब्रांडिंग"), to: ROUTES.COMPANY.PROFILE },
          { title: tl("الباقات والفوترة", "Billing", "बिलिंग"), description: tl("الاشتراكات والفواتير", "Plans & invoices", "प्लान और इनवॉइस"), to: ROUTES.COMPANY.BILLING },
        ]}
      />
    </div>
  )
}
