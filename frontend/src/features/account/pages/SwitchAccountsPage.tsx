import { useEffect, useState } from "react"
import { ArrowLeftRight, CheckCircle2, Clock, History, Link2, RefreshCw, ShieldCheck, Users } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { toArabicIndicDigits } from "@/lib/localization.utils"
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
    flash("ok", setDefault ? "تم تعيين الحساب الافتراضي بنجاح" : "تم تحويل الحساب النشط بنجاح")
  }

  const handleLinkInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await portalService.linkAccountByInvite({ role, code })
      setData(res.data)
      setCode("")
      flash("ok", "تم ربط الحساب الجديد برمز الدعوة بنجاح!")
    } catch (err: any) {
      flash("err", err?.response?.data?.error || "أدخل رمز دعوة صالح")
    }
  }

  const currentAcc = data?.accounts.find((a) => a.id === data.current_id)

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">حسابي</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">تحويل الحسابات</h1>
        <p className="mt-1 text-sm text-slate-400">
          حساب واحد بهوية واحدة، وعدة أدوار: باحث عن عمل، فريق، شركة، جامعة. حوّل بينها دون تسجيل دخول جديد.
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
            <span>الحساب الحالي</span>
            <ShieldCheck className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 truncate text-sm font-extrabold text-white">{currentAcc?.label || "حساب شخصي"}</p>
          <p className="text-[11px] text-slate-400">تعمل عليه الآن</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>الحسابات المرتبطة</span>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{toArabicIndicDigits(String(data?.accounts.length || 0))}</p>
          <p className="text-[11px] text-slate-400">أدوار مرتبطة بهويتك</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>بانتظار القبول</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{toArabicIndicDigits(String(data?.pending_invites || 0))}</p>
          <p className="text-[11px] text-slate-400">دعوات لم تُقبل</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>آخر تحويل</span>
            <RefreshCw className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-sm font-bold text-white">{data?.history?.[0]?.time || "—"}</p>
          <p className="text-[11px] text-slate-400">في هذه الجلسة</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Accounts List */}
        <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 lg:col-span-7">
          <div className="mb-2 flex items-center gap-2">
            <ArrowLeftRight className="h-4 w-4 text-blue-400" />
            <div>
              <h2 className="text-base font-bold text-white">حساباتي</h2>
              <p className="text-xs text-slate-400">اختر الحساب الذي تريد العمل عليه.</p>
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
                        <CheckCircle2 className="h-3 w-3" /> الحالي
                      </span>
                    )}
                    {isDefault && !isCurrent && (
                      <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                        الافتراضي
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
                      تحويل
                    </button>
                  )}
                  {!isDefault && (
                    <button
                      type="button"
                      onClick={() => handleSwitch(acc.id, true)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                    >
                      اجعله الافتراضي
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
                <h2 className="text-base font-bold text-white">ربط حساب جديد</h2>
                <p className="text-xs text-slate-400">أدخل رمز الدعوة من الشركة أو الجامعة أو الفريق.</p>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">نوع الحساب</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-xs text-white outline-none"
              >
                <option value="company">شركة</option>
                <option value="university">جامعة</option>
                <option value="team">فريق</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">رمز الدعوة</label>
              <input
                type="text"
                required
                dir="ltr"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="مثال: INV-4821"
                className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 font-mono text-xs text-white outline-none focus:border-blue-500"
              />
            </div>

            <button type="submit" className="w-full rounded-xl bg-[#2F6BF0] py-2.5 text-xs font-bold text-white hover:bg-blue-500">
              ربط الحساب
            </button>
          </form>

          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <History className="h-4 w-4 text-blue-400" />
              سجل التحويل
            </h3>
            {!data?.history?.length ? (
              <p className="text-xs text-slate-400">لا توجد عمليات تحويل بعد.</p>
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
          { title: "لوحة تحكم حسابي", description: "تحكم في ملفك وخصوصيتك وأمان حسابك وإشعاراتك.", to: "/candidate/account", accent: "cobalt" },
          { title: "مركز التوثيق", description: "وثّق هويتك ومؤهلاتك وخبراتك لرفع مستوى الثقة.", to: "/candidate/verification", accent: "emerald" },
          { title: "بطاقتي الذكية", description: "اربط بطاقة NFC وأرفق سيرتك الذاتية.", to: "/candidate/my-card", accent: "sky" },
        ]}
      />
    </div>
  )
}
