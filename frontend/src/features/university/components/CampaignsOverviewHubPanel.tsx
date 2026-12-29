/**
 * features/university/components/CampaignsOverviewHubPanel.tsx
 *
 * Screen #67 — 3-Party Campaigns Hub matching PDF page 71 ("الحملات"):
 *   - 3 Role Cards: الشركات | الباحثون عن عمل | الجهات التعليمية
 *   - "من يستهدف من؟" mapping table
 *   - "دورة الحملة" 4-step lifecycle strip (الإنشاء / المراجعة / النشر / القياس)
 * Added as a dedicated tab on /university/campaigns while preserving all Thesis/Patent marketing tools.
 */
import { Link } from "react-router-dom"
import { Building2, Users, GraduationCap, Plus, ShieldCheck, Send, BarChart3 } from "lucide-react"

interface Props {
  isRTL: boolean
  onOpenThesisCampaigns: () => void
}

export function CampaignsOverviewHubPanel({ isRTL, onOpenThesisCampaigns }: Props) {
  const lifecycle = [
    { icon: Plus, title: "الإنشاء", desc: "الهدف والجمهور والمحتوى" },
    { icon: ShieldCheck, title: "المراجعة", desc: "مراجعة المحتوى قبل النشر" },
    { icon: Send, title: "النشر", desc: "ظهور الحملة للجمهور" },
    { icon: BarChart3, title: "القياس", desc: "مشاهدات وتفاعل ونتائج" },
  ]

  return (
    <div className="space-y-5 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* 2 Top Cards: الشركات + الباحثون عن عمل */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* الشركات */}
        <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-start gap-2.5">
              <span className="w-9 h-9 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Building2 className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-white">الشركات</h2>
                <p className="text-[11px] text-[#A9BCDC]">تصل إلى الباحثين عن عمل والفرق</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-bold text-[#7C95BC]">أنواع الحملات</p>
              <div className="flex flex-wrap gap-1.5">
                {["إعلان وظيفة", "التعريف بالعلامة", "عامة أو مستهدفة"].map((t) => (
                  <span key={t} className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2.5 py-1 text-[11px] font-semibold text-[#D7E3F8]">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <ol className="divide-y divide-[#1E3B75]/60 text-xs">
              {["حدد الهدف والجمهور", "أنشئ الإعلان وراجع المعاينة", "حدد الميزانية والمدة", "تابع النتائج"].map((step, i) => (
                <li key={step} className="flex items-center gap-2.5 py-2">
                  <span className="w-5 h-5 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0]/50 text-[#8FB4FF] text-[10px] font-black flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-[#D7E3F8] font-semibold">{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <Link
            to="/company/campaigns"
            className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2.5 text-xs font-extrabold text-white text-center transition-colors"
          >
            إنشاء حملة شركة
          </Link>
        </section>

        {/* الباحثون عن عمل */}
        <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <div className="flex items-start gap-2.5">
              <span className="w-9 h-9 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-base font-extrabold text-white">الباحثون عن عمل</h2>
                <p className="text-[11px] text-[#A9BCDC]">يصلون إلى الشركات بملفهم أو بفريقهم</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-[10px] font-bold text-[#7C95BC]">أنواع الحملات</p>
              <div className="flex flex-wrap gap-1.5">
                {["علامة شخصية", "بحث عن وظيفة", "عرض خدمات"].map((t) => (
                  <span key={t} className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2.5 py-1 text-[11px] font-semibold text-[#D7E3F8]">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <ol className="divide-y divide-[#1E3B75]/60 text-xs">
              {["اختر الملف أو الفريق", "حدد الشركات المستهدفة", "اكتب رسالة الحملة", "تابع الزيارات والتواصل"].map((step, i) => (
                <li key={step} className="flex items-center gap-2.5 py-2">
                  <span className="w-5 h-5 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0]/50 text-[#8FB4FF] text-[10px] font-black flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-[#D7E3F8] font-semibold">{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <Link
            to="/candidate/campaigns"
            className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2.5 text-xs font-extrabold text-white text-center transition-colors"
          >
            إنشاء حملة باحث
          </Link>
        </section>
      </div>

      {/* Full-width Card: الجهات التعليمية */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <span className="w-9 h-9 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-white">الجهات التعليمية</h2>
            <p className="text-[11px] text-[#A9BCDC]">تعرّف بالجهة وبمخرجاتها والأطروحات والابتكارات</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["التعريف بالجهة", "مخرجات التعليم", "تسويق الأطروحات والابتكارات"].map((t) => (
            <span key={t} className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2.5 py-1 text-[11px] font-semibold text-[#D7E3F8]">
              {t}
            </span>
          ))}
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          {["حدد الهدف", "اختر الفئة المستهدفة", "جهّز المحتوى", "تابع الأثر"].map((step, i) => (
            <li key={step} className="flex items-center gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5">
              <span className="w-5 h-5 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0]/50 text-[#8FB4FF] text-[10px] font-black flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <span className="text-[#D7E3F8] font-semibold">{step}</span>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={onOpenThesisCampaigns}
          className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2.5 text-xs font-extrabold text-white text-center cursor-pointer transition-colors"
        >
          استعراض وإطلاق حملات الجهة التعليمية (الأطروحات والابتكارات)
        </button>
      </section>

      {/* Mapping Table: من يستهدف من؟ */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-white">من يستهدف من؟</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                <th className="py-2.5 px-3 text-start font-semibold">الطرف</th>
                <th className="py-2.5 px-3 text-start font-semibold">من يستهدف</th>
                <th className="py-2.5 px-3 text-start font-semibold">الهدف</th>
                <th className="py-2.5 px-3 text-start font-semibold">الصفحة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/60">
              <tr>
                <td className="py-2.5 px-3 font-bold text-white">الشركات</td>
                <td className="py-2.5 px-3 text-[#D7E3F8]">الباحثين عن عمل والفرق</td>
                <td className="py-2.5 px-3 text-[#A9BCDC]">وظيفة، أو تعريف بالعلامة</td>
                <td className="py-2.5 px-3"><Link to="/company/campaigns" className="text-[#8FB4FF] hover:text-white font-bold">حملات الشركات</Link></td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-white">الباحثون عن عمل</td>
                <td className="py-2.5 px-3 text-[#D7E3F8]">الشركات</td>
                <td className="py-2.5 px-3 text-[#A9BCDC]">علامة شخصية، بحث عن وظيفة، عرض خدمات</td>
                <td className="py-2.5 px-3"><Link to="/candidate/campaigns" className="text-[#8FB4FF] hover:text-white font-bold">حملات الباحث</Link></td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-bold text-white">الجهات التعليمية</td>
                <td className="py-2.5 px-3 text-[#D7E3F8]">الخريجين والشركات</td>
                <td className="py-2.5 px-3 text-[#A9BCDC]">التعريف بالجهة وبمخرجاتها وأبحاثها</td>
                <td className="py-2.5 px-3"><button type="button" onClick={onOpenThesisCampaigns} className="text-[#8FB4FF] hover:text-white font-bold cursor-pointer">حملات الجامعة</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Lifecycle Strip: دورة الحملة */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-white">دورة الحملة</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {lifecycle.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="rounded-xl border border-[#1E3B75] bg-[#091936] p-4 flex flex-col items-center text-center gap-2">
                <span className="w-9 h-9 rounded-xl border border-[#1E3B75] bg-[#0B1E42] flex items-center justify-center text-[#8FB4FF]">
                  <Icon className="w-4 h-4" />
                </span>
                <p className="text-xs font-extrabold text-white">{item.title}</p>
                <p className="text-[11px] text-[#A9BCDC]">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
