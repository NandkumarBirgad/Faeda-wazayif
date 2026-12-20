import React, { useState } from "react"
import { X, Users, Sparkles, Loader2, Check, GitBranch } from "lucide-react"
import { useCandidateTeamActions } from "../../hooks/useCandidateTeamActions"
import type { CreateTeamPayload, TeamOrgNodePayload } from "../../types/candidate.types"
import { ModalPortal } from "@/shared/components/ui/ModalPortal"

interface CreateTeamModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess?: (teamId: number) => void
  isRtl?: boolean
}

const PRESET_TEMPLATES = [
  {
    titleAr: "فريق منتجات رقمية (Full-Stack & Product)",
    name: "فريق المنتجات الرقمية المتكاملة",
    specialization: "تطوير المنتجات الرقمية (Full-Stack Product)",
    generalProgram: "هندسة البرمجيات",
    description: "فريق تقني متكامل يجمع بين تطوير الواجهات الحديثة والأنظمة الخلفية وقواعد البيانات لبناء وتوسيع المنتجات الرقمية.",
  },
  {
    titleAr: "مختبر الذكاء الاصطناعي (AI & Data Science)",
    name: "مختبر حلول الذكاء الاصطناعي والبيانات",
    specialization: "هندسة الذكاء الاصطناعي وعلوم البيانات (AI & ML)",
    generalProgram: "الذكاء الاصطناعي",
    description: "فريق متخصص في تطوير نماذج الذكاء الاصطناعي التوليدي، معالجة اللغات الطبيعية، وهندسة البيانات وحلول الأتمتة الذكية.",
  },
  {
    titleAr: "استوديو تصميم تجربة المستخدم (UI/UX & Product Design)",
    name: "استوديو تصميم التجربة الرقمية",
    specialization: "تصميم واجهات وتجربة المستخدم (UI/UX Design)",
    generalProgram: "التصميم الرقمي",
    description: "فريق يركز على أبحاث المستخدم وتصميم النماذج التفاعلية وأنظمة التصميم لتقديم تجارب رقمية استثنائية وسلسة.",
  },
  {
    titleAr: "فريق تطبيقات الجوال (Mobile Apps Squad)",
    name: "فريق هندسة تطبيقات الجوال الذكية",
    specialization: "تطوير تطبيقات الهواتف الذكية (iOS & Android)",
    generalProgram: "تطبيقات الجوال",
    description: "فريق متخصص في بناء تطبيقات الجوال عالية الأداء باستخدام Flutter و React Native و Native Swift/Kotlin.",
  },
]

export const CreateTeamModal: React.FC<CreateTeamModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  isRtl = true,
}) => {
  const { createTeamMutation } = useCandidateTeamActions()

  const [formData, setFormData] = useState<CreateTeamPayload>({
    name: "",
    description: "",
    specialization: "هندسة البرمجيات وتطوير الحلول الرقمية",
    generalProgram: "تقنية المعلومات",
    semiSpecialProgram: "",
    achievements: "",
    founderTitle: "الرئيس / مؤسس وقائد الفريق (CEO / Team Lead)",
    founderTasks: [
      "التخطيط الاستراتيجي وإدارة رؤية الفريق",
      "الإشراف على الأعضاء وتوزيع المهام",
      "التواصل مع الشركات والمؤسسات",
    ],
    founderEducation: "",
    founderExperience: "",
  })
  const [founderTasksInput, setFounderTasksInput] = useState(
    "التخطيط الاستراتيجي وإدارة رؤية الفريق\nالإشراف على الأعضاء وتوزيع المهام\nالتواصل مع الشركات والمؤسسات"
  )
  const [includeStarterTree, setIncludeStarterTree] = useState(true)

  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1)
  const [availabilityMode, setAvailabilityMode] = useState<"full" | "partial">("full")
  const [orgStyle, setOrgStyle] = useState<"hierarchical" | "flat" | "matrix">("hierarchical")

  if (!isOpen) return null

  const handleApplyPreset = (preset: (typeof PRESET_TEMPLATES)[0]) => {
    setFormData({
      ...formData,
      name: preset.name,
      specialization: preset.specialization,
      generalProgram: preset.generalProgram,
      description: preset.description,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (!formData.name.trim() || formData.name.trim().length < 2) {
      setErrorMsg(isRtl ? "يرجى إدخال اسم صحيح للفريق (حرفين على الأقل)" : "Please enter a valid team name (at least 2 characters)")
      return
    }

    try {
      const starterBranches: TeamOrgNodePayload[] = includeStarterTree
        ? [
            {
              positionTitle: isRtl ? "المدير الهندسي / قائد التقنية (VP Engineering)" : "Engineering Lead (VP Engineering)",
              departmentBranch: isRtl ? "الإدارة الهندسية" : "Engineering",
              tasks: isRtl
                ? ["تصميم المعمارية Architecture", "مراجعة الكود وجودة الإصدارات", "الإشراف على المطورين"]
                : ["System architecture", "Code review & release", "Team technical supervision"],
              education: isRtl ? "بكالوريوس علوم أو هندسة الحاسب" : "B.Sc. Computer Science / Software Eng.",
              experience: isRtl ? "4+ سنوات في بناء الأنظمة الرقمية" : "4+ years software architecture",
            },
            {
              positionTitle: isRtl ? "مطور برمجيات (Software Developer)" : "Software Developer",
              departmentBranch: isRtl ? "التطوير البرمجي" : "Software Development",
              tasks: isRtl
                ? ["تطوير الواجهات والخدمات الخلفية", "كتابة الاختبارات والتوثيق الفني"]
                : ["Frontend & backend engineering", "Testing & technical documentation"],
              education: isRtl ? "بكالوريوس هندسة برمجيات / تقنية معلومات" : "B.Sc. Software Engineering / IT",
              experience: isRtl ? "2+ سنوات تطوير ويب وتطبيقات" : "2+ years Full-Stack development",
            },
            {
              positionTitle: isRtl ? "قائد التسويق والنمو والشراكات" : "Marketing & Growth Lead",
              departmentBranch: isRtl ? "التسويق والمبيعات" : "Marketing & Growth",
              tasks: isRtl
                ? ["إعداد الخطط التسويقية ومحتوى الإنجازات", "التواصل مع السوق والعملاء"]
                : ["Marketing plans & achievement posts", "Market & client outreach"],
              education: isRtl ? "بكالوريوس تسويق رقمي أو إدارة أعمال" : "B.Sc. Digital Marketing / Business",
              experience: isRtl ? "2+ سنوات إدارة الحملات والنمو" : "2+ years growth & campaigns",
            },
          ]
        : []

      const payload: CreateTeamPayload = {
        ...formData,
        founderTasks: founderTasksInput
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean),
        initialNodes: starterBranches,
      }
      const res = await createTeamMutation.mutateAsync(payload)
      if (res.success) {
        onSuccess?.(res.teamId)
        onClose()
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || (isRtl ? "تعذر إنشاء الفريق. يرجى المحاولة مرة أخرى." : "Failed to create team.")
      setErrorMsg(msg)
    }
  }

  return (
    <ModalPortal>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
        <div
          className="relative w-full max-w-5xl overflow-hidden rounded-3xl border border-[#1E3B75] bg-[#0C1F44] shadow-2xl transition-all"
          dir={isRtl ? "rtl" : "ltr"}
        >
          {/* Modal Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E3B75] bg-[#091936] px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[#8FB4FF]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white font-heading">
                  {isRtl ? "إنشاء فريق جديد" : "Create a Professional Team"}
                </h2>
                <p className="text-xs text-[#A9BCDC]">
                  {isRtl
                    ? "شكّل فريقك المتكامل عبر 4 خطوات مع معاينة مباشرة لملف الفريق"
                    : "Build your integrated squad in 4 steps with live profile preview"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#A9BCDC] transition-colors hover:bg-[#0C1F44] hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 4-Step Wizard Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 border-b border-[#1E3B75] bg-[#061329] px-6 py-3">
            {[
              { step: 1 as const, label: isRtl ? "١. هوية الفريق" : "1. Team Identity" },
              { step: 2 as const, label: isRtl ? "٢. الأعضاء والأدوار" : "2. Members & Roles" },
              { step: 3 as const, label: isRtl ? "٣. هيكلية الفريق" : "3. Org Structure" },
              { step: 4 as const, label: isRtl ? "٤. التوفر والظهور" : "4. Availability" },
            ].map((s) => {
              const active = wizardStep === s.step
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setWizardStep(s.step)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                      : wizardStep > s.step
                      ? "border-[#2F6BF0]/40 bg-[#091936] text-[#8FB4FF]"
                      : "border-[#1E3B75] bg-[#091936] text-[#A9BCDC] hover:border-[#2F6BF0]/60"
                  }`}
                >
                  {s.label}
                </button>
              )
            })}
          </div>

          {/* Modal Body: Form (Left/Right) + Live Preview Panel */}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-h-[76vh] overflow-y-auto">
            <div className="lg:col-span-7 space-y-5">
              {errorMsg && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-400">
                  {errorMsg}
                </div>
              )}

              {/* STEP 1: Identity & Presets */}
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-[#D7E3F8]">
                      {isRtl ? "قوالب سريعة مقترحة (اختر للبدء السريع):" : "Recommended Team Templates:"}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {PRESET_TEMPLATES.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleApplyPreset(p)}
                          className="flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5 text-start text-xs transition-all hover:border-[#2F6BF0] cursor-pointer"
                        >
                          <span className="font-semibold text-white">{p.titleAr}</span>
                          <Sparkles className="h-3.5 w-3.5 text-[#8FB4FF]" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#D7E3F8]">
                      {isRtl ? "اسم الفريق *" : "Team Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={isRtl ? "مثال: فريق فائدة الرقمي" : "e.g. Digital Solutions Squad"}
                      className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2.5 text-sm text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#D7E3F8]">
                        {isRtl ? "المجال العام" : "General Track"}
                      </label>
                      <input
                        type="text"
                        value={formData.generalProgram || ""}
                        onChange={(e) => setFormData({ ...formData, generalProgram: e.target.value })}
                        placeholder={isRtl ? "تقنية المعلومات، تصميم، ذكاء اصطناعي" : "IT, Design, AI"}
                        className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2 text-sm text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#D7E3F8]">
                        {isRtl ? "التخصص الدقيق للفريق" : "Team Specialization"}
                      </label>
                      <input
                        type="text"
                        value={formData.specialization || ""}
                        onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                        placeholder={isRtl ? "تطوير المواقع والمنصات" : "Full-Stack, UI/UX"}
                        className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2 text-sm text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#D7E3F8]">
                      {isRtl ? "نبذة عن الفريق ورؤيته" : "About & Team Vision"}
                    </label>
                    <textarea
                      rows={3}
                      value={formData.description || ""}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder={
                        isRtl
                          ? "اشرح أهداف الفريق، القيمة المضافة التي تقدمونها، ونوع المشاريع المستهدفة..."
                          : "Describe team vision, value proposition, and target projects..."
                      }
                      className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] p-3 text-sm text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: Members & Founder Qualifications */}
              {wizardStep === 2 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#8FB4FF]">
                      <GitBranch className="w-3.5 h-3.5" />
                      <span>{isRtl ? "بيانات قائد الفريق والمؤهلات" : "Founder Role & Qualifications"}</span>
                    </span>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#D7E3F8]">
                        {isRtl ? "المسمى الوظيفي لقائد الفريق" : "Founder Position Title"}
                      </label>
                      <input
                        type="text"
                        value={formData.founderTitle || ""}
                        onChange={(e) => setFormData({ ...formData, founderTitle: e.target.value })}
                        className="w-full rounded-xl border border-[#1E3B75] bg-[#061329] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#D7E3F8]">
                        {isRtl ? "مهام القائد (مهمة في كل سطر)" : "Founder Tasks (one per line)"}
                      </label>
                      <textarea
                        rows={3}
                        value={founderTasksInput}
                        onChange={(e) => setFounderTasksInput(e.target.value)}
                        className="w-full rounded-xl border border-[#1E3B75] bg-[#061329] p-2.5 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#D7E3F8]">
                          {isRtl ? "المؤهلات العلمية" : "Educational Qualifications"}
                        </label>
                        <input
                          type="text"
                          value={formData.founderEducation || ""}
                          onChange={(e) => setFormData({ ...formData, founderEducation: e.target.value })}
                          placeholder={isRtl ? "بكالوريوس هندسة برمجيات" : "B.Sc. Software Eng."}
                          className="w-full rounded-xl border border-[#1E3B75] bg-[#061329] px-3 py-2 text-xs text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#D7E3F8]">
                          {isRtl ? "الخبرة العملية" : "Practical Experience"}
                        </label>
                        <input
                          type="text"
                          value={formData.founderExperience || ""}
                          onChange={(e) => setFormData({ ...formData, founderExperience: e.target.value })}
                          placeholder={isRtl ? "5 سنوات تطوير وإدارة مشاريع" : "5 yrs tech lead"}
                          className="w-full rounded-xl border border-[#1E3B75] bg-[#061329] px-3 py-2 text-xs text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[#D7E3F8]">
                      {isRtl ? "أبرز الإنجازات أو المشاريع السابقة (اختياري)" : "Key Achievements (Optional)"}
                    </label>
                    <input
                      type="text"
                      value={formData.achievements || ""}
                      onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
                      placeholder={isRtl ? "بناء 5 أنظمة سحابية، إطلاق 3 تطبيقات ناجحة..." : "Built 5 SaaS systems..."}
                      className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3.5 py-2 text-sm text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: Org Structure Style */}
              {wizardStep === 3 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
                    <div className="text-xs font-bold text-white">
                      {isRtl ? "اختر نموذج الهيكل التنظيمي للفريق" : "Select Team Hierarchy Model"}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { id: "hierarchical" as const, ar: "هرمي (قائد + أعضاء)", en: "Hierarchical" },
                        { id: "flat" as const, ar: "مسطح (مسؤولية متكافئة)", en: "Flat Squad" },
                        { id: "matrix" as const, ar: "مصفوفي (حسب المشروع)", en: "Project Matrix" },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setOrgStyle(m.id)}
                          className={`rounded-xl border p-3 text-start text-xs font-bold transition-all cursor-pointer ${
                            orgStyle === m.id
                              ? "border-[#2F6BF0] bg-[#2F6BF0] text-white"
                              : "border-[#1E3B75] bg-[#0C1F44] text-[#D7E3F8]"
                          }`}
                        >
                          {isRtl ? m.ar : m.en}
                        </button>
                      ))}
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-[#D7E3F8] cursor-pointer pt-2">
                      <input
                        type="checkbox"
                        checked={includeStarterTree}
                        onChange={(e) => setIncludeStarterTree(e.target.checked)}
                        className="rounded border-[#1E3B75]"
                      />
                      <span>{isRtl ? "توليد شجرة أدوار مبدئية تلقائياً عند التأسيس" : "Auto-generate starter org branches upon creation"}</span>
                    </label>
                  </div>
                </div>
              )}

              {/* STEP 4: Availability & Final Review */}
              {wizardStep === 4 && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-4 space-y-3">
                    <div className="text-xs font-bold text-white">
                      {isRtl ? "حالة التوفر والظهور للشركات" : "Availability & Company Visibility"}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setAvailabilityMode("full")}
                        className={`rounded-xl border p-3.5 text-start transition-all cursor-pointer ${
                          availabilityMode === "full"
                            ? "border-[#2F6BF0] bg-[#2F6BF0]/15 text-white"
                            : "border-[#1E3B75] bg-[#0C1F44] text-[#A9BCDC]"
                        }`}
                      >
                        <div className="text-xs font-bold text-white">
                          {isRtl ? "متاح كفريق متكامل" : "Available as Full Squad"}
                        </div>
                        <div className="text-[11px] text-[#A9BCDC] mt-1">
                          {isRtl ? "يظهر للشركات للاستقطاب الجماعي والمشاريع الكاملة" : "Shown to enterprises for full-team hiring"}
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setAvailabilityMode("partial")}
                        className={`rounded-xl border p-3.5 text-start transition-all cursor-pointer ${
                          availabilityMode === "partial"
                            ? "border-[#2F6BF0] bg-[#2F6BF0]/15 text-white"
                            : "border-[#1E3B75] bg-[#0C1F44] text-[#A9BCDC]"
                        }`}
                      >
                        <div className="text-xs font-bold text-white">
                          {isRtl ? "متاح جزئياً (استقطاب أعضاء)" : "Partially Available"}
                        </div>
                        <div className="text-[11px] text-[#A9BCDC] mt-1">
                          {isRtl ? "يتيح للشركات استقطاب عضو أو أكثر من الهيكل" : "Allows companies to recruit selected members"}
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Wizard Controls */}
              <div className="flex items-center justify-between gap-3 border-t border-[#1E3B75] pt-4">
                <div className="flex items-center gap-2">
                  {wizardStep > 1 && (
                    <button
                      type="button"
                      onClick={() => setWizardStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
                      className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2 text-xs font-semibold text-[#D7E3F8] hover:border-[#2F6BF0] cursor-pointer"
                    >
                      {isRtl ? "السابق" : "Previous"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-[#1E3B75] bg-transparent px-4 py-2 text-xs font-semibold text-[#A9BCDC] hover:text-white cursor-pointer"
                  >
                    {isRtl ? "إلغاء" : "Cancel"}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {wizardStep < 4 && (
                    <button
                      type="button"
                      onClick={() => setWizardStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4)}
                      className="rounded-xl border border-[#2F6BF0] bg-[#091936] px-4 py-2 text-xs font-bold text-[#8FB4FF] hover:bg-[#102652] cursor-pointer"
                    >
                      {isRtl ? "الخطوة التالية" : "Next Step"}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={createTeamMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2 text-xs font-bold text-white transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {createTeamMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Check className="h-4 w-4" />
                    )}
                    <span>{isRtl ? "إنشاء وتأسيس الفريق" : "Create Team"}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Live Sticky Team Profile Preview Card (Screenshot #27) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-5 space-y-4 sticky top-0">
                <div className="flex items-center justify-between text-[11px] font-bold text-[#8FB4FF]">
                  <span>{isRtl ? "معاينة ملف الفريق" : "Live Team Profile Preview"}</span>
                  <span className="rounded-md bg-[#2F6BF0]/15 border border-[#2F6BF0]/40 px-2 py-0.5">
                    {availabilityMode === "full"
                      ? isRtl ? "متاح كفريق" : "Full Squad"
                      : isRtl ? "متاح جزئياً" : "Partial"}
                  </span>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#2F6BF0] text-lg font-black text-white shrink-0">
                    {(formData.name || "ف").trim().charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-white truncate">
                      {formData.name || (isRtl ? "فريق فائدة الرقمي" : "Faeda Digital Squad")}
                    </div>
                    <div className="text-xs text-[#8FB4FF] truncate">
                      {formData.specialization || formData.generalProgram || (isRtl ? "تطوير المواقع والمنصات" : "Platform Development")}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#D7E3F8] leading-relaxed line-clamp-3">
                  {formData.description || (isRtl ? "نبذة الفريق ورؤيته ستظهر هنا مباشرة للشركات المستقطبة." : "Team overview and delivery vision preview.")}
                </p>

                <div className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3 space-y-2">
                  <div className="text-[11px] font-bold text-[#A9BCDC]">
                    {isRtl ? `الهيكلية (${orgStyle === "hierarchical" ? "هرمي" : orgStyle === "flat" ? "مسطح" : "مصفوفي"})` : `Structure (${orgStyle})`}
                  </div>
                  <div className="flex items-center justify-between text-xs text-white">
                    <span>{formData.founderTitle || (isRtl ? "قائد الفريق" : "Team Lead")}</span>
                    <span className="rounded bg-[#2F6BF0]/20 px-2 py-0.5 text-[10px] text-[#8FB4FF]">
                      {isRtl ? "جذر الشجرة" : "Root"}
                    </span>
                  </div>
                  {includeStarterTree && (
                    <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] text-[#A9BCDC]">
                      <div className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2 py-1 text-center">
                        {isRtl ? "تطوير الأنظمة" : "Engineering"}
                      </div>
                      <div className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2 py-1 text-center">
                        {isRtl ? "التصميم والمنتج" : "UI/UX & Product"}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#A9BCDC] pt-1 border-t border-[#1E3B75]/60">
                  <span>{isRtl ? "جاهز للاستقطاب المباشر" : "Ready for direct hiring"}</span>
                  <span className="font-bold text-white">{isRtl ? "الخطوة" : "Step"} {wizardStep}/4</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  )
}
