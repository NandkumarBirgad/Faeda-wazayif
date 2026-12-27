import { useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Check, Calendar, Mail, Users, Briefcase } from "lucide-react"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import toast from "react-hot-toast"

interface TeamNode {
  id: string
  name: string
  role: string
  initial: string
  tasks: string[]
  expYears: number
  expSummary: string
  skills: string[]
  isLead?: boolean
}

const MEMBERS: TeamNode[] = [
  {
    id: "m1",
    name: "سارة العتيبي",
    role: "قائدة الفريق · مطورة مواقع",
    initial: "س",
    isLead: true,
    tasks: ["قيادة التطوير ومراجعة التسليم", "بناء واجهات الموقع", "التواصل مع العميل"],
    expYears: 6,
    expSummary: "6 سنوات في تطوير المواقع",
    skills: ["واجهات", "React", "قيادة فريق"],
  },
  {
    id: "m2",
    name: "خالد المنصور",
    role: "مطور خلفية",
    initial: "خ",
    tasks: ["بناء الخدمات وقواعد البيانات", "الواجهات البرمجية للموقع", "أمن التطبيق"],
    expYears: 4,
    expSummary: "4 سنوات في تطوير الخدمات",
    skills: ["قواعد البيانات", "API", "أمن"],
  },
  {
    id: "m3",
    name: "نورة القحطاني",
    role: "مصمم تجربة مستخدم",
    initial: "ن",
    tasks: ["بحث وتحليل احتياجات المستخدمين", "النماذج الأولية", "اختبار قابلية الاستخدام"],
    expYears: 3,
    expSummary: "3 سنوات في تصميم التجربة",
    skills: ["نماذج أولية", "بحث المستخدمين"],
  },
]

export function TeamStructureViewPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [selectedIds, setSelectedIds] = useState<string[]>(["m1"])

  const toggle = (memberId: string) => {
    setSelectedIds((prev) =>
      prev.includes(memberId) ? prev.filter((x) => x !== memberId) : [...prev, memberId]
    )
  }

  const lead = MEMBERS[0]
  const reports = MEMBERS.slice(1)
  const totalExp = MEMBERS.reduce((s, m) => s + m.expYears, 0)

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[#A9BCDC]">
            {L("استقطاب الفرق / هيكل الفريق", "Team Recruitment / Org Structure")} #{id || "1"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {L("فريق فائدة — الهيكل التنظيمي", "Faeda Team — Org Structure")}
          </h1>
          <p className="text-sm text-[#A9BCDC]">
            {L("تطوير المواقع · عرض هيكل الفريق كما تراه الشركة", "Web Development · Structure view for hiring companies")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/company/mail/compose")}
            className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            {L("راسل الفريق", "Message Team")}
          </button>
          <button
            type="button"
            onClick={() => navigate("/company/interviews")}
            className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            {L("جدولة مقابلة", "Schedule Interview")}
          </button>
          <button
            type="button"
            onClick={() => {
              portalService
                .recruitTeam(id || "1", { member_ids: selectedIds, mode: "selected" })
                .catch(() => {})
              toast.success(
                L(
                  `تم إرسال عرض استقطاب إلى ${selectedIds.length} أعضاء محددين`,
                  `Recruitment offer sent to ${selectedIds.length} selected members`
                )
              )
            }}
            className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold cursor-pointer"
          >
            {L("استقطاب المحددين", "Recruit Selected")} ({selectedIds.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sidebar Summary */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="faeda-card p-6 space-y-4">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("ملخص الفريق", "Team Summary")}
            </h2>
            <div className="space-y-3 text-sm">
              {[
                { label: L("عدد الأعضاء", "Members"), value: MEMBERS.length },
                { label: L("مجموع سنوات الخبرة", "Combined Experience"), value: `${totalExp} ${L("سنة", "yrs")}` },
                { label: L("مشاريع منفذة", "Delivered Projects"), value: 20 },
                { label: L("نسبة نجاح المشاريع", "Success Rate"), value: "85%" },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between pb-2.5 border-b border-[#1E3B75]/60 last:border-0 last:pb-0"
                >
                  <span className="text-xs text-[#A9BCDC]">{row.label}</span>
                  <span className="text-base font-black text-white">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="faeda-card p-6 space-y-3">
            <h2 className="text-base font-extrabold text-white faeda-section-title">
              {L("خيارات الاستقطاب", "Hiring Options")}
            </h2>
            <button
              type="button"
              onClick={() => {
                setSelectedIds(MEMBERS.map((m) => m.id))
                toast.success(L("تم تحديد الفريق كاملاً لإرسال العرض", "Whole team selected for offer"))
              }}
              className="w-full py-2.5 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              {L("استقطاب الفريق كاملاً", "Recruit Whole Team")}
            </button>
            <button
              type="button"
              onClick={() =>
                toast.success(
                  L(
                    `تم إرسال عرض إلى ${selectedIds.length} عضو محدد`,
                    `Offer sent to ${selectedIds.length} selected member(s)`
                  )
                )
              }
              className="w-full py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Briefcase className="w-4 h-4" />
              {L("استقطاب الأعضاء المحددين", "Recruit Selected Members")}
            </button>
            <p className="text-[11px] text-[#7C95BC]">
              {L(
                "حدد الأعضاء من الهيكل، ثم أرسل عرض الاستقطاب عبر بريد فائدة.",
                "Select members from the org tree and send an offer via Faeda Mail."
              )}
            </p>
          </div>
        </aside>

        {/* Hierarchy Canvas */}
        <div className="lg:col-span-8 space-y-5">
          {/* Lead Card */}
          <div className="flex justify-center">
            <div className="w-full max-w-md faeda-card p-6 border-[#2F6BF0]/70 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#2F6BF0]/25 border border-[#2F6BF0] flex items-center justify-center text-base font-black text-white">
                    {lead.initial}
                  </div>
                  <div>
                    <div className="text-sm font-black text-white">{lead.name}</div>
                    <div className="text-xs text-[#8FB4FF]">{lead.role}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggle(lead.id)}
                  className={`w-6 h-6 rounded-md border flex items-center justify-center cursor-pointer ${
                    selectedIds.includes(lead.id)
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-transparent"
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="space-y-1.5 text-xs text-[#D7E3F8]">
                <div className="text-[11px] text-[#7C95BC] font-bold">{L("المهام", "Responsibilities")}</div>
                {lead.tasks.map((task, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-[#8FB4FF]" />
                    <span>{task}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[#1E3B75] flex flex-wrap gap-1.5">
                {lead.skills.map((s) => (
                  <span
                    key={s}
                    className="px-2.5 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[10px] font-bold text-[#D7E3F8]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Connector Line */}
          <div className="hidden md:flex justify-center">
            <div className="w-px h-8 bg-[#2F6BF0]/50" />
          </div>

          {/* Direct Reports */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reports.map((member) => {
              const checked = selectedIds.includes(member.id)
              return (
                <div
                  key={member.id}
                  className={`p-5 rounded-2xl border transition-all space-y-4 ${
                    checked ? "bg-[#132C5C]/90 border-[#2F6BF0]" : "faeda-card"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-sm font-black text-[#8FB4FF]">
                        {member.initial}
                      </div>
                      <div>
                        <div className="text-sm font-black text-white">{member.name}</div>
                        <div className="text-xs text-[#A9BCDC]">{member.role}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggle(member.id)}
                      className={`w-6 h-6 rounded-md border flex items-center justify-center cursor-pointer ${
                        checked
                          ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                          : "bg-[#091936] border-[#1E3B75] text-transparent"
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1.5 text-xs text-[#D7E3F8]">
                    <div className="text-[11px] text-[#7C95BC] font-bold">{L("المهام", "Responsibilities")}</div>
                    {member.tasks.map((task, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-[#8FB4FF]" />
                        <span>{task}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#1E3B75] space-y-2">
                    <div className="text-[11px] text-[#A9BCDC] font-bold">{member.expSummary}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {member.skills.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[10px] font-bold text-[#D7E3F8]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
      </p>

      {/* ── Continue Your Journey (PDF p.23 / Screen 19) ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: L("لوحة الفريق", "Team Dashboard"),
            description: L("لوحة الفريق: المؤشرات والطلبات والمقابلات", "KPIs, invitations & squad activity"),
            to: "/candidate/teams",
          },
          {
            title: L("إنشاء منشور", "Create a Post"),
            description: L("محرر إنشاء المنشور بالصور والفيديو والمرفقات", "Publish up to 5 media highlights"),
            to: "/posts/create",
            accent: "sky",
          },
          {
            title: L("الشبكة المهنية", "Professional Network"),
            description: L("منشورات الفرق والشركات والجامعات مع التفاعل والتعليق", "Network feed & reactions"),
            to: "/posts",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
