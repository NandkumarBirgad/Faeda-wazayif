import { useEffect, useState } from "react"
import { ArrowLeftRight, CheckCircle2, Clock, History, Link2, RefreshCw, ShieldCheck, Users } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface LinkedAccount {
  id: string
  role: string
  label: string
  subtitle: string
  status: string
}

interface SwitchData {
  current_id: string
  default_id: string
  accounts: LinkedAccount[]
  pending_invites: number
  history: Array<{ account_label: string; role: string; time: string }>
}

export function SwitchAccountsPage() {
  const { tl, language, isRTL } = useTrilingual()
  const fmt = (v: number | string) => (language === "ar" ? toArabicIndicDigits(String(v)) : String(v))
  const [data, setData] = useState<SwitchData | null>(null)
  const [role, setRole] = useState("company")
  const [code, setCode] = useState("")
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null)

  const flash = (type: "ok" | "err", text: string) => {
    setNotice({ type, text })
    setTimeout(() => setNotice(null), 3200)
  }

  useEffect(() => {
    portalService
      .getSwitchAccounts()
      .then((res: SwitchData) => {
        if (!res?.accounts) { setData(res); return }
        const seen = new Set<string>()
        const deduped = res.accounts.filter((a) => {
          const key = `${a.role}|${a.label.trim()}`
          if (seen.has(key)) return false
          seen.add(key)
          return true
        })
        setData({ ...res, accounts: deduped })
      })
      .catch(() => {})
  }, [])

  const handleSwitch = async (accountId: string, setDefault = false) => {
    const updated = await portalService.switchAccount(accountId, setDefault)
    setData(updated)
    flash(
      "ok",
      setDefault
        ? tl("تم تعيين الحساب الافتراضي بنجاح", "Default account updated successfully", "डिफ़ॉल्ट खाता सफलतापूर्वक अपडेट किया गया")
        : tl("تم تحويل الحساب النشط بنجاح", "Active account switched successfully", "सक्रिय खाता सफलतापूर्वक बदला गया")
    )
  }

  const handleLinkInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await portalService.linkAccountByInvite({ role, code })
      setData(res.data)
      setCode("")
      flash("ok", tl("تم ربط الحساب الجديد برمز الدعوة بنجاح!", "Account linked via invite code!", "आमंत्रण कोड द्वारा खाता लिंक किया गया!"))
    } catch (err: any) {
      flash("err", err?.response?.data?.error || tl("أدخل رمز دعوة صالح", "Enter a valid invite code", "मान्य आमंत्रण कोड दर्ज करें"))
    }
  }

  const currentAcc = data?.accounts.find((a) => a.id === data.current_id)

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">{tl("حسابي", "My Account", "मेरा खाता")}</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">{tl("تحويل الحسابات", "Switch Accounts", "खाते बदलें")}</h1>
        <p className="mt-1 text-sm text-slate-400">
          {tl(
            "حساب واحد بهوية واحدة، وعدة أدوار: باحث عن عمل، فريق، شركة، جامعة. حوّل بينها دون تسجيل دخول جديد.",
            "One identity with multiple roles: candidate, team, company, and university. Switch without signing in again.",
            "एक पहचान, कई भूमिकाएँ: उम्मीदवार, टीम, कंपनी और विश्वविद्यालय। बिना दोबारा लॉगिन किए बदलें।"
          )}
        </p>
      </div>

      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/30 bg-rose-500/10 text-rose-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tl("الحساب الحالي", "Active Account", "सक्रिय खाता")}</span>
            <ShieldCheck className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 truncate text-sm font-extrabold text-white">{currentAcc?.label || tl("حساب شخصي", "Personal Account", "व्यक्तिगत खाता")}</p>
          <p className="text-[11px] text-slate-400">{tl("تعمل عليه الآن", "Currently active", "अभी सक्रिय")}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tl("الحسابات المرتبطة", "Linked Accounts", "लिंक किए गए खाते")}</span>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{fmt(data?.accounts.length || 0)}</p>
          <p className="text-[11px] text-slate-400">{tl("أدوار مرتبطة بهويتك", "Roles tied to your identity", "आपकी पहचान से जुड़ी भूमिकाएँ")}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tl("بانتظار القبول", "Pending Invites", "लंबित आमंत्रण")}</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{fmt(data?.pending_invites || 0)}</p>
          <p className="text-[11px] text-slate-400">{tl("دعوات لم تُقبل", "Awaiting acceptance", "स्वीकृति की प्रतीक्षा")}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{tl("آخر تحويل", "Last Switch", "अंतिम बदलाव")}</span>
            <RefreshCw className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-sm font-bold text-white">{data?.history?.[0]?.time || "—"}</p>
          <p className="text-[11px] text-slate-400">{tl("في هذه الجلسة", "In this session", "इस सत्र में")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Accounts List */}
        <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 lg:col-span-7">
          <div className="mb-2 flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">{tl("حساباتي", "My Accounts", "मेरे खाते")}</h2>
              <p className="text-xs text-slate-400">{tl("اختر الحساب الذي تريد العمل عليه.", "Choose the account you want to work in.", "वह खाता चुनें जिसमें आप काम करना चाहते हैं।")}</p>
            </div>
          </div>

          {(data?.accounts || []).map((acc) => {
            const isCurrent = acc.id === data?.current_id
            const isDefault = acc.id === data?.default_id
            return (
              <div
                key={acc.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 transition ${
                  isCurrent ? "border-emerald-400/50 bg-emerald-950/25" : "border-white/10 bg-[#061329]/80"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-white">{acc.label}</p>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> {tl("الحالي", "Active", "सक्रिय")}
                      </span>
                    )}
                    {isDefault && !isCurrent && (
                      <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                        {tl("الافتراضي", "Default", "डिफ़ॉल्ट")}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">{acc.subtitle}</p>
                </div>

                <div className="flex gap-2">
                  {!isCurrent && (
                    <button
                      type="button"
                      onClick={() => handleSwitch(acc.id, false)}
                      className="rounded-xl bg-[#2F6BF0] px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
                    >
                      {tl("تحويل", "Switch", "बदलें")}
                    </button>
                  )}
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSwitch(acc.id, true)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                    >
                      {tl("اجعله الافتراضي", "Set as Default", "डिफ़ॉल्ट बनाएँ")}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </section>

        {/* Link Invite & History */}
        <div className="space-y-5 lg:col-span-5">
          <form onSubmit={handleLinkInvite} className="space-y-3 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <div className="flex items-center gap-2">
              <Link2 className="h-4 w-4 text-blue-400" />
              <div>
                <h2 className="text-base font-bold text-white">{tl("ربط حساب جديد", "Link a New Account", "नया खाता लिंक करें")}</h2>
                <p className="text-xs text-slate-400">{tl("أدخل رمز الدعوة من الشركة أو الجامعة أو الفريق.", "Enter the invite code from a company, university, or team.", "कंपनी, विश्वविद्यालय या टीम से मिला आमंत्रण कोड दर्ज करें।")}</p>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">{tl("نوع الحساب", "Account Type", "खाते का प्रकार")}</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-xs text-white outline-none"
              >
                <option value="company">{tl("شركة", "Company", "कंपनी")}</option>
                <option value="university">{tl("جامعة", "University", "विश्वविद्यालय")}</option>
                <option value="team">{tl("فريق", "Team", "टीम")}</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">{tl("رمز الدعوة", "Invite Code", "आमंत्रण कोड")}</label>
              <input
                type="text"
                required
                dir="ltr"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={tl("مثال: INV-4821", "Example: INV-4821", "उदाहरण: INV-4821")}
                className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-blue-500"
              />
            </div>

            <button type="submit" className="w-full rounded-xl bg-[#2F6BF0] py-2.5 text-xs font-bold text-white hover:bg-blue-500">
              {tl("ربط الحساب", "Link Account", "खाता लिंक करें")}
            </button>
          </form>

          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <History className="h-4 w-4 text-blue-400" />
              {tl("سجل التحويل", "Switch History", "बदलाव इतिहास")}
            </h3>
            {!data?.history?.length ? (
              <p className="text-xs text-slate-400">{tl("لا توجد عمليات تحويل بعد.", "No account switches yet.", "अभी तक कोई खाता बदला नहीं गया।")}</p>
            ) : (
              <div className="space-y-2 text-xs">
                {data.history.map((h, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl bg-[#061329]/80 px-3 py-2">
                    <span className="font-semibold text-white">{h.account_label}</span>
                    <span className="font-mono text-[10px] text-slate-400">{h.time}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: tl("لوحة تحكم حسابي", "Account Control Panel", "खाता नियंत्रण पैनल"), description: tl("تحكم في ملفك وخصوصيتك وأمان حسابك وإشعاراتك.", "Manage profile, privacy, security, and alerts.", "प्रोफ़ाइल, गोपनीयता, सुरक्षा और अलर्ट प्रबंधित करें।"), to: "/account-control", accent: "cobalt" },
          { title: tl("مركز التوثيق", "Verification Center", "सत्यापन केंद्र"), description: tl("وثّق هويتك ومؤهلاتك وخبراتك لرفع مستوى الثقة.", "Verify identity, degree, and experience.", "पहचान, डिग्री और अनुभव सत्यापित करें।"), to: "/verification", accent: "emerald" },
          { title: tl("اللغة والمنطقة", "Language & Region", "भाषा और क्षेत्र"), description: tl("اضبط لغة الواجهة والعملة والتوقيت.", "Choose language, currency, and timezone.", "भाषा, मुद्रा और समय क्षेत्र चुनें।"), to: "/language-region", accent: "sky" },
        ]}
      />
    </div>
  )
}
