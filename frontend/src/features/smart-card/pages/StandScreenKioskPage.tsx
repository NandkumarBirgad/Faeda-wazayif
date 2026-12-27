import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { CheckCircle2, XCircle, FileQuestion, AlertTriangle, Radio, ArrowRight } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"

type KioskState = "waiting" | "valid" | "unlinked" | "no_cv" | "expired"

export function StandScreenKioskPage() {
  const { standId = "STD-0001" } = useParams<{ standId?: string }>()
  const [state, setState] = useState<KioskState>("waiting")
  const [title, setTitle] = useState("ضع بطاقتك على الستاند")
  const [message, setMessage] = useState("لتصل سيرتك الذاتية إلى الشركة فوراً")
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])

  const triggerMode = async (mode: Exclude<KioskState, "waiting">) => {
    try {
      const res = await portalService.processStandTap({ mode, stand_id: standId })
      setState(mode)
      setTitle(res.title)
      setMessage(res.message)
    } catch {
      setState(mode)
      if (mode === "valid") {
        setTitle("تم إرسال سيرتك بنجاح")
        setMessage("وصلت سيرتك إلى شركة تقنية المستقبل وهي جاهزة للمراجعة.")
      } else if (mode === "unlinked") {
        setTitle("بطاقة غير مربوطة")
        setMessage("هذه البطاقة غير مرتبطة بحساب باحث عن عمل. اربطها أولاً من صفحة «بطاقتي».")
      } else if (mode === "no_cv") {
        setTitle("بطاقة بلا سيرة ذاتية")
        setMessage("البطاقة مربوطة لكن لا توجد سيرة ذاتية مرفقة بها حالياً.")
      } else {
        setTitle("اشتراك الشركة منتهي")
        setMessage("لا يمكن استقبال السير الذاتية حالياً. يرجى تجديد اشتراك الستاند.")
      }
    }
  }

  const timeStr = now.toLocaleTimeString("ar-SA-u-nu-latn", { hour: "2-digit", minute: "2-digit" })
  const dateStr = now.toLocaleDateString("ar-SA-u-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  const stateBg =
    state === "valid"
      ? "from-[#06291D] via-[#041C14] to-[#020D0A]"
      : state === "unlinked" || state === "no_cv"
        ? "from-[#2B2006] via-[#191204] to-[#0A0802]"
        : state === "expired"
          ? "from-[#2B090F] via-[#180508] to-[#0A0203]"
          : "from-[#051F18] via-[#03130F] to-[#020A08]"

  return (
    <div
      dir="rtl"
      className={`flex min-h-screen flex-col justify-between bg-gradient-to-b ${stateBg} text-white transition-colors duration-500`}
    >
      {/* Top Kiosk Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#061329]/55 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <FaedaBrandMark site="seerat" />
          <div className="hidden h-7 w-px bg-white/15 sm:block" />
          <div>
            <p className="text-sm font-bold text-white">شركة تقنية المستقبل</p>
            <p className="font-mono text-[11px] text-emerald-300">ستاند الاستقبال · {standId}</p>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="text-left">
            <p className="font-mono text-lg font-bold text-white">{timeStr}</p>
            <p className="text-[11px] text-slate-400">{dateStr}</p>
          </div>
          <Link
            to="/company/stand"
            className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-200 hover:bg-white/10 sm:inline-flex"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            العودة للوحة الشركة
          </Link>
        </div>
      </header>

      {/* Center Display */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
        {state === "waiting" && (
          <div className="relative mb-8 flex h-56 w-44 flex-col items-center justify-center rounded-3xl border-2 border-emerald-400/50 bg-gradient-to-b from-emerald-950/90 to-[#041411] p-5 shadow-[0_0_80px_rgba(16,185,129,0.28)]">
            <div className="mb-3 h-2 w-12 rounded-full bg-emerald-400/50" />
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 animate-pulse">
              <Radio className="h-9 w-9" />
            </div>
            <p className="mt-4 text-xs font-bold text-emerald-200">سيرة فائدة</p>
            <p className="mt-1 text-[10px] text-emerald-300/80">مكانك حيث ينمو طموحك</p>
          </div>
        )}

        {state === "valid" && (
          <div className="mb-8 flex h-32 w-32 items-center justify-center rounded-full border-4 border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-[0_0_60px_rgba(16,185,129,0.35)]">
            <CheckCircle2 className="h-16 w-16" />
          </div>
        )}

        {state === "unlinked" && (
          <div className="mb-8 flex h-32 w-32 items-center justify-center rounded-full border-4 border-amber-400 bg-amber-500/20 text-amber-300">
            <AlertTriangle className="h-16 w-16" />
          </div>
        )}

        {state === "no_cv" && (
          <div className="mb-8 flex h-32 w-32 items-center justify-center rounded-full border-4 border-amber-400 bg-amber-500/20 text-amber-300">
            <FileQuestion className="h-16 w-16" />
          </div>
        )}

        {state === "expired" && (
          <div className="mb-8 flex h-32 w-32 items-center justify-center rounded-full border-4 border-rose-500 bg-rose-500/20 text-rose-400">
            <XCircle className="h-16 w-16" />
          </div>
        )}

        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-base text-slate-300 sm:text-lg">{message}</p>

        {state !== "waiting" && (
          <button
            type="button"
            onClick={() => {
              setState("waiting")
              setTitle("ضع بطاقتك على الستاند")
              setMessage("لتصل سيرتك الذاتية إلى الشركة فوراً")
            }}
            className="mt-8 rounded-xl border border-white/20 bg-white/10 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
          >
            العودة لوضع الانتظار
          </button>
        )}
      </main>

      {/* Bottom State Simulation Bar */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#07152E]/85 px-6 py-4 backdrop-blur-md">
        <span className="text-xs text-slate-400">محاكاة الشاشة لعرض التصميم:</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => triggerMode("valid")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              state === "valid" ? "bg-emerald-500 text-white" : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
            }`}
          >
            بطاقة صحيحة
          </button>
          <button
            type="button"
            onClick={() => triggerMode("unlinked")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              state === "unlinked" ? "bg-amber-500 text-[#061329]" : "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
            }`}
          >
            بطاقة غير مربوطة
          </button>
          <button
            type="button"
            onClick={() => triggerMode("no_cv")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              state === "no_cv" ? "bg-amber-500 text-[#061329]" : "bg-amber-500/20 text-amber-300 hover:bg-amber-500/30"
            }`}
          >
            بطاقة بلا سيرة
          </button>
          <button
            type="button"
            onClick={() => triggerMode("expired")}
            className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              state === "expired" ? "bg-rose-600 text-white" : "bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
            }`}
          >
            اشتراك الشركة منتهي
          </button>
        </div>
        <span className="hidden text-[11px] text-slate-500 md:inline">أحد مشاريع مجموعة فائدة · حاضنة فائدة الرقمية</span>
      </footer>
    </div>
  )
}
