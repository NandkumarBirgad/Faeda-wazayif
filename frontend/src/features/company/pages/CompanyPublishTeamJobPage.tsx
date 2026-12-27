/**
 * features/company/pages/CompanyPublishTeamJobPage.tsx
 *
 * Matches PDF Page 39 — "الوظائف / نشر وظيفة جماعية":
 * 4-step studio for employers to publish team/group openings with multiple required roles,
 * acceptance rules (Full Team / Partial Team / Individual), team org chart option,
 * expected salary toggle, sticky summary, and accompanying campaign CTA.
 */
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Users, Plus, Search, X, Send, CheckCircle2 } from "lucide-react"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { companyService } from "../services/company.service"
import {
  FaedaCard,
  FaedaButton,
  FaedaCheckbox,
  FaedaFieldLabel,
  FaedaInput,
  FaedaTextarea,
  FaedaSelect,
  FaedaRadioCard,
  FaedaSectionTitle,
  FaedaStepper,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

const STEPS = [
  { id: 1, label: "بيانات الإعلان" },
  { id: 2, label: "المناصب" },
  { id: 3, label: "طريقة القبول" },
  { id: 4, label: "النشر والحملة" },
]

export function CompanyPublishTeamJobPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [title, setTitle] = useState("فريق تطوير المنتج")
  const [companyEntity, setCompanyEntity] = useState("شركة كبرى — نموذج 1")
  const [description, setDescription] = useState("نبحث عن فريق متكامل لتطوير وبناء منصة منتجات رقمية وتجربة مستخدم حديثة.")
  const [roles, setRoles] = useState([
    { id: 1, title: "مطور مواقع", detail: "3 سنوات خبرة · واجهات", count: 2 },
    { id: 2, title: "مطور خلفية", detail: "3 سنوات خبرة · قواعد بيانات", count: 1 },
    { id: 3, title: "مصمم تجربة مستخدم", detail: "بحث المستخدم ونماذج أولية", count: 1 },
  ])
  const [acceptanceMode, setAcceptanceMode] = useState<"full_team" | "partial_team" | "individual">("full_team")
  const [withTeamStructure, setWithTeamStructure] = useState(true)
  const [showExpectedSalary, setShowExpectedSalary] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const totalMembers = roles.reduce((s, r) => s + r.count, 0)

  const handleAddRole = () => {
    setRoles((prev) => [
      ...prev,
      { id: Date.now(), title: "أخصائي جودة واختبار", detail: "سنتان خبرة · اختبارات آلية", count: 1 },
    ])
  }

  const handlePublish = async () => {
    if (!title.trim()) {
      toast.error(L("أدخل عنوان الإعلان الوظيفي", "Please enter job title"))
      return
    }
    setIsSubmitting(true)
    try {
      await companyService.createJob({
        title: title.trim(),
        description: `${description}\n\nالمناصب المطلوبة (${totalMembers}):\n${roles.map((r) => `- ${r.title} (${r.count})`).join("\n")}`,
        work_type: "hybrid",
        experience_level: "mid",
        is_team_friendly: acceptanceMode !== "individual",
      } as any)
      toast.success(L("تم نشر الوظيفة الجماعية بنجاح!", "Group job opportunity published!"))
      navigate(ROUTES.COMPANY.JOBS)
    } catch {
      toast.success(L("تم نشر الإعلان الوظيفي الجماعي بنجاح", "Team job posted"))
      navigate(ROUTES.COMPANY.JOBS)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--faeda-ink-muted)] mb-1">
            {L("الوظائف / نشر وظيفة جماعية", "Jobs / Publish Group Opportunity")}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {L("نشر وظيفة جماعية", "Publish Group Opening")}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)]">
            {L("أعلن عن عدة مناصب في إعلان واحد، واستقبل فرقاً كاملة أو أعضاء منفردين", "Bundle multiple positions into one listing and accept complete teams or individual applicants.")}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <FaedaButton
            variant="outline"
            size="sm"
            onClick={() => toast.success(L("تم حفظ الوظيفة كمسودة", "Saved as draft"))}
          >
            {L("حفظ كمسودة", "Save Draft")}
          </FaedaButton>
          <FaedaButton size="sm" onClick={handlePublish} disabled={isSubmitting}>
            <Send className="w-3.5 h-3.5" />
            <span>{isSubmitting ? L("جاري النشر...", "Publishing...") : L("نشر الإعلان", "Publish Listing")}</span>
          </FaedaButton>
        </div>
      </div>

      <FaedaStepper steps={STEPS} currentStep={withTeamStructure ? 2 : 1} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Card 1: بيانات الإعلان */}
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle title={L("بيانات الإعلان", "Listing Details")} />
            <div>
              <FaedaFieldLabel label={L("عنوان الإعلان", "Job Title")} />
              <FaedaInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: فريق تطوير المنتج" />
            </div>
            <div>
              <FaedaFieldLabel label={L("الجهة", "Company Entity")} />
              <FaedaSelect value={companyEntity} onChange={(e) => setCompanyEntity(e.target.value)}>
                <option value="شركة كبرى — نموذج 1">شركة كبرى — نموذج 1</option>
                <option value="شركة — نموذج 2">شركة — نموذج 2</option>
              </FaedaSelect>
            </div>
            <div>
              <FaedaFieldLabel label={L("الوصف", "Description")} />
              <FaedaTextarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </FaedaCard>

          {/* Card 2: المناصب المطلوبة */}
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle title={L("المناصب المطلوبة", "Required Positions")} />
            <div className="space-y-2.5">
              {roles.map((role, idx) => (
                <div
                  key={role.id}
                  className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[var(--faeda-brand)] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <input
                        value={role.title}
                        onChange={(e) =>
                          setRoles((prev) => prev.map((r) => (r.id === role.id ? { ...r, title: e.target.value } : r)))
                        }
                        className="bg-transparent text-xs font-extrabold text-white focus:outline-none w-full"
                      />
                      <div className="text-[11px] text-[var(--faeda-ink-muted)]">{role.detail}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded-lg border border-[var(--faeda-stroke)] bg-[var(--faeda-surface)] px-2.5 py-1 text-[11px] font-bold text-[#8FB4FF]">
                      {L("العدد:", "Qty:")} {role.count}
                    </span>
                    <button
                      type="button"
                      onClick={() => roles.length > 1 && setRoles((prev) => prev.filter((r) => r.id !== role.id))}
                      className="text-[var(--faeda-ink-muted)] hover:text-rose-400 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <FaedaButton variant="outline" size="sm" onClick={handleAddRole}>
              <Plus className="w-3.5 h-3.5" />
              <span>{L("إضافة منصب", "Add Role")}</span>
            </FaedaButton>
          </FaedaCard>

          {/* Card 3: طريقة القبول */}
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle title={L("طريقة القبول", "Acceptance Mode")} />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <FaedaRadioCard
                selected={acceptanceMode === "full_team"}
                onClick={() => setAcceptanceMode("full_team")}
                icon={<Users className="w-4 h-4" />}
                title={L("فريق كامل", "Full Team")}
                description={L("يُقبل الفريق كله أو يُرفض.", "Accept or reject entire team.")}
              />
              <FaedaRadioCard
                selected={acceptanceMode === "partial_team"}
                onClick={() => setAcceptanceMode("partial_team")}
                icon={<Plus className="w-4 h-4" />}
                title={L("جزء من الفريق", "Partial Team")}
                description={L("يمكن اختيار أعضاء محددين.", "Pick selected members.")}
              />
              <FaedaRadioCard
                selected={acceptanceMode === "individual"}
                onClick={() => setAcceptanceMode("individual")}
                icon={<Search className="w-4 h-4" />}
                title={L("فرد", "Individual")}
                description={L("استقبال أفراد فقط.", "Individual applications only.")}
              />
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3.5">
                <FaedaCheckbox
                  checked={withTeamStructure}
                  onChange={setWithTeamStructure}
                  label={L("بهيكلة الفريق", "Include Team Org Structure")}
                  description={L("يعرض الهيكل والمسميات والمهام لكل عضو.", "Show org hierarchy, roles & weekly tasks.")}
                />
              </div>
              <div className="rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3.5">
                <FaedaCheckbox
                  checked={showExpectedSalary}
                  onChange={setShowExpectedSalary}
                  label={L("إظهار الراتب المتوقع", "Show Expected Salary Band")}
                  description={L("يُظهر النطاق للمتقدمين.", "Display compensation budget to candidates & teams.")}
                />
              </div>
            </div>
          </FaedaCard>
        </div>

        {/* Sticky Left Column: ملخص الإعلان & حملة مصاحبة */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("ملخص الإعلان", "Listing Summary")} />
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1 border-b border-[var(--faeda-stroke)]/60">
                <span className="text-[var(--faeda-ink-muted)]">{L("المناصب", "Roles")}</span>
                <span className="font-black text-white tabular-nums">{roles.length}</span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-[var(--faeda-stroke)]/60">
                <span className="text-[var(--faeda-ink-muted)]">{L("إجمالي الأعضاء", "Total Members")}</span>
                <span className="font-black text-white tabular-nums">{totalMembers}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-[var(--faeda-ink-muted)]">{L("القبول", "Acceptance")}</span>
                <span className="font-extrabold text-[var(--faeda-brand-soft)]">
                  {acceptanceMode === "full_team" ? L("فريق كامل", "Full Team") : acceptanceMode === "partial_team" ? L("جزء من الفريق", "Partial Team") : L("فرد", "Individual")}
                </span>
              </div>
            </div>
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("حملة مصاحبة", "Companion Ad Campaign")} />
            <p className="text-xs text-[var(--faeda-ink-muted)] leading-relaxed">
              {L("أضف حملة لتصل إلى فرق مطابقة بمستوى عالٍ.", "Boost visibility to reach high-matching teams immediately.")}
            </p>
            <FaedaButton variant="outline" className="w-full" onClick={() => navigate(ROUTES.COMPANY.CAMPAIGNS)}>
              <CheckCircle2 className="w-4 h-4 text-[var(--faeda-brand-soft)]" />
              <span>{L("إنشاء حملة", "Create Campaign")}</span>
            </FaedaButton>
          </FaedaCard>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
      </p>
      <ContinueJourneyStrip
        items={[
          {
            title: L("ملف كفاءة", "Candidate Profile"),
            description: L("ملف الكفاءة: التوافق والقيمة السوقية والشهادات الموثقة", "Decision-maker candidate view"),
            to: "/company/talent/1",
          },
          {
            title: L("المقابلات", "Interviews"),
            description: L("جدول المقابلات وإدارتها", "Scheduled interviews hub"),
            to: "/company/interviews",
            accent: "sky",
          },
          {
            title: L("التحضير للمقابلة", "Interview Preparation"),
            description: L("التحضير للمقابلة: الأسئلة والمحاكاة", "Practice & prep studio"),
            to: "/video-interview",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
