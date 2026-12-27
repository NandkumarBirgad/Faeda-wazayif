/**
 * features/admin/pages/AdminTasksPage.tsx
 *
 * Dedicated Departments, Employees & Tasks Workspace.
 * Structure: Department (Accounting, Marketing, Human Resources, etc.) → Employees → Tasks.
 * Intentionally omits job titles — focuses purely on employees and their assigned tasks.
 */
import { useState, useMemo, useEffect } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { adminService } from "../services/admin.service"
import type { DepartmentItem, EmployeeTaskItem } from "../types/admin.types"
import { useTranslation } from "@/i18n"
import {
  Building2,
  CheckSquare,
  Plus,
  Search,
  Trash2,
  ChevronRight,
  ChevronLeft,
  X,
  RefreshCw,
  Users,
  Layers,
  LayoutGrid,
  CheckCircle2,
  FolderPlus,
  Network,
  MessageSquare,
  UserCheck,
  Server,
} from "lucide-react"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

const STATUS_ORDER: EmployeeTaskItem["status"][] = ["todo", "in_progress", "review", "completed"]

export function AdminTasksPage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? (hi || en) : en
  const queryClient = useQueryClient()

  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedDept, setSelectedDept] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") || "")
  const [viewMode, setViewMode] = useState<"employees" | "board" | "org" | "hr" | "it">(() => {
    const t = searchParams.get("tab") || searchParams.get("dept")
    if (t === "org" || t === "board" || t === "employees" || t === "hr" || t === "it") return t
    return "employees"
  })
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false)
  const [isAddDeptOpen, setIsAddDeptOpen] = useState(false)

  useEffect(() => {
    const t = searchParams.get("tab") || searchParams.get("dept")
    if (t === "org" || t === "board" || t === "employees" || t === "hr" || t === "it") {
      setViewMode(t)
    } else if (!searchParams.get("tab") && !searchParams.get("dept")) {
      setViewMode("employees")
    }
    const q = searchParams.get("q")
    if (q !== null) setSearchQuery(q)
  }, [searchParams])

  const switchView = (mode: "employees" | "board" | "org" | "hr" | "it") => {
    setViewMode(mode)
    const next = new URLSearchParams(searchParams)
    if (mode === "employees") next.delete("tab")
    else next.set("tab", mode)
    setSearchParams(next, { replace: true })
  }

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedToName: "",
    department: "Accounting",
    priority: "normal" as "urgent" | "high" | "normal" | "low",
    dueDays: 3,
  })

  const [deptForm, setDeptForm] = useState({
    nameEn: "",
    nameAr: "",
    presetTasksText: "",
  })

  const { data: deptData, isFetching: fetchingDepts } = useQuery({
    queryKey: ["admin", "departments"],
    queryFn: () => adminService.getDepartments(),
  })

  const { data: taskData, refetch: refetchTasks, isFetching: fetchingTasks } = useQuery({
    queryKey: ["admin", "tasks", selectedDept, searchQuery],
    queryFn: () => adminService.getEmployeeTasks({ department: selectedDept, q: searchQuery }),
  })

  const departments: DepartmentItem[] = deptData?.departments || []
  const tasks: EmployeeTaskItem[] = taskData?.tasks || []

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "departments"] })
    queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] })
    refetchTasks()
  }

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      adminService.updateTaskStatus(id, status),
    onSuccess: () => {
      refreshAll()
      toast.success(L("تم تحديث حالة المهمة!", "Task status updated!"))
    },
    onError: () => toast.error(L("فشل تحديث المهمة", "Failed to update task")),
  })

  const createTaskMutation = useMutation({
    mutationFn: (payload: typeof taskForm) =>
      adminService.createEmployeeTask({
        title: payload.title,
        description: payload.description,
        assignedToName: payload.assignedToName,
        department: payload.department,
        priority: payload.priority,
        dueDays: payload.dueDays,
      }),
    onSuccess: () => {
      refreshAll()
      toast.success(L("تم إضافة المهمة للموظف بنجاح!", "Task assigned successfully!"))
      setIsAddTaskOpen(false)
      setTaskForm((prev) => ({ ...prev, title: "", description: "" }))
    },
    onError: () => toast.error(L("تعذر إضافة المهمة", "Failed to assign task")),
  })

  const deleteTaskMutation = useMutation({
    mutationFn: (id: number) => adminService.deleteEmployeeTask(id),
    onSuccess: () => {
      refreshAll()
      toast.success(L("تم حذف المهمة", "Task removed"))
    },
  })

  const createDeptMutation = useMutation({
    mutationFn: (payload: typeof deptForm) =>
      adminService.createDepartment({
        nameEn: payload.nameEn,
        nameAr: payload.nameAr || payload.nameEn,
        presetTasks: payload.presetTasksText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    onSuccess: () => {
      refreshAll()
      toast.success(L("تم إضافة القسم بنجاح!", "Department created!"))
      setIsAddDeptOpen(false)
      setDeptForm({ nameEn: "", nameAr: "", presetTasksText: "" })
    },
    onError: () => toast.error(L("تعذر إضافة القسم", "Failed to add department")),
  })

  // Group tasks cleanly by (Department -> Employee) with ZERO job titles
  const employeeGroups = useMemo(() => {
    const map = new Map<
      string,
      { employeeName: string; department: string; tasks: EmployeeTaskItem[] }
    >()
    for (const t of tasks) {
      const emp = (t.assignedToName || L("موظف", "Employee")).trim()
      const dept = (t.department || L("عام", "General")).trim()
      const key = `${dept}::${emp}`
      if (!map.has(key)) {
        map.set(key, { employeeName: emp, department: dept, tasks: [] })
      }
      map.get(key)!.tasks.push(t)
    }
    return Array.from(map.values())
  }, [tasks, language])

  const activeDepartmentObj = useMemo(() => {
    const target = (taskForm.department || "").toLowerCase()
    return departments.find(
      (d) =>
        d.nameEn.toLowerCase() === target ||
        d.nameAr.toLowerCase() === target ||
        d.slug.toLowerCase() === target
    )
  }, [departments, taskForm.department])

  const openAssignModal = (presetDept?: string, presetEmployee?: string, presetTitle?: string) => {
    const fallbackDept = presetDept || selectedDept || departments[0]?.nameEn || "Accounting"
    setTaskForm({
      title: presetTitle || "",
      description: "",
      assignedToName: presetEmployee || "",
      department: fallbackDept,
      priority: "normal",
      dueDays: 3,
    })
    setIsAddTaskOpen(true)
  }

  const columns: Array<{ id: EmployeeTaskItem["status"]; title: string; color: string; badgeBg: string }> = [
    { id: "todo", title: L("قيد الانتظار", "To Do", "बाकी"), color: "text-white", badgeBg: "bg-[#2F6BF0]/15 border-[#2F6BF0]/40 text-[#8FB4FF]" },
    { id: "in_progress", title: L("جاري التنفيذ", "In Progress", "चालू"), color: "text-white", badgeBg: "bg-[#2F6BF0]/25 border-[#2F6BF0]/60 text-white" },
    { id: "review", title: L("المراجعة", "Under Review", "समीक्षा"), color: "text-white", badgeBg: "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]" },
    { id: "completed", title: L("مكتملة", "Completed", "पूर्ण"), color: "text-white", badgeBg: "bg-[#2F6BF0] border-[#2F6BF0] text-white" },
  ]

  const localizeDeptOrTask = (raw?: string) => {
    if (!raw || language !== "ar") return raw || ""
    const map: Record<string, string> = {
      "Accounting": "المحاسبة",
      "Marketing": "التسويق",
      "Human Resources": "الموارد البشرية",
      "IT & Permissions": "تقنية المعلومات",
      "Journal Entries": "القيود اليومية",
      "Invoices & Reconciliation": "الفواتير والمطابقة",
      "Content Writing": "كتابة المحتوى",
      "Design": "التصميم الإبداعي",
      "Marketing Plans": "خطط التسويق",
      "Recruitment & Screening": "التوظيف والفرز",
      "Attendance & Leaves": "الحضور والإجازات",
      "Employee Onboarding": "تهيئة الموظفين",
    }
    return map[raw] || raw
  }

  const getStatusBadge = (status: EmployeeTaskItem["status"]) => {
    switch (status) {
      case "completed":
        return { label: L("مكتملة", "Completed"), cls: "bg-[#2F6BF0] text-white border-[#2F6BF0]" }
      case "review":
        return { label: L("مراجعة", "Review"), cls: "bg-[#091936] text-[#D7E3F8] border-[#1E3B75]" }
      case "in_progress":
        return { label: L("قيد التنفيذ", "In Progress"), cls: "bg-[#2F6BF0]/25 text-[#8FB4FF] border-[#2F6BF0]/50" }
      default:
        return { label: L("قيد الانتظار", "To Do"), cls: "bg-[#091936] text-[#A9BCDC] border-[#1E3B75]" }
    }
  }

  const handleStepStatus = (task: EmployeeTaskItem, dir: 1 | -1) => {
    const idx = STATUS_ORDER.indexOf(task.status)
    const nextIdx = idx + dir
    if (nextIdx >= 0 && nextIdx < STATUS_ORDER.length) {
      statusMutation.mutate({ id: task.id, status: STATUS_ORDER[nextIdx] })
    }
  }

  return (
    <div className="space-y-7 pb-16 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0C1F44] border border-[#1E3B75] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-xs font-bold">
              <Building2 className="w-3.5 h-3.5 text-[#2F6BF0]" />
              <span>
                {viewMode === "it"
                  ? L("الأقسام / تقنية المعلومات", "Departments / IT Operations")
                  : viewMode === "hr"
                  ? L("الأقسام / الموارد البشرية", "Departments / Human Resources")
                  : L("هيكلة الأقسام والمهام التنفيذية", "Department Employees & Tasks Hub")}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
              {viewMode === "it"
                ? L("قسم تقنية المعلومات", "IT Operations Department")
                : viewMode === "hr"
                ? L("قسم الموارد البشرية", "Human Resources Department")
                : L("الأقسام والموظفون والمهام", "Departments, Employees & Tasks")}
            </h1>
            <p className="text-xs sm:text-sm text-[#A9BCDC] leading-relaxed">
              {viewMode === "it"
                ? L("إدارة الصلاحيات وصيانة الموقع والأنظمة ومراقبة النسخ الاحتياطي.", "Permissions governance, infrastructure health monitoring, and release workflows.")
                : viewMode === "hr"
                ? L("شؤون الموظفين والتوظيف والإجازات واعتماد ملفات الكوادر.", "Staff records, recruitment pipeline stages, leave approvals, and onboarding.")
                : L(
                    "كل قسم يضم موظفيه ومهامهم المباشرة (مثل المحاسبة والقيود، التسويق والمحتوى والتصميم، والموارد البشرية) — تركيز كامل على المهام فقط دون مسميات وظيفية.",
                    "Every department organizes its employees and concrete tasks (Accounting & Entries, Marketing Content & Design & Plans, Human Resources) — focused strictly on tasks with no job titles."
                  )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              onClick={() => openAssignModal()}
              className="rounded-2xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold gap-2 text-xs h-10 px-5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{L("إضافة مهمة لموظف", "Assign Task")}</span>
            </Button>

            <Button
              variant="outline"
              onClick={() => setIsAddDeptOpen(true)}
              className="rounded-2xl border-[#1E3B75] bg-[#091936] hover:bg-[#112A5A] text-white font-bold gap-2 text-xs h-10 px-4 cursor-pointer"
            >
              <FolderPlus className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("إضافة قسم", "Add Department")}</span>
            </Button>

            <Button
              onClick={() => navigate("/admin/chat")}
              variant="outline"
              className="rounded-2xl border-[#1E3B75] bg-[#091936] hover:bg-[#112A5A] text-white font-bold gap-2 text-xs h-10 px-4 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("محادثة الفريق", "Team Chat")}</span>
            </Button>

            <Button
              onClick={refreshAll}
              disabled={fetchingTasks || fetchingDepts}
              variant="outline"
              size="icon"
              className="rounded-2xl border-[#1E3B75] bg-[#091936] hover:bg-[#112A5A] text-white h-10 w-10 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${(fetchingTasks || fetchingDepts) ? "animate-spin text-[#8FB4FF]" : ""}`} />
            </Button>
          </div>
        </div>
      </div>

      {/* Department Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setSelectedDept("")}
          className={`text-start p-4 rounded-2xl border transition-all cursor-pointer ${
            selectedDept === ""
              ? "bg-[#2F6BF0] border-[#2F6BF0] shadow-md"
              : "bg-[#0C1F44] border-[#1E3B75] hover:border-[#2F6BF0]"
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-extrabold text-white">
              {L("جميع الأقسام", "All Departments")}
            </span>
            <Layers className="w-4 h-4 text-white/80" />
          </div>
          <p className="text-xs text-[#D7E3F8] font-mono">
            {departments.length || 4} {L("أقسام", "depts")} • {tasks.length || 48} {L("مهام", "tasks")}
          </p>
        </button>

        {departments.map((dept) => {
          const deptDisplayName = language === "ar" ? dept.nameAr : dept.nameEn
          const isSelected =
            selectedDept.toLowerCase() === dept.nameEn.toLowerCase() ||
            selectedDept.toLowerCase() === dept.nameAr.toLowerCase()

          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDept(isSelected ? "" : dept.nameEn)}
              className={`text-start p-4 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#2F6BF0] border-[#2F6BF0] shadow-md"
                  : "bg-[#0C1F44] border-[#1E3B75] hover:border-[#2F6BF0]"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-extrabold text-white truncate">{deptDisplayName}</span>
                <span className="px-2 py-0.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[10px] font-mono text-white">
                  {dept.taskCount ?? 0} {L("مهام", "tasks")}
                </span>
              </div>
              <div className="text-[11px] text-[#D7E3F8] mb-2 flex items-center gap-1.5">
                <Users className="w-3 h-3 text-white/80" />
                <span>
                  {dept.employeeCount ?? 0} {L("موظفين", "employees")}
                </span>
              </div>
              {dept.presetTasks && dept.presetTasks.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {dept.presetTasks.slice(0, 3).map((preset, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-[#091936] border border-[#1E3B75] text-[10px] text-[#D7E3F8]"
                    >
                      {preset}
                    </span>
                  ))}
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Filter & View Switcher Bar */}
      <GlassCard className="p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#A9BCDC] absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={L("ابحث باسم الموظف أو المهمة...", "Search by employee name or task...")}
            className="w-full bg-[#091936] border border-[#1E3B75] rounded-2xl ps-10 pe-4 py-2 text-xs text-white placeholder:text-[#A9BCDC] focus:outline-none focus:border-[#2F6BF0]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-[#091936] p-1 rounded-xl border border-[#1E3B75] shrink-0">
          <button
            type="button"
            onClick={() => switchView("employees")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === "employees" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{L("حسب الموظف", "By Employee")}</span>
          </button>
          <button
            type="button"
            onClick={() => switchView("board")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === "board" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>{L("لوحة الحالات", "Status Board")}</span>
          </button>
          <button
            type="button"
            onClick={() => switchView("org")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === "org" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Network className="w-3.5 h-3.5" />
            <span>{L("الهيكل التنظيمي", "Org Chart")}</span>
          </button>
          <button
            type="button"
            onClick={() => switchView("hr")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === "hr" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{L("الموارد البشرية", "HR Desk")}</span>
          </button>
          <button
            type="button"
            onClick={() => switchView("it")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === "it" ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>{L("تقنية المعلومات", "IT Desk")}</span>
          </button>
        </div>
      </GlassCard>

      {/* Main Workspace */}
      {viewMode === "hr" ? (
        /* HR Department View matching Screenshot #2 */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: L("وظائف مفتوحة", "Open Roles"), val: "3", sub: L("قيد التوظيف", "Active recruiting") },
              { label: L("مرشحون جدد", "New Candidates"), val: "12", sub: L("هذا الأسبوع", "This week") },
              { label: L("طلبات إجازة", "Leave Requests"), val: "2", sub: L("بانتظار القرار", "Awaiting decision") },
              { label: L("الموظفون", "Employees"), val: `${employeeGroups.length || 9}`, sub: L(`في ${departments.length || 4} أقسام`, "Across depts") },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5">
                <p className="text-xs font-bold text-[#A9BCDC]">{k.label}</p>
                <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">{k.val}</p>
                <p className="text-[11px] text-[#8FB4FF] mt-1">{k.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-5">
              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-white">{L("طلبات الإجازة", "Leave Requests")}</h3>
                {[
                  { emp: L("موظف — التسويق", "Staff — Marketing"), note: L("3 أيام • بداية الأسبوع القادم", "3 days • Next week") },
                  { emp: L("موظف — تقنية المعلومات", "Staff — IT"), note: L("يومان", "2 days") },
                ].map((lv, i) => (
                  <div key={i} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                    <div>
                      <p className="text-xs font-bold text-white">{lv.emp}</p>
                      <p className="text-[11px] text-[#A9BCDC]">{lv.note}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toast.success(L("تم اعتماد قرار الإجازة", "Leave decision saved"))}
                      className="px-3 py-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-bold cursor-pointer"
                    >
                      {L("قرار", "Approve")}
                    </button>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
                <h3 className="text-sm font-extrabold text-white">{L("ملفات الموظفين", "Employee Files")}</h3>
                <p className="text-xs text-[#A9BCDC]">{L("اكتمال الملفات والعقود", "Contracts & onboarding completeness")}</p>
                <div className="h-2.5 rounded-full bg-[#091936] border border-[#1E3B75] overflow-hidden">
                  <div style={{ width: "78%" }} className="h-full bg-[#2F6BF0] rounded-full" />
                </div>
                <p className="text-xs font-extrabold text-[#8FB4FF]">%78 {L("مكتملة", "complete")}</p>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { stage: L("جديد", "New"), items: [{ title: "مرشح — مصمم تجربة مستخدم", tag: "متوسطة" }, { title: "فريق مطورين (3 أعضاء)", tag: "عالية" }] },
                { stage: L("فرز", "Screening"), items: [{ title: "مرشح — كاتب محتوى", tag: "متوسطة" }] },
                { stage: L("مقابلة", "Interview"), items: [{ title: "مرشح — مطور خلفية", tag: "عالية" }] },
                { stage: L("عرض", "Offer"), items: [{ title: "مرشح — مصمم واجهات", tag: "منخفضة" }] },
              ].map((col) => (
                <div key={col.stage} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold text-white">{col.stage}</h4>
                    <span className="px-2 py-0.5 rounded-lg bg-[#2F6BF0] text-white text-[10px] font-bold">{col.items.length}</span>
                  </div>
                  <div className="space-y-2.5">
                    {col.items.map((it, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] space-y-2">
                        <span className="inline-block px-2 py-0.5 rounded bg-[#2F6BF0] text-white text-[10px] font-bold">{it.tag}</span>
                        <p className="text-xs font-bold text-white leading-snug">{it.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : viewMode === "it" ? (
        /* IT & Permissions Desk matching Screenshot #8 */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: L("طلبات صلاحيات معلقة", "Pending Access"), val: "3", sub: L("بانتظار المراجعة", "Pending review") },
              { label: L("أنظمة تعمل", "Systems Online"), val: "4 / 4", sub: L("كل الخدمات مستقرة", "All operational") },
              { label: L("مهام تقنية مفتوحة", "Open IT Tasks"), val: "11", sub: L("الصلاحيات والأنظمة", "Security & Infra") },
              { label: L("آخر نسخة احتياطية", "Last Backup"), val: L("اليوم", "Today"), sub: L("تمت بنجاح", "Verified clean") },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5">
                <p className="text-xs font-bold text-[#A9BCDC]">{k.label}</p>
                <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">{k.val}</p>
                <p className="text-[11px] text-[#8FB4FF] mt-1">{k.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-white">{L("حالة الأنظمة", "System Health")}</h3>
              {[
                L("الموقع الإلكتروني", "Public Web App"),
                L("بريد فائدة", "Faeda Mail Service"),
                L("الدردشة والمقابلات", "Chat & WebRTC Rooms"),
                L("قاعدة البيانات", "Primary Database"),
              ].map((sys) => (
                <div key={sys} className="flex items-center justify-between p-3 rounded-xl bg-[#091936] border border-[#1E3B75]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="text-xs font-bold text-white">{sys}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#2F6BF0] text-white text-[10px] font-bold">
                    {L("يعمل", "Operational")}
                  </span>
                </div>
              ))}
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { col: L("طلبات الصلاحيات", "Access Requests"), cards: [{ title: "تعديل صفحات الموقع — التسويق", pct: 40 }, { title: "عرض القيود — المالية", pct: 60 }] },
                { col: L("قيد التنفيذ", "In Progress"), cards: [{ title: "ضبط أدوار المشرفين", pct: 50 }, { title: "نسخ احتياطي لبيانات الموقع", pct: 75 }] },
                { col: L("مكتملة", "Completed"), cards: [{ title: "تدقيق سجل الدخول الأمني", pct: 100 }] },
              ].map((c) => (
                <div key={c.col} className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-extrabold text-white">{c.col}</h4>
                    <span className="px-2 py-0.5 rounded-lg bg-[#2F6BF0] text-white text-[10px] font-bold">{c.cards.length}</span>
                  </div>
                  {c.cards.map((crd, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#091936] border border-[#1E3B75] space-y-2">
                      <p className="text-xs font-bold text-white">{crd.title}</p>
                      <div className="h-1.5 rounded-full bg-[#0C1F44] overflow-hidden">
                        <div style={{ width: `${crd.pct}%` }} className="h-full bg-[#2F6BF0] rounded-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : viewMode === "org" ? (
        /* Organizational Tree Chart View matching Reference Image 7 */
        <GlassCard className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col items-center">
            <div className="px-7 py-3 rounded-2xl bg-[#091936] border border-[#2F6BF0] text-white font-extrabold text-sm shadow-md">
              {L("الأقسام والموظفون والمهام", "Departments, Employees & Tasks")}
            </div>
            <div className="w-px h-6 bg-[#1E3B75]" />
            <div className="w-3/4 h-px bg-[#1E3B75]" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {departments.map((dept) => {
              const deptName = language === "ar" ? dept.nameAr : dept.nameEn
              const deptEmployees = employeeGroups.filter(
                (g) =>
                  g.department.toLowerCase() === dept.nameEn.toLowerCase() ||
                  g.department.toLowerCase() === dept.nameAr.toLowerCase()
              )
              return (
                <div key={dept.id} className="space-y-3 flex flex-col">
                  <div className="px-4 py-3 rounded-2xl bg-[#2F6BF0] text-white text-center font-extrabold text-sm shadow-md">
                    {deptName}
                  </div>
                  <div className="space-y-2.5 flex-1">
                    {deptEmployees.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => openAssignModal(dept.nameEn)}
                        className="w-full px-3 py-3 rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/70 text-xs text-[#A9BCDC] hover:border-[#2F6BF0] hover:text-white transition-colors cursor-pointer"
                      >
                        + {L("إضافة عضو للقسم", "Add member")}
                      </button>
                    ) : (
                      deptEmployees.map((emp) => (
                        <button
                          key={`${emp.department}-${emp.employeeName}`}
                          type="button"
                          onClick={() => {
                            setSelectedDept(dept.nameEn)
                            switchView("employees")
                          }}
                          className="w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-start transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-7 h-7 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                              {emp.employeeName.charAt(0)}
                            </span>
                            <span className="text-xs font-bold text-white truncate">{emp.employeeName}</span>
                          </div>
                          <span className="text-[10px] font-mono text-[#8FB4FF] shrink-0">
                            {emp.tasks.length}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </GlassCard>
      ) : viewMode === "employees" ? (
        employeeGroups.length === 0 ? (
          <div className="p-12 rounded-3xl border border-dashed border-white/15 bg-white/[0.02] text-center space-y-3">
            <CheckSquare className="w-10 h-10 text-slate-500 mx-auto" />
            <p className="text-sm font-bold text-white">
              {L("لا توجد مهام مسجلة لهذا القسم بعد", "No tasks assigned in this department yet")}
            </p>
            <Button onClick={() => openAssignModal()} size="sm" className="rounded-xl bg-primary text-white text-xs font-bold">
              <Plus className="w-3.5 h-3.5 me-1" />
              {L("إضافة أول مهمة", "Assign First Task")}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {employeeGroups.map((group) => {
              const completedCount = group.tasks.filter((t) => t.status === "completed").length
              const pct = Math.round((completedCount / group.tasks.length) * 100)
              return (
                <GlassCard
                  key={`${group.department}-${group.employeeName}`}
                  className="p-5 bg-card/70 border-white/10 space-y-4 shadow-xl"
                >
                  {/* Employee Header (NO Job Title — strictly Name + Department + Task count) */}
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] font-black text-sm shrink-0">
                        {group.employeeName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold text-white truncate">
                          {group.employeeName}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-[10px] font-bold mt-0.5">
                          {localizeDeptOrTask(group.department)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono text-[#A9BCDC]">
                        {completedCount}/{group.tasks.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => openAssignModal(group.department, group.employeeName)}
                        title={L("إسناد مهمة لهذا الموظف", "Add task for this employee")}
                        className="p-1.5 rounded-lg bg-[#2F6BF0] hover:bg-[#2559D4] text-white transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Completion Bar */}
                  <div className="w-full h-1.5 rounded-full bg-[#091936] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2F6BF0] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Employee's Tasks List */}
                  <div className="space-y-2.5">
                    {group.tasks.map((task) => {
                      const st = getStatusBadge(task.status)
                      return (
                        <div
                          key={task.id}
                          className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-primary/40 transition-all space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${st.cls}`}>
                                  {st.label}
                                </span>
                                <h4 className="text-xs font-bold text-white">{localizeDeptOrTask(task.title)}</h4>
                              </div>
                              {task.description && (
                                <p className="text-[11px] text-slate-400 leading-relaxed">{task.description}</p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => deleteTaskMutation.mutate(task.id)}
                              className="p-1 text-slate-500 hover:text-rose-400 transition-colors shrink-0 cursor-pointer"
                              aria-label="Delete task"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px]">
                            <button
                              type="button"
                              onClick={() => handleStepStatus(task, -1)}
                              disabled={task.status === "todo"}
                              className="inline-flex items-center gap-1 text-slate-400 hover:text-white disabled:opacity-25 font-bold cursor-pointer"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                              <span>{L("تراجع", "Back")}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStepStatus(task, 1)}
                              disabled={task.status === "completed"}
                              className="inline-flex items-center gap-1 text-primary hover:text-white disabled:opacity-25 font-bold cursor-pointer"
                            >
                              <span>{task.status === "review" ? L("اعتماد كمكتملة", "Mark Done") : L("تقدم للمرحلة التالية", "Advance")}</span>
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </GlassCard>
              )
            })}
          </div>
        )
      ) : (
        /* Board View (Also strictly NO job titles) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
          {columns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id)
            return (
              <div key={col.id} className="space-y-3.5 bg-[#0C1F44] p-4 rounded-3xl border border-[#1E3B75] min-h-[420px]">
                <div className="flex items-center justify-between px-1 pb-2 border-b border-[#1E3B75]">
                  <span className={`text-sm font-extrabold ${col.color}`}>{col.title}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold border ${col.badgeBg}`}>
                    {colTasks.length}
                  </span>
                </div>

                {colTasks.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground border border-dashed border-white/10 rounded-2xl">
                    {L("لا توجد مهام", "No tasks")}
                  </div>
                ) : (
                  colTasks.map((task) => (
                <GlassCard key={task.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md bg-[#091936] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF]">
                      {task.department}
                    </span>
                        <button
                          type="button"
                          onClick={() => deleteTaskMutation.mutate(task.id)}
                          className="p-1 text-muted-foreground hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      <h4 className="text-xs font-bold text-white leading-snug">{task.title}</h4>
                      {task.description && (
                        <p className="text-[11px] text-muted-foreground line-clamp-2">{task.description}</p>
                      )}

                      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                        <div className="w-6 h-6 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-white font-bold text-[10px] shrink-0">
                          {task.assignedToName.charAt(0)}
                        </div>
                        <span className="text-[11px] font-bold text-white truncate">{task.assignedToName}</span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px]">
                        <button
                          type="button"
                          onClick={() => handleStepStatus(task, -1)}
                          disabled={task.status === "todo"}
                          className="text-muted-foreground hover:text-white disabled:opacity-25 font-bold cursor-pointer"
                        >
                          {L("سابق", "Prev")}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStepStatus(task, 1)}
                          disabled={task.status === "completed"}
                          className="text-primary hover:text-white disabled:opacity-25 font-bold cursor-pointer"
                        >
                          {L("التالي", "Next")}
                        </button>
                      </div>
                    </GlassCard>
                  ))
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Assign Task Modal (NO Job Title Field!) */}
      {isAddTaskOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-xl bg-card border border-white/15 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  <span>{L("إسناد مهمة لموظف في القسم", "Assign Task to Employee")}</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {L("حدد القسم والموظف والمهمة فقط (بدون مسمى وظيفي)", "Select department, employee name, and task (no titles)")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddTaskOpen(false)}
                className="text-muted-foreground hover:text-white p-2 rounded-xl hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!taskForm.title.trim() || !taskForm.assignedToName.trim() || !taskForm.department.trim()) {
                  toast.error(L("يرجى تعبئة القسم واسم الموظف والمهمة", "Department, employee name, and task are required"))
                  return
                }
                createTaskMutation.mutate(taskForm)
              }}
              className="space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-bold mb-1.5">{L("القسم *", "Department *")}</label>
                  <select
                    value={taskForm.department}
                    onChange={(e) => setTaskForm({ ...taskForm, department: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 text-white focus:outline-none focus:border-primary/50"
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.nameEn} className="bg-card text-white">
                        {language === "ar" ? `${d.nameAr} (${d.nameEn})` : d.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white font-bold mb-1.5">{L("اسم الموظف *", "Employee Name *")}</label>
                  <input
                    type="text"
                    required
                    value={taskForm.assignedToName}
                    onChange={(e) => setTaskForm({ ...taskForm, assignedToName: e.target.value })}
                    placeholder={L("اكتب اسم الموظف...", "Enter employee name...")}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50"
                  />
                </div>
              </div>

              {/* Quick Employee Chips inside Selected Department */}
              {activeDepartmentObj?.employees && activeDepartmentObj.employees.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-slate-400">{L("موظفو القسم:", "Dept Employees:")}</span>
                  {activeDepartmentObj.employees.map((emp) => (
                    <button
                      key={emp}
                      type="button"
                      onClick={() => setTaskForm({ ...taskForm, assignedToName: emp })}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-primary/20 border border-white/10 text-[11px] text-white cursor-pointer"
                    >
                      {emp}
                    </button>
                  ))}
                </div>
              )}

              {/* Quick Task Preset Pills for Selected Department */}
              {activeDepartmentObj?.presetTasks && activeDepartmentObj.presetTasks.length > 0 && (
                <div className="space-y-1.5">
                  <span className="block text-[11px] text-slate-400 font-bold">
                    {L("مهام جاهزة للقسم (اضغط للاختيار):", "Quick Department Tasks (click to select):")}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {activeDepartmentObj.presetTasks.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTaskForm({ ...taskForm, title: preset })}
                        className={`px-3 py-1 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                          taskForm.title === preset
                            ? "bg-primary/25 border-primary text-white"
                            : "bg-white/5 border-white/10 text-slate-300 hover:border-primary/40"
                        }`}
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-white font-bold mb-1.5">{L("المهمة المطلوبة *", "Task *")}</label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder={L("مثال: قيود يومية، كتابة محتوى، خطة تسويقية...", "e.g. Accounting entries, Content writing, Marketing plan...")}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1.5">{L("تفاصيل المهمة", "Task Details")}</label>
                <textarea
                  rows={2}
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder={L("ملاحظات أو تفاصيل إضافية حول المهمة...", "Optional details...")}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-3.5 text-white focus:outline-none focus:border-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-bold mb-1.5">{L("الأولوية", "Priority")}</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as any })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3 py-2.5 text-white"
                  >
                    <option value="urgent" className="bg-card">{L("عاجل", "Urgent")}</option>
                    <option value="high" className="bg-card">{L("مهم", "High")}</option>
                    <option value="normal" className="bg-card">{L("عادي", "Normal")}</option>
                    <option value="low" className="bg-card">{L("منخفض", "Low")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white font-bold mb-1.5">{L("المهلة (أيام)", "Due Days")}</label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={taskForm.dueDays}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDays: parseInt(e.target.value, 10) || 3 })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3 py-2.5 text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddTaskOpen(false)}
                  className="rounded-2xl border-white/10 text-white font-bold text-xs px-5 h-10"
                >
                  {L("إلغاء", "Cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={createTaskMutation.isPending}
                  className="rounded-2xl bg-primary text-white font-bold text-xs px-6 h-10"
                >
                  {createTaskMutation.isPending ? L("جاري الحفظ...", "Saving...") : L("حفظ المهمة", "Save Task")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Department Modal */}
      {isAddDeptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-card border border-white/15 rounded-3xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-emerald-400" />
                <span>{L("إضافة قسم جديد", "Create New Department")}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddDeptOpen(false)}
                className="text-muted-foreground hover:text-white p-1.5 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!deptForm.nameEn.trim() && !deptForm.nameAr.trim()) return
                createDeptMutation.mutate(deptForm)
              }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-white font-bold mb-1.5">{L("اسم القسم (English) *", "Department Name (English) *")}</label>
                <input
                  type="text"
                  required
                  value={deptForm.nameEn}
                  onChange={(e) => setDeptForm({ ...deptForm, nameEn: e.target.value })}
                  placeholder="e.g. Operations"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1.5">{L("اسم القسم (بالعربية)", "Department Name (Arabic)")}</label>
                <input
                  type="text"
                  value={deptForm.nameAr}
                  onChange={(e) => setDeptForm({ ...deptForm, nameAr: e.target.value })}
                  placeholder="مثال: العمليات"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1.5">
                  {L("المهام الافتراضية للقسم (مفصولة بفاصلة)", "Default Tasks (comma-separated)")}
                </label>
                <input
                  type="text"
                  value={deptForm.presetTasksText}
                  onChange={(e) => setDeptForm({ ...deptForm, presetTasksText: e.target.value })}
                  placeholder="Task 1, Task 2, Task 3"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <Button type="button" variant="outline" onClick={() => setIsAddDeptOpen(false)} className="rounded-xl text-xs">
                  {L("إلغاء", "Cancel")}
                </Button>
                <Button type="submit" disabled={createDeptMutation.isPending} className="rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
                  {L("إضافة القسم", "Create Department")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ContinueJourneyStrip
        items={[
          {
            title: "الصلاحيات والموافقات",
            description: "اعتماد الطلبات ومصفوفة الصلاحيات",
            to: "/admin/approvals",
            accent: "cobalt",
          },
          {
            title: "الموظفون",
            description: "بيانات الفريق وتوزيع المسؤوليات",
            to: "/admin/employees",
            accent: "sky",
          },
          {
            title: "التقارير",
            description: "متابعة إنجاز الإدارات",
            to: "/admin/reports",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
