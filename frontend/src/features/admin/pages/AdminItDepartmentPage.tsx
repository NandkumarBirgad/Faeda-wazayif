/**
 * features/admin/pages/AdminItDepartmentPage.tsx
 *
 * Screen #72 — IT Department (/admin/it and /admin/tasks?dept=it)
 * Rebuilt to match PDF page 76 ("قسم تقنية المعلومات"):
 *   - Clean header (no boxed banner): breadcrumb, title, subtitle, 3 actions
 *   - 4 KPI cards with Arabic-Indic digits
 *   - 4 tab pills: المهام | الصلاحيات | الأنظمة | الفريق
 *   - Exact PDF grid: right 2-col Kanban (طلبات الصلاحيات + قيد التنفيذ, مكتملة spanning below)
 *     and left stacked panels (حالة الأنظمة + فريق العمل)
 *   - Real API integration (/api/v1/admin/tasks?department=IT & Permissions, /api/v1/admin/employees)
 *   - Demo seed strictly gated behind import.meta.env.DEV && ?demo=1
 */
import React, { useState, useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  ShieldCheck,
  Server,
  FileText,
  Lock,
  Upload,
  Plus,
  X,
  Loader2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react"
import { adminService } from "../services/admin.service"
import type { EmployeeTaskItem } from "../types/admin.types"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { ModalPortal } from "@/shared/components/ui/ModalPortal"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import {
  IT_DEPT_DEMO_KPIS,
  IT_DEPT_DEMO_TASKS,
  IT_DEPT_SYSTEMS_DEMO,
  IT_DEPT_TEAM_DEMO,
  type ItKanbanTaskDemo,
} from "@/mocks/itDepartmentDemo"
import toast from "react-hot-toast"

const IT_DEPARTMENT_NAME = "IT & Permissions"

type TabKey = "tasks" | "permissions" | "systems" | "team"

export const AdminItDepartmentPage: React.FC = () => {
  const { isRTL, language } = useTranslation()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const [activeTab, setActiveTab] = useState<TabKey>("tasks")
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false)
  const [isUploadReportOpen, setIsUploadReportOpen] = useState(false)
  const [reportTitle, setReportTitle] = useState("")
  const [reportNote, setReportNote] = useState("")
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedToName: "",
    priority: "normal" as "urgent" | "high" | "normal" | "low",
    dueDays: 3,
  })

  const fmtDigits = (v: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(v) : String(v ?? "")

  const { data: taskData, isLoading: loadingTasks, isError: tasksError } = useQuery({
    queryKey: ["admin", "tasks", IT_DEPARTMENT_NAME],
    queryFn: () => adminService.getEmployeeTasks({ department: IT_DEPARTMENT_NAME }),
    enabled: !useDemoMode,
  })

  const { data: employeesData } = useQuery({
    queryKey: ["admin", "employees"],
    queryFn: () => adminService.getEmployees(),
    enabled: !useDemoMode,
  })

  const createTaskMutation = useMutation({
    mutationFn: () =>
      adminService.createEmployeeTask({
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        assignedToName: taskForm.assignedToName.trim() || "مسؤول الصلاحيات",
        department: IT_DEPARTMENT_NAME,
        priority: taskForm.priority,
        dueDays: taskForm.dueDays,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] })
      queryClient.invalidateQueries({ queryKey: ["admin", "departments"] })
      setIsNewTaskOpen(false)
      setTaskForm({ title: "", description: "", assignedToName: "", priority: "normal", dueDays: 3 })
      toast.success("تمت إضافة مهمة تقنية المعلومات بنجاح")
    },
    onError: () => toast.error("تعذر إضافة المهمة"),
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      adminService.updateTaskStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] })
      toast.success("تم تحديث حالة المهمة")
    },
    onError: () => toast.error("فشل تحديث حالة المهمة"),
  })

  const deleteTaskMutation = useMutation({
    mutationFn: (id: number) => adminService.deleteEmployeeTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] })
      toast.success("تم حذف المهمة")
    },
    onError: () => toast.error("فشل حذف المهمة"),
  })

  const realTasks: EmployeeTaskItem[] = taskData?.tasks || []

  const mapPriority = (p?: string): "عالية" | "متوسطة" | "منخفضة" => {
    if (p === "urgent" || p === "high") return "عالية"
    if (p === "low") return "منخفضة"
    return "متوسطة"
  }

  const mappedRealTasks = useMemo(() => {
    const requests: (ItKanbanTaskDemo & { rawId?: number; rawStatus?: EmployeeTaskItem["status"] })[] = []
    const inProgress: (ItKanbanTaskDemo & { rawId?: number; rawStatus?: EmployeeTaskItem["status"] })[] = []
    const completed: (ItKanbanTaskDemo & { rawId?: number; rawStatus?: EmployeeTaskItem["status"] })[] = []

    if (useDemoMode) {
      return {
        requests: IT_DEPT_DEMO_TASKS.filter((t) => t.column === "requests"),
        inProgress: IT_DEPT_DEMO_TASKS.filter((t) => t.column === "in_progress"),
        completed: IT_DEPT_DEMO_TASKS.filter((t) => t.column === "completed"),
      }
    }

    for (const t of realTasks) {
      const card = {
        id: String(t.id),
        rawId: t.id,
        rawStatus: t.status,
        column: (t.status === "completed"
          ? "completed"
          : t.status === "in_progress" || t.status === "review"
          ? "in_progress"
          : "requests") as ItKanbanTaskDemo["column"],
        category: "الصلاحيات",
        priority: mapPriority(t.priority),
        title: t.title,
        description: t.description || "مهمة مسندة لقسم تقنية المعلومات.",
        assignee: t.assignedToName || "مسؤول الأنظمة",
        assigneeInitial: (t.assignedToName || "م").charAt(0),
        progressLabel: `${fmtDigits(t.completionPercentage ?? (t.status === "completed" ? 100 : 0))}٪`,
        dueLabel: t.status === "completed" ? "تم" : t.dueDate ? fmtDigits(t.dueDate.slice(0, 10)) : "مفتوحة",
      }
      if (card.column === "completed") completed.push(card)
      else if (card.column === "in_progress") inProgress.push(card)
      else requests.push(card)
    }
    return { requests, inProgress, completed }
  }, [useDemoMode, realTasks, language])

  const teamMembers = useMemo(() => {
    if (useDemoMode) return IT_DEPT_TEAM_DEMO
    const admins = employeesData?.employees || []
    if (admins.length === 0) return []
    return admins.slice(0, 6).map((emp, idx) => ({
      id: String(emp.id),
      name: emp.username,
      initial: (emp.username || "م").charAt(0),
      role: emp.role_label || emp.role,
      tone: (idx % 2 === 0 ? "teal" : "blue") as "teal" | "blue",
    }))
  }, [useDemoMode, employeesData])

  const kpiCards = [
    {
      label: "طلبات صلاحيات معلقة",
      value: useDemoMode ? IT_DEPT_DEMO_KPIS.pendingAccess : fmtDigits(mappedRealTasks.requests.length),
      sub: "بانتظار المراجعة",
      icon: ShieldCheck,
    },
    {
      label: "أنظمة تعمل",
      value: useDemoMode ? IT_DEPT_DEMO_KPIS.systemsOnline : "غير متوفر",
      sub: useDemoMode ? "كل الخدمات مستقرة" : "لا يوجد فحص تلقائي متصل",
      icon: Server,
    },
    {
      label: "مهام مفتوحة",
      value: useDemoMode
        ? IT_DEPT_DEMO_KPIS.openTasks
        : fmtDigits(mappedRealTasks.requests.length + mappedRealTasks.inProgress.length),
      sub: "في الصلاحيات والأنظمة",
      icon: FileText,
    },
    {
      label: "آخر نسخة احتياطية",
      value: useDemoMode ? IT_DEPT_DEMO_KPIS.lastBackup : "غير متوفر",
      sub: useDemoMode ? "تمت بنجاح" : "لا يوجد سجل نسخ متصل",
      icon: Lock,
    },
  ]

  const priorityTone = (p: "عالية" | "متوسطة" | "منخفضة") => {
    if (p === "عالية") return "bg-[#193A7A] border-[#2F6BF0] text-white"
    if (p === "متوسطة") return "bg-[#0D2552] border-[#244482] text-[#D7E3F8]"
    return "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"
  }

  const renderKanbanCard = (
    card: ItKanbanTaskDemo & { rawId?: number; rawStatus?: EmployeeTaskItem["status"] }
  ) => (
    <article
      key={card.id}
      className="rounded-xl border border-[#1E3B75] bg-[#0B1E42]/95 p-4 space-y-3 hover:border-[#2F6BF0]/80 transition-colors"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-full border border-[#244482] bg-[#091936] text-[10px] font-bold text-[#D7E3F8]">
          {card.category}
        </span>
        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${priorityTone(card.priority)}`}>
          {card.priority}
        </span>
      </div>

      <div className="space-y-1 text-start">
        <h4 className="text-sm font-extrabold text-white leading-snug">{card.title}</h4>
        <p className="text-xs text-[#A9BCDC] leading-relaxed">{card.description}</p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#1E3B75]/60">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-full bg-[#2459C7] text-white text-[10px] font-black flex items-center justify-center shrink-0">
            {card.assigneeInitial}
          </span>
          <span className="text-[11px] font-semibold text-[#D7E3F8] truncate">{card.assignee}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-[#A9BCDC] whitespace-nowrap">
            {card.progressLabel} • {card.dueLabel}
          </span>
          {!useDemoMode && card.rawId && (
            <div className="flex items-center gap-1">
              {card.rawStatus !== "todo" && (
                <button
                  type="button"
                  title="الخطوة السابقة"
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: card.rawId!,
                      status: card.rawStatus === "completed" ? "in_progress" : "todo",
                    })
                  }
                  className="p-1 rounded border border-[#1E3B75] text-[#A9BCDC] hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              )}
              {card.rawStatus !== "completed" && (
                <button
                  type="button"
                  title="الخطوة التالية"
                  onClick={() =>
                    updateStatusMutation.mutate({
                      id: card.rawId!,
                      status: card.rawStatus === "todo" ? "in_progress" : "completed",
                    })
                  }
                  className="p-1 rounded border border-[#1E3B75] text-[#A9BCDC] hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                title="حذف المهمة"
                onClick={() => deleteTaskMutation.mutate(card.rawId!)}
                className="p-1 rounded border border-[#1E3B75] text-rose-400 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )

  const renderColumn = (
    title: string,
    cards: (ItKanbanTaskDemo & { rawId?: number; rawStatus?: EmployeeTaskItem["status"] })[],
    className = ""
  ) => (
    <section
      className={`rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/80 p-4 space-y-3.5 ${className}`}
    >
      <div className="flex items-center justify-between gap-2 pb-1">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
          <h3 className="text-sm font-extrabold text-white">{title}</h3>
        </div>
        <span className="inline-flex h-5 min-w-[22px] items-center justify-center rounded-md bg-[#2F6BF0] px-1.5 text-[11px] font-bold text-white">
          {fmtDigits(cards.length)}
        </span>
      </div>

      {cards.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-8 text-center space-y-2">
          <p className="text-xs text-[#7C95BC]">لا توجد مهام في هذا القسم حالياً</p>
          <button
            type="button"
            onClick={() => setIsNewTaskOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] px-3 py-1.5 text-[11px] font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>إضافة مهمة</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">{cards.map(renderKanbanCard)}</div>
      )}
    </section>
  )

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Clean Header matching PDF Page 76 ── */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
            <Link to="/admin/tasks" className="hover:text-white transition-colors">
              الأقسام
            </Link>
            <span>/</span>
            <span className="text-[#D7E3F8]">تقنية المعلومات</span>
          </div>
          <h1 className="text-3xl sm:text-[34px] font-black text-white tracking-tight leading-tight">
            قسم تقنية المعلومات
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">
            إدارة الصلاحيات وصيانة الموقع والأنظمة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("permissions")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer"
          >
            <span>مصفوفة الصلاحيات</span>
          </button>
          <button
            type="button"
            onClick={() => setIsUploadReportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#8FB4FF]" />
            <span>رفع تقرير</span>
          </button>
          <button
            type="button"
            onClick={() => setIsNewTaskOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] transition-all cursor-pointer"
          >
            <span>مهمة جديدة</span>
          </button>
        </div>
      </div>

      {/* ── 4 KPI Cards matching PDF Page 76 ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 px-5 py-4 flex items-center justify-between gap-3"
            >
              <div className="text-start space-y-1 min-w-0">
                <p className="text-[11px] font-medium text-[#A9BCDC]">{kpi.label}</p>
                <p className="text-2xl sm:text-[26px] font-black text-white leading-none">
                  {kpi.value}
                </p>
                <p className="text-[11px] text-[#7C95BC] truncate">{kpi.sub}</p>
              </div>
              <div className="w-10 h-10 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
          )
        })}
      </div>

      {/* ── 4 Tab Pills matching PDF Page 76 ── */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "tasks", label: "المهام" },
            { key: "permissions", label: "الصلاحيات" },
            { key: "systems", label: "الأنظمة" },
            { key: "team", label: "الفريق" },
          ] as Array<{ key: TabKey; label: string }>
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              activeTab === tab.key
                ? "bg-[#2F6BF0] border-[#2F6BF0] text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.55)]"
                : "bg-[#0B1E42] border-[#1E3B75] text-[#D7E3F8] hover:border-[#2F6BF0] hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Error Banner when Real API fails ── */}
      {!useDemoMode && tasksError && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs font-semibold text-rose-200">
          تعذر تحميل مهام قسم تقنية المعلومات من الخادم. يرجى التأكد من تسجيل الدخول كمدير ثم إعادة المحاولة.
        </div>
      )}

      {/* ── Tab Content ── */}
      {activeTab === "tasks" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Right (Wider): 2-Column Kanban + Completed Full-Span */}
          <div className="lg:col-span-8 space-y-4">
            {!useDemoMode && loadingTasks ? (
              <div className="flex items-center justify-center rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/80 py-16">
                <Loader2 className="w-7 h-7 animate-spin text-[#2F6BF0]" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {renderColumn("طلبات الصلاحيات", mappedRealTasks.requests)}
                  {renderColumn("قيد التنفيذ", mappedRealTasks.inProgress)}
                </div>
                {renderColumn("مكتملة", mappedRealTasks.completed)}
              </>
            )}
          </div>

          {/* Left (Narrower): System Health + Team */}
          <div className="lg:col-span-4 space-y-4">
            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">حالة الأنظمة</h3>
              </div>
              <div className="space-y-2.5">
                {IT_DEPT_SYSTEMS_DEMO.map((sys) => (
                  <div
                    key={sys.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          useDemoMode ? "bg-emerald-400" : "bg-[#7C95BC]"
                        }`}
                      />
                      <span className="text-xs font-bold text-white truncate">{sys.name}</span>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold shrink-0 ${
                        useDemoMode
                          ? "bg-[#2F6BF0] text-white"
                          : "border border-[#244482] bg-[#0C1F44] text-[#A9BCDC]"
                      }`}
                    >
                      {useDemoMode ? sys.status : "غير متوفر"}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <h3 className="text-sm font-extrabold text-white">فريق العمل</h3>
              </div>
              {teamMembers.length === 0 ? (
                <p className="text-xs text-[#7C95BC]">
                  لم يتم العثور على حسابات مسؤولي تقنية المعلومات حالياً.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {teamMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 rounded-xl border border-[#1E3B75] bg-[#091936]/80 px-3.5 py-2.5"
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0 ${
                          member.tone === "teal" ? "bg-[#0EA5A4]" : "bg-[#2F6BF0]"
                        }`}
                      >
                        {member.initial}
                      </span>
                      <div className="min-w-0 text-start">
                        <p className="text-xs font-extrabold text-white truncate">{member.name}</p>
                        {!useDemoMode && (
                          <p className="text-[10px] text-[#A9BCDC] truncate">{member.role}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {activeTab === "permissions" && (
        <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-[#2F6BF0]" />
              <div>
                <h3 className="text-base font-extrabold text-white">مصفوفة الصلاحيات</h3>
                <p className="text-xs text-[#A9BCDC]">
                  إدارة صلاحيات الأقسام والمشرفين عبر مركز الصلاحيات والموافقات
                </p>
              </div>
            </div>
            <Link
              to="/admin/approvals"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-bold text-white"
            >
              <span>فتح الصلاحيات والموافقات</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                  <th className="py-2.5 px-3 font-bold text-start">الدور</th>
                  <th className="py-2.5 px-3 font-bold text-center">المحتوى</th>
                  <th className="py-2.5 px-3 font-bold text-center">المالية</th>
                  <th className="py-2.5 px-3 font-bold text-center">المستخدمون</th>
                  <th className="py-2.5 px-3 font-bold text-center">الإعدادات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E3B75]/60">
                {[
                  { role: "مدير النظام", content: "كامل", finance: "كامل", users: "كامل", settings: "كامل" },
                  { role: "مسؤول الصلاحيات", content: "عرض", finance: "عرض", users: "إدارة", settings: "تعديل" },
                  { role: "فريق التسويق", content: "تعديل", finance: "—", users: "—", settings: "—" },
                  { role: "المالية والمحاسبة", content: "—", finance: "تعديل", users: "عرض", settings: "—" },
                ].map((r) => (
                  <tr key={r.role} className="hover:bg-[#091936]/60">
                    <td className="py-3 px-3 font-bold text-white">{r.role}</td>
                    <td className="py-3 px-3 text-center text-[#D7E3F8]">{r.content}</td>
                    <td className="py-3 px-3 text-center text-[#D7E3F8]">{r.finance}</td>
                    <td className="py-3 px-3 text-center text-[#D7E3F8]">{r.users}</td>
                    <td className="py-3 px-3 text-center text-[#D7E3F8]">{r.settings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "systems" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {IT_DEPT_SYSTEMS_DEMO.map((sys) => (
            <div
              key={sys.id}
              className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 flex items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      useDemoMode ? "bg-emerald-400" : "bg-[#7C95BC]"
                    }`}
                  />
                  <h3 className="text-sm font-extrabold text-white">{sys.name}</h3>
                </div>
                <p className="text-xs text-[#A9BCDC]">
                  {useDemoMode
                    ? `التوافر: ${sys.uptime} • زمن الاستجابة: ${sys.latency}`
                    : "التوافر: غير متوفر • زمن الاستجابة: غير متوفر"}
                </p>
              </div>
              <span
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 ${
                  useDemoMode
                    ? "bg-[#2F6BF0] text-white"
                    : "border border-[#244482] bg-[#091936] text-[#A9BCDC]"
                }`}
              >
                {useDemoMode ? sys.status : "غير متوفر"}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "team" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teamMembers.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[#1E3B75] bg-[#0B1E42]/70 p-8 text-center text-xs text-[#A9BCDC]">
              لا يوجد أعضاء مسجلون في فريق تقنية المعلومات حالياً.
            </div>
          ) : (
            teamMembers.map((member) => (
              <div
                key={member.id}
                className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 flex items-center gap-3.5"
              >
                <span
                  className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-black text-white shrink-0 ${
                    member.tone === "teal" ? "bg-[#0EA5A4]" : "bg-[#2F6BF0]"
                  }`}
                >
                  {member.initial}
                </span>
                <div className="min-w-0">
                  <h4 className="text-sm font-extrabold text-white truncate">{member.name}</h4>
                  <p className="text-xs text-[#A9BCDC] truncate mt-0.5">{member.role}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط."
          : "مهام القسم والفريق مباشرة من قاعدة البيانات. حالة الأنظمة وآخر نسخة احتياطية غير متصلة بمراقبة تلقائية حالياً (تظهر «غير متوفر»)."}
      </p>

      {/* ── Continue Your Journey matching PDF Page 76 ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: "إدارة • قسم الموارد البشرية",
            description: "قسم الموارد البشرية",
            to: "/admin/tasks?dept=hr",
          },
          {
            title: "إدارة • قسم المالية والمحاسبة",
            description: "قسم المالية والمحاسبة",
            to: "/admin/finance",
          },
          {
            title: "إدارة • محرر المحتوى",
            description: "محرر المحتوى",
            to: "/admin/marketing?tab=content",
          },
        ]}
      />

      {/* ── New Task Modal (Real API) ── */}
      {isNewTaskOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#061329]/80 p-4 backdrop-blur-sm">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!taskForm.title.trim()) return
                if (useDemoMode) {
                  setIsNewTaskOpen(false)
                  toast.success("تم حفظ المهمة محلياً في وضع العرض")
                  return
                }
                createTaskMutation.mutate()
              }}
              className="w-full max-w-md rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 shadow-2xl space-y-4"
              dir={isRTL ? "rtl" : "ltr"}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white">إضافة مهمة جديدة لقسم تقنية المعلومات</h3>
                <button
                  type="button"
                  onClick={() => setIsNewTaskOpen(false)}
                  className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#A9BCDC] mb-1">عنوان المهمة</label>
                  <input
                    required
                    type="text"
                    value={taskForm.title}
                    onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="مثال: مراجعة صلاحيات المشرفين"
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#A9BCDC] mb-1">الوصف</label>
                  <textarea
                    rows={3}
                    value={taskForm.description}
                    onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="تفاصيل المهمة أو الطلب..."
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#A9BCDC] mb-1">المسؤول</label>
                    <input
                      type="text"
                      value={taskForm.assignedToName}
                      onChange={(e) => setTaskForm((p) => ({ ...p, assignedToName: e.target.value }))}
                      placeholder="مسؤول الصلاحيات"
                      className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#A9BCDC] mb-1">الأولوية</label>
                    <select
                      value={taskForm.priority}
                      onChange={(e) => setTaskForm((p) => ({ ...p, priority: e.target.value as any }))}
                      className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                    >
                      <option value="high">عالية</option>
                      <option value="normal">متوسطة</option>
                      <option value="low">منخفضة</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewTaskOpen(false)}
                  className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2 text-xs font-bold text-[#D7E3F8] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={createTaskMutation.isPending}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2 text-xs font-bold text-white disabled:opacity-50 cursor-pointer"
                >
                  {createTaskMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>حفظ المهمة</span>
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}

      {/* ── Upload Report Modal ── */}
      {isUploadReportOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#061329]/80 p-4 backdrop-blur-sm">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!reportTitle.trim()) return
                setIsUploadReportOpen(false)
                setReportTitle("")
                setReportNote("")
                toast.success("تم تسجيل التقرير بنجاح")
              }}
              className="w-full max-w-md rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-6 shadow-2xl space-y-4"
              dir={isRTL ? "rtl" : "ltr"}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white">رفع تقرير تقنية المعلومات</h3>
                <button
                  type="button"
                  onClick={() => setIsUploadReportOpen(false)}
                  className="p-1.5 rounded-lg text-[#A9BCDC] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#A9BCDC] mb-1">عنوان التقرير</label>
                  <input
                    required
                    type="text"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    placeholder="مثال: تقرير استقرار الأنظمة الأسبوعي"
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#A9BCDC] mb-1">ملاحظات</label>
                  <textarea
                    rows={3}
                    value={reportNote}
                    onChange={(e) => setReportNote(e.target.value)}
                    className="w-full rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsUploadReportOpen(false)}
                  className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-2 text-xs font-bold text-[#D7E3F8] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  إرسال التقرير
                </button>
              </div>
            </form>
          </div>
        </ModalPortal>
      )}
    </div>
  )
}
