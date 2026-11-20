/**
 * features/admin/pages/AdminTasksPage.tsx
 *
 * Employee Task Sharing & Team Collaboration Board (نظام مشاركة المهام وفرق العمل)
 * Kanban-style board allowing teams and internal employees to share tasks,
 * assign deliverables, set priorities, and track progress across departments.
 */
import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { adminService } from "../services/admin.service"
import type { EmployeeTaskItem } from "../types/admin.types"
import { useTranslation } from "@/i18n"
import {
  CheckSquare,
  Plus,
  Search,
  Trash2,
  ChevronRight,
  ChevronLeft,
  X,
  RefreshCw,
} from "lucide-react"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import toast from "react-hot-toast"

export function AdminTasksPage() {
  const { language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const queryClient = useQueryClient()

  // Filters & Modal States
  const [selectedDept, setSelectedDept] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Form State
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedToName: "زيد التميمي",
    assignedToRole: "مصمم واجهات وتجربة المستخدم UI/UX",
    assignedToAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
    department: "الفريق الإبداعي",
    priority: "high" as "urgent" | "high" | "normal" | "low",
    dueDays: 3,
    tags: "UI/UX, التصميم, الحملات",
  })

  // Fetch Tasks
  const { data, refetch, isFetching } = useQuery({
    queryKey: ["admin", "tasks", selectedDept, searchQuery],
    queryFn: () => adminService.getEmployeeTasks({ department: selectedDept, q: searchQuery }),
  })

  const tasks = data?.tasks || []

  // Update Status Mutation
  const statusMutation = useMutation({
    mutationFn: ({ id, status, completionPercentage }: { id: number; status: string; completionPercentage?: number }) =>
      adminService.updateTaskStatus(id, status, completionPercentage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] })
      toast.success(L("تم تحديث حالة المهمة بنجاح!", "Task status updated!"))
    },
    onError: () => {
      toast.error(L("فشل في تحديث المهمة", "Failed to update task"))
    },
  })

  // Create Task Mutation
  const createMutation = useMutation({
    mutationFn: (payload: any) => adminService.createEmployeeTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] })
      toast.success(L("تم إنشاء المهمة وتكليف الموظف بها بنجاح!", "Task created and assigned successfully!"))
      setIsAddModalOpen(false)
      setTaskForm({
        title: "",
        description: "",
        assignedToName: "زيد التميمي",
        assignedToRole: "مصمم واجهات وتجربة المستخدم UI/UX",
        assignedToAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
        department: "الفريق الإبداعي",
        priority: "high",
        dueDays: 3,
        tags: "UI/UX, التصميم, الحملات",
      })
    },
    onError: () => {
      toast.error(L("فشل في إنشاء المهمة", "Failed to create task"))
    },
  })

  // Delete Task Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminService.deleteEmployeeTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] })
      toast.success(L("تم حذف المهمة بنجاح", "Task deleted"))
    },
  })

  const departments = [
    "الفريق الإبداعي",
    "هندسة المنصة",
    "أبحاث الذكاء الاصطناعي R&D",
    "الموارد البشرية والتقييم",
    "المالية والعمليات",
  ]

  const columns: Array<{ id: EmployeeTaskItem["status"]; title: string; color: string; badgeBg: string }> = [
    { id: "todo", title: L("قيد الانتظار", "To Do"), color: "text-amber-400", badgeBg: "bg-amber-500/10 border-amber-500/20 text-amber-400" },
    { id: "in_progress", title: L("جاري التنفيذ", "In Progress"), color: "text-primary", badgeBg: "bg-primary/10 border-primary/20 text-primary" },
    { id: "review", title: L("المراجعة والاعتماد", "Under Review"), color: "text-cyan-400", badgeBg: "bg-cyan-500/10 border-cyan-500/20 text-cyan-400" },
    { id: "completed", title: L("مكتملة", "Completed"), color: "text-emerald-400", badgeBg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" },
  ]

  const handleNextStatus = (task: EmployeeTaskItem) => {
    const order: EmployeeTaskItem["status"][] = ["todo", "in_progress", "review", "completed"]
    const idx = order.indexOf(task.status)
    if (idx < order.length - 1) {
      statusMutation.mutate({ id: task.id, status: order[idx + 1] })
    }
  }

  const handlePrevStatus = (task: EmployeeTaskItem) => {
    const order: EmployeeTaskItem["status"][] = ["todo", "in_progress", "review", "completed"]
    const idx = order.indexOf(task.status)
    if (idx > 0) {
      statusMutation.mutate({ id: task.id, status: order[idx - 1] })
    }
  }

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskForm.title || !taskForm.assignedToName) {
      toast.error(L("يرجى كتابة عنوان المهمة واسم المكلف", "Please enter task title and assignee name"))
      return
    }
    createMutation.mutate(taskForm)
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 text-start pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900/40 via-card to-card border border-primary/20 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold font-mono">
              <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
              <span>{L("إدارة وتوزيع المهام المؤسسية", "Cross-Functional Task Sharing & Kanban")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight font-heading">
              {L("نظام مشاركة المهام وفرق العمل", "Team Task Sharing & Collaboration Board")}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {L(
                "منظومة توزيع المهام التشاركية بين أعضاء الفريق الإبداعي، مهندسي المنصة، وفرق العمل لمتابعة الإنجاز والمسؤوليات بدقة.",
                "Collaborative Kanban board assigning tasks across Creative, Platform Engineering, AI R&D, and HR squads."
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-bold gap-2 text-xs h-11 px-5 shadow-lg shadow-primary/25 hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              <span>{L("إسناد مهمة جديدة", "Create New Task")}</span>
            </Button>
            <Button
              onClick={() => refetch()}
              disabled={isFetching}
              variant="outline"
              size="sm"
              className="rounded-2xl border-white/10 bg-white/5 text-white font-bold gap-2 text-xs h-11 px-4"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-primary" : ""}`} />
            </Button>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <GlassCard className="p-4 bg-card/60 border-white/10 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={L("ابحث عن مهمة، اسم الموظف، أو التاج...", "Search tasks, assignee, tags...")}
            className="w-full bg-white/5 border border-white/10 rounded-2xl ps-10 pe-4 py-2 text-xs text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
          />
        </div>

        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-2xl px-4 py-2 text-xs text-white focus:outline-none focus:border-primary/50 shrink-0 w-full sm:w-auto"
        >
          <option value="" className="bg-card text-white">{L("جميع الأقسام وفرق العمل", "All Departments")}</option>
          {departments.map((d, i) => (
            <option key={i} value={d} className="bg-card text-white">{d}</option>
          ))}
        </select>
      </GlassCard>

      {/* Kanban Board 4 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id)
          return (
            <div key={col.id} className="space-y-4 bg-white/5 p-4 rounded-3xl border border-white/10 backdrop-blur-md min-h-[500px]">
              {/* Column Header */}
              <div className="flex items-center justify-between px-2 pb-2 border-b border-white/10">
                <span className={`text-sm font-extrabold ${col.color} flex items-center gap-2`}>
                  <span>{col.title}</span>
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-mono font-bold border ${col.badgeBg}`}>
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks List */}
              <div className="space-y-3.5">
                {colTasks.length === 0 ? (
                  <div className="p-8 text-center text-xs text-muted-foreground border border-dashed border-white/10 rounded-2xl">
                    {L("لا توجد مهام في هذا العمود", "No tasks in this column")}
                  </div>
                ) : (
                  colTasks.map((task) => (
                    <GlassCard
                      key={task.id}
                      className="p-4 bg-card/80 border-white/10 hover:border-primary/50 transition-all space-y-3 shadow-lg relative group"
                    >
                      {/* Priority & Delete */}
                      <div className="flex items-center justify-between">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase font-mono border ${
                            task.priority === "urgent"
                              ? "bg-rose-500/20 text-rose-400 border-rose-500/30"
                              : task.priority === "high"
                              ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                              : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                          }`}
                        >
                          {task.priority}
                        </span>

                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-muted-foreground font-mono">{task.department}</span>
                          <button
                            onClick={() => deleteMutation.mutate(task.id)}
                            className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-rose-400 transition-opacity"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Title & Desc */}
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-white leading-snug">{task.title}</h4>
                        {task.description && (
                          <p className="text-[11px] text-muted-foreground line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {/* Assignee Avatar & Info (e.g. Zaid UI Designer) */}
                      <div className="flex items-center gap-2.5 pt-2 border-t border-white/10">
                        {task.assignedToAvatar ? (
                          <img
                            src={task.assignedToAvatar}
                            alt={task.assignedToName}
                            className="w-7 h-7 rounded-full object-cover border border-white/15 shrink-0"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-[10px] shrink-0">
                            {task.assignedToName.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-white truncate">{task.assignedToName}</div>
                          <div className="text-[10px] text-primary truncate font-medium">{task.assignedToRole}</div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                          <span>{L("نسبة الإنجاز", "Progress")}</span>
                          <span className="text-white font-bold">{task.completionPercentage}%</span>
                        </div>
                        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              task.completionPercentage === 100
                                ? "bg-emerald-400"
                                : "bg-gradient-to-r from-primary to-accent"
                            }`}
                            style={{ width: `${task.completionPercentage}%` }}
                          />
                        </div>
                      </div>

                      {/* Status Transition Arrows */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/5">
                        <button
                          onClick={() => handlePrevStatus(task)}
                          disabled={task.status === "todo"}
                          className="p-1 rounded-lg text-muted-foreground hover:text-white hover:bg-white/5 disabled:opacity-20 text-[10px] flex items-center gap-1 font-bold"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                          <span>{L("سابق", "Prev")}</span>
                        </button>

                        <button
                          onClick={() => handleNextStatus(task)}
                          disabled={task.status === "completed"}
                          className="p-1 rounded-lg text-primary hover:text-white hover:bg-primary/20 disabled:opacity-20 text-[10px] flex items-center gap-1 font-bold"
                        >
                          <span>{L("التالي", "Next")}</span>
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </GlassCard>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Create Task Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-xl bg-card border border-white/15 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-primary" />
                  <span>{L("إسناد مهمة تشاركية جديدة", "Create & Assign Team Task")}</span>
                </h3>
                <p className="text-xs text-muted-foreground">
                  {L("تكليف أحد أعضاء فرق العمل بمهمة تنفيذية وتحديد الأولويات", "Delegate task to team members with timeline and priority")}
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-muted-foreground hover:text-white p-2 rounded-2xl hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-white font-bold mb-1.5">{L("عنوان المهمة *", "Task Title *")}</label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder={L("أدخل عنوان المهمة بشكل دقيق وموجز...", "Enter concise task title...")}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1.5">{L("تفاصيل ومخرجات المهمة", "Task Description")}</label>
                <textarea
                  rows={3}
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder={L("ما المطلوب تحقيقه بالضبط في هذه المهمة؟", "What are the exact deliverables for this task?")}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-primary/50 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-bold mb-1.5">{L("المسند إليه (اسم الموظف) *", "Assignee Name *")}</label>
                  <input
                    type="text"
                    required
                    value={taskForm.assignedToName}
                    onChange={(e) => setTaskForm({ ...taskForm, assignedToName: e.target.value })}
                    placeholder="زيد التميمي"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-white font-bold mb-1.5">{L("الدور أو التخصص", "Assignee Role")}</label>
                  <input
                    type="text"
                    value={taskForm.assignedToRole}
                    onChange={(e) => setTaskForm({ ...taskForm, assignedToRole: e.target.value })}
                    placeholder="مصمم واجهات المستخدم UI Designer"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-white font-bold mb-1.5">{L("القسم أو الفريق *", "Department *")}</label>
                  <select
                    value={taskForm.department}
                    onChange={(e) => setTaskForm({ ...taskForm, department: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  >
                    {departments.map((d, i) => (
                      <option key={i} value={d} className="bg-card text-white">{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white font-bold mb-1.5">{L("الأولوية", "Priority")}</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value as any })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  >
                    <option value="urgent" className="bg-card text-white">{L("عاجلة جداً (Urgent)", "Urgent")}</option>
                    <option value="high" className="bg-card text-white">{L("عالية (High)", "High")}</option>
                    <option value="normal" className="bg-card text-white">{L("متوسطة (Normal)", "Normal")}</option>
                    <option value="low" className="bg-card text-white">{L("منخفضة (Low)", "Low")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white font-bold mb-1.5">{L("المهلة (بالأيام)", "Due Days")}</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={taskForm.dueDays}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDays: parseInt(e.target.value, 10) || 3 })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-3 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-bold mb-1.5">{L("الوسوم أو التاجات (Tags)", "Tags")}</label>
                <input
                  type="text"
                  value={taskForm.tags}
                  onChange={(e) => setTaskForm({ ...taskForm, tags: e.target.value })}
                  placeholder="UI/UX, الحملات, الهوية"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-2xl border-white/10 text-white font-bold text-xs px-5 h-10"
                >
                  {L("إلغاء", "Cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-2xl bg-primary text-white font-bold text-xs px-6 h-10 shadow-lg shadow-primary/25 hover:opacity-90"
                >
                  {createMutation.isPending ? L("جارٍ الإسناد...", "Assigning...") : L("إسناد المهمة الآن", "Assign Task")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
