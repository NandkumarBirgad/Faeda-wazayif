import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  FilePlus2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react"
import toast from "react-hot-toast"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface ExperienceEntry {
  id: string | number
  company?: string
  title?: string
  fromYear?: string | number
  toYear?: string | number
  type?: string
  projectName?: string
  impact?: string
}
import {
  CAREER_NEXT_ROLE_DEMO,
  CAREER_PATH_CHAIN_DEMO,
  CAREER_PATH_ROLES_DEMO,
  type CareerPathRoleItem,
} from "@/mocks/careerPathDemo"

const VERIFY_METHODS = [
  { key: "gosi", label: "التحقق عبر التأمينات الاجتماعية (GOSI)" },
  { key: "employer", label: "رسالة توثيق رسمية من جهة العمل" },
  { key: "contract", label: "رفع شهادة خبرة أو عقد عمل معتمد" },
]

export function CandidateExperiencePage() {
  const { language, isRTL } = useTranslation()
  const isAr = language === "ar"
  const fmt = (val: string | number) => (isAr ? toArabicIndicDigits(String(val)) : String(val))
  const useDemoMode =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("demo") === "1"

  const [realEntries, setRealEntries] = useState<ExperienceEntry[]>([])
  const [isLoadingReal, setIsLoadingReal] = useState(!useDemoMode)
  const [demoRoles, setDemoRoles] = useState<CareerPathRoleItem[]>(CAREER_PATH_ROLES_DEMO)

  // Add role form state
  const [title, setTitle] = useState("")
  const [company, setCompany] = useState("")
  const [cityAndType, setCityAndType] = useState("")
  const [fromYear, setFromYear] = useState("")
  const [toYear, setToYear] = useState("")
  const [description, setDescription] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Verification request state
  const [verifyTarget, setVerifyTarget] = useState<string | null>(null)
  const [verifyMethod, setVerifyMethod] = useState("employer")
  const [achievementRoleId, setAchievementRoleId] = useState<string | null>(null)
  const [achievementText, setAchievementText] = useState("")

  useEffect(() => {
    if (useDemoMode) {
      setIsLoadingReal(false)
      return
    }
    let mounted = true
    portalService
      .getExperience()
      .then((data) => {
        if (!mounted) return
        setRealEntries(Array.isArray(data) ? data : [])
      })
      .catch(() => {
        if (mounted) setRealEntries([])
      })
      .finally(() => {
        if (mounted) setIsLoadingReal(false)
      })
    return () => {
      mounted = false
    }
  }, [useDemoMode])

  const roles: CareerPathRoleItem[] = useMemo(() => {
    if (useDemoMode) return demoRoles
    return realEntries.map((e) => {
      const from = e.fromYear || "—"
      const to = e.toYear || "الآن"
      const fy = parseInt(String(from), 10)
      const ty = to === "الآن" || String(to).includes("حتى الآن") ? 2026 : parseInt(String(to), 10)
      const diff = !Number.isNaN(fy) && !Number.isNaN(ty) ? Math.max(0, ty - fy) : 0
      return {
        id: String(e.id),
        company: e.company || "جهة عمل",
        cityAndType: e.type === "coop" ? "تدريب تعاوني" : e.type === "freelance" ? "عمل حر" : "دوام كامل",
        title: e.title || "دور مهني",
        fromYear: fmt(from),
        toYear: to === "حتى الآن" ? "الآن" : fmt(to),
        durationLabel: diff === 0 ? "أقل من سنة" : diff === 1 ? "سنة" : diff === 2 ? "سنتان" : `${fmt(diff)} سنوات`,
        verificationStatus: "pending_employer",
        verificationLabel: "بانتظار التوثيق",
        description: e.impact || e.projectName || "خبرة مسجلة ضمن ملفك المهني.",
        impactMetric: e.projectName ? `المشروع: ${e.projectName}` : undefined,
        skills: e.type === "coop" ? ["تدريب تعاوني"] : [],
        proofsCount: 0,
      }
    })
  }, [useDemoMode, demoRoles, realEntries, isAr])

  // Group roles by employer preserving order
  const groupedCompanies = useMemo(() => {
    const map = new Map<string, CareerPathRoleItem[]>()
    for (const r of roles) {
      const existing = map.get(r.company) || []
      existing.push(r)
      map.set(r.company, existing)
    }
    return Array.from(map.entries()).map(([comp, items]) => ({ company: comp, items }))
  }, [roles])

  const chainNodes = useMemo(() => {
    if (useDemoMode) return CAREER_PATH_CHAIN_DEMO
    return [...roles]
      .reverse()
      .slice(0, 6)
      .map((r) => ({ id: r.id, year: r.fromYear, title: r.title }))
  }, [useDemoMode, roles])

  const kpis = useMemo(() => {
    if (useDemoMode) {
      return {
        years: fmt(8),
        promotions: fmt(2),
        verifiedText: `${fmt(3)} / ${fmt(5)}`,
        trustPct: `${fmt(68)}٪`,
      }
    }
    const yearsCount = realEntries.reduce((acc, e) => {
      const fy = parseInt(String(e.fromYear || ""), 10)
      const ty = !e.toYear || String(e.toYear).includes("الآن") ? 2026 : parseInt(String(e.toYear), 10)
      if (!Number.isNaN(fy) && !Number.isNaN(ty) && ty >= fy) return acc + (ty - fy)
      return acc
    }, 0)
    const promotionsCount = Math.max(0, roles.length - groupedCompanies.length)
    return {
      years: fmt(yearsCount),
      promotions: fmt(promotionsCount),
      verifiedText: `${fmt(0)} / ${fmt(roles.length)}`,
      trustPct: roles.length > 0 ? `${fmt(0)}٪` : `${fmt(0)}٪`,
    }
  }, [useDemoMode, realEntries, roles.length, groupedCompanies.length])

  const handleAddRole = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !company.trim()) {
      toast.error("يرجى إدخال المسمى الوظيفي وجهة العمل.")
      return
    }
    if (useDemoMode) {
      const next: CareerPathRoleItem = {
        id: `demo-${Date.now()}`,
        company: company.trim(),
        cityAndType: cityAndType.trim() || "الرياض · دوام كامل",
        title: title.trim(),
        fromYear: fmt(fromYear.trim() || "٢٠٢٦"),
        toYear: toYear.trim() ? fmt(toYear.trim()) : "الآن",
        durationLabel: "أقل من سنة",
        verificationStatus: "pending_employer",
        verificationLabel: "بانتظار جهة العمل",
        description: description.trim() || "مسؤوليات ومهام مضافة في العرض التجريبي.",
        skills: [],
        proofsCount: 0,
      }
      setDemoRoles((prev) => [next, ...prev])
      setTitle(""); setCompany(""); setCityAndType(""); setFromYear(""); setToYear(""); setDescription("")
      toast.success("تمت إضافة الدور إلى المعاينة التجريبية.")
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        title: title.trim(),
        company: company.trim(),
        fromYear: fromYear.trim() || String(new Date().getFullYear()),
        toYear: toYear.trim() || "الآن",
        type: (cityAndType.includes("تعاوني") ? "coop" : "job") as ExperienceEntry["type"],
        projectName: cityAndType.trim() || "",
        impact: description.trim() || "",
      }
      const created = await portalService.addExperience(payload)
      setRealEntries((prev) => [created || { id: `exp-${Date.now()}`, ...payload }, ...prev])
      setTitle(""); setCompany(""); setCityAndType(""); setFromYear(""); setToYear(""); setDescription("")
      toast.success("تم حفظ الدور المهني في حسابك.")
    } catch {
      toast.error("تعذر حفظ الخبرة الآن. يرجى التأكد من تسجيل الدخول والمحاولة مرة أخرى.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteRole = async (id: string) => {
    if (useDemoMode) {
      setDemoRoles((prev) => prev.filter((r) => r.id !== id))
      return
    }
    try {
      await portalService.deleteExperience(id)
      setRealEntries((prev) => prev.filter((e) => String(e.id) !== id))
      toast.success("تم حذف الدور.")
    } catch {
      toast.error("تعذر حذف السجل.")
    }
  }

  const inputCls = "w-full rounded-xl border border-[#1E3B75] bg-[#081530] px-3 py-2 text-xs text-white placeholder:text-[#6B86B8] focus:border-[#2F6BF0] focus:outline-none"

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header matching PDF p.27 */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-bold text-[#A9BCDC]">الملف المهني</p>
        <div className="flex items-center gap-2">
          <span className="w-1 h-6 rounded-full bg-[#2F6BF0]" />
          <h1 className="text-2xl sm:text-3xl font-black text-white">مساري المهني</h1>
        </div>
        <p className="text-xs sm:text-sm text-[#A9BCDC] max-w-2xl">
          خطوة بعد خطوة: من أول دور إلى الدور القادم، مع ترقياتك ومددك وإنجازاتك بأرقام وتوثيق كل دور من جهته.
        </p>
      </div>

      {/* 4 KPI Cards matching PDF p.27 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: "سنوات الخبرة", value: `${kpis.years} سنوات`, sub: "من أول دور حتى اليوم", icon: Clock },
          { label: "ترقيات", value: kpis.promotions, sub: "داخل نفس الجهة", icon: TrendingUp },
          { label: "أدوار موثقة", value: kpis.verifiedText, sub: "من جهة العمل أو رسمياً", icon: ShieldCheck },
          { label: "موثوقية المسار", value: kpis.trustPct, sub: "متوسط توثيق أدوارك", icon: Sparkles },
        ].map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#A9BCDC]">{card.label}</p>
                <p className="text-xl sm:text-2xl font-black text-white mt-0.5 tabular-nums">
                  {card.label === "أدوار موثقة" ? <span dir="ltr" className="inline-block">{card.value}</span> : card.value}
                </p>
                <p className="text-[10px] text-[#7C95BC] mt-0.5">{card.sub}</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </span>
            </div>
          )
        })}
      </div>

      {/* تسلسل مساري Chain matching PDF p.27 */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF]">
            <TrendingUp className="w-3.5 h-3.5" />
          </span>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-white">تسلسل مساري</h2>
            <p className="text-[11px] text-[#A9BCDC]">كل خطوة تقود إلى التالية.</p>
          </div>
        </div>

        {chainNodes.length === 0 ? (
          <p className="text-xs text-[#7C95BC] py-2">أضف أدوارك المهنية ليبنى تسلسل مسارك تلقائياً.</p>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {chainNodes.map((node, idx) => (
                <div key={node.id} className="flex items-center gap-2">
                  <div className="rounded-xl border border-[#244482] bg-[#091936] px-3.5 py-2.5 min-w-[140px]">
                    <p className="text-[10px] text-[#8FB4FF] font-bold">{node.year}</p>
                    <p className="text-xs font-extrabold text-white mt-0.5">{node.title}</p>
                  </div>
                  {idx < chainNodes.length - 1 && <ArrowLeft className="w-3.5 h-3.5 text-[#4C6599] shrink-0" />}
                </div>
              ))}
            </div>
            {useDemoMode && (
              <div className="flex justify-end">
                <div className="rounded-xl border border-dashed border-[#2F6BF0]/70 bg-[#091936]/70 px-4 py-2 text-center min-w-[155px]">
                  <p className="text-[10px] text-[#8FB4FF]">الخطوة التالية:</p>
                  <p className="text-xs font-extrabold text-white">{CAREER_NEXT_ROLE_DEMO.roleName}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 2-Column Body: Timeline (8 cols Right in RTL) + Next Role & Add Form (4 cols Left) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right (8/12): الخط الزمني التفصيلي */}
        <section className="lg:col-span-8 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-[#091936] border border-[#244482] flex items-center justify-center text-[#8FB4FF]">
              <Building2 className="w-3.5 h-3.5" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white">الخط الزمني التفصيلي</h2>
              <p className="text-[11px] text-[#A9BCDC]">من الأحدث إلى الأقدم، مجتمعاً بحسب الجهة.</p>
            </div>
          </div>

          {isLoadingReal ? (
            <div className="py-10 text-center text-xs text-[#A9BCDC]">جارٍ تحميل مسارك المهني...</div>
          ) : groupedCompanies.length === 0 ? (
            <div className="rounded-xl border border-[#1E3B75]/80 bg-[#091936]/70 p-8 text-center space-y-2">
              <p className="text-sm font-bold text-white">لا توجد خبرات مسجلة بعد</p>
              <p className="text-xs text-[#A9BCDC]">استخدم نموذج «إضافة دور» لإضافة أول محطة مهنية إلى حسابك.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedCompanies.map((group) => (
                <div key={group.company} className="rounded-2xl border border-[#1E3B75] bg-[#091936]/90 p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#1E3B75]/70">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-[#0B1E42] border border-[#244482] flex items-center justify-center text-[#8FB4FF]">
                        <Building2 className="w-4 h-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-white">{group.company}</h3>
                        <p className="text-[11px] text-[#A9BCDC]">{group.items[0]?.cityAndType}</p>
                      </div>
                    </div>
                    <div className="text-[11px] text-[#A9BCDC] text-end">
                      <p className="font-bold text-white tabular-nums">{group.items[group.items.length - 1]?.fromYear} – {group.items[0]?.toYear}</p>
                      <p>{group.items[0]?.durationLabel}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {group.items.map((role) => (
                      <div key={role.id} className="rounded-xl border border-[#1E3B75]/80 bg-[#0B1E42]/80 p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="space-y-1">
                            {role.isPromotion && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                ↑ ترقية داخل نفس الجهة
                              </span>
                            )}
                            <h4 className="text-sm font-extrabold text-white">{role.title}</h4>
                            <p className="text-[11px] text-[#A9BCDC] tabular-nums">{role.fromYear} – {role.toYear} · {role.durationLabel}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                              role.verificationStatus === "pending_employer"
                                ? "bg-amber-500/15 border border-amber-500/35 text-amber-300"
                                : "bg-emerald-500/15 border border-emerald-500/35 text-emerald-300"
                            }`}>
                              {role.verificationLabel}
                            </span>
                            <button type="button" onClick={() => handleDeleteRole(role.id)} className="text-[#7C95BC] hover:text-rose-300 p-1 cursor-pointer" aria-label="حذف الدور">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-[#D7E3F8] leading-relaxed">{role.description}</p>

                        {role.impactMetric && (
                          <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#244482] bg-[#091936] px-3 py-1 text-[11px] font-bold text-[#8FB4FF]">
                            <TrendingUp className="w-3 h-3" />
                            <span>{role.impactMetric}</span>
                          </div>
                        )}

                        {role.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {role.skills.map((sk) => (
                              <span key={sk} className="rounded-md border border-[#1E3B75] bg-[#091936] px-2.5 py-0.5 text-[10px] text-[#D7E3F8]">{sk}</span>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-[11px] text-[#A9BCDC]">الشواهد: {fmt(role.proofsCount)}</span>
                          <button
                            type="button"
                            onClick={() => setVerifyTarget(role.title)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-2.5 py-1 text-[10px] font-bold text-white cursor-pointer"
                          >
                            <ShieldCheck className="w-3 h-3 text-[#8FB4FF]" />
                            <span>+ طلب توثيق</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAchievementRoleId(achievementRoleId === role.id ? null : role.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-2.5 py-1 text-[10px] font-bold text-white cursor-pointer"
                          >
                            <FilePlus2 className="w-3 h-3 text-[#8FB4FF]" />
                            <span>+ إضافة إنجاز</span>
                          </button>
                        </div>

                        {achievementRoleId === role.id && (
                          <div className="flex items-center gap-2 pt-1">
                            <input
                              value={achievementText}
                              onChange={(e) => setAchievementText(e.target.value)}
                              placeholder="اكتب الإنجاز مع رقم قابل للقياس..."
                              className={inputCls}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!achievementText.trim()) return
                                if (useDemoMode) {
                                  setDemoRoles((prev) => prev.map((r) => r.id === role.id ? { ...r, impactMetric: achievementText.trim(), proofsCount: r.proofsCount + 1 } : r))
                                }
                                setAchievementText("")
                                setAchievementRoleId(null)
                                toast.success(useDemoMode ? "تمت إضافة الإنجاز للعرض." : "احفظ الإنجاز عبر تحديث بيانات الدور.")
                              }}
                              className="rounded-xl bg-[#2F6BF0] px-3 py-2 text-[11px] font-bold text-white shrink-0 cursor-pointer"
                            >
                              حفظ
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Left (4/12): Next Role + Verification Request + Add Role */}
        <div className="lg:col-span-4 space-y-4">
          {/* الدور التالي في مسارك */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3.5">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-white">الدور التالي في مسارك</h3>
              <p className="text-[11px] text-[#A9BCDC]">مبني على أدوارك وطلب السوق (بيانات توضيحية).</p>
            </div>
            <div className="space-y-1.5">
              <p className="text-xs text-[#D7E3F8]">جاهزيتك لدور «{CAREER_NEXT_ROLE_DEMO.roleName}»</p>
              <div className="h-2 rounded-full bg-[#091936] overflow-hidden">
                <div className="h-full rounded-full bg-[#2F6BF0]" style={{ width: `${CAREER_NEXT_ROLE_DEMO.readinessPct}%` }} />
              </div>
            </div>
            <div className="space-y-2">
              {CAREER_NEXT_ROLE_DEMO.requirements.map((req) => (
                <div key={req.label} className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-bold text-white">
                    <CheckCircle2 className={`w-3.5 h-3.5 ${req.available ? "text-emerald-400" : "text-[#4C6599]"}`} />
                    <span>{req.label}</span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${req.available ? "bg-emerald-500/15 text-emerald-300" : "bg-[#132B59] text-[#A9BCDC]"}`}>
                    {req.status}
                  </span>
                </div>
              ))}
            </div>
            <Link to="/candidate/opportunities" className="block w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-center text-xs font-bold text-white">
              وظائف تناسب الخطوة التالية
            </Link>
          </section>

          {/* طلب التوثيق */}
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#8FB4FF]" />
              <span>طلب التوثيق</span>
            </h3>
            {verifyTarget ? (
              <div className="space-y-2.5">
                <p className="text-xs text-[#D7E3F8]">اختر طريقة التوثيق لخبرة: <span className="font-bold text-white">{verifyTarget}</span></p>
                {VERIFY_METHODS.map((m) => (
                  <label key={m.key} className="flex items-center gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-[11px] text-white cursor-pointer">
                    <input type="radio" name="verify-method" checked={verifyMethod === m.key} onChange={() => setVerifyMethod(m.key)} className="accent-[#2F6BF0]" />
                    <span>{m.label}</span>
                  </label>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    toast.success("تم تسجيل طلب التوثيق في مركز التوثيق.")
                    setVerifyTarget(null)
                  }}
                  className="w-full rounded-xl bg-[#2F6BF0] py-2 text-xs font-bold text-white cursor-pointer"
                >
                  إرسال طلب التوثيق
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-[#A9BCDC]">اضغط «+ طلب توثيق» على أي خبرة لاختيار طريقة التوثيق.</p>
            )}
          </section>

          {/* إضافة دور */}
          <form onSubmit={handleAddRole} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/95 p-5 space-y-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#8FB4FF]" />
                <span>إضافة دور</span>
              </h3>
              <p className="text-[11px] text-[#A9BCDC]">إذا كانت الجهة موجودة أُضيف الدور إلى مسارها كترقية.</p>
            </div>
            <div className="space-y-2.5 text-xs">
              <div><label className="block text-[11px] text-[#A9BCDC] mb-1">المسمى الوظيفي</label><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: محلل أنظمة" className={inputCls} /></div>
              <div><label className="block text-[11px] text-[#A9BCDC] mb-1">جهة العمل</label><input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="شركة — نموذج ٤" className={inputCls} /></div>
              <div><label className="block text-[11px] text-[#A9BCDC] mb-1">الدولة والمدينة</label><input value={cityAndType} onChange={(e) => setCityAndType(e.target.value)} placeholder="مثال: ألمانيا · برلين" className={inputCls} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="block text-[11px] text-[#A9BCDC] mb-1">من سنة</label><input value={fromYear} onChange={(e) => setFromYear(e.target.value)} placeholder="٢٠٢٠" className={inputCls} /></div>
                <div><label className="block text-[11px] text-[#A9BCDC] mb-1">إلى سنة (أو «الآن»)</label><input value={toYear} onChange={(e) => setToYear(e.target.value)} placeholder="الآن" className={inputCls} /></div>
              </div>
              <div><label className="block text-[11px] text-[#A9BCDC] mb-1">وصف مختصر لمهامك</label><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="اكتب ما كنت مسؤولاً عنه" className={inputCls} /></div>
            </div>
            <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] py-2.5 text-xs font-bold text-white cursor-pointer disabled:opacity-60">
              {isSubmitting ? "جارٍ الحفظ..." : "+ إضافة الدور"}
            </button>
          </form>
        </div>
      </div>

      <p className="text-[11px] text-[#A9BCDC]">
        {useDemoMode ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط." : "الخبرات والأدوار مباشرة من سجل حسابك في قاعدة البيانات."}
      </p>

      <ContinueJourneyStrip
        items={[
          { title: "القيمة السوقية", description: "حاسبة مبنية على الإثباتات: المؤهل والتدرج الوظيفي والمشاريع", to: "/candidate/market-value" },
          { title: "الباقات والدفع", description: "ثلاث باقات وطرق دفع وملخص الطلب", to: "/plans", accent: "sky" },
          { title: "مركز التوثيق", description: "توثيق الخبرات والمؤهلات والشهادات الدولية", to: "/verification", accent: "emerald" },
        ]}
      />
    </div>
  )
}
