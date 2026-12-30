import { useEffect, useState } from "react"
import { Award, CheckCircle2, Clock, Eye, ListChecks, ShieldCheck } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface VerificationItem {
  id: string
  title: string
  desc: string
  source: string
  status: "not_started" | "in_review" | "verified"
  badge: string
}

interface Summary {
  trust_level: string
  verified_count: number
  review_count: number
  remaining_count: number
  total: number
}

export function VerificationCenterPage() {
  const [items, setItems] = useState<VerificationItem[]>([])
  const [summary, setSummary] = useState<Summary>({
    trust_level: "أساسي",
    verified_count: 0,
    review_count: 1,
    remaining_count: 4,
    total: 5,
  })
  const [notice, setNotice] = useState("")

  useEffect(() => {
    portalService
      .getVerificationCenter()
      .then((res) => {
        if (res?.items) setItems(res.items)
        if (res?.summary) setSummary(res.summary)
      })
      .catch(() => {})
  }, [])

  const updateItem = async (id: string, status: "in_review" | "verified") => {
    const res = await portalService.updateVerificationItem(id, status)
    if (res?.items) setItems(res.items)
    if (res?.summary) setSummary(res.summary)
    setNotice(status === "verified" ? "تم اعتماد التوثيق وإضافة الشارة إلى ملفك!" : "تم بدء طلب التوثيق وإرساله للمراجعة.")
    setTimeout(() => setNotice(""), 3200)
  }

  const earnedBadges = items.filter((i) => i.status === "verified")

  return (
    <div dir="rtl" className="mx-auto max-w-7xl space-y-6 pb-10">
      <div>
        <p className="text-xs font-medium text-blue-400">الثقة</p>
        <h1 className="mt-1 text-2xl font-extrabold text-white">التوثيق</h1>
        <p className="mt-1 text-sm text-slate-400">
          وثّق هويتك ومؤهلاتك وخبراتك. كل توثيق يرفع ثقة الشركات في ملفك ويفتح مزايا إضافية.
        </p>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      {/* 4 KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>مستوى التوثيق</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-xl font-extrabold text-white">{summary.trust_level}</p>
          <p className="text-[11px] text-slate-400">بحسب ما أنجزت</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>موثّق</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">
            {toArabicIndicDigits(`${summary.verified_count}/${summary.total}`)}
          </p>
          <p className="text-[11px] text-slate-400">من أصل {toArabicIndicDigits(String(summary.total))}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>قيد المراجعة</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{toArabicIndicDigits(String(summary.review_count))}</p>
          <p className="text-[11px] text-slate-400">بانتظار الجهة</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>المتبقي</span>
            <ListChecks className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-white">{toArabicIndicDigits(String(summary.remaining_count))}</p>
          <p className="text-[11px] text-slate-400">لم يبدأ</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Verification Items */}
        <section className="space-y-3 rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5 lg:col-span-7">
          <div className="mb-2">
            <h2 className="text-base font-bold text-white">عناصر التوثيق</h2>
            <p className="text-xs text-slate-400">ابدأ بالأهم: الهوية ثم المؤهل ثم الخبرات.</p>
          </div>

          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#061329]/80 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-white">{item.title}</p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      item.status === "verified"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : item.status === "in_review"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-white/10 text-slate-300"
                    }`}
                  >
                    {item.status === "verified" ? "موثّق" : item.status === "in_review" ? "قيد المراجعة" : "لم يبدأ"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">{item.desc}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">المصدر: {item.source}</p>
              </div>

              <div>
                {item.status === "not_started" && (
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, "in_review")}
                    className="rounded-xl bg-[#2F6BF0] px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    ابدأ التوثيق
                  </button>
                )}
                {item.status === "in_review" && (
                  <button
                    type="button"
                    onClick={() => updateItem(item.id, "verified")}
                    className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
                  >
                    إنهاء المراجعة (محاكاة)
                  </button>
                )}
                {item.status === "verified" && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" /> مكتمل
                  </span>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Right Side: Levels & Preview */}
        <div className="space-y-5 lg:col-span-5">
          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <Award className="h-4 w-4 text-blue-400" />
              ما يفتحه كل مستوى
            </h3>
            <div className="space-y-2.5 text-xs">
              {[
                { badge: "أساسي", desc: "ملف عادي يظهر في البحث.", color: "bg-slate-600/40 text-slate-200" },
                { badge: "موثق", desc: "شارة التوثيق وأولوية أعلى في نتائج البحث.", color: "bg-blue-500/20 text-blue-300" },
                { badge: "موثق متقدم", desc: "التقديم السريع، وظهور ملفك لأصحاب العمل المهتمين بالموثقين.", color: "bg-emerald-500/20 text-emerald-300" },
                { badge: "موثق كامل", desc: "ترشيح مباشر للوظائف الحصرية وأعلى درجة ثقة.", color: "bg-amber-500/20 text-amber-300" },
              ].map((lvl) => (
                <div key={lvl.badge} className="flex items-start gap-2.5 rounded-xl bg-[#061329]/80 p-3">
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${lvl.color}`}>{lvl.badge}</span>
                  <span className="text-slate-300">{lvl.desc}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/85 p-5">
            <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
              <Eye className="h-4 w-4 text-emerald-400" />
              ما تراه الشركة
            </h3>
            <p className="mb-3 text-xs text-slate-400">هكذا تظهر شارات ملفك أمام الشركات.</p>
            {earnedBadges.length === 0 ? (
              <p className="rounded-xl bg-[#061329]/80 p-4 text-center text-xs text-slate-400">لا توجد شارات بعد.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {earnedBadges.map((b) => (
                  <span
                    key={b.id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {b.badge}
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <ContinueJourneyStrip
        items={[
          { title: "لوحة تحكم حسابي", description: "تحكم في الخصوصية والأمان والإشعارات.", to: "/candidate/account", accent: "cobalt" },
          { title: "تحويل الحسابات", description: "التنقل بين أدوارك المرتبطة بنفس الهوية.", to: "/candidate/switch-accounts", accent: "sky" },
          { title: "بطاقتي الذكية", description: "أرفق سيرتك الموثقة ببطاقة سيرة فائدة.", to: "/candidate/my-card", accent: "emerald" },
        ]}
      />
    </div>
  )
}
