/**
 * features/university/pages/UniversitySettingsPage.tsx
 *
 * University / Academic Institution Settings — Notifications, Privacy, Security, Preferences.
 * Matches the existing Faeda dark design system (University layout style).
 */
import { useState, useEffect } from "react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { universityService } from "../services/university.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import {
  Bell, Shield, Eye, Globe, Lock, Save,
  Loader2, AlertCircle, MessageSquare, Clock,
  GraduationCap, BarChart3, BookOpen, Rocket, CheckCircle2,
} from "lucide-react"

function SectionCard({ icon: Icon, title, subtitle, children }: {
  icon: React.ElementType; title: string; subtitle: string; children: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 backdrop-blur-md shadow-xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#1E3B75] bg-[#091936]/80">
        <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">{title}</h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">{subtitle}</p>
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
        <Icon className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-foreground truncate">{label}</p>
          {description && <p className="text-[11px] text-muted-foreground mt-0.5">{description}</p>}
        </div>
      </div>
      <button type="button" role="switch" aria-checked={disabled ? false : checked} disabled={disabled} onClick={() => !disabled && onChange(!checked)}
        className={`relative shrink-0 w-11 h-6 rounded-full transition-all duration-200 focus:outline-none ${disabled ? "bg-muted cursor-not-allowed" : checked ? "bg-primary shadow-lg shadow-primary/30" : "bg-muted"}`}>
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
        <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
        <p className="text-xs font-semibold text-foreground">{label}</p>
      </div>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="bg-[#0B1E42] border border-[#1E3B75] text-foreground text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-primary/60 transition-colors">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

export function UniversitySettingsPage() {
  const { language, isRTL, tl } = useTrilingual()

  const [notif, setNotif] = useState({
    studentVerifications: true, coopSupervision: true, campaignActivity: true,
    messageAlerts: true, rankingUpdates: false,
  })
  const [privacy, setPrivacy] = useState({
    profileVisibility: "public", allowDirectContact: true, shareResearchData: false,
  })
  const [security, setSecurity] = useState({ twoFactor: false, sessionTimeout: 60 })
  const [prefs, setPrefs] = useState({ language: language || "ar" })
  const [pwdForm, setPwdForm] = useState({ current: "", next: "", confirm: "" })
  const [saving, setSaving] = useState(false)
  const [pwdSaving, setPwdSaving] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [pwdMsg, setPwdMsg] = useState<{ text: string; ok: boolean } | null>(null)

  useEffect(() => {
    universityService.getSettings()
      .then((res) => {
        if (res.success && res.settings) {
          if (res.settings.notifications) setNotif(res.settings.notifications)
          if (res.settings.privacy) setPrivacy(res.settings.privacy)
          if (res.settings.security) setSecurity(res.settings.security)
          if (res.settings.preferences) setPrefs(res.settings.preferences)
        }
      })
      .catch(() => {})
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setErrorMsg(null)
    try {
      await universityService.updateSettings({
        notifications: notif,
        privacy,
        security,
        preferences: prefs,
      })
      setSuccessMsg(tl("تم حفظ إعدادات المؤسسة بنجاح", "Institution settings saved successfully", "संस्थान की सेटिंग्स सफलतापूर्वक सहेजी गईं"))
      setTimeout(() => setSuccessMsg(null), 4000)
    } catch {
      setErrorMsg(tl("حدث خطأ أثناء حفظ الإعدادات", "Failed to save settings", "सेटिंग्स सहेजने में त्रुटि हुई"))
      setTimeout(() => setErrorMsg(null), 4000)
    } finally {
      setSaving(false)
    }
  }

  const handlePwd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!pwdForm.current) {
      setPwdMsg({ text: tl("يرجى إدخال كلمة المرور الحالية", "Please enter current password", "कृपया वर्तमान पासवर्ड दर्ज करें"), ok: false })
      return
    }
    if (pwdForm.next !== pwdForm.confirm) {
      setPwdMsg({ text: tl("كلمتا المرور غير متطابقتين", "Passwords do not match", "पासवर्ड मेल नहीं खाते"), ok: false })
      return
    }
    if (pwdForm.next.length < 6) {
      setPwdMsg({ text: tl("6 أحرف على الأقل", "At least 6 characters", "कम से कम 6 अक्षर आवश्यक हैं"), ok: false })
      return
    }
    setPwdSaving(true)
    setPwdMsg(null)
    try {
      await universityService.changePassword(pwdForm.current, pwdForm.next)
      setPwdMsg({ text: tl("تم تحديث كلمة المرور بنجاح", "Password updated successfully", "पासवर्ड सफलतापूर्वक अपडेट हो गया"), ok: true })
      setPwdForm({ current: "", next: "", confirm: "" })
      setTimeout(() => setPwdMsg(null), 4000)
    } catch (err: any) {
      const msg = err?.response?.data?.message || tl("كلمة المرور الحالية غير صحيحة", "Current password is incorrect", "वर्तमान पासवर्ड गलत है")
      setPwdMsg({ text: msg, ok: false })
    } finally {
      setPwdSaving(false)
    }
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-xl font-bold text-white font-heading flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-secondary" />
            {tl("إعدادات المؤسسة الأكاديمية", "Academic Institution Settings", "शैक्षणिक संस्थान सेटिंग्स")}
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {tl("تحكم في إعدادات مؤسستك الأكاديمية وخصوصيتها.", "Manage your academic institution settings and privacy.", "अपने शैक्षणिक संस्थान की सेटिंग्स और गोपनीयता प्रबंधित करें।")}
          </p>
        </div>
        <button type="button" onClick={handleSave} disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 text-secondary border border-primary/30 text-xs font-bold transition-all disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {tl("حفظ التغييرات", "Save Changes", "परिवर्तन सहेजें")}
        </button>
      </div>

      {successMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />{successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />{errorMsg}
        </div>
      )}

      {/* Notifications */}
      <SectionCard icon={Bell} title={tl("الإشعارات", "Notifications", "सूचनाएं")} subtitle={tl("تحكم في تنبيهات مؤسستك", "Manage institutional notifications", "संस्थान की सूचनाएं प्रबंधित करें")}>
        <ToggleRow icon={CheckCircle2} label={tl("طلبات التوثيق الأكاديمي", "Academic Verification Requests", "शैक्षणिक सत्यापन अनुरोध")} description={tl("إشعار عند ورود طلبات توثيق الشهادات", "Alert when degree verification requests arrive", "डिग्री सत्यापन अनुरोध आने पर अलर्ट")} checked={notif.studentVerifications} onChange={(v) => setNotif(p => ({ ...p, studentVerifications: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={BookOpen} label={tl("التدريب التعاوني والإشراف", "Co-op Supervision & Training", "सहकारी प्रशिक्षण और पर्यवेक्षण")} description={tl("تحديثات إشراف الأساتذة والطلاب", "Professor supervision and student updates", "पर्यवेक्षक और छात्र अपडेट")} checked={notif.coopSupervision} onChange={(v) => setNotif(p => ({ ...p, coopSupervision: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={Rocket} label={tl("نشاط الحملات البحثية", "Research Campaign Activity", "शोध अभियान गतिविधि")} description={tl("تفاعل مع حملات الأطروحات والابتكار", "Engagement on thesis and innovation campaigns", "थीसिस और नवाचार अभियानों पर सहभागिता")} checked={notif.campaignActivity} onChange={(v) => setNotif(p => ({ ...p, campaignActivity: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={MessageSquare} label={tl("رسائل الشركاء والمستثمرين", "Partner & Investor Messages", "साझेदार और निवेशक संदेश")} checked={notif.messageAlerts} onChange={(v) => setNotif(p => ({ ...p, messageAlerts: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={BarChart3} label={tl("تحديثات التصنيفات الدولية", "International Rankings Updates", "अंतर्राष्ट्रीय रैंकिंग अपडेट")} description={tl("تنبيهات تصنيفات QS و THE", "QS and THE rankings alerts", "QS और THE रैंकिंग अलर्ट")} checked={notif.rankingUpdates} onChange={(v) => setNotif(p => ({ ...p, rankingUpdates: v }))} />
      </SectionCard>

      {/* Privacy */}
      <SectionCard icon={Eye} title={tl("الخصوصية", "Privacy", "गोपनीयता")} subtitle={tl("تحكم في ظهور ملف مؤسستك", "Control your institution profile visibility", "संस्थान प्रोफ़ाइल दृश्यता नियंत्रित करें")}>
        <SelectRow icon={Eye} label={tl("ظهور ملف المؤسسة", "Institution Profile Visibility", "संस्थान प्रोफ़ाइल दृश्यता")} value={privacy.profileVisibility}
          options={[
            { value: "public", label: tl("عام للجميع", "Public — Everyone", "सार्वजनिक — सभी") },
            { value: "registered", label: tl("للمستخدمين المسجلين", "Registered Users", "पंजीकृत उपयोगकर्ता") },
            { value: "private", label: tl("خاص", "Private", "निजी") },
          ]} onChange={(v) => setPrivacy(p => ({ ...p, profileVisibility: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={MessageSquare} label={tl("السماح بالتواصل المباشر مع الباحثين", "Allow Direct Contact with Researchers", "शोधकर्ताओं से सीधे संपर्क की अनुमति दें")} checked={privacy.allowDirectContact} onChange={(v) => setPrivacy(p => ({ ...p, allowDirectContact: v }))} />
        <div className="border-t border-[#1E3B75]" />
        <ToggleRow icon={BarChart3} label={tl("مشاركة بيانات الأبحاث (مجهول)", "Share Research Data Anonymously", "शोध डेटा गुमनाम रूप से साझा करें")} checked={privacy.shareResearchData} onChange={(v) => setPrivacy(p => ({ ...p, shareResearchData: v }))} />
      </SectionCard>

      {/* Security */}
      <SectionCard icon={Shield} title={tl("الأمان", "Security", "सुरक्षा")} subtitle={tl("حافظ على أمان حساب مؤسستك", "Keep your institution account secure", "अपना संस्थान खाता सुरक्षित रखें")}>
        <ToggleRow icon={Shield} label={tl("التحقق بخطوتين", "Two-Step Verification", "दो-चरणीय सत्यापन")} description={tl("غير متاح حالياً (قيد التطوير)", "Currently unavailable (in development)", "वर्तमान में अनुपलब्ध (विकासधीन)")} checked={false} disabled onChange={() => {}} />
        <div className="border-t border-[#1E3B75]" />
        <SelectRow icon={Clock} label={tl("مهلة انتهاء الجلسة", "Session Timeout", "सत्र समय समाप्ति")} value={security.sessionTimeout}
          options={[
            { value: 30, label: tl("30 دقيقة", "30 min", "30 मिनट") },
            { value: 60, label: tl("ساعة", "1 hour", "1 घंटा") },
            { value: 120, label: tl("ساعتان", "2 hours", "2 घंटे") },
            { value: 480, label: tl("8 ساعات", "8 hours", "8 घंटे") },
          ]} onChange={(v) => setSecurity(p => ({ ...p, sessionTimeout: parseInt(v) }))} />
        <div className="border-t border-[#1E3B75] pt-5">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-4 h-4 text-muted-foreground" />
            <p className="text-xs font-bold text-foreground">{tl("تغيير كلمة المرور", "Change Password", "पासवर्ड बदलें")}</p>
          </div>
          <form onSubmit={handlePwd} className="space-y-3">
            <input type="password" placeholder={tl("كلمة المرور الحالية", "Current password", "वर्तमान पासवर्ड")} value={pwdForm.current}
              onChange={(e) => setPwdForm(p => ({ ...p, current: e.target.value }))} required
              className="w-full bg-background border border-[#1E3B75] text-foreground placeholder-muted-foreground text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary/60 transition-colors" />
            <input type="password" placeholder={tl("كلمة المرور الجديدة", "New password", "नया पासवर्ड")} value={pwdForm.next}
              onChange={(e) => setPwdForm(p => ({ ...p, next: e.target.value }))} required
              className="w-full bg-background border border-[#1E3B75] text-foreground placeholder-muted-foreground text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary/60 transition-colors" />
            <input type="password" placeholder={tl("تأكيد كلمة المرور", "Confirm new password", "नए पासवर्ड की पुष्टि करें")} value={pwdForm.confirm}
              onChange={(e) => setPwdForm(p => ({ ...p, confirm: e.target.value }))} required
              className="w-full bg-background border border-[#1E3B75] text-foreground placeholder-muted-foreground text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary/60 transition-colors" />
            {pwdMsg && (
              <div className={`flex items-center gap-2 text-xs ${pwdMsg.ok ? "text-emerald-400" : "text-rose-400"}`}>
                {pwdMsg.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}{pwdMsg.text}
              </div>
            )}
            <button type="submit" disabled={pwdSaving}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1E42] hover:bg-[#0B1E42]/90 text-foreground text-xs font-semibold border border-[#1E3B75] transition-colors disabled:opacity-60">
              {pwdSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lock className="w-3.5 h-3.5" />}
              {tl("تحديث كلمة المرور", "Update Password", "पासवर्ड अपडेट करें")}
            </button>
          </form>
        </div>
      </SectionCard>

      {/* Preferences */}
      <SectionCard icon={Globe} title={tl("التفضيلات", "Preferences", "प्राथमिकताएं")} subtitle={tl("خصّص تجربة مؤسستك", "Customize your institution experience", "अपने संस्थान अनुभव को अनुकूलित करें")}>
        <SelectRow icon={Globe} label={tl("اللغة", "Language", "भाषा")} value={prefs.language}
          options={[{ value: "ar", label: "العربية" }, { value: "en", label: "English" }, { value: "hi", label: "हिंदी" }]}
          onChange={(v) => setPrefs(p => ({ ...p, language: v as any }))} />
      </SectionCard>

      <div className="flex justify-end">
        <button type="button" onClick={handleSave} disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary/20 hover:bg-primary/30 text-secondary border border-primary/30 text-xs font-bold transition-all disabled:opacity-60">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {tl("حفظ جميع الإعدادات", "Save All Settings", "सभी सेटिंग्स सहेजें")}
        </button>
      </div>

      <ContinueJourneyStrip
        items={[
          {
            title: tl("متابعة الخريجين", "Graduate Tracking", "स्नातक ट्रैकिंग"),
            description: tl("لوحة متابعة توظيف الخريجين بحسب التخصص", "Track graduate employment by major", "मेजर के अनुसार स्नातक रोजगार ट्रैक करें"),
            to: "/university/students",
            accent: "cobalt",
          },
          {
            title: tl("التدريب التعاوني", "Co-op Training", "सहकारी प्रशिक्षण"),
            description: tl("جهات التدريب والمشرفون وساعات الحضور", "Training partners, supervisors & hours", "प्रशिक्षण साझेदार, पर्यवेक्षक और घंटे"),
            to: "/university/coop-supervision",
            accent: "sky",
          },
          {
            title: tl("الابتكارات", "Innovations", "नवाचार"),
            description: tl("ابتكارات الجامعة ومراحلها وربطها بالجهات", "University innovations & partners", "विश्वविद्यालय नवाचार और साझेदार"),
            to: "/university/incubator",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
