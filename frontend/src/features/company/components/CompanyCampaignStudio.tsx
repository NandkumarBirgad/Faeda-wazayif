import { useState } from "react"
import { BarChart3, Clock, Eye, Loader2, Megaphone, Users } from "lucide-react"
import { toArabicIndicDigits } from "@/lib/localization.utils"

interface CompanyCampaignStudioProps {
  language: string
  isSubmitting?: boolean
  existingCampaigns?: any[]
  onLaunchCampaign: (payload: {
    title: string
    tagline: string
    description: string
    target_roles: string
    target_skills: string
    target_location: string
    experience_level: string
    budget: number
    duration_days: number
  }) => void
}

export function CompanyCampaignStudio({
  language,
  isSubmitting = false,
  existingCampaigns = [],
  onLaunchCampaign,
}: CompanyCampaignStudioProps) {
  const isAr = language === "ar"
  const fmt = (v: string | number) => (isAr ? toArabicIndicDigits(String(v)) : String(v))

  const [title, setTitle] = useState("")
  const [sector, setSector] = useState(isAr ? "تقنية المعلومات" : "Information Technology")
  const [city, setCity] = useState(isAr ? "الرياض" : "Riyadh")
  const [workType, setWorkType] = useState("دوام كامل")
  const [minSalary, setMinSalary] = useState("8000")
  const [maxSalary, setMaxSalary] = useState("12000")
  const [body, setBody] = useState("")
  const [requirements, setRequirements] = useState("")
  const [benefits, setBenefits] = useState("")
  const [deadline, setDeadline] = useState("")
  const [budget, setBudget] = useState(500)
  const [durationDays, setDurationDays] = useState(7)
  const [audience, setAudience] = useState<"all" | "fresh" | "exp">("all")

  const reachMin = Math.round(budget * 7.2)
  const applicantsEst = Math.round((reachMin / 1000) * 18)

  const handleLaunch = () => {
    onLaunchCampaign({
      title: title.trim() || "مطور تطبيقات ويب",
      tagline: `${sector} · ${city} · ${workType}`,
      description: `${body.trim() || "فرصة وظيفية جديدة عبر منصة فائدة."}\n${requirements ? `المتطلبات:\n${requirements}` : ""}\n${benefits ? `المزايا:\n${benefits}` : ""}`,
      target_roles: sector,
      target_skills: requirements.split("\n").filter(Boolean).slice(0, 5).join(", ") || "React, TypeScript, Cloud",
      target_location: city,
      experience_level: audience === "fresh" ? "entry" : audience === "exp" ? "senior" : "mid",
      budget,
      duration_days: durationDays,
    })
  }

  const inputCls = "w-full rounded-xl border border-[#1E3B75] bg-[#081530] px-3 py-2 text-xs text-white placeholder:text-[#6B86B8] focus:border-[#2F6BF0] focus:outline-none"
  const activeCount = existingCampaigns.filter((c) => c.status === "active").length
  const pausedCount = existingCampaigns.filter((c) => c.status === "paused").length
  const totalReach = existingCampaigns.reduce((s, c) => s + Number(c.stats?.views || c.views || 0), 0)
  const totalApplicants = existingCampaigns.reduce((s, c) => s + Number(c.stats?.total_talent || 0), 0)

  return (
    <div className="space-y-5 text-start" dir={isAr ? "rtl" : "ltr"}>
      {/* 4 KPI Strip matching PDF p.69 (#65) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: "إعلانات نشطة", value: fmt(activeCount), sub: "قيد العرض الآن", icon: Megaphone },
          { label: "إجمالي الوصول", value: fmt(totalReach), sub: "لكل الحملات", icon: Eye },
          { label: "المتقدمون", value: fmt(totalApplicants), sub: "عبر الإعلانات", icon: Users },
          { label: "موقوفة", value: fmt(pausedCount), sub: "يمكن استئنافها", icon: Clock },
        ].map((k) => {
          const Icon = k.icon
          return (
            <div key={k.label} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] text-[#A9BCDC]">{k.label}</p>
                <p className="text-2xl font-black text-white mt-0.5 tabular-nums">{k.value}</p>
                <p className="text-[10px] text-[#7C95BC]">{k.sub}</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </span>
            </div>
          )
        })}
      </div>

      {/* 2-Column PDF p.69 Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right (8/12): Job & Ad Form */}
        <section className="lg:col-span-8 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0">
              <Megaphone className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white">كتابة الشاغر والإعلان الوظيفي</h2>
              <p className="text-[11px] text-[#A9BCDC]">اكتب الوظيفة كما ستظهر للباحثين.</p>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] text-[#A9BCDC] mb-1">المسمى الوظيفي</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: مطور تطبيقات ويب" className={inputCls} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#A9BCDC] mb-1">المجال</label>
                <select value={sector} onChange={(e) => setSector(e.target.value)} className={inputCls}>
                  <option>تقنية المعلومات</option>
                  <option>الأمن السيبراني</option>
                  <option>الذكاء الاصطناعي والبيانات</option>
                  <option>المالية والمحاسبة</option>
                  <option>الموارد البشرية</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#A9BCDC] mb-1">المدينة</label>
                <select value={city} onChange={(e) => setCity(e.target.value)} className={inputCls}>
                  <option>الرياض</option>
                  <option>جدة</option>
                  <option>الدمام والخبر</option>
                  <option>عن بُعد</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-[#A9BCDC] mb-1">نوع الدوام</label>
              <div className="flex flex-wrap gap-2">
                {["دوام كامل", "دوام جزئي", "عقد مؤقت"].map((wt) => (
                  <button
                    key={wt}
                    type="button"
                    onClick={() => setWorkType(wt)}
                    className={`rounded-full border px-3.5 py-1 text-[11px] font-bold cursor-pointer ${
                      workType === wt ? "border-[#2F6BF0] bg-[#2F6BF0] text-white" : "border-[#244482] bg-[#081530] text-[#D7E3F8]"
                    }`}
                  >
                    {wt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className="block text-[11px] text-[#A9BCDC] mb-1">الراتب من (ريال)</label><input value={minSalary} onChange={(e) => setMinSalary(e.target.value)} className={inputCls} /></div>
              <div><label className="block text-[11px] text-[#A9BCDC] mb-1">الراتب إلى (ريال)</label><input value={maxSalary} onChange={(e) => setMaxSalary(e.target.value)} className={inputCls} /></div>
            </div>

            <div>
              <label className="block text-[11px] text-[#A9BCDC] mb-1">وصف الوظيفة</label>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={4} placeholder="اكتب المهام الرئيسية والفريق الذي سينضم إليه المتقدم" className={inputCls} />
            </div>

            <div>
              <label className="block text-[11px] text-[#A9BCDC] mb-1">المتطلبات</label>
              <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)} rows={3} placeholder="كل متطلب في سطر لتسهيل تحديد المهارات" className={inputCls} />
            </div>

            <div>
              <label className="block text-[11px] text-[#A9BCDC] mb-1">المزايا</label>
              <textarea value={benefits} onChange={(e) => setBenefits(e.target.value)} rows={2} placeholder="مثال: تأمين طبي، بدل سكن، تدريب مستمر" className={inputCls} />
            </div>

            <div>
              <label className="block text-[11px] text-[#A9BCDC] mb-1">آخر موعد للتقديم</label>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputCls} />
            </div>
          </div>
        </section>

        {/* Left (4/12): Preview + Settings */}
        <div className="lg:col-span-4 space-y-4">
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
            <div>
              <h3 className="text-sm font-extrabold text-white">معاينة الإعلان</h3>
              <p className="text-[10px] text-[#A9BCDC]">هكذا يراه الباحث عن عمل.</p>
            </div>
            <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-4 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#2459C7] text-white text-xs font-black flex items-center justify-center">ش</span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-white truncate">{title || "المسمى الوظيفي"}</p>
                  <p className="text-[10px] text-[#A9BCDC] truncate">{city} · {workType}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                <span className="rounded-full bg-[#0B1E42] border border-[#244482] px-2.5 py-0.5 text-[#8FB4FF]">{sector}</span>
                <span className="rounded-full bg-[#0B1E42] border border-[#244482] px-2.5 py-0.5 text-[#D7E3F8]">{workType}</span>
                <span className="rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-0.5 text-emerald-300">
                  {minSalary && maxSalary ? `${fmt(minSalary)} – ${fmt(maxSalary)} ر.س` : "الراتب غير محدد"}
                </span>
              </div>
              <p className="text-[11px] text-[#A9BCDC] line-clamp-3">{body || "سيظهر وصف الوظيفة هنا أثناء الكتابة."}</p>
              <p className="text-[10px] text-[#7C95BC]">آخر موعد: {deadline ? fmt(deadline) : "غير محدد"}</p>
            </div>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleLaunch}
              className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>نشر الإعلان</span>
            </button>
          </section>

          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
            <div>
              <h3 className="text-sm font-extrabold text-white">إعدادات الحملة</h3>
              <p className="text-[10px] text-[#A9BCDC]">الميزانية والمدة تحددان وصول الإعلان.</p>
            </div>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="block text-[11px] text-[#A9BCDC] mb-1">الميزانية</label>
                <select value={budget} onChange={(e) => setBudget(Number(e.target.value))} className={inputCls}>
                  <option value={500}>٥٠٠ ريال</option>
                  <option value={1200}>١٬٢٠٠ ريال</option>
                  <option value={2500}>٢٬٥٠٠ ريال</option>
                  <option value={5000}>٥٬٠٠٠ ريال</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#A9BCDC] mb-1">مدة الحملة</label>
                <select value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value))} className={inputCls}>
                  <option value={7}>٧ أيام</option>
                  <option value={14}>١٤ يوماً</option>
                  <option value={30}>٣٠ يوماً</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#A9BCDC] mb-1">الجمهور المستهدف</label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "all" as const, label: "كل الباحثين" },
                    { id: "fresh" as const, label: "الخريجون الجدد" },
                    { id: "exp" as const, label: "أصحاب الخبرة" },
                  ].map((a) => (
                    <button key={a.id} type="button" onClick={() => setAudience(a.id)} className={`rounded-full border px-2.5 py-1 text-[10px] font-bold cursor-pointer ${audience === a.id ? "border-[#2F6BF0] bg-[#2F6BF0] text-white" : "border-[#244482] bg-[#081530] text-[#D7E3F8]"}`}>{a.label}</button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 grid grid-cols-2 gap-2 text-center">
                <div><p className="text-[10px] text-[#A9BCDC]">الوصول المتوقع</p><p className="text-base font-black text-white">{fmt(reachMin)}</p></div>
                <div><p className="text-[10px] text-[#A9BCDC]">متقدمون متوقعون</p><p className="text-base font-black text-[#8FB4FF]">{fmt(applicantsEst)}</p></div>
              </div>
              <p className="text-[10px] text-[#7C95BC]">تقدير توضيحي مبني على الميزانية والمدة.</p>
            </div>
          </section>
        </div>
      </div>

      {/* إعلاناتي Table */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-[#8FB4FF]" />
          <h3 className="text-sm font-extrabold text-white">إعلاناتي</h3>
        </div>
        {existingCampaigns.length === 0 ? (
          <p className="text-xs text-[#7C95BC]">لا توجد إعلانات أو حملات منشورة بعد.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                  <th className="py-2.5 px-3 text-start">الوظيفة</th>
                  <th className="py-2.5 px-3 text-start">رقم الحملة</th>
                  <th className="py-2.5 px-3 text-start">المتقدمون</th>
                  <th className="py-2.5 px-3 text-start">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3B75]/60">
                {existingCampaigns.map((c: any) => (
                  <tr key={c.id}>
                    <td className="py-3 px-3 font-bold text-white">{c.title}</td>
                    <td className="py-3 px-3 text-[#A9BCDC] font-mono">AD-{fmt(c.id)}</td>
                    <td className="py-3 px-3 text-[#D7E3F8]">{fmt(c.stats?.total_talent || 0)}</td>
                    <td className="py-3 px-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${c.status === "active" ? "bg-emerald-500/15 text-emerald-300" : "bg-[#132B59] text-[#A9BCDC]"}`}>
                        {c.status === "active" ? "نشطة" : c.status === "paused" ? "موقوفة" : c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
