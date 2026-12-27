import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Upload, CheckCircle2, ArrowRight, Link2, Sparkles, CreditCard, FileCheck } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"

export function SeeratAttachCvPage() {
  const navigate = useNavigate()
  const [crn, setCrn] = useState("CRN-00048291")
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [fileName, setFileName] = useState("")
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!crn.trim()) {
      setError("يرجى إدخال رقم البطاقة CRN")
      return
    }
    if (!fileName) {
      setError("يرجى اختيار ملف السيرة الذاتية (PDF أو Word)")
      return
    }
    if (!consent) {
      setError("يرجى الموافقة على عرض سيرتك للشركات المشتركة")
      return
    }
    setBusy(true)
    try {
      await portalService.attachCvToCard({
        crn: crn.trim(),
        cv_title: fileName,
        file_name: fileName,
        cv_source: "seerat_site",
        full_name: fullName.trim() || undefined,
        email: email.trim() || undefined,
      })
      setSuccess(true)
    } catch (err: any) {
      setError(err?.response?.data?.error || "حدث خطأ أثناء إرفاق السيرة")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#041411] text-slate-100">
      {/* Emerald Seerat Header */}
      <header className="border-b border-emerald-500/20 bg-[#061D18]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <FaedaBrandMark site="seerat" />
          <Link
            to="/candidate/my-card"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-400/40 hover:text-white"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            إدارة البطاقة من وظائف فائدة
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8 text-right">
          <p className="text-xs font-semibold text-emerald-400">موقع سيرة فائدة</p>
          <h1 className="mt-1 text-3xl font-extrabold text-white">ألحق سيرتك ببطاقتك</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            ثلاث خطوات سريعة، بعدها تصل سيرتك إلى أي شركة مشتركة بمجرد وضع بطاقتك في الستاند.
          </p>
        </div>

        {success ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-emerald-500/40 bg-[#08241D] p-8 text-center">
            <CheckCircle2 className="mx-auto mb-3 h-14 w-14 text-emerald-400" />
            <h2 className="text-xl font-extrabold text-white">تم إرفاق سيرتك بالبطاقة بنجاح!</h2>
            <p className="mt-2 text-sm text-slate-300">
              البطاقة <span className="font-mono text-emerald-300">{crn}</span> أصبحت مرتبطة بالملف{" "}
              <span className="font-semibold text-white">{fileName}</span>.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate(`/seerat/card/${encodeURIComponent(crn)}`)}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
              >
                معاينة صفحة سيرتي
              </button>
              <Link
                to="/stand-screen/STD-0001"
                className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-2.5 text-sm font-bold text-emerald-200 hover:bg-emerald-500/20"
              >
                تجربة شاشة الستاند
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5 lg:col-span-2">
              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-200">
                  {error}
                </div>
              )}

              {/* Step 1 */}
              <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/80 p-5">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">1</span>
                  <div>
                    <h2 className="text-base font-bold text-white">رقم البطاقة</h2>
                    <p className="text-xs text-slate-400">رقم التعريف CRN المطبوع على بطاقتك</p>
                  </div>
                </div>
                <input
                  type="text"
                  value={crn}
                  onChange={(e) => setCrn(e.target.value)}
                  dir="ltr"
                  placeholder="CRN-00000000"
                  className="w-full rounded-xl border border-white/15 bg-[#051814] px-4 py-3 font-mono text-sm text-white outline-none focus:border-emerald-400"
                />
              </section>

              {/* Step 2 */}
              <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/80 p-5">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">2</span>
                  <div>
                    <h2 className="text-base font-bold text-white">السيرة الذاتية</h2>
                    <p className="text-xs text-slate-400">أرفق ملف سيرتك الذاتية بصيغة PDF أو Word</p>
                  </div>
                </div>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-400/30 bg-[#051814]/80 p-10 text-center transition hover:border-emerald-400">
                  <Upload className="mb-2.5 h-8 w-8 text-emerald-400" />
                  <p className="text-sm font-bold text-white">
                    {fileName || "اضغط لاختيار سيرتك الذاتية"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">PDF أو Word · الحد الأقصى 5 ميجابايت</p>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
                  />
                </label>
              </section>

              {/* Step 3 */}
              <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/80 p-5">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-xs font-bold text-white">3</span>
                  <div>
                    <h2 className="text-base font-bold text-white">بياناتك</h2>
                    <p className="text-xs text-slate-400">تظهر للشركة مع السيرة</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">الاسم الكامل</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="اكتب اسمك كما تريد أن يظهر للشركة"
                      className="w-full rounded-xl border border-white/15 bg-[#051814] px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-300">البريد الإلكتروني</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      dir="ltr"
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-white/15 bg-[#051814] px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
                    />
                  </div>
                  <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 accent-emerald-500"
                    />
                    <span>أوافق على عرض سيرتي للشركات المشتركة عندما أضع بطاقتي في ستاند فائدة.</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                >
                  <Link2 className="h-4 w-4" />
                  {busy ? "جاري الإرفاق..." : "إرفاق السيرة بالبطاقة"}
                </button>
              </section>
            </form>

            {/* Left Visual & Guide */}
            <div className="space-y-5">
              <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-[#0B3A2D] via-[#061F18] to-[#04110E] p-6 text-center shadow-2xl">
                <p className="text-xs font-bold text-emerald-300">بطاقة سيرة فائدة الذكية</p>
                <p className="mt-5 text-base font-extrabold text-white">مكانك ليس هنا فقط</p>
                <p className="mt-1 text-xs text-emerald-300">مكانك حيث ينمو طموحك</p>
                <p className="mt-6 font-mono text-xs text-emerald-200/80" dir="ltr">{crn || "CRN-00000000"}</p>
              </div>

              <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/80 p-5">
                <h3 className="mb-3 text-sm font-bold text-white">كيف تعمل؟</h3>
                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2.5">
                    <CreditCard className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>اكتب رقم بطاقتك وأرفق سيرتك.</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <FileCheck className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>ضع بطاقتك في الستاند عند أي شركة مشتركة.</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>تصل سيرتك إلى الشركة فوراً.</span>
                  </li>
                </ul>
              </section>

              <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/80 p-5">
                <h3 className="mb-2 text-sm font-bold text-white">نصائح للسيرة</h3>
                <p className="text-xs leading-relaxed text-slate-400">
                  اجعلها من صفحة أو صفحتين، وحدّث بيانات التواصل، وأضف مهاراتك وخبراتك الأحدث أولاً.
                </p>
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Seerat Faeda Footer (PDF p.39) */}
      <footer className="mt-10 border-t border-emerald-500/20 bg-[#061D18]/90 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <span>أحد مشاريع مجموعة فائدة · تحت إشراف حاضنة فائدة الرقمية</span>
          <span className="font-mono text-emerald-300/80" dir="ltr">
            +966 55 974 2360 · faeda2022@outlook.com
          </span>
        </div>
      </footer>
    </div>
  )
}
