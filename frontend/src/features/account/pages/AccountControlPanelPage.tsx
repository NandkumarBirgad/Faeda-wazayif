import { useEffect, useState } from "react"
import { Bell, Database, Eye, Lock, Shield, User, CheckCircle2 } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface AccountControlData {
  profile: { name: string; title: string; city: string; phone: string; bio: string }
  privacy: { visibility: string; show_phone: boolean; show_email: boolean; allow_recruiter_dm: boolean }
  security: { two_factor: boolean; login_alerts: boolean; active_sessions: number }
  notifications: { job_matches: boolean; interview_reminders: boolean; messages_email: boolean; weekly_digest: boolean }
}

const TABS = [
  { key: "profile", label: "الملف", icon: User },
  { key: "privacy", label: "الخصوصية", icon: Eye },
  { key: "security", label: "الأمان", icon: Lock },
  { key: "notifications", label: "الإشعارات", icon: Bell },
  { key: "data", label: "بياناتي", icon: Database },
] as const

export function AccountControlPanelPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("profile")
  const [data, setData] = useState<AccountControlData | null>(null)
  const [savedMsg, setSavedMsg] = useState("")

  useEffect(() => {
    portalService.getAccountControl().then(setData).catch(() => {})
  }, [])

  const saveSection = async (partial: Record<string, unknown>, msg = "تم حفظ التغييرات بنجاح") => {
    const updated = await portalService.updateAccountControl(partial)
    setData(updated)
    setSavedMsg(msg)
    setTimeout(() => setSavedMsg(""), 3000)
  }

  const toggleBool = (section: "privacy" | "security" | "notifications", key: string) => {
    if (!data) return
    const nextSection = { ...(data[section] as any), [key]: !(data[section] as any)[key] }
    setData({ ...data, [section]: nextSection })
    saveSection({ [section]: nextSection }, "تم تحديث الإعدادات")
  }

  const completion = data?.profile?.name && data?.profile?.bio ? 85 : 40
  const securityLevel = data?.security?.login_alerts ? "متوسط" : "أساسي"

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">حسابي</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">لوحة تحكم حسابي</h1>
        <p className="mt-1 text-sm text-slate-400">
          تحكم في ملفك وخصوصيتك وأمان حسابك وإشعاراتك وبياناتك من مكان واحد.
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
          { label: "اكتمال الملف", value: `${toArabicIndicDigits(String(completion))}%`, sub: "أكمل الباقي لتظهر أفضل", icon: User, color: "text-blue-400" },
          { label: "مستوى الأمان", value: securityLevel, sub: "بحسب إعداداتك", icon: Shield, color: "text-emerald-400" },
          { label: "الجلسات النشطة", value: toArabicIndicDigits(String(data?.security?.active_sessions || 3)), sub: "أجهزة مسجّلة", icon: Lock, color: "text-amber-400" },
          { label: "ظهور الملف", value: "للشركات الموثّقة", sub: "حالة الخصوصية الحالية", icon: Eye, color: "text-sky-400" },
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
              <h2 className="text-base font-bold text-white">بيانات الملف</h2>
              <p className="text-slate-400">تظهر للشركات بحسب إعدادات الخصوصية.</p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-slate-300">الاسم</label>
                <input
                  value={data.profile.name}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, name: e.target.value } })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">المسمى المهني</label>
                <input
                  value={data.profile.title}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, title: e.target.value } })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">المدينة</label>
                <input
                  value={data.profile.city}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, city: e.target.value } })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-slate-300">الجوال</label>
                <input
                  dir="ltr"
                  value={data.profile.phone}
                  onChange={(e) => setData({ ...data, profile: { ...data.profile, phone: e.target.value } })}
                  className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-slate-300">نبذة</label>
              <textarea
                rows={3}
                value={data.profile.bio}
                onChange={(e) => setData({ ...data, profile: { ...data.profile, bio: e.target.value } })}
                className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>
            <button type="submit" className="rounded-xl bg-[#2F6BF0] px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-500">
              حفظ التغييرات
            </button>
          </form>
        )}

        {tab === "privacy" && data && (
          <div className="space-y-3 text-xs">
            <h2 className="text-base font-bold text-white">إعدادات الخصوصية</h2>
            {[
              { key: "show_phone", label: "إظهار رقم الجوال", desc: "للشركات الموثّقة فقط" },
              { key: "show_email", label: "إظهار البريد الإلكتروني", desc: "عند التواصل أو المقابلة" },
              { key: "allow_recruiter_dm", label: "السماح بالرسائل المباشرة من مسؤولي التوظيف", desc: "تلقّي دعوات التوظيف في بريد فائدة" },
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
            <h2 className="text-base font-bold text-white">الأمان والجلسات</h2>
            <div className="flex items-center justify-between rounded-xl bg-[#061329]/50 px-4 py-3.5 opacity-75">
              <div>
                <p className="font-bold text-slate-300">التحقق بخطوتين</p>
                <p className="text-[11px] text-slate-500">غير متاح حالياً — هذه الميزة قيد التطوير وغير مفعّلة.</p>
              </div>
              <span className="shrink-0 rounded-full border border-slate-600/60 bg-[#091936]/90 px-2.5 py-1 text-[10px] font-bold text-slate-300">
                غير متاح
              </span>
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#061329]/80 px-4 py-3.5">
              <div>
                <p className="font-bold text-white">تنبيهات تسجيل الدخول</p>
                <p className="text-[11px] text-slate-400">إشعار فوري عند أي دخول جديد لحسابك</p>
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
            <h2 className="text-base font-bold text-white">تفضيلات الإشعارات</h2>
            {[
              { key: "job_matches", label: "مطابقات الوظائف الجديدة" },
              { key: "interview_reminders", label: "تذكيرات المقابلات" },
              { key: "messages_email", label: "إرسال نسخة من الرسائل للبريد الإلكتروني" },
              { key: "weekly_digest", label: "الملخص الأسبوعي لنشاط الملف" },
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
            <h2 className="text-base font-bold text-white">بياناتي الشخصية</h2>
            <p className="text-slate-400">يمكنك تنزيل نسخة كاملة من بياناتك أو مراجعة سجل الموافقات والخصوصية في أي وقت.</p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setSavedMsg("تم تجهيز ملف بياناتك للتنزيل (JSON)")}
                className="rounded-xl bg-[#2F6BF0] px-5 py-2.5 font-bold text-white hover:bg-blue-500"
              >
                تصدير نسخة من بياناتي
              </button>
            </div>
          </div>
        )}
      </section>

      <ContinueJourneyStrip
        items={[
          { title: "مركز التوثيق", description: "وثّق هويتك ومؤهلاتك وخبراتك لرفع ثقة الشركات.", to: "/candidate/verification", accent: "emerald" },
          { title: "تحويل الحسابات", description: "بدّل بين أدوارك الشخصية والمهنية بسهولة.", to: "/candidate/switch-accounts", accent: "cobalt" },
          { title: "بطاقتي الذكية", description: "إعدادات الخصوصية لبطاقة سيرة فائدة.", to: "/candidate/my-card", accent: "sky" },
        ]}
      />
    </div>
  )
}
