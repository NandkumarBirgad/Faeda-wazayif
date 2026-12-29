import { useState, useEffect } from "react"
import { portalService } from "@/shared/services/portal.service"
import { Link } from "react-router-dom"
import { Users, ShieldCheck, Clock, Send, Trash2 } from "lucide-react"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface AccessUser {
  id: string
  email: string
  role: string
  scope: string
  status: "active" | "pending" | "disabled"
  lastLogin: string
}

export function UniversityAccessPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteRole, setInviteRole] = useState("رئيس القسم")
  const [inviteScope, setInviteScope] = useState("كلية الحاسب والمعلومات")
  const [users, setUsers] = useState<AccessUser[]>([
    { id: "u1", email: "head.cs@university.edu.sa", role: "رئيس القسم", scope: "كلية الحاسب والمعلومات", status: "active", lastLogin: "اليوم 08:24" },
    { id: "u2", email: "coop@university.edu.sa", role: "مسؤول التدريب", scope: "كلية الحاسب والمعلومات", status: "active", lastLogin: "أمس 14:01" },
    { id: "u3", email: "sup1@university.edu.sa", role: "مشرف أكاديمي", scope: "كلية الحاسب والمعلومات", status: "active", lastLogin: "قبل 3 أيام" },
    { id: "u4", email: "dean.eng@university.edu.sa", role: "عميد الكلية", scope: "كلية الهندسة", status: "pending", lastLogin: "—" },
    { id: "u5", email: "jobs@university.edu.sa", role: "منسق التوظيف", scope: "كلية إدارة الأعمال", status: "disabled", lastLogin: "قبل 60 يوماً" },
  ])

  const [security, setSecurity] = useState({
    twoFactor: false,
    timeout: true,
    domainLock: true,
    nafath: false,
  })

  useEffect(() => {
    portalService
      .getAccess()
      .then((res) => {
        if (Array.isArray(res?.users) && res.users.length) setUsers(res.users)
        if (res?.security) setSecurity(res.security)
      })
      .catch(() => {})
  }, [])

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    portalService.inviteAccessUser({ email: inviteEmail.trim(), role: inviteRole, scope: inviteScope }).catch(() => {})
    setUsers((prev) => [
      { id: `u-${Date.now()}`, email: inviteEmail.trim(), role: inviteRole, scope: inviteScope, status: "pending", lastLogin: "—" },
      ...prev,
    ])
    setInviteEmail("")
    toast.success(L("تم إرسال الدعوة بنجاح", "Invitation sent"))
  }

  const toggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === "disabled" ? "active" : "disabled" } : u
      )
    )
    toast.success(L("تم تحديث حالة الحساب", "Account status updated"))
  }

  const logs = [
    { label: L("دخول ناجح", "Successful login"), detail: "head.cs@university.edu.sa · اليوم 08:24", badge: L("ناجح", "OK"), cls: "text-emerald-300 bg-emerald-500/15 border-emerald-500/30" },
    { label: L("محاولة دخول برمز خاطئ", "Invalid OTP attempt"), detail: "coop@university.edu.sa · أمس 16:02", badge: L("مرفوض", "Denied"), cls: "text-rose-300 bg-rose-500/15 border-rose-500/30" },
    { label: L("تغيير صلاحية", "Permission updated"), detail: "head.cs@university.edu.sa · قبل يومين", badge: L("مسجل", "Logged"), cls: "text-[#8FB4FF] bg-[#2F6BF0]/15 border-[#2F6BF0]/30" },
  ]

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{L("إدارة الوصول", "Access Management")}</h1>
          <p className="text-sm text-[#A9BCDC]">{L("دعوة المستخدمين وضبط الأمان ومراقبة الدخول في نظام الجامعة.", "Invite institutional users, configure security toggles and inspect login logs.")}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/university/structure" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]">{L("مصفوفة الصلاحيات", "Permissions Matrix")}</Link>
          <Link to="/login/university" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold">{L("تسجيل الدخول", "Login Page")}</Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: L("المستخدمون", "Total Users"), value: users.length, icon: Users },
          { label: L("نشطون", "Active"), value: users.filter((u) => u.status === "active").length, icon: ShieldCheck },
          { label: L("دعوات معلقة", "Pending Invites"), value: users.filter((u) => u.status === "pending").length, icon: Clock },
          { label: L("موقوفون", "Disabled"), value: users.filter((u) => u.status === "disabled").length, icon: Users },
        ].map((k, i) => (
          <div key={i} className="faeda-card p-5 space-y-1">
            <div className="flex justify-between text-xs text-[#A9BCDC] font-bold"><span>{k.label}</span><k.icon className="w-4 h-4 text-[#8FB4FF]" /></div>
            <div className="text-3xl font-black text-white">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Invite + Users */}
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">{L("المستخدمون والدعوات", "Users & Invitations")}</h2>
            <form onSubmit={handleInvite} className="space-y-3">
              <div className="flex gap-2">
                <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder={L("البريد المؤسسي للمدعو", "Invited institutional email")} className="flex-1 px-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]" />
                <button type="submit" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Send className="w-3.5 h-3.5" /> {L("إرسال الدعوة", "Send Invite")}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["رئيس القسم", "مسؤول التدريب", "مشرف أكاديمي", "منسق التوظيف", "عميد الكلية"].map((r) => (
                  <button key={r} type="button" onClick={() => setInviteRole(r)} className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${inviteRole === r ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>{r}</button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["كلية الحاسب والمعلومات", "كلية الهندسة", "كلية إدارة الأعمال"].map((s) => (
                  <button key={s} type="button" onClick={() => setInviteScope(s)} className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${inviteScope === s ? "bg-[#132C5C] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}>{s}</button>
                ))}
              </div>
            </form>

            <div className="space-y-2 pt-2">
              {users.map((u) => (
                <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs">
                  <div>
                    <div className="font-bold text-white">{u.email}</div>
                    <div className="text-[11px] text-[#A9BCDC]">{u.role} · {u.scope} · {u.lastLogin}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${u.status === "active" ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" : u.status === "pending" ? "bg-amber-500/15 border-amber-500/30 text-amber-300" : "bg-rose-500/15 border-rose-500/30 text-rose-300"}`}>
                      {u.status === "active" ? L("نشط", "Active") : u.status === "pending" ? L("دعوة معلقة", "Pending") : L("موقوف", "Disabled")}
                    </span>
                    <button type="button" onClick={() => toggleStatus(u.id)} className="px-2.5 py-1 rounded-lg bg-[#0C1F44] border border-[#1E3B75] text-[10px] font-bold text-[#D7E3F8] cursor-pointer">
                      {u.status === "disabled" ? L("تفعيل", "Enable") : L("إيقاف", "Disable")}
                    </button>
                    <button type="button" onClick={() => setUsers((p) => p.filter((x) => x.id !== u.id))} className="p-1 rounded-lg text-rose-300 hover:bg-rose-500/20 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Login Log */}
          <div className="faeda-card p-6 space-y-3">
            <h2 className="text-base font-extrabold text-white faeda-section-title">{L("سجل الدخول", "Login Audit Log")}</h2>
            {logs.map((l, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs">
                <div>
                  <div className="font-bold text-white">{l.label}</div>
                  <div className="text-[11px] text-[#A9BCDC]">{l.detail}</div>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${l.cls}`}>{l.badge}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Security Settings */}
        <aside className="lg:col-span-4 faeda-card p-6 space-y-4 sticky top-20">
          <h2 className="text-base font-extrabold text-white faeda-section-title">{L("إعدادات الأمان", "Security Settings")}</h2>
          {[
            { key: "twoFactor" as const, t: L("التحقق بخطوتين", "Two-Factor Auth"), d: L("غير متاح حالياً — قيد التطوير", "Currently unavailable — in development"), disabled: true },
            { key: "timeout" as const, t: L("انتهاء الجلسة بعد 30 دقيقة", "30-min Session Timeout"), d: L("تسجيل خروج تلقائي عند عدم النشاط", "Auto logout when idle"), disabled: false },
            { key: "domainLock" as const, t: L("حصر الدخول بنطاق البريد المؤسسي", "Restrict to .edu.sa Domain"), d: L("يقبل البريد الجامعي الرسمي فقط", "Allow institutional emails only"), disabled: false },
            { key: "nafath" as const, t: L("الدخول عبر النفاذ الوطني", "Nafath National SSO"), d: L("غير متاح حالياً — يتطلب ربطاً حكومياً", "Currently unavailable — requires government SSO"), disabled: true },
          ].map((item) => {
            const isOn = !item.disabled && security[item.key]
            return (
              <button
                key={item.key}
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  if (item.disabled) return
                  setSecurity((p) => {
                    const next = { ...p, [item.key]: !p[item.key] }
                    portalService.updateAccessSecurity(next).catch(() => {})
                    return next
                  })
                  toast.success(L("تم تحديث إعداد الأمان", "Security setting updated"))
                }}
                className={`w-full text-start p-3 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-between gap-3 ${item.disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <div>
                  <div className="text-xs font-bold text-white">{item.t}</div>
                  <div className="text-[11px] text-[#A9BCDC]">{item.d}</div>
                </div>
                {item.disabled ? (
                  <span className="shrink-0 rounded-full border border-slate-600/60 bg-slate-800/80 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
                    {L("غير متاح", "Unavailable")}
                  </span>
                ) : (
                  <span className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 ${isOn ? "bg-[#2F6BF0]" : "bg-[#1E3B75]"}`}>
                    <span className={`block w-4 h-4 rounded-full bg-white transition-transform ${isOn ? "translate-x-0" : isRTL ? "-translate-x-5" : "translate-x-5"}`} />
                  </span>
                )}
              </button>
            )
          })}
        </aside>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: "هيكل الجامعة",
            description: "بطاقات الأقسام ومصفوفة الصلاحيات",
            to: "/university/structure",
            accent: "cobalt",
          },
          {
            title: "لوحة الجامعة",
            description: "مؤشرات الجامعة الرئيسية",
            to: "/university/dashboard",
            accent: "sky",
          },
          {
            title: "دليل الجامعات",
            description: "استعراض دليل الجامعات والكليات",
            to: "/universities-directory",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
