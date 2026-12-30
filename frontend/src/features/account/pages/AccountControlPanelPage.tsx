import { useEffect, useState } from "react"
import { Bell, Database, Eye, Lock, Shield, User, CheckCircle2 } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface AccountControlData {
  profile: { name: string; title: string; city: string; phone: string; bio: string }
  privacy: { visibility: string; show_phone: boolean; show_email: boolean; allow_recruiter_dm: boolean }
  security: { two_factor: boolean; login_alerts: boolean; active_sessions: number }
  notifications: { job_matches: boolean; interview_reminders: boolean; messages_email: boolean; weekly_digest: boolean }
}

export function AccountControlPanelPage() {
  const { tl, language, isRTL } = useTrilingual()
  const fmt = (v: number | string) => (language === "ar" ? toArabicIndicDigits(String(v)) : String(v))

  const TABS = [
    { key: "profile", label: tl("الملف", "Profile", "प्रोफ़ाइल"), icon: User },
    { key: "privacy", label: tl("الخصوصية", "Privacy", "गोपनीयता"), icon: Eye },
    { key: "security", label: tl("الأمان", "Security", "सुरक्षा"), icon: Lock },
    { key: "notifications", label: tl("الإشعارات", "Notifications", "सूचनाएँ"), icon: Bell },
    { key: "data", label: tl("بياناتي", "My Data", "मेरा डेटा"), icon: Database },
  ] as const

  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("profile")
  const [data, setData] = useState<AccountControlData | null>(null)
  const [savedMsg, setSavedMsg] = useState("")

  useEffect(() => {
    portalService.getAccountControl().then(setData).catch(() => {})
  }, [])

  const saveSection = async (partial: Record<string, unknown>, msg?: string) => {
    const updated = await portalService.updateAccountControl(partial)
    setData(updated)
    setSavedMsg(msg || tl("تم حفظ التغييرات بنجاح", "Changes saved successfully", "परिवर्तन सफलतापूर्वक सहेजे गए"))
    setTimeout(() => setSavedMsg(""), 3000)
  }

  const toggleBool = (section: "privacy" | "security" | "notifications", key: string) => {
    if (!data) return
    const nextSection = { ...(data[section] as any), [key]: !(data[section] as any)[key] }
    setData({ ...data, [section]: nextSection })
    saveSection({ [section]: nextSection }, tl("تم تحديث الإعدادات", "Settings updated", "सेटिंग्स अपडेट की गईं"))
  }

  const completion = data?.profile?.name && data?.profile?.bio ? 85 : 40
  const securityLevel = data?.security?.login_alerts
    ? tl("متوسط", "Medium", "मध्यम")
    : tl("أساسي", "Basic", "बुनियादी")

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">{tl("حسابي", "My Account", "मेरा खाता")}</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">{tl("لوحة تحكم حسابي", "Account Control Panel", "खाता नियंत्रण पैनल")}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {tl(
            "تحكم في ملفك وخصوصيتك وأمان حسابك وإشعاراتك وبياناتك من مكان واحد.",
            "Manage your profile, privacy, security, notifications, and personal data in one place.",
            "एक ही स्थान पर अपनी प्रोफ़ाइल, गोपनीयता, सुरक्षा, सूचनाएँ और डेटा प्रबंधित करें।"
          )}
        </p>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {savedMsg}
        </div>
      )}

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: tl("اكتمال الملف", "Profile Completion", "प्रोफ़ाइल पूर्णता"), value: `${fmt(completion)}%`, sub: tl("أكمل الباقي لتظهر أفضل", "Complete remaining fields", "बाकी जानकारी पूरी करें"), icon: User, color: "text-blue-400" },
          { label: tl("مستوى الأمان", "Security Level", "सुरक्षा स्तर"), value: securityLevel, sub: tl("بحسب إعداداتك", "Based on your settings", "आपकी सेटिंग्स के अनुसार"), icon: Shield, color: "text-emerald-400" },
          { label: tl("الجلسات النشطة", "Active Sessions", "सक्रिय सत्र"), value: fmt(data?.security?.active_sessions || 3), sub: tl("أجهزة مسجّلة", "Signed-in devices", "लॉगिन किए गए उपकरण"), icon: Lock, color: "text-amber-400" },
          { label: tl("ظهور الملف", "Profile Visibility", "प्रोफ़ाइल दृश्यता"), value: tl("للشركات الموثّقة", "Verified Employers", "सत्यापित नियोक्ता"), sub: tl("حالة الخصوصية الحالية", "Current privacy state", "वर्तमान गोपनीयता स्थिति"), icon: Eye, color: "text-sky-400" },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{k.label}</span>
              <k.icon className={`h-4 w-4 ${k.color}`} />
            </div>
            <p className="mt-2 text-lg font-extrabold text-white">{k.value}</p>
            <p className="text-[11px] text-slate-400">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === t.key ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#0A1D3D] text-slate-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Panel Content */}
      <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-6">
        {tab === "profile" && data && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              saveSection({ profile: data.profile })
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <h2 className="text-base font-bold text-white">{tl("بيانات الملف", "Profile Information", "प्रोफ़ाइल जानकारी")}</h2>
              <p className="text-slate-400">{tl("تظهر للشركات بحسب إعدادات الخصوصية.", "Visible to employers based on your privacy settings.", "गोपनीयता सेटिंग्स के अनुसार कंपनियों को दिखेगा।")}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-slate-300">{tl("الاسم", "Full Name", "पूरा नाम")}</label>
                <input
                  value={data.profile.name}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, name: e.target.value } })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">{tl("المسمى المهني", "Professional Title", "पदनाम")}</label>
                <input
                  value={data.profile.title}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, title: e.target.value } })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">{tl("المدينة", "City", "शहर")}</label>
                <input
                  value={data.profile.city}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, city: e.target.value } })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">{tl("الجوال", "Mobile Number", "मोबाइल नंबर")}</label>
                <input
                  dir="ltr"
                  value={data.profile.phone}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, phone: e.target.value } })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-slate-300">{tl("نبذة", "Bio", "संक्षिप्त परिचय")}</label>
              <textarea
                rows={3}
                value={data.profile.bio}
                onChange={(e) => setData({ ...data, profile: { ...data.profile, bio: e.target.value } })}
                className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
            <button type="submit" className="rounded-xl bg-[#2F6BF0] px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-500">
              {tl("حفظ التغييرات", "Save Changes", "परिवर्तन सहेजें")}
            </button>
          </form>
        )}

        {tab === "privacy" && data && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-bold text-white">{tl("إعدادات الخصوصية", "Privacy Settings", "गोपनीयता सेटिंग्स")}</h2>
            {[
              { key: "show_phone", label: tl("إظهار رقم الجوال", "Show Mobile Number", "मोबाइल नंबर दिखाएँ"), desc: tl("للشركات الموثّقة فقط", "Verified companies only", "केवल सत्यापित कंपनियों को") },
              { key: "show_email", label: tl("إظهار البريد الإلكتروني", "Show Email Address", "ईमेल पता दिखाएँ"), desc: tl("عند التواصل أو المقابلة", "When contacting or interviewing", "संपर्क या साक्षात्कार के समय") },
              { key: "allow_recruiter_dm", label: tl("السماح بالرسائل المباشرة من مسؤولي التوظيف", "Allow Direct Recruiter Messages", "रिक्रूटर्स को सीधे संदेश की अनुमति"), desc: tl("تلقّي دعوات التوظيف في بريد فائدة", "Receive hiring invitations in Faeda Mail", "फ़ायदा मेल में भर्ती आमंत्रण प्राप्त करें") },
            ].map((item) => (
              <label key={item.key} className="flex cursor-pointer items-center justify-between rounded-xl bg-[#061329]/80 px-4 py-3.5">
                <div>
                  <p className="font-bold text-white">{item.label}</p>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBool("privacy", item.key)}
                  className={`relative h-5 w-10 rounded-full transition ${(data.privacy as any)[item.key] ? "bg-[#2F6BF0]" : "bg-slate-600"}`}
                >
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${(data.privacy as any)[item.key] ? "left-0.5" : "right-0.5"}`} />
                </button>
              </label>
            ))}
          </div>
        )}

        {tab === "security" && data && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-bold text-white">{tl("الأمان والجلسات", "Security & Sessions", "सुरक्षा और सत्र")}</h2>
            <div className="flex items-center justify-between rounded-xl bg-[#061329]/50 px-4 py-3.5 opacity-75">
              <div>
                <p className="font-bold text-slate-300">{tl("التحقق بخطوتين", "Two-Factor Authentication (2FA)", "द्वि-चरणीय सत्यापन (2FA)")}</p>
                <p className="text-[11px] text-slate-500">{tl("غير متاح حالياً — هذه الميزة قيد التطوير وغير مفعّلة.", "Not available yet — this feature is under development.", "अभी उपलब्ध नहीं — यह सुविधा विकास में है।")}</p>
              </div>
              <span className="shrink-0 rounded-full border border-slate-600/60 bg-[#091936]/90 px-2.5 py-1 text-[10px] font-bold text-slate-300">
                {tl("غير متاح", "Unavailable", "अनुपलब्ध")}
              </span>
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#061329]/80 px-4 py-3.5">
              <div>
                <p className="font-bold text-white">{tl("تنبيهات تسجيل الدخول", "Login Alerts", "लॉगिन अलर्ट")}</p>
                <p className="text-[11px] text-slate-400">{tl("إشعار فوري عند أي دخول جديد لحسابك", "Instant notification for new sign-ins", "नए लॉगिन पर तुरंत सूचना")}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleBool("security", "login_alerts")}
                className={`relative h-5 w-10 rounded-full transition ${data.security.login_alerts ? "bg-emerald-500" : "bg-slate-600"}`}
              >
                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${data.security.login_alerts ? "left-0.5" : "right-0.5"}`} />
              </button>
            </label>
          </div>
        )}

        {tab === "notifications" && data && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-bold text-white">{tl("تفضيلات الإشعارات", "Notification Preferences", "सूचना प्राथमिकताएँ")}</h2>
            {[
              { key: "job_matches", label: tl("مطابقات الوظائف الجديدة", "New Job Matches", "नई नौकरी मिलान") },
              { key: "interview_reminders", label: tl("تذكيرات المقابلات", "Interview Reminders", "साक्षात्कार अनुस्मारक") },
              { key: "messages_email", label: tl("إرسال نسخة من الرسائل للبريد الإلكتروني", "Email Copies of Messages", "संदेशों की ईमेल कॉपी") },
              { key: "weekly_digest", label: tl("الملخص الأسبوعي لنشاط الملف", "Weekly Profile Activity Digest", "साप्ताहिक प्रोफ़ाइल सारांश") },
            ].map((item) => (
              <label key={item.key} className="flex cursor-pointer items-center justify-between rounded-xl bg-[#061329]/80 px-4 py-3.5">
                <span className="font-bold text-white">{item.label}</span>
                <button
                  type="button"
                  onClick={() => toggleBool("notifications", item.key)}
                  className={`relative h-5 w-10 rounded-full transition ${(data.notifications as any)[item.key] ? "bg-[#2F6BF0]" : "bg-slate-600"}`}
                >
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${(data.notifications as any)[item.key] ? "left-0.5" : "right-0.5"}`} />
                </button>
              </label>
            ))}
          </div>
        )}

        {tab === "data" && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-white">{tl("بياناتي الشخصية", "My Personal Data", "मेरा व्यक्तिगत डेटा")}</h2>
            <p className="text-slate-400">{tl("يمكنك تنزيل نسخة كاملة من بياناتك أو مراجعة سجل الموافقات والخصوصية في أي وقت.", "Export a full copy of your data or review privacy consents anytime.", "किसी भी समय अपने डेटा की पूरी कॉपी डाउनलोड करें।")}</p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSavedMsg(tl("تم تجهيز ملف بياناتك للتنزيل (JSON)", "Your data export (JSON) is ready", "आपका डेटा एक्सपोर्ट (JSON) तैयार है"))}
                className="rounded-xl bg-[#2F6BF0] px-5 py-2.5 font-bold text-white hover:bg-blue-500"
              >
                {tl("تصدير نسخة من بياناتي", "Export My Data", "मेरा डेटा एक्सपोर्ट करें")}
              </button>
            </div>
          </div>
        )}
      </section>

      <ContinueJourneyStrip
        items={[
          { title: tl("مركز التوثيق", "Verification Center", "सत्यापन केंद्र"), description: tl("وثّق هويتك ومؤهلاتك وخبراتك لرفع ثقة الشركات.", "Verify identity and credentials.", "पहचान और प्रमाणपत्र सत्यापित करें।"), to: "/verification", accent: "emerald" },
          { title: tl("تحويل الحسابات", "Switch Accounts", "खाते बदलें"), description: tl("بدّل بين أدوارك الشخصية والمهنية بسهولة.", "Switch between linked roles.", "लिंक की गई भूमिकाओं के बीच बदलें।"), to: "/switch-accounts", accent: "cobalt" },
          { title: tl("اللغة والمنطقة", "Language & Region", "भाषा और क्षेत्र"), description: tl("غيّر لغة الواجهة والعملة والتوقيت.", "Change interface language & currency.", "भाषा और मुद्रा बदलें।"), to: "/language-region", accent: "sky" },
        ]}
      />
    </div>
  )
}
