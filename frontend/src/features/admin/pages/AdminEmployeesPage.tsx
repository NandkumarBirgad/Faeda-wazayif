/**
 * features/admin/pages/AdminEmployeesPage.tsx
 *
 * Super Admin Employee Hierarchy & Granular Permissions Management Console.
 * Allows the Super Admin to create staff accounts, define organizational roles,
 * customize module permissions, and toggle active status.
 */
import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useTranslation } from "@/i18n"
import { adminService } from "../services/admin.service"
import type { AdminEmployeeItem } from "../types/admin.types"
import {
  ShieldCheck,
  UserPlus,
  Users,
  Lock,
  Trash2,
  CheckCircle2,
  Ban,
  Loader2,
  X,
  Sliders,
  Network,
  Eye,
  EyeOff,
  Copy,
  Check,
} from "lucide-react"
import toast from "react-hot-toast"
import { OrgChartModelsPanel } from "../components/OrgChartModelsPanel"
import { AdminHrKanbanPanel } from "../components/AdminHrKanbanPanel"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

const PERMISSION_LABELS: Record<string, { ar: string; en: string }> = {
  dashboard: { ar: "لوحة التحكم والتحليلات", en: "Dashboard & Analytics" },
  users: { ar: "عرض المستخدمين", en: "View Users" },
  "users.crud": { ar: "إضافة وحذف المستخدمين", en: "Create/Delete Users" },
  "users.actions": { ar: "تفعيل/إيقاف الحسابات", en: "Activate/Suspend Users" },
  companies: { ar: "عرض الشركات", en: "View Companies" },
  "companies.verify": { ar: "توثيق الشركات", en: "Verify Companies" },
  teams: { ar: "عرض الفرق", en: "View Teams" },
  "teams.crud": { ar: "تعديل وحذف الفرق", en: "Edit/Delete Teams" },
  jobs: { ar: "عرض الوظائف", en: "View Jobs" },
  "jobs.crud": { ar: "نشر وحذف الوظائف", en: "Moderate/Delete Jobs" },
  reports: { ar: "عرض البلاغات", en: "View Reports" },
  "reports.resolve": { ar: "إغلاق البلاغات", en: "Resolve Reports" },
  audit_logs: { ar: "سجل التدقيق الأمني", en: "Audit Trail" },
  billing: { ar: "عرض المدفوعات والفواتير", en: "View Billing & Payers" },
  "billing.crud": { ar: "تعديل الخطط والأسعار", en: "Edit Plans & Pricing" },
  marketing: { ar: "عرض التسويق والمحتوى", en: "View Marketing CMS" },
  "marketing.crud": { ar: "إضافة وحذف المحتوى والتصاميم", en: "Add/Delete Content & Designs" },
  approvals: { ar: "عرض الاعتمادات", en: "View Approvals" },
  "approvals.approve": { ar: "اعتماد نهائي (Super Admin)", en: "Final Approval Power" },
  settings: { ar: "إعدادات المنصة", en: "Platform Settings" },
  "settings.admins": { ar: "إدارة الموظفين والصلاحيات", en: "Manage Employees & RBAC" },
}

export function AdminEmployeesPage() {
  const { language, isRTL } = useTranslation()
  const [searchParams] = useSearchParams()
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const queryClient = useQueryClient()

  const [viewMode, setViewMode] = useState<"hr" | "org" | "rbac">(
    searchParams.get("tab") === "org" ? "org" : searchParams.get("tab") === "rbac" ? "rbac" : "hr"
  )
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [editingEmp, setEditingEmp] = useState<AdminEmployeeItem | null>(null)
  const [selectedPerms, setSelectedPerms] = useState<string[]>([])
  const [selectedRole, setSelectedRole] = useState<string>("support_moderator")

  const [newForm, setNewForm] = useState({
    username: "",
    email: "",
    password: "",
    role: "marketing_admin",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showCreatedPassword, setShowCreatedPassword] = useState(true)
  const [copiedCreds, setCopiedCreds] = useState(false)
  const [createdAccount, setCreatedAccount] = useState<{
    username: string
    email: string
    password: string
    role: string
  } | null>(null)

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "employees"],
    queryFn: () => adminService.getEmployees(),
  })

  const createMutation = useMutation({
    mutationFn: (payload: typeof newForm) => adminService.createEmployee(payload),
    onSuccess: (res, variables) => {
      toast.success(res.message || L("تم إضافة الموظف بنجاح", "Employee added successfully"))
      queryClient.invalidateQueries({ queryKey: ["admin", "employees"] })
      setIsAddOpen(false)
      setCreatedAccount({
        username: variables.username,
        email: variables.email,
        password: variables.password,
        role: variables.role,
      })
      setShowCreatedPassword(true)
      setCopiedCreds(false)
      setNewForm({ username: "", email: "", password: "", role: "marketing_admin" })
      setShowPassword(false)
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || L("تعذر إنشاء الموظف", "Failed to add employee"))
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: { role?: string; is_active?: boolean; permissions?: string[] | null } }) =>
      adminService.updateEmployee(id, payload),
    onSuccess: (res) => {
      toast.success(res.message || L("تم تحديث الصلاحيات", "Permissions updated"))
      queryClient.invalidateQueries({ queryKey: ["admin", "employees"] })
      setEditingEmp(null)
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || L("تعذر التحديث", "Failed to update employee"))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminService.deleteEmployee(id),
    onSuccess: () => {
      toast.success(L("تم حذف الموظف بنجاح", "Employee deleted"))
      queryClient.invalidateQueries({ queryKey: ["admin", "employees"] })
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || L("تعذر حذف الموظف", "Failed to delete employee"))
    },
  })

  const openPermissionsEditor = (emp: AdminEmployeeItem) => {
    setEditingEmp(emp)
    setSelectedRole(emp.role)
    setSelectedPerms(emp.permissions || [])
  }

  const togglePerm = (perm: string) => {
    setSelectedPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    )
  }

  return (
    <div className="space-y-8 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 sm:p-8 shadow-xl">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-[#2F6BF0]" />
            <span>{L("الحوكمة الكاملة للمدير العام", "Super Admin Governance & Org Structure")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
            {L("الهيكل التنظيمي والصلاحيات", "Organizational Structure & RBAC Permissions")}
          </h1>
          <p className="text-xs text-[#A9BCDC] max-w-2xl">
            {L(
              "نماذج هيكلة متعددة لوظائف فائدة (هرمي، مسطح، مصفوفي، حسب المشاريع) مع التحكم الدقيق في صلاحيات الموظفين.",
              "Multi-model org chart views paired with Super Admin RBAC permission controls."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#091936] border border-[#1E3B75]">
            <button
              type="button"
              onClick={() => setViewMode("hr")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "hr" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>{L("مسار التوظيف (HR)", "HR Kanban")}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("org")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "org" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>{L("الهيكل التنظيمي", "Org Chart")}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("rbac")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "rbac" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{L("الموظفون والصلاحيات", "Staff & RBAC")}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-black cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{L("إضافة موظف جديد", "Add Employee & Role")}</span>
          </button>
        </div>
      </div>

      {viewMode === "hr" && (
        <AdminHrKanbanPanel
          isRTL={isRTL}
          staffCount={data?.employees?.length || 0}
          useDemoMode={useDemoMode}
        />
      )}

      {viewMode === "org" && <OrgChartModelsPanel />}

      {/* Role Hierarchy Structure Cards */}
      {data?.roles && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {data.roles.map((r) => (
            <div key={r.key} className="p-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">{r.label}</span>
                <Lock className="w-3.5 h-3.5 text-[#8FB4FF]" />
              </div>
              <p className="text-[11px] font-mono text-[#A9BCDC]">{r.key}</p>
              <p className="text-[11px] text-[#8FB4FF] font-bold">
                {r.default_permissions.length} {L("صلاحية افتراضية", "permissions")}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Employees Table */}
      <div className="rounded-3xl border border-white/10 bg-[#0B1E42]/90 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <span>{L("فريق الإدارة والموظفين", "Admin Staff Directory")}</span>
          </h2>
          <span className="text-xs font-mono text-muted-foreground">
            {data?.employees?.length || 0} {L("موظف", "accounts")}
          </span>
        </div>

        {isLoading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <div className="p-10 text-center text-xs text-rose-400">
            {L("هذه الصفحة مخصصة للمدير العام (Super Admin) فقط.", "Super Admin privileges are required to manage employees.")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground">
                  <th className="py-3.5 px-5">{L("الموظف", "Employee")}</th>
                  <th className="py-3.5 px-5">{L("الدور / القسم", "Role / Structure")}</th>
                  <th className="py-3.5 px-5">{L("الصلاحيات الممنوحة", "Granted Permissions")}</th>
                  <th className="py-3.5 px-5">{L("آخر دخول", "Last Login")}</th>
                  <th className="py-3.5 px-5">{L("الحالة", "Status")}</th>
                  <th className="py-3.5 px-5">{L("إجراءات التحكم", "Controls")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data?.employees?.map((emp) => (
                  <tr key={emp.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-bold text-white">{emp.username}</div>
                      <div className="text-[11px] font-mono text-muted-foreground">{emp.email}</div>
                    </td>
                    <td className="py-4 px-5">
                      <span className="px-2.5 py-1 rounded-lg bg-primary/15 border border-primary/30 text-secondary font-bold">
                        {emp.role_label}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <span className="font-mono font-bold text-white">{emp.permissions.length}</span>{" "}
                      <span className="text-muted-foreground">{L("صلاحية", "modules")}</span>
                      {emp.has_custom_permissions && (
                        <span className="ms-2 text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                          {L("مخصص", "Custom")}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-5 font-mono text-muted-foreground">
                      {emp.last_login || "-"}
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          emp.is_active
                            ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                            : "bg-rose-500/15 border-rose-500/30 text-rose-400"
                        }`}
                      >
                        {emp.is_active ? <CheckCircle2 className="w-3 h-3" /> : <Ban className="w-3 h-3" />}
                        {emp.is_active ? L("نشط", "Active") : L("معطل", "Suspended")}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openPermissionsEditor(emp)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold cursor-pointer"
                        >
                          <Sliders className="w-3.5 h-3.5 text-secondary" />
                          <span>{L("تعديل الصلاحيات", "Permissions")}</span>
                        </button>
                        {emp.role !== "super_admin" && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                updateMutation.mutate({
                                  id: emp.id,
                                  payload: { is_active: !emp.is_active },
                                })
                              }
                              className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold cursor-pointer"
                            >
                              {emp.is_active ? L("إيقاف", "Suspend") : L("تفعيل", "Activate")}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(L(`حذف الموظف ${emp.username}؟`, `Delete employee ${emp.username}?`))) {
                                  deleteMutation.mutate(emp.id)
                                }
                              }}
                              className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 cursor-pointer"
                              title={L("حذف", "Delete")}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Employee Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#08162a] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">{L("إضافة موظف إداري جديد", "Add Staff Member")}</h3>
              <button type="button" onClick={() => setIsAddOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                createMutation.mutate(newForm)
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-slate-300 font-bold mb-1">{L("اسم المستخدم", "Username")}</label>
                <input
                  type="text"
                  required
                  value={newForm.username}
                  onChange={(e) => setNewForm({ ...newForm, username: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1E42] border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">{L("البريد الإلكتروني", "Email")}</label>
                <input
                  type="email"
                  required
                  value={newForm.email}
                  onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1E42] border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">{L("كلمة المرور", "Password")}</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={newForm.password}
                    onChange={(e) => setNewForm({ ...newForm, password: e.target.value })}
                    className="w-full px-3.5 py-2.5 pe-10 rounded-xl bg-[#0B1E42] border border-white/10 text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 end-0 px-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                    aria-label={showPassword ? L("إخفاء كلمة المرور", "Hide password") : L("إظهار كلمة المرور", "Show password")}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">{L("الدور في الهيكل الإداري", "Department Role")}</label>
                <select
                  value={newForm.role}
                  onChange={(e) => setNewForm({ ...newForm, role: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1E42] border border-white/10 text-white"
                >
                  {data?.roles?.map((r) => (
                    <option key={r.key} value={r.key}>{r.label} ({r.key})</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="w-full py-3 rounded-xl bg-primary text-white font-black hover:opacity-95 cursor-pointer"
              >
                {createMutation.isPending ? L("جاري الحفظ...", "Saving...") : L("إنشاء الحساب ومنح الصلاحيات", "Create Employee")}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Account Created Confirmation Modal */}
      {createdAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-emerald-500/40 bg-[#08162a] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    {L("تم إنشاء الحساب بنجاح", "Account Created Successfully")}
                  </h3>
                  <p className="text-xs text-emerald-300">
                    {L("احتفظ ببيانات الدخول وأرسلها للموظف الآن", "Save and share these credentials now")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreatedAccount(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#0B1E42]/95 border border-white/10 space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">{L("اسم المستخدم:", "Username:")}</span>
                <span className="font-bold text-white">{createdAccount.username}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">{L("البريد الإلكتروني:", "Email:")}</span>
                <span className="font-bold text-sky-300">{createdAccount.email}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-400">{L("الدور:", "Role:")}</span>
                <span className="font-bold text-amber-300">{createdAccount.role}</span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <span className="text-slate-400">{L("كلمة المرور:", "Password:")}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-300 select-all">
                    {showCreatedPassword ? createdAccount.password : "••••••••"}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCreatedPassword((p) => !p)}
                    className="p-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showCreatedPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const text = `Email: ${createdAccount.email}\nUsername: ${createdAccount.username}\nRole: ${createdAccount.role}\nPassword: ${createdAccount.password}`
                  navigator.clipboard?.writeText(text)
                  setCopiedCreds(true)
                  toast.success(L("تم نسخ بيانات الدخول", "Credentials copied"))
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copiedCreds ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedCreds ? L("تم النسخ", "Copied") : L("نسخ بيانات الدخول", "Copy Credentials")}
              </button>
              <button
                type="button"
                onClick={() => setCreatedAccount(null)}
                className="py-2.5 px-5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
              >
                {L("تم", "Done")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Granular Permissions Modal */}
      {editingEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#08162a] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-white">
                  {L("صلاحيات الموظف:", "Edit Permissions:")} {editingEmp.username}
                </h3>
                <p className="text-xs text-muted-foreground">{editingEmp.email}</p>
              </div>
              <button type="button" onClick={() => setEditingEmp(null)} className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="block font-bold text-slate-300">{L("الدور الوظيفي", "Assigned Role")}</label>
              <select
                value={selectedRole}
                onChange={(e) => {
                  const newRole = e.target.value
                  setSelectedRole(newRole)
                  const tmpl = data?.roles?.find((r) => r.key === newRole)
                  if (tmpl) setSelectedPerms(tmpl.default_permissions)
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1E42] border border-white/10 text-white"
              >
                {data?.roles?.map((r) => (
                  <option key={r.key} value={r.key}>{r.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {(data?.all_permissions || []).map((perm) => {
                const checked = selectedPerms.includes(perm)
                const labelObj = PERMISSION_LABELS[perm]
                return (
                  <label
                    key={perm}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                      checked
                        ? "bg-primary/15 border-primary/40 text-white"
                        : "bg-white/[0.02] border-white/10 text-slate-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => togglePerm(perm)}
                      className="rounded accent-primary"
                    />
                    <div>
                      <div className="font-bold">{labelObj ? L(labelObj.ar, labelObj.en) : perm}</div>
                      <div className="text-[10px] font-mono opacity-70">{perm}</div>
                    </div>
                  </label>
                )
              })}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingEmp(null)}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-bold"
              >
                {L("إلغاء", "Cancel")}
              </button>
              <button
                type="button"
                disabled={updateMutation.isPending}
                onClick={() =>
                  updateMutation.mutate({
                    id: editingEmp.id,
                    payload: { role: selectedRole, permissions: selectedPerms },
                  })
                }
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-xs font-black cursor-pointer"
              >
                {updateMutation.isPending ? L("جاري الحفظ...", "Saving...") : L("حفظ الصلاحيات", "Save Permissions")}
              </button>
            </div>
          </div>
        </div>
      )}
      <ContinueJourneyStrip
        items={[
          {
            title: "المهام والإدارات",
            description: "توزيع المهام بين الإدارات الداخلية",
            to: "/admin/tasks",
            accent: "cobalt",
          },
          {
            title: "الهيكل التنظيمي",
            description: "عرض وتعديل الهيكل التنظيمي التفاعلي",
            to: "/org-chart",
            accent: "sky",
          },
          {
            title: "الصلاحيات والموافقات",
            description: "ضبط صلاحيات كل دور إداري",
            to: "/admin/approvals",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
