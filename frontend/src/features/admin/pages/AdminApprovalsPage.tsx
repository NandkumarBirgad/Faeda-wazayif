/**
 * features/admin/pages/AdminApprovalsPage.tsx
 *
 * Matches PDF Page 23 — "الصلاحيات والموافقات":
 * - Top Approvals & Permissions Header + Summary KPIs
 * - Tab Switcher: "مصفوفة الصلاحيات" (interactive RBAC table) | "مراجعة التعديلات (Diff قبل/بعد)" | "سجل التغييرات"
 * - Preserves full Maker-Checker 4-Eyes Approval Pipeline (Dept Review -> Super Admin -> Live Deploy)
 * - Uses unified Midnight Navy & Electric Cobalt design tokens (--faeda-*).
 */
import { useState, useEffect } from "react"
import { useTranslation } from "@/i18n"
import { apiClient } from "@/lib/api-client"
import { useSitePreviewStore } from "@/store/sitePreview.store"
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Sparkles,
  Building2,
  TrendingDown,
  TrendingUp,
  Tag,
  History,
  KeyRound,
  Save,
  Layers,
} from "lucide-react"
import {
  FaedaCard,
  FaedaSubCard,
  FaedaButton,
  FaedaStatusBadge,
  FaedaSectionTitle,
  FaedaTabs,
  FaedaTable,
  FaedaModal,
  FaedaTextarea,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface ApprovalRequest {
  id: string
  cmsId?: number
  request_type: "price_change" | "product_add" | "product_delete" | "marketing_budget" | "cms_content"
  title: string
  proposed_by: string
  department: string
  department_key: "finance" | "products" | "marketing" | "operations"
  old_value: string
  new_value: string
  delta_badge?: { label: string; type: "discount" | "increase" | "new" }
  reason: string
  status: "pending_review" | "dept_approved" | "approved" | "rejected"
  reviewer_name?: string
  reviewer_role?: string
  super_admin_name?: string
  date: string
}

const DEFAULT_REQUESTS: ApprovalRequest[] = [
  {
    id: "APR-2026-0042",
    request_type: "price_change",
    title: "تعديل تسعير باقة المنشآت الناشئة (Starter Plan)",
    proposed_by: "خالد السلمان",
    department: "المحاسبة والمالية",
    department_key: "finance",
    old_value: "499 ر.س / شهرياً",
    new_value: "399 ر.س / شهرياً",
    delta_badge: { label: "-20% خصم ترويجي", type: "discount" },
    reason: "مواءمة أسعار الربع الرابع لزيادة وتيرة استقطاب الشركات المحتضنة الناشئة وتسهيل انضمام رواد الأعمال الجدد.",
    status: "pending_review",
    date: "2026-12-20 09:30",
  },
  {
    id: "APR-2026-0041",
    request_type: "product_add",
    title: "إضافة خدمة جديدة: باقة التدقيق الأكاديمي لشهادات الخريجين",
    proposed_by: "سارة المنصور",
    department: "التسويق وتطوير الأعمال",
    department_key: "products",
    old_value: "خدمة غير متوفرة (جديد)",
    new_value: "باقة 150 ر.س لكل 10 شهادات موثقة",
    delta_badge: { label: "خدمة جديدة", type: "new" },
    reason: "طلب ملح من أكثر من 12 شركة شريكة للتأكد من مخرجات طلاب التدريب التعاوني المعتمدة من الجامعة.",
    status: "dept_approved",
    reviewer_name: "د. طارق العيسى",
    reviewer_role: "رئيس قسم تطوير الأعمال الأكاديمية",
    date: "2026-12-19 11:15",
  },
  {
    id: "APR-2026-0040",
    request_type: "marketing_budget",
    title: "اعتماد ميزانية الحملة الإعلانية للشركات الشريكة المستهدفة (30 شركة)",
    proposed_by: "منى الشمري",
    department: "التسويق والحملات الرقمية",
    department_key: "marketing",
    old_value: "10,000 ر.س",
    new_value: "15,000 ر.س",
    delta_badge: { label: "+5,000 ر.س توسعة", type: "increase" },
    reason: "توسيع النطاق الجغرافي للحملة الإعلانية ليشمل المنطقة الشرقية والرياض بالتعاون مع حاضنة منشآت.",
    status: "approved",
    reviewer_name: "فهد العتيبي",
    reviewer_role: "مدير التسويق والاتصال المؤسسي",
    super_admin_name: "المدير العام (Super Admin)",
    date: "2026-12-18 09:45",
  },
]

interface PermissionMatrixRow {
  moduleKey: string
  moduleAr: string
  moduleEn: string
  view: boolean
  edit: boolean
  approve: boolean
  exportData: boolean
  deleteItem: boolean
}

const INITIAL_MATRIX: Record<string, PermissionMatrixRow[]> = {
  "الإدارة العليا": [
    { moduleKey: "pages", moduleAr: "صفحات الموقع والمحتوى", moduleEn: "Website Pages & CMS", view: true, edit: true, approve: true, exportData: true, deleteItem: true },
    { moduleKey: "pricing", moduleAr: "الباقات والأسعار والقيود", moduleEn: "Plans, Pricing & Ledger", view: true, edit: true, approve: true, exportData: true, deleteItem: true },
    { moduleKey: "users", moduleAr: "الشركات والأفراد والجامعات", moduleEn: "Clients & Accounts", view: true, edit: true, approve: true, exportData: true, deleteItem: true },
    { moduleKey: "reports", moduleAr: "التقارير والخطط والاعتماد", moduleEn: "Reports & Plans", view: true, edit: true, approve: true, exportData: true, deleteItem: false },
  ],
  "قسم التسويق": [
    { moduleKey: "pages", moduleAr: "صفحات الموقع والمحتوى", moduleEn: "Website Pages & CMS", view: true, edit: true, approve: false, exportData: true, deleteItem: false },
    { moduleKey: "pricing", moduleAr: "الباقات والأسعار والقيود", moduleEn: "Plans, Pricing & Ledger", view: true, edit: false, approve: false, exportData: false, deleteItem: false },
    { moduleKey: "users", moduleAr: "الشركات والأفراد والجامعات", moduleEn: "Clients & Accounts", view: true, edit: false, approve: false, exportData: true, deleteItem: false },
    { moduleKey: "reports", moduleAr: "التقارير والخطط والاعتماد", moduleEn: "Reports & Plans", view: true, edit: true, approve: false, exportData: true, deleteItem: false },
  ],
  "المالية والمحاسبة": [
    { moduleKey: "pages", moduleAr: "صفحات الموقع والمحتوى", moduleEn: "Website Pages & CMS", view: true, edit: false, approve: false, exportData: false, deleteItem: false },
    { moduleKey: "pricing", moduleAr: "الباقات والأسعار والقيود", moduleEn: "Plans, Pricing & Ledger", view: true, edit: true, approve: true, exportData: true, deleteItem: false },
    { moduleKey: "users", moduleAr: "الشركات والأفراد والجامعات", moduleEn: "Clients & Accounts", view: true, edit: false, approve: false, exportData: true, deleteItem: false },
    { moduleKey: "reports", moduleAr: "التقارير والخطط والاعتماد", moduleEn: "Reports & Plans", view: true, edit: true, approve: true, exportData: true, deleteItem: false },
  ],
  "الموارد البشرية": [
    { moduleKey: "pages", moduleAr: "صفحات الموقع والمحتوى", moduleEn: "Website Pages & CMS", view: true, edit: false, approve: false, exportData: false, deleteItem: false },
    { moduleKey: "pricing", moduleAr: "الباقات والأسعار والقيود", moduleEn: "Plans, Pricing & Ledger", view: false, edit: false, approve: false, exportData: false, deleteItem: false },
    { moduleKey: "users", moduleAr: "الشركات والأفراد والجامعات", moduleEn: "Clients & Accounts", view: true, edit: true, approve: true, exportData: true, deleteItem: false },
    { moduleKey: "reports", moduleAr: "التقارير والخطط والاعتماد", moduleEn: "Reports & Plans", view: true, edit: true, approve: false, exportData: true, deleteItem: false },
  ],
}

export function AdminApprovalsPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [mainTab, setMainTab] = useState<"all" | "approvals" | "matrix" | "history">("all")
  const [selectedDeptRole, setSelectedDeptRole] = useState<string>("قسم التسويق")
  const [matrix, setMatrix] = useState<Record<string, PermissionMatrixRow[]>>(INITIAL_MATRIX)

  const [requests, setRequests] = useState<ApprovalRequest[]>(DEFAULT_REQUESTS)
  const [filter, setFilter] = useState<string>("all")
  const [rejectModalTarget, setRejectModalTarget] = useState<ApprovalRequest | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [changeLog, setChangeLog] = useState([
    { id: 1, actor: "الإدارة العليا", target: "قسم التسويق · تعديل الصفحات", action: "منح صلاحية تعديل محتوى المنصة", time: "اليوم · 09:20 ص", tone: "success" as const },
    { id: 2, actor: "د. طارق العيسى", target: "APR-2026-0041", action: "اعتماد المرحلة الأولى (رئيس القسم)", time: "أمس · 11:15 ص", tone: "primary" as const },
    { id: 3, actor: "خالد السلمان", target: "APR-2026-0042", action: "تقديم مقترح خفض تسعير الباقة بنسبة 20%", time: "أمس · 09:30 ص", tone: "warning" as const },
  ])

  useEffect(() => {
    let active = true
    apiClient
      .get<{ success: boolean; proposals: any[] }>("/api/v1/cms/proposals")
      .then((res) => {
        if (!active || !res.data?.success || !Array.isArray(res.data.proposals)) return
        const cmsRequests: ApprovalRequest[] = res.data.proposals.map((p) => ({
          id: p.code || `CMS-${p.id}`,
          cmsId: p.id,
          request_type: "cms_content",
          title: p.title || `تعديل صفحة ${p.page_key}`,
          proposed_by: p.proposed_by || "فريق التسويق",
          department: p.department || "التسويق والمحتوى",
          department_key: "marketing",
          old_value: p.old_text_ar || "—",
          new_value: p.new_text_ar || "—",
          delta_badge: { label: `صفحة: ${p.page_key}`, type: "new" },
          reason: p.reason || "تعديل من وضع معاينة الموقع",
          status:
            p.status === "approved"
              ? "approved"
              : p.status === "rejected"
                ? "rejected"
                : "dept_approved",
          reviewer_name: p.reviewed_by || undefined,
          date: p.created_at || "الآن",
        }))
        setRequests([...cmsRequests, ...DEFAULT_REQUESTS])
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const handleApprove = async (id: string) => {
    const target = requests.find((r) => r.id === id)
    if (target?.cmsId) {
      try {
        await apiClient.post(`/api/v1/cms/proposals/${target.cmsId}/decide`, {
          action: "approve",
          note: "تم الاعتماد والنشر من صفحة الصلاحيات والموافقات",
        })
        await useSitePreviewStore.getState().loadOverrides(true)
      } catch (err: any) {
        toast.error(err?.response?.data?.message || L("ليس لديك صلاحية الاعتماد النهائي", "Approval permission denied"))
        return
      }
    }
    setRequests((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          if (r.status === "pending_review" && !r.cmsId) {
            setChangeLog((logs) => [
              { id: Date.now(), actor: "رئيس القسم", target: r.id, action: "اعتماد مرحلة القسم (Checker 1)", time: L("الآن", "Just now"), tone: "primary" },
              ...logs,
            ])
            return { ...r, status: "dept_approved", reviewer_name: "د. خالد السليمان", reviewer_role: "رئيس القسم المعتمد" }
          }
          setChangeLog((logs) => [
            { id: Date.now(), actor: "المدير العام", target: r.id, action: "موافقة ونشر التعديل نهائياً", time: L("الآن", "Just now"), tone: "success" },
            ...logs,
          ])
          return { ...r, status: "approved", super_admin_name: "المدير العام (مصادقة نهائية)" }
        }
        return r
      })
    )
    toast.success(L("تم اعتماد التغيير ونشره في مسار الحوكمة!", "Change approved and published!"))
  }

  const handleRejectConfirm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!rejectModalTarget) return
    if (rejectModalTarget.cmsId) {
      try {
        await apiClient.post(`/api/v1/cms/proposals/${rejectModalTarget.cmsId}/decide`, {
          action: "reject",
          note: rejectReason,
        })
      } catch {
        // continue gracefully
      }
    }
    setRequests((prev) => prev.map((r) => (r.id === rejectModalTarget.id ? { ...r, status: "rejected" } : r)))
    setChangeLog((logs) => [
      { id: Date.now(), actor: "المدير العام", target: rejectModalTarget.id, action: `رفض مع التوضيح: ${rejectReason}`, time: L("الآن", "Just now"), tone: "warning" },
      ...logs,
    ])
    toast.error(L("تم رفض طلب التعديل وإرسال الملاحظات للمقدم.", "Change request rejected."))
    setRejectModalTarget(null)
    setRejectReason("")
  }

  const toggleMatrixCell = (moduleKey: string, field: "view" | "edit" | "approve" | "exportData" | "deleteItem") => {
    setMatrix((prev) => ({
      ...prev,
      [selectedDeptRole]: prev[selectedDeptRole].map((row) =>
        row.moduleKey === moduleKey ? { ...row, [field]: !row[field] } : row
      ),
    }))
  }

  const saveMatrix = () => {
    setChangeLog((logs) => [
      { id: Date.now(), actor: "الإدارة العليا", target: selectedDeptRole, action: "تحديث مصفوفة الصلاحيات", time: L("الآن", "Just now"), tone: "success" },
      ...logs,
    ])
    toast.success(L(`تم حفظ مصفوفة صلاحيات "${selectedDeptRole}" بنجاح`, `Saved RBAC matrix for "${selectedDeptRole}"`))
  }

  const filteredRequests = requests.filter((r) => {
    if (filter === "pending") return r.status === "pending_review" || r.status === "dept_approved"
    if (filter === "approved") return r.status === "approved"
    if (filter === "rejected") return r.status === "rejected"
    return true
  })

  const pendingCount = requests.filter((r) => r.status === "pending_review" || r.status === "dept_approved").length
  const approvedCount = requests.filter((r) => r.status === "approved").length

  return (
    <div className="space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <FaedaCard className="p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <FaedaStatusBadge tone="primary">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{L("حوكمة الصلاحيات · Maker-Checker", "RBAC Governance · Maker-Checker")}</span>
            </FaedaStatusBadge>
            <FaedaStatusBadge tone="neutral">
              <span>{L("مبدأ الأعين الأربعة", "4-Eyes Control")}</span>
            </FaedaStatusBadge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
            {L("الصلاحيات والموافقات", "Permissions & Approvals")}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)] leading-relaxed">
            {L(
              "تحكم كامل في مصفوفة صلاحيات الأقسام، ومراجعة الفروقات (قبل / بعد) قبل اعتماد ونشر أي تعديل.",
              "Granular department RBAC matrix paired with before/after diff review before publishing changes."
            )}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <FaedaSubCard className="text-center px-4 py-3">
            <div className="text-[11px] text-[var(--faeda-ink-muted)] font-bold">{L("الكل", "Total")}</div>
            <div className="text-xl font-black text-white tabular-nums">{requests.length}</div>
          </FaedaSubCard>
          <FaedaSubCard className="text-center px-4 py-3">
            <div className="text-[11px] text-[#8FB4FF] font-bold">{L("قيد الانتظار", "Pending")}</div>
            <div className="text-xl font-black text-white tabular-nums">{pendingCount}</div>
          </FaedaSubCard>
          <FaedaSubCard className="text-center px-4 py-3 border-[var(--faeda-brand)]/40 bg-[#102652]">
            <div className="text-[11px] text-emerald-300 font-bold">{L("معتمد", "Approved")}</div>
            <div className="text-xl font-black text-white tabular-nums">{approvedCount}</div>
          </FaedaSubCard>
        </div>
      </FaedaCard>

      {/* Main Tabs matching PDF Page 23 */}
      <FaedaTabs
        activeId={mainTab}
        onChange={(v) => setMainTab(v as "all" | "approvals" | "matrix" | "history")}
        tabs={[
          { id: "all", label: L("لوحة الحوكمة المتكاملة", "Full Governance View"), count: pendingCount, icon: <ShieldCheck className="w-3.5 h-3.5" /> },
          { id: "approvals", label: L("مراجعة التعديلات (قبل / بعد)", "Approvals & Diff Review"), count: pendingCount, icon: <Layers className="w-3.5 h-3.5" /> },
          { id: "matrix", label: L("مصفوفة الصلاحيات", "Permissions Matrix"), count: Object.keys(matrix).length, icon: <KeyRound className="w-3.5 h-3.5" /> },
          { id: "history", label: L("سجل التغييرات", "Change Log"), count: changeLog.length, icon: <History className="w-3.5 h-3.5" /> },
        ]}
      />

      {(mainTab === "all" || mainTab === "matrix") && (
        <FaedaCard className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <FaedaSectionTitle
              title={L("مصفوفة صلاحيات الأقسام", "Department Permissions Matrix")}
              subtitle={L("حدّد القسم واضبط صلاحيات العرض والتعديل والاعتماد والحذف", "Select department & toggle granular capabilities")}
            />
            <div className="flex flex-wrap items-center gap-2">
              {Object.keys(matrix).map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDeptRole(dept)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedDeptRole === dept
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {dept}
                </button>
              ))}
              <FaedaButton size="sm" onClick={saveMatrix}>
                <Save className="w-3.5 h-3.5" />
                <span>{L("حفظ الصلاحيات", "Save Matrix")}</span>
              </FaedaButton>
              <button
                type="button"
                onClick={() => toast.success(L("تم فتح إضافة قاعدة صلاحية جديدة", "New permission rule added to queue"))}
                className="px-3.5 py-2 rounded-xl bg-[#091936] border border-[#2F6BF0]/50 hover:bg-[#2F6BF0] text-xs font-bold text-[#8FB4FF] hover:text-white transition-all cursor-pointer"
              >
                {L("إضافة قاعدة", "Add Rule")}
              </button>
            </div>
          </div>

          <FaedaTable
            headers={[
              L("الوحدة / الصفحة", "Module"),
              L("عرض", "View"),
              L("تعديل", "Edit"),
              L("اعتماد", "Approve"),
              L("تصدير", "Export"),
              L("حذف", "Delete"),
            ]}
          >
            {matrix[selectedDeptRole].map((row) => (
              <tr key={row.moduleKey}>
                <td className="py-3 px-3 font-extrabold text-white">{language === "ar" ? row.moduleAr : row.moduleEn}</td>
                {(["view", "edit", "approve", "exportData", "deleteItem"] as const).map((field) => {
                  const allowed = row[field]
                  const isApproval = field === "approve" && allowed
                  const label = allowed
                    ? isApproval
                      ? L("بموافقة", "Approval")
                      : L("مباشر", "Direct")
                    : L("ممنوع", "Denied")
                  const cls = allowed
                    ? isApproval
                      ? "bg-[#2F6BF0]/20 text-[#8FB4FF] border-[#2F6BF0]/40"
                      : "bg-[#2F6BF0] text-white border-[#2F6BF0]"
                    : "bg-[#091936] text-[#7C95BC] border-[#1E3B75]"
                  return (
                    <td key={field} className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => toggleMatrixCell(row.moduleKey, field)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer hover:opacity-90 ${cls}`}
                      >
                        {label}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </FaedaTable>

          {/* PDF p.87 Permissions Legend Strip */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#1E3B75]/70 text-[11px] text-[#A9BCDC]">
            <span className="inline-flex items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-[#2F6BF0] text-white font-bold">{L("مباشر", "Direct")}</span>
              <span>{L("يُنفَّذ فوراً", "Executed immediately")}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[#8FB4FF] font-bold">{L("بموافقة", "Approval")}</span>
              <span>{L("يُنشر بعد موافقة المسؤول", "Published after manager approval")}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[#7C95BC] font-bold">{L("ممنوع", "Denied")}</span>
              <span>{L("صلاحية غير متاحة لهذا الدور", "Restricted for this role")}</span>
            </span>
          </div>
        </FaedaCard>
      )}

      {(mainTab === "all" || mainTab === "history") && (
        <FaedaCard className="space-y-4">
          <FaedaSectionTitle
            title={L("سجل التغييرات والاعتمادات", "Permissions & Approvals Audit Log")}
            subtitle={L("توثيق فوري لكل تعديل في الصلاحيات أو الأسعار", "Chronological governance trace")}
          />
          <div className="space-y-2.5">
            {changeLog.map((entry) => (
              <FaedaSubCard key={entry.id} className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-white">{entry.target}</span>
                    <FaedaStatusBadge tone={entry.tone}>{entry.actor}</FaedaStatusBadge>
                  </div>
                  <p className="text-xs text-[var(--faeda-ink-soft)]">{entry.action}</p>
                </div>
                <span className="text-[11px] text-[var(--faeda-ink-muted)] font-mono">{entry.time}</span>
              </FaedaSubCard>
            ))}
          </div>
        </FaedaCard>
      )}

      {(mainTab === "all" || mainTab === "approvals") && (
        /* Approvals & Diff Review Queue */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#091936] border border-[#1E3B75]">
              {[
                { id: "all", label: L("جميع الطلبات", "All") },
                { id: "pending", label: L("بانتظار الاعتماد", "Pending") },
                { id: "approved", label: L("المعتمدة", "Approved") },
                { id: "rejected", label: L("المرفوضة", "Rejected") },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    filter === tab.id ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs text-[var(--faeda-ink-muted)]">
              {L(`عرض ${filteredRequests.length} طلب تعديل`, `Showing ${filteredRequests.length} requests`)}
            </span>
          </div>

          <div className="space-y-4">
            {filteredRequests.map((req) => (
              <FaedaCard key={req.id} className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--faeda-stroke)] pb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#091936] border border-[#1E3B75] text-xs font-mono font-bold text-[#8FB4FF]">
                        {req.id}
                      </span>
                      <FaedaStatusBadge tone="primary">
                        <Building2 className="w-3 h-3" />
                        <span>{req.department}</span>
                      </FaedaStatusBadge>
                      {req.delta_badge && (
                        <FaedaStatusBadge tone={req.delta_badge.type === "discount" ? "success" : "warning"}>
                          <Tag className="w-3 h-3" />
                          <span>{req.delta_badge.label}</span>
                        </FaedaStatusBadge>
                      )}
                      <span className="text-[11px] text-[var(--faeda-ink-muted)]">{req.date}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-white">{req.title}</h3>
                    <p className="text-xs text-[var(--faeda-ink-muted)]">
                      {L("مقدم المقترح:", "Proposed by:")} <strong className="text-white">{req.proposed_by}</strong>
                    </p>
                  </div>

                  {req.status === "pending_review" && (
                    <FaedaStatusBadge tone="warning">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{L("المرحلة 1: فحص رئيس القسم", "Stage 1: Dept Review")}</span>
                    </FaedaStatusBadge>
                  )}
                  {req.status === "dept_approved" && (
                    <FaedaStatusBadge tone="primary">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{L("المرحلة 2: اعتماد الإدارة العليا", "Stage 2: Executive Approval")}</span>
                    </FaedaStatusBadge>
                  )}
                  {req.status === "approved" && (
                    <FaedaStatusBadge tone="success">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{L("موافق ومنشور", "Approved & Published")}</span>
                    </FaedaStatusBadge>
                  )}
                  {req.status === "rejected" && (
                    <FaedaStatusBadge tone="danger">
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{L("مرفوض", "Rejected")}</span>
                    </FaedaStatusBadge>
                  )}
                </div>

                {/* Before / After Diff Comparison */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <FaedaSubCard className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[var(--faeda-ink-muted)]">
                      <span>{L("قبل التعديل (الحالي)", "Before (Current)")}</span>
                      <TrendingDown className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-sm sm:text-base font-bold text-[var(--faeda-ink-soft)]">{req.old_value}</div>
                  </FaedaSubCard>
                  <FaedaSubCard className="space-y-1 border-[var(--faeda-brand)]/45 bg-[#102652]">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#8FB4FF]">
                      <span>{L("بعد التعديل (المقترح)", "After (Proposed)")}</span>
                      <TrendingUp className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-sm sm:text-base font-black text-white">{req.new_value}</div>
                  </FaedaSubCard>
                </div>

                <FaedaSubCard className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#8FB4FF]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{L("سبب التعديل والأثر المتوقع:", "Justification & Impact:")}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--faeda-ink-soft)] leading-relaxed">{req.reason}</p>
                </FaedaSubCard>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--faeda-stroke)]">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {req.reviewer_name && (
                      <FaedaStatusBadge tone="success">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{L("فحص القسم:", "Dept:")} {req.reviewer_name}</span>
                      </FaedaStatusBadge>
                    )}
                    {req.super_admin_name && (
                      <FaedaStatusBadge tone="primary">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{req.super_admin_name}</span>
                      </FaedaStatusBadge>
                    )}
                  </div>

                  {(req.status === "pending_review" || req.status === "dept_approved") && (
                    <div className="flex items-center gap-2">
                      <FaedaButton size="sm" variant="danger" onClick={() => setRejectModalTarget(req)}>
                        {L("رفض", "Reject")}
                      </FaedaButton>
                      <FaedaButton size="sm" onClick={() => handleApprove(req.id)}>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>
                          {req.status === "pending_review"
                            ? L("اعتماد رئيس القسم", "Approve Dept Review")
                            : L("موافقة ونشر", "Approve & Publish")}
                        </span>
                      </FaedaButton>
                    </div>
                  )}
                </div>
              </FaedaCard>
            ))}
          </div>
        </div>
      )}

      {/* Reject Modal */}
      <FaedaModal
        open={Boolean(rejectModalTarget)}
        onClose={() => setRejectModalTarget(null)}
        title={L("رفض طلب التعديل أو طلب توضيح", "Reject Change Request")}
      >
        <form onSubmit={handleRejectConfirm} className="space-y-4">
          <div className="flex items-center gap-2 text-rose-300 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{rejectModalTarget?.title}</span>
          </div>
          <FaedaTextarea
            rows={3}
            required
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder={L("اكتب سبب الرفض أو التعديلات المطلوبة...", "Enter rejection reason or clarification requested...")}
          />
          <div className="flex items-center justify-end gap-2">
            <FaedaButton variant="outline" size="sm" onClick={() => setRejectModalTarget(null)}>
              {L("إلغاء", "Cancel")}
            </FaedaButton>
            <FaedaButton variant="danger" size="sm" type="submit">
              {L("تأكيد الرفض", "Confirm Rejection")}
            </FaedaButton>
          </div>
        </form>
      </FaedaModal>
      <ContinueJourneyStrip
        items={[
          {
            title: "التقارير",
            description: "مراجعة واعتماد التقارير الشهرية",
            to: "/admin/reports",
            accent: "cobalt",
          },
          {
            title: "المهام والإدارات",
            description: "متابعة مهام الإدارات الداخلية",
            to: "/admin/tasks",
            accent: "sky",
          },
          {
            title: "الهيكل التنظيمي",
            description: "إدارة الهيكل التنظيمي والصلاحيات",
            to: "/org-chart",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
