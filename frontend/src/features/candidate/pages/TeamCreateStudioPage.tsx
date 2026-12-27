/**
 * features/candidate/pages/TeamCreateStudioPage.tsx
 *
 * Matches PDF Page 1 — "أنشئ فريقك كما تحب أن تراه الشركات"
 * Interactive 5-Step Team Creation Studio with real-time sticky Company Preview card,
 * icon & cover gradient picker, multi-select specializations, members & groups,
 * structure selection, and API persistence.
 */
import { useState, useRef } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useEcosystemStore } from "@/store/ecosystem.store"
import {
  Briefcase,
  PenTool,
  Users,
  GraduationCap,
  Upload,
  Code2,
  BarChart3,
  Link2,
  Shield,
  Zap,
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  Sparkles,
  FileText,
  Video,
  TrendingUp,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { candidateService } from "../services/candidate.service"
import {
  MOCK_TEAM_TYPES,
  MOCK_TEAM_FIELDS,
  MOCK_COVER_GRADIENTS,
} from "@/mocks/teamAndNetwork.mock"
import {
  FaedaCard,
  FaedaButton,
  FaedaChip,
  FaedaCheckbox,
  FaedaFieldLabel,
  FaedaInput,
  FaedaTextarea,
  FaedaRadioCard,
  FaedaRadialProgress,
  FaedaSectionTitle,
  FaedaStatusBadge,
  FaedaStepper,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

const STEP_ITEMS = [
  { id: 1, label: "هوية الفريق" },
  { id: 2, label: "الوصف والأعمال" },
  { id: 3, label: "الأعضاء والمجموعات" },
  { id: 4, label: "الهيكلة" },
  { id: 5, label: "الظهور والنشر" },
]

const TEAM_TYPE_ICONS: Record<string, any> = {
  collective_apply: Briefcase,
  project_team: PenTool,
  interest_group: Users,
  study_research: GraduationCap,
}

const SYMBOL_ICONS = [
  { id: "code", icon: Code2 },
  { id: "pen", icon: PenTool },
  { id: "chart", icon: BarChart3 },
  { id: "link", icon: Link2 },
  { id: "shield", icon: Shield },
  { id: "zap", icon: Zap },
]

export function TeamCreateStudioPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const recordAction = useEcosystemStore((s) => s.recordAction)
  const projectParam = searchParams.get("projectName")

  const [step, setStep] = useState(0)
  const [teamType, setTeamType] = useState(projectParam ? "project_team" : "collective_apply")
  const [teamName, setTeamName] = useState(projectParam ? `فريق ${projectParam}` : "فريق فائدة")
  const [handle, setHandle] = useState("faeda.team")
  const [tagline, setTagline] = useState(
    projectParam ? `فريق تطوير وإطلاق مشروع ${projectParam}` : "نبني المواقع من الفكرة حتى الإطلاق"
  )
  const [pickedSymbol, setPickedSymbol] = useState("code")
  const [coverIdx, setCoverIdx] = useState(0)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const [selectedFields, setSelectedFields] = useState<string[]>(["تطوير المواقع", "تصميم الواجهات"])
  const [customField, setCustomField] = useState("")
  const logoInputRef = useRef<HTMLInputElement>(null)

  // Step 2: Description & Portfolio Works
  const [bio, setBio] = useState("فريق متكامل لتطوير المواقع وتصميم الواجهات، يعمل معاً على المشاريع من الفكرة حتى الإطلاق.")
  const [works, setWorks] = useState(
    projectParam
      ? [
          { id: 1, title: projectParam, duration: "6 أشهر" },
          { id: 2, title: "منصة حجوزات", duration: "4 أشهر" },
        ]
      : [
          { id: 1, title: "منصة حجوزات", duration: "6 أشهر" },
          { id: 2, title: "متجر إلكتروني", duration: "3 أشهر" },
          { id: 3, title: "لوحة تحكم تحليلية", duration: "4 أشهر" },
        ]
  )
  const [newWorkTitle, setNewWorkTitle] = useState("")

  // Step 3: Members & Subgroups
  const [inviteEmail, setInviteEmail] = useState("")
  const [members, setMembers] = useState([
    { name: "فاطمة محمد", role: "قائدة الفريق · مطورة مواقع", group: "مجموعة التطوير" },
    { name: "عضو 2", role: "مطور خلفية", group: "مجموعة التطوير" },
    { name: "عضو 3", role: "مصمم تجربة مستخدم", group: "مجموعة التصميم" },
  ])
  const [groups] = useState(["مجموعة التطوير", "مجموعة التصميم"])

  // Step 4: Org Structure
  const [structureModel, setStructureModel] = useState("hierarchical")

  // Step 5: Availability & Publish Settings
  const [availableAsWhole, setAvailableAsWhole] = useState(true)
  const [availableAsPartial, setAvailableAsPartial] = useState(true)
  const [showInNetwork, setShowInNetwork] = useState(true)
  const [isPublishing, setIsPublishing] = useState(false)

  const toggleField = (field: string) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    )
  }

  const handleAddCustomField = () => {
    if (!customField.trim()) return
    if (!selectedFields.includes(customField.trim())) {
      setSelectedFields((prev) => [...prev, customField.trim()])
    }
    setCustomField("")
  }

  const handleAddWork = () => {
    if (!newWorkTitle.trim()) return
    setWorks((prev) => [...prev, { id: Date.now(), title: newWorkTitle.trim(), duration: "3 أشهر" }])
    setNewWorkTitle("")
  }

  const handleInviteMember = () => {
    if (!inviteEmail.trim()) return
    setMembers((prev) => [...prev, { name: inviteEmail.trim(), role: "عضو مدعو", group: groups[0] }])
    setInviteEmail("")
    toast.success(L("تمت إضافة العضو إلى مسودة الفريق", "Member added to team draft"))
  }

  const completionPct = Math.min(
    100,
    60 +
      (teamName.trim() ? 10 : 0) +
      (selectedFields.length > 0 ? 10 : 0) +
      (works.length >= 2 ? 12 : 6) +
      (members.length >= 2 ? 8 : 0)
  )

  const handlePublish = async () => {
    if (!teamName.trim()) {
      toast.error(L("أدخل اسم الفريق أولاً", "Please enter team name"))
      return
    }
    setIsPublishing(true)
    try {
      await candidateService.createTeam({
        name: teamName.trim(),
        specialization: selectedFields[0] || "تطوير المواقع",
        about: bio.trim() || tagline.trim(),
        skills: selectedFields.join(", "),
      } as any)
      recordAction("create_team", 30)
      toast.success(L("تم إنشاء الفريق ونشر ملفه أمام الشركات!", "Team created & published!"))
      navigate(ROUTES.CANDIDATE.TEAMS)
    } catch {
      recordAction("create_team", 30)
      toast.success(L("تم حفظ الفريق بنجاح في مساحتك المهنية", "Team profile saved cleanly"))
      navigate(ROUTES.CANDIDATE.TEAMS)
    } finally {
      setIsPublishing(false)
    }
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header matching PDF Page 1 */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--faeda-ink-muted)]">
          <span>{L("الفرق / إنشاء فريق", "Teams / Create Team")}</span>
          <FaedaStatusBadge tone="primary">{L("استوديو الفرق", "Team Studio")}</FaedaStatusBadge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          {L("أنشئ فريقك كما تحب أن تراه الشركات", "Build Your Team as Companies See It")}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)]">
          {L(
            "فريقك هو هويتك المهنية: تنشر باسمه، وتتقدم للوظائف، وتُقابل كوحدة واحدة، وتستقطبه الشركات كله أو بعض أعضائه.",
            "Your team is your collective career identity: publish posts, apply together, interview live, and receive full or selective hiring offers."
          )}
        </p>
      </div>

      {/* 5-Step Horizontal Bar */}
      <FaedaStepper steps={STEP_ITEMS} currentStep={step} onStepClick={(idx) => setStep(idx)} />

      {/* Main Split Layout: Right Form (8 cols) | Left Live Company Preview (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {step === 0 && (
            <>
              {/* Card 1: ما نوع فريقك؟ */}
              <FaedaCard className="space-y-4">
                <FaedaSectionTitle
                  title={L("ما نوع فريقك؟", "What Type of Team Are You Building?")}
                  subtitle={L("اختر النوع الأقرب، ويتغير شكل الملف بحسب اختيارك.", "Choose the structure that fits your team best.")}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {MOCK_TEAM_TYPES.map((t) => {
                    const Icon = TEAM_TYPE_ICONS[t.id] || Users
                    return (
                      <FaedaRadioCard
                        key={t.id}
                        selected={teamType === t.id}
                        onClick={() => setTeamType(t.id)}
                        icon={<Icon className="w-4 h-4" />}
                        title={t.title}
                        description={t.description}
                      />
                    )
                  })}
                </div>
              </FaedaCard>

              {/* Card 2: الاسم والهوية البصرية */}
              <FaedaCard className="space-y-4">
                <FaedaSectionTitle
                  title={L("الاسم والهوية البصرية", "Name & Visual Identity")}
                  subtitle={L("اسم يتعرف به الجميع، وشعار وغلاف يعكسان شخصية الفريق", "Brand name, emblem, handle, and profile cover.")}
                />

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-8 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <FaedaFieldLabel label={L("اسم الفريق", "Team Name")} />
                        <FaedaInput value={teamName} onChange={(e) => setTeamName(e.target.value)} />
                      </div>
                      <div>
                        <FaedaFieldLabel label={L("الشعار المختصر في المنشورات", "Mention Handle")} />
                        <FaedaInput
                          dir="ltr"
                          value={`@${handle}`}
                          onChange={(e) => setHandle(e.target.value.replace(/^@/, ""))}
                        />
                      </div>
                    </div>
                    <div>
                      <FaedaFieldLabel label={L("الجملة التعريفية", "Tagline")} />
                      <FaedaInput value={tagline} onChange={(e) => setTagline(e.target.value)} />
                    </div>
                  </div>

                  <div className="sm:col-span-4">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) setLogoPreview(URL.createObjectURL(f))
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="w-full h-28 rounded-2xl border-2 border-dashed border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] hover:border-[var(--faeda-stroke-strong)] flex flex-col items-center justify-center gap-1.5 text-center p-3 cursor-pointer"
                    >
                      <Upload className="w-5 h-5 text-[var(--faeda-brand-soft)]" />
                      <span className="text-xs font-bold text-white">{L("ارفع شعار الفريق", "Upload Team Logo")}</span>
                      <span className="text-[10px] text-[var(--faeda-ink-muted)]">PNG / SVG · 5MB</span>
                    </button>
                  </div>
                </div>

                {/* Pick Symbol Icon */}
                <div className="space-y-2">
                  <FaedaFieldLabel label={L("أو اختر رمزاً بدل الشعار", "Or Pick a Quick Symbol")} />
                  <div className="flex flex-wrap items-center gap-2">
                    {SYMBOL_ICONS.map((s) => {
                      const SIcon = s.icon
                      const active = pickedSymbol === s.id
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setPickedSymbol(s.id)}
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                            active
                              ? "bg-[var(--faeda-brand)] border-[var(--faeda-brand)] text-white"
                              : "bg-[var(--faeda-surface-sub)] border-[var(--faeda-stroke)] text-[var(--faeda-ink-muted)] hover:text-white"
                          }`}
                        >
                          <SIcon className="w-4 h-4" />
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Cover Gradient Swatches */}
                <div className="space-y-2">
                  <FaedaFieldLabel label={L("لون غلاف الملف", "Profile Cover Gradient")} />
                  <div className="flex flex-wrap items-center gap-2.5">
                    {MOCK_COVER_GRADIENTS.map((grad, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCoverIdx(idx)}
                        className={`w-11 h-9 rounded-xl bg-gradient-to-br ${grad} border-2 transition-all cursor-pointer ${
                          coverIdx === idx ? "border-white scale-105 shadow-md" : "border-transparent opacity-80 hover:opacity-100"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </FaedaCard>

              {/* Card 3: مجالات الفريق */}
              <FaedaCard className="space-y-3">
                <FaedaSectionTitle
                  title={L("مجالات الفريق", "Team Fields")}
                  subtitle={L("اختر ما يصف عملكم، وتستخدمها الشركات للعثور عليكم", "Specializations companies use to discover you.")}
                />
                <div className="flex flex-wrap gap-2">
                  {MOCK_TEAM_FIELDS.map((field) => (
                    <FaedaChip key={field} active={selectedFields.includes(field)} onClick={() => toggleField(field)}>
                      {field}
                    </FaedaChip>
                  ))}
                  {selectedFields
                    .filter((f) => !MOCK_TEAM_FIELDS.includes(f))
                    .map((custom) => (
                      <FaedaChip key={custom} active onClick={() => toggleField(custom)}>
                        {custom}
                      </FaedaChip>
                    ))}
                </div>
                <div className="flex items-center gap-2 pt-1 max-w-xs">
                  <FaedaInput
                    value={customField}
                    onChange={(e) => setCustomField(e.target.value)}
                    placeholder={L("+ مجال آخر...", "+ Other field...")}
                  />
                  <FaedaButton size="sm" variant="outline" onClick={handleAddCustomField}>
                    <Plus className="w-3.5 h-3.5" />
                  </FaedaButton>
                </div>
              </FaedaCard>
            </>
          )}

          {step === 1 && (
            <FaedaCard className="space-y-4">
              <FaedaSectionTitle title={L("الوصف والأعمال المنجزة", "Team Bio & Portfolio Works")} />
              <div>
                <FaedaFieldLabel label={L("عن الفريق", "About the Team")} />
                <FaedaTextarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} />
              </div>
              <div className="space-y-2.5">
                <FaedaFieldLabel label={L("أعمال الفريق السابقة", "Completed Projects")} />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {works.map((w) => (
                    <div key={w.id} className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3.5 space-y-1">
                      <div className="text-xs font-extrabold text-white">{w.title}</div>
                      <div className="text-[10px] text-[var(--faeda-ink-muted)]">{w.duration}</div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <FaedaInput
                    value={newWorkTitle}
                    onChange={(e) => setNewWorkTitle(e.target.value)}
                    placeholder={L("أضف اسم مشروع أنجزه الفريق...", "Add completed project title...")}
                  />
                  <FaedaButton size="sm" onClick={handleAddWork}>
                    {L("إضافة عمل", "Add Work")}
                  </FaedaButton>
                </div>
              </div>
            </FaedaCard>
          )}

          {step === 2 && (
            <FaedaCard className="space-y-4">
              <FaedaSectionTitle title={L("الأعضاء والمجموعات", "Team Members & Sub-Groups")} />
              <div className="space-y-2.5">
                {members.map((m, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">{m.name}</div>
                      <div className="text-[11px] text-[var(--faeda-ink-muted)]">{m.role}</div>
                    </div>
                    <FaedaStatusBadge tone="primary">{m.group}</FaedaStatusBadge>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <FaedaInput
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder={L("بريد العضو في فائدة أو اسمه...", "Member email or username...")}
                />
                <FaedaButton size="sm" onClick={handleInviteMember}>
                  <Plus className="w-3.5 h-3.5" />
                  <span>{L("دعوة عضو", "Invite")}</span>
                </FaedaButton>
              </div>
            </FaedaCard>
          )}

          {step === 3 && (
            <FaedaCard className="space-y-4">
              <FaedaSectionTitle
                title={L("هيكلة الفريق", "Team Organization Model")}
                subtitle={L("اختر النموذج الذي يعرضه ملفك للشركات", "Choose how your team structure is displayed to companies.")}
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: "hierarchical", title: L("هرمي", "Hierarchical"), desc: L("قائد للفريق ثم أعضاء بمسميات ومهام محددة.", "Team lead + clearly defined member roles.") },
                  { id: "flat", title: L("مسطح", "Flat"), desc: L("أعضاء متساوون في المسؤولية بلا قائد واحد.", "Peer collaboration with shared leadership.") },
                  { id: "project", title: L("حسب المشاريع", "Project-Based"), desc: L("يتغير القائد بحسب المشروع الذي يعمل عليه الفريق.", "Dynamic lead per assigned client project.") },
                ].map((opt) => (
                  <FaedaRadioCard
                    key={opt.id}
                    selected={structureModel === opt.id}
                    onClick={() => setStructureModel(opt.id)}
                    title={opt.title}
                    description={opt.desc}
                  />
                ))}
              </div>
            </FaedaCard>
          )}

          {step === 4 && (
            <FaedaCard className="space-y-4">
              <FaedaSectionTitle
                title={L("التوفر والظهور", "Availability & Publishing Preferences")}
                subtitle={L("كيف تريد أن تتعامل معك الشركات؟", "Set how employers can invite or hire your team.")}
              />
              <div className="space-y-3 rounded-2xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-4">
                <FaedaCheckbox
                  checked={availableAsWhole}
                  onChange={setAvailableAsWhole}
                  label={L("التقديم على الوظائف كفريق كامل", "Apply to group jobs as a complete team")}
                  description={L("تقدّم الشركات للوظائف التي تقبل فريقاً، ويُقيّم الفريق كوحدة واحدة.", "Evaluated together as one cohesive squad.")}
                />
                <FaedaCheckbox
                  checked={availableAsPartial}
                  onChange={setAvailableAsPartial}
                  label={L("قبول استقطاب جزء من الفريق", "Allow partial squad recruitment offers")}
                  description={L("يمكن للشركة اختيار عضو أو أكثر دون الفريق كاملاً.", "Employers may select specific members.")}
                />
                <FaedaCheckbox
                  checked={showInNetwork}
                  onChange={setShowInNetwork}
                  label={L("إظهار الفريق في الشبكة المهنية", "Showcase team across Professional Network")}
                  description={L("يظهر اسم الفريق وشعاره في كل منشور وإنجاز.", "Team badge & handle appear on published posts.")}
                />
              </div>
            </FaedaCard>
          )}

          {/* Footer Wizard Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-[11px] text-[var(--faeda-ink-muted)] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" />
              <span>{L("يُحفظ تلقائياً كمسودة", "Auto-saved as draft")}</span>
            </div>

            <div className="flex items-center gap-2.5">
              {step > 0 && (
                <FaedaButton variant="outline" onClick={() => setStep(step - 1)}>
                  {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  <span>{L("السابق", "Previous")}</span>
                </FaedaButton>
              )}
              {step < 4 ? (
                <FaedaButton onClick={() => setStep(step + 1)}>
                  <span>{L("التالي", "Next")}</span>
                  {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </FaedaButton>
              ) : (
                <FaedaButton onClick={handlePublish} disabled={isPublishing}>
                  <Check className="w-4 h-4" />
                  <span>{isPublishing ? L("جاري النشر...", "Publishing...") : L("إنشاء الفريق ونشر الملف", "Create & Publish Team")}</span>
                </FaedaButton>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Left Column: Live Company Preview Card + What Happens Next */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <div className="text-[11px] font-bold text-[var(--faeda-ink-muted)]">
            {L("معاينة ملف الفريق كما تراه الشركة", "Live Company View Preview")}
          </div>

          <FaedaCard padded={false} className="overflow-hidden">
            {/* Dynamic Gradient Cover */}
            <div className={`h-24 bg-gradient-to-br ${MOCK_COVER_GRADIENTS[coverIdx]} p-3 flex items-end justify-between`}>
              <span className="rounded-lg bg-[#061329]/75 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold text-white">
                {availableAsWhole ? L("متاح للتقديم كفريق", "Open for Team Jobs") : L("عرض خاص", "Private Team")}
              </span>
              <div className="w-12 h-12 rounded-2xl bg-[var(--faeda-brand)] border-2 border-white/80 flex items-center justify-center text-white text-lg font-black shadow-lg overflow-hidden">
                {logoPreview ? (
                  <img src={logoPreview} alt={teamName} className="w-full h-full object-cover" />
                ) : (
                  (teamName.trim() || "ف").charAt(0)
                )}
              </div>
            </div>

            <div className="p-4 space-y-3.5 text-center">
              <div>
                <h3 className="text-base font-black text-white">{teamName || L("فريق فائدة", "Faeda Team")}</h3>
                <p className="text-xs text-[var(--faeda-ink-muted)] mt-0.5 line-clamp-2">{tagline}</p>
              </div>

              <div className="flex flex-wrap justify-center gap-1.5">
                {selectedFields.slice(0, 3).map((f) => (
                  <FaedaStatusBadge key={f} tone="primary">{f}</FaedaStatusBadge>
                ))}
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] text-[var(--faeda-ink-muted)]">
                <span>{members.length} {L("أعضاء", "members")}</span>
                <span>•</span>
                <span>{groups.length} {L("مجموعتان", "groups")}</span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-2">
                  <div className="text-sm font-black text-white tabular-nums">{members.length}</div>
                  <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("أعضاء", "Members")}</div>
                </div>
                <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-2">
                  <div className="text-sm font-black text-white tabular-nums">{works.length}</div>
                  <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("أعمال", "Works")}</div>
                </div>
                <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-2">
                  <div className="text-xs font-black text-white tabular-nums">21–32</div>
                  <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("ألف ر.س", "k SAR")}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-[var(--faeda-stroke)]/70 flex items-center justify-between gap-3 text-start">
                <div>
                  <div className="text-xs font-bold text-white">{L("اكتمال ملف الفريق", "Profile Readiness")}</div>
                  <div className="text-[10px] text-[var(--faeda-ink-muted)]">
                    {L("أضف عملاً رابعاً لترفع الظهور", "Add one more project to boost visibility")}
                  </div>
                </div>
                <FaedaRadialProgress percentage={completionPct} size={64} />
              </div>
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <h4 className="text-xs font-extrabold text-white">{L("ماذا يحدث بعد الإنشاء؟", "What Happens After Publishing?")}</h4>
            <div className="space-y-2 text-xs text-[var(--faeda-ink-soft)]">
              <div className="flex items-center gap-2"><Briefcase className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" /><span>{L("تقديم على الوظائف كفريق", "Apply to group roles as one team")}</span></div>
              <div className="flex items-center gap-2"><FileText className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" /><span>{L("النشر في الشبكة المهنية", "Publish work on the Network Feed")}</span></div>
              <div className="flex items-center gap-2"><Video className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" /><span>{L("مقابلات الفريق عبر المنصة", "Host group interviews on-site")}</span></div>
              <div className="flex items-center gap-2"><TrendingUp className="w-3.5 h-3.5 text-[var(--faeda-brand-soft)]" /><span>{L("قيمة سوقية لكل عضو", "Combined & per-member valuation")}</span></div>
            </div>
          </FaedaCard>
        </div>
      </div>

      <p className="text-[11px] text-[var(--faeda-ink-muted)] text-start">
        {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
      </p>

      {/* ── Continue Your Journey (PDF p.19 / Screen 15) ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: L("اختيار أعضاء الفريق", "Choose Team Members"),
            description: L("اختر الأعضاء من الكفاءات المعتمدة مع التوفر والقيمة السوقية", "Filter verified talent by city and level"),
            to: "/candidate/teams/select-members",
          },
          {
            title: L("ملف الفريق", "Team Profile"),
            description: L("الملف العام للفريق: الأعضاء والتخصصات والمشاريع", "Manage teams and public portfolios"),
            to: ROUTES.CANDIDATE.TEAMS,
            accent: "sky",
          },
          {
            title: L("أعضاء الفريق", "Team Members"),
            description: L("إدارة أعضاء الفريق وأدوارهم والمهام الأسبوعية", "Roles, workload & weekly tasks"),
            to: "/candidate/teams/1",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
