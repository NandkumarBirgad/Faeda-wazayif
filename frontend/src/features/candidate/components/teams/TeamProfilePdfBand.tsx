/**
 * features/candidate/components/teams/TeamProfilePdfBand.tsx
 *
 * Implements PDF Page 3 ("ملف الفريق") and PDF Page 30 ("أعضاء الفريق والمهام الأسبوعية"):
 * - Top Cover Banner + Team KPI Strip (Members, Specialties, Works Count, Value Range, Completion)
 * - "عن الفريق" + "أعضاء الفريق" cards with "عرض الهيكلة" toggle + "تخصصات الفريق" progress bars
 * - "الأعمال المنجزة" showcase grid + "مسيرة الفريق" milestones + Sticky Left "استقطاب الفريق" + "معلومات الفريق"
 * - Integrated Page 30 "المهام الأسبوعية للفريق" 5-day Sun–Thu grid + "+ مهمة جديدة" modal/inline add
 */
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  Users,
  Briefcase,
  Award,
  CheckCircle2,
  Mail,
  Plus,
  GitBranch,
  MapPin,
  Clock,
  Globe,
  Layers,
} from "lucide-react"
import {
  FaedaCard,
  FaedaSubCard,
  FaedaButton,
  FaedaChip,
  FaedaStatusBadge,
  FaedaSectionTitle,
  FaedaProgressBar,
  FaedaAvatar,
  FaedaInput,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

interface TeamProfilePdfBandProps {
  teamName: string
  about?: string | null
  isRtl: boolean
  members?: Array<{ id?: number | string; fullname?: string; role?: string; specialty?: string }>
  onShowOrgTree?: () => void
  onOpenChat?: () => void
}

const DEFAULT_PDF_MEMBERS = [
  { id: 1, name: "فاطمة محمد", role: "قائدة الفريق · مطورة مواقع", degree: "بكالوريوس · علوم الحاسب", exp: "٥ سنوات", value: "٨ – ١٢ ألف ر.س", available: "متاحة", skills: ["React", "واجهات", "قيادة فريق"] },
  { id: 2, name: "خالد المنصور", role: "مطور خلفية", degree: "بكالوريوس · هندسة برمجيات", exp: "٤ سنوات", value: "٧ – ١١ ألف ر.س", available: "متاح", skills: ["قواعد البيانات", "APIs", "أمن"] },
  { id: 3, name: "سارة العتيبي", role: "مصممة تجربة مستخدم", degree: "بكالوريوس · تصميم", exp: "٣ سنوات", value: "٦ – ٩ ألف ر.س", available: "متاحة بعد أسبوعين", skills: ["بحث المستخدم", "Figma", "نماذج"] },
  { id: 4, name: "نورة القحطاني", role: "محللة بيانات", degree: "ماجستير · إحصاء", exp: "٣ سنوات", value: "٧ – ١٠ ألف ر.س", available: "متاحة", skills: ["Python", "SQL", "لوحات تحليل"] },
  { id: 5, name: "فيصل الحربي", role: "مهندس جودة", degree: "بكالوريوس · نظم معلومات", exp: "٢ سنوات", value: "٥ – ٨ ألف ر.س", available: "متاح", skills: ["اختبار آلي", "أداء", "توثيق"] },
]

export function TeamProfilePdfBand({
  teamName,
  about,
  isRtl,
  members = [],
  onShowOrgTree,
  onOpenChat,
}: TeamProfilePdfBandProps) {
  const navigate = useNavigate()
  const L = (ar: string, en: string) => (isRtl ? ar : en)

  const [pickedIds, setPickedIds] = useState<number[]>([1, 2])
  const [weeklyBoard, setWeeklyBoard] = useState([
    { day: "الأحد", items: [{ title: "تصميم الصفحة الرئيسية", owner: "مصمم UX" }, { title: "اجتماع الأسبوع", owner: "الفريق" }] },
    { day: "الاثنين", items: [{ title: "بناء الواجهة البرمجية", owner: "فاطمة" }] },
    { day: "الثلاثاء", items: [{ title: "ربط قاعدة البيانات", owner: "خالد" }, { title: "اختبار النماذج", owner: "سارة" }] },
    { day: "الأربعاء", items: [{ title: "مراجعة الجودة", owner: "فيصل" }] },
    { day: "الخميس", items: [{ title: "تسليم وعرض النتيجة", owner: "الفريق" }] },
  ])
  const [newTaskDay, setNewTaskDay] = useState("الأحد")
  const [newTaskTitle, setNewTaskTitle] = useState("")

  const displayMembers = members.length >= 3
    ? members.map((m, idx) => ({
        id: Number(m.id || idx + 1),
        name: m.fullname || DEFAULT_PDF_MEMBERS[idx % DEFAULT_PDF_MEMBERS.length].name,
        role: m.role || m.specialty || DEFAULT_PDF_MEMBERS[idx % DEFAULT_PDF_MEMBERS.length].role,
        degree: m.specialty || "بكالوريوس · تقنية المعلومات",
        exp: `${3 + (idx % 3)} سنوات`,
        value: "٧ – ١١ ألف ر.س",
        available: "متاح",
        skills: ["React", "TypeScript", "API"],
      }))
    : DEFAULT_PDF_MEMBERS

  const togglePick = (id: number) => {
    setPickedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const addTask = () => {
    if (!newTaskTitle.trim()) return
    setWeeklyBoard((prev) =>
      prev.map((d) =>
        d.day === newTaskDay
          ? { ...d, items: [...d.items, { title: newTaskTitle.trim(), owner: L("عضو الفريق", "Member") }] }
          : d
      )
    )
    setNewTaskTitle("")
    toast.success(L(`تمت إضافة المهمة ليوم ${newTaskDay}`, `Added task to ${newTaskDay}`))
  }

  return (
    <div className="space-y-6">
      {/* Page 3 Team Cover + 5-KPI Strip */}
      <FaedaCard padded={false} className="overflow-hidden">
        <div className="h-32 sm:h-36 bg-gradient-to-l from-[#102A5C] via-[#2F6BF0]/75 to-[#091936] p-6 flex items-end justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#2F6BF0] border-2 border-white/80 flex items-center justify-center text-white text-2xl font-black shadow-xl">
              {teamName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white">{teamName}</h2>
                <FaedaStatusBadge tone="success">{L("فريق موثق", "Verified Squad")}</FaedaStatusBadge>
              </div>
              <p className="text-xs text-[#D7E3F8] mt-0.5">
                {L("نبني المواقع والمنصات الرقمية من الفكرة حتى الإطلاق · الرياض", "Product, web & data engineering squad · Riyadh")}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <FaedaButton size="xs" variant="secondary" onClick={() => onOpenChat ? onOpenChat() : navigate("/candidate/chat")}>
              <Mail className="w-3.5 h-3.5" />
              <span>{L("مراسلة", "Message")}</span>
            </FaedaButton>
            <FaedaButton size="xs" onClick={() => navigate("/candidate/jobs")}>
              <Briefcase className="w-3.5 h-3.5" />
              <span>{L("تقديم كفريق", "Apply as Team")}</span>
            </FaedaButton>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#1E3B75] bg-[#0C1F44]">
          {[
            { num: String(displayMembers.length), label: L("أعضاء", "Members") },
            { num: "٥", label: L("تخصصات", "Specialties") },
            { num: "٣", label: L("أعمال منجزة", "Deliverables") },
            { num: "٣١ – ٤٦", label: L("ألف ر.س قيمة مجمعة", "k SAR Value") },
            { num: "٪٩٢", label: L("اكتمال الملف", "Completion") },
          ].map((k) => (
            <div key={k.label} className="p-4 text-center">
              <div className="text-lg sm:text-xl font-black text-white tabular-nums">{k.num}</div>
              <div className="text-[11px] text-[var(--faeda-ink-muted)] mt-0.5">{k.label}</div>
            </div>
          ))}
        </div>
      </FaedaCard>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* عن الفريق */}
          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("عن الفريق", "About Squad")} subtitle={L("من نحن وكيف نعمل", "Who we are and how we deliver")} />
            <p className="text-xs sm:text-sm text-[var(--faeda-ink-soft)] leading-relaxed">
              {about || L("فريق متكامل لتطوير المواقع وتصميم الواجهات، يعمل معاً على المشاريع من الفكرة حتى الإطلاق، ويجمع بين البرمجة والتصميم وتحليل البيانات وضمان الجودة.", "Integrated software, UX, data & QA team delivering end-to-end digital products.")}
            </p>
            <div className="flex flex-wrap gap-2">
              {["تطوير المواقع", "تصميم الواجهات", "تحليل البيانات", "ضمان الجودة", "هيكل هرمي"].map((t) => (
                <FaedaChip key={t} active>{t}</FaedaChip>
              ))}
            </div>
          </FaedaCard>

          {/* أعضاء الفريق */}
          <FaedaCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <FaedaSectionTitle
                title={L("أعضاء الفريق", "Squad Roster")}
                subtitle={L("كل عضو بتخصصه ومؤهله وقيمته السوقية — حدّد من تريد استقطابه", "Click members to include in selective recruitment")}
              />
              {onShowOrgTree && (
                <FaedaButton size="xs" variant="outline" onClick={onShowOrgTree}>
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>{L("عرض الهيكلة", "Org Tree")}</span>
                </FaedaButton>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {displayMembers.map((m) => {
                const selected = pickedIds.includes(m.id)
                return (
                  <div
                    key={m.id}
                    onClick={() => togglePick(m.id)}
                    className={`rounded-2xl border p-4 space-y-3 cursor-pointer transition-all ${
                      selected
                        ? "border-[#2F6BF0] bg-[#102652]"
                        : "border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0]/70"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <FaedaAvatar name={m.name} size="md" />
                        <div>
                          <div className="text-sm font-extrabold text-white">{m.name}</div>
                          <div className="text-[11px] text-[#8FB4FF]">{m.role}</div>
                        </div>
                      </div>
                      <span className={`w-5 h-5 rounded-md border flex items-center justify-center text-xs ${selected ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "border-[#1E3B75]"}`}>
                        {selected ? "✓" : ""}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-2">
                        <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("المؤهل", "Degree")}</div>
                        <div className="font-bold text-white truncate">{m.degree}</div>
                      </div>
                      <div className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-2">
                        <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("الخبرة", "Experience")}</div>
                        <div className="font-bold text-white">{m.exp}</div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap gap-1">
                        {m.skills.map((s) => (
                          <span key={s} className="px-2 py-0.5 rounded bg-[#0C1F44] border border-[#1E3B75] text-[10px] text-[#D7E3F8]">
                            {s}
                          </span>
                        ))}
                      </div>
                      <span className="font-extrabold text-[#8FB4FF]">{m.value}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </FaedaCard>

          {/* تخصصات الفريق (Page 3 Progress Bars) */}
          <FaedaCard className="space-y-3.5">
            <FaedaSectionTitle title={L("تخصصات الفريق", "Squad Capabilities Coverage")} subtitle={L("التغطية التقنية للفريق", "Collective team proficiency")} />
            <FaedaProgressBar value={92} max={100} label={L("تطوير الواجهات", "Frontend Engineering")} valueText="٩٢٪" />
            <FaedaProgressBar value={85} max={100} label={L("تطوير الخلفية", "Backend & APIs")} valueText="٨٥٪" />
            <FaedaProgressBar value={80} max={100} label={L("تصميم تجربة المستخدم", "UI/UX Design")} valueText="٨٠٪" />
            <FaedaProgressBar value={74} max={100} label={L("تحليل البيانات", "Data Analytics")} valueText="٧٤٪" />
            <FaedaProgressBar value={70} max={100} label={L("ضمان الجودة والاختبار", "QA & Automated Testing")} valueText="٧٠٪" />
          </FaedaCard>

          {/* Page 30 Weekly Team Tasks (Sun–Thu) */}
          <FaedaCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <FaedaSectionTitle
                title={L("المهام الأسبوعية للفريق", "Weekly Team Tasks Schedule")}
                subtitle={L("توزيع المهام من الأحد إلى الخميس، ويراها القائد وكل عضو", "Sunday to Thursday deliverables across squad members")}
              />
              <div className="flex items-center gap-2">
                <select
                  value={newTaskDay}
                  onChange={(e) => setNewTaskDay(e.target.value)}
                  className="rounded-xl border border-[#1E3B75] bg-[#091936] px-2.5 py-1.5 text-xs font-bold text-white"
                >
                  {weeklyBoard.map((d) => <option key={d.day} value={d.day}>{d.day}</option>)}
                </select>
                <div className="w-40">
                  <FaedaInput value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder={L("مهمة جديدة...", "New task...")} />
                </div>
                <FaedaButton size="xs" onClick={addTask}>
                  <Plus className="w-3.5 h-3.5" />
                  <span>{L("مهمة", "Add")}</span>
                </FaedaButton>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {weeklyBoard.map((d) => (
                <FaedaSubCard key={d.day} className="space-y-2.5">
                  <div className="text-xs font-black text-white border-b border-[#1E3B75] pb-1.5">{d.day}</div>
                  <div className="space-y-2">
                    {d.items.map((it, idx) => (
                      <div key={idx} className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-2.5 space-y-0.5">
                        <div className="text-xs font-bold text-white leading-snug">{it.title}</div>
                        <div className="text-[10px] text-[#8FB4FF]">{it.owner}</div>
                      </div>
                    ))}
                  </div>
                </FaedaSubCard>
              ))}
            </div>
          </FaedaCard>

          {/* الأعمال المنجزة + مسيرة الفريق (Page 3 bottom) */}
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle title={L("الأعمال المنجزة", "Completed Squad Deliverables")} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { title: "منصة حجوزات", sub: "٦ أشهر · ٤ أعضاء", grad: "from-[#2F6BF0] to-[#1E3B75]" },
                { title: "متجر إلكتروني", sub: "٣ أشهر · ٣ أعضاء", grad: "from-[#0D9488] to-[#065F46]" },
                { title: "لوحة تحكم تحليلية", sub: "٤ أشهر · ٣ أعضاء", grad: "from-[#4F46E5] to-[#1E1B4B]" },
              ].map((w) => (
                <div key={w.title} className="rounded-2xl border border-[#1E3B75] bg-[#091936] overflow-hidden">
                  <div className={`h-24 bg-gradient-to-br ${w.grad} flex items-center justify-center`}>
                    <Layers className="w-7 h-7 text-white/90" />
                  </div>
                  <div className="p-3">
                    <div className="text-xs font-extrabold text-white">{w.title}</div>
                    <div className="text-[10px] text-[#A9BCDC] mt-0.5">{w.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </FaedaCard>
        </div>

        {/* Sticky Left Column: استقطاب الفريق + معلومات الفريق */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle
              title={L("استقطاب الفريق", "Recruit Squad")}
              subtitle={L("اختر الأعضاء من البطاقات، ثم أرسل عرضاً واحداً", "Selected members receive a unified offer")}
            />
            <FaedaSubCard className="space-y-1">
              <div className="text-[11px] text-[var(--faeda-ink-muted)]">{L("القيمة السوقية للمحددين", "Selected Valuation")} ({pickedIds.length})</div>
              <div className="text-xl font-black text-white tabular-nums">{pickedIds.length * 7} – {pickedIds.length * 10} {L("ألف ر.س", "k SAR")}</div>
              <div className="text-[10px] text-[#8FB4FF]">{L("شهرياً · تسعيرة موحدة", "Monthly estimate")}</div>
            </FaedaSubCard>
            <div className="space-y-2">
              <FaedaButton className="w-full" onClick={() => toast.success(L(`تم إرسال عرض استقطاب لـ ${pickedIds.length} أعضاء`, `Sent recruitment invite to ${pickedIds.length} members`))}>
                <CheckCircle2 className="w-4 h-4" />
                <span>{L(`إرسال عرض استقطاب (${pickedIds.length})`, `Send Offer (${pickedIds.length})`)}</span>
              </FaedaButton>
              <FaedaButton variant="outline" className="w-full" onClick={() => toast.success(L("تم طلب استقطاب الفريق كاملاً", "Requested full squad hire"))}>
                <Users className="w-4 h-4" />
                <span>{L("استقطاب الفريق كاملاً", "Hire Full Squad")}</span>
              </FaedaButton>
              <FaedaButton variant="ghost" className="w-full" onClick={() => navigate("/candidate/interviews")}>
                <Award className="w-4 h-4" />
                <span>{L("طلب مقابلة جماعية", "Request Group Interview")}</span>
              </FaedaButton>
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("معلومات الفريق", "Squad Quick Info")} />
            <FaedaSubCard className="flex items-center justify-between text-xs">
              <span className="text-[var(--faeda-ink-muted)] inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{L("الموقع", "Location")}</span>
              <span className="font-bold text-white">الرياض · هجين</span>
            </FaedaSubCard>
            <FaedaSubCard className="flex items-center justify-between text-xs">
              <span className="text-[var(--faeda-ink-muted)] inline-flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />{L("الجاهزية", "Availability")}</span>
              <span className="font-bold text-white">خلال أسبوعين</span>
            </FaedaSubCard>
            <FaedaSubCard className="flex items-center justify-between text-xs">
              <span className="text-[var(--faeda-ink-muted)] inline-flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" />{L("لغات العمل", "Languages")}</span>
              <span className="font-bold text-white">العربية · الإنجليزية</span>
            </FaedaSubCard>
          </FaedaCard>
        </div>
      </div>
    </div>
  )
}
