import { useState } from "react"
import { CalendarDays, CheckCircle2, Plus, Users, Briefcase, Award, Clock } from "lucide-react"
import type { TeamMember } from "../../types/candidate.types"

interface WeeklyTask {
  id: string
  day: string
  title: string
  assignee: string
  done: boolean
}

interface TeamWeeklyWorkspacePanelProps {
  teamName: string
  members: TeamMember[]
  isOwner?: boolean
  isRtl?: boolean
}

const WEEK_DAYS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"]
const WEEK_DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu"]

export function TeamWeeklyWorkspacePanel({
  teamName,
  members,
  isOwner = false,
  isRtl = true,
}: TeamWeeklyWorkspacePanelProps) {
  const days = isRtl ? WEEK_DAYS_AR : WEEK_DAYS_EN
  const [tasks, setTasks] = useState<WeeklyTask[]>([
    {
      id: "wt-1",
      day: days[0],
      title: isRtl ? "مراجعة تصميم الواجهة الرئيسية" : "Review landing UI wireframe",
      assignee: members[0]?.name || (isRtl ? "قائد الفريق" : "Team Lead"),
      done: true,
    },
    {
      id: "wt-2",
      day: days[1],
      title: isRtl ? "ربط واجهات البرمجة والبيانات" : "Connect REST APIs & data sync",
      assignee: members[1]?.name || (isRtl ? "مطور خلفية" : "Backend Dev"),
      done: false,
    },
    {
      id: "wt-3",
      day: days[3],
      title: isRtl ? "اختبار التجربة وتجهيز العرض" : "QA usability test & client demo",
      assignee: members[2]?.name || teamName,
      done: false,
    },
  ])

  const [newTaskDay, setNewTaskDay] = useState(days[0])
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const [newTaskAssignee, setNewTaskAssignee] = useState(members[0]?.name || (isRtl ? "الفريق" : "Squad"))

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return
    setTasks((prev) => [
      ...prev,
      {
        id: `wt-${Date.now()}`,
        day: newTaskDay,
        title: newTaskTitle.trim(),
        assignee: newTaskAssignee,
        done: false,
      },
    ])
    setNewTaskTitle("")
  }

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  const totalMembers = members.length
  const completedTasks = tasks.filter((t) => t.done).length
  const estExperience = Math.max(totalMembers * 4, 4)

  return (
    <div className="space-y-6">
      {/* 4-KPI Squad Strip (Screenshot #4) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[#A9BCDC]">{isRtl ? "عدد الأعضاء" : "Members"}</div>
            <div className="text-2xl font-black text-white mt-0.5 tabular-nums">{totalMembers}</div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF]">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[#A9BCDC]">{isRtl ? "مجموع سنوات الخبرة" : "Combined Exp."}</div>
            <div className="text-2xl font-black text-white mt-0.5 tabular-nums">{estExperience}</div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF]">
            <Clock className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[#A9BCDC]">{isRtl ? "المهام المنجزة" : "Completed"}</div>
            <div className="text-2xl font-black text-white mt-0.5 tabular-nums">
              {completedTasks}/{tasks.length}
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF]">
            <Briefcase className="w-4 h-4" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] text-[#A9BCDC]">{isRtl ? "تقييم الجاهزية" : "Squad Readiness"}</div>
            <div className="text-2xl font-black text-[#8FB4FF] mt-0.5 tabular-nums">94%</div>
          </div>
          <div className="h-10 w-10 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/40 flex items-center justify-center text-[#8FB4FF]">
            <Award className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Weekly Schedule & Tasks Board (Sunday -> Thursday) */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-heading">
              <CalendarDays className="w-4 h-4 text-[#8FB4FF]" />
              {isRtl ? "مهام الأسبوع وتوزيع الأدوار" : "Weekly Sprint & Role Tasks"}
            </h3>
            <p className="text-xs text-[#A9BCDC] mt-0.5">
              {isRtl ? "خطة عمل الفريق من الأحد إلى الخميس — انقر على المهمة لتحديث الإنجاز" : "Sunday–Thursday team board — click tasks to toggle status"}
            </p>
          </div>
          <span className="rounded-lg border border-[#1E3B75] bg-[#091936] px-2.5 py-1 text-[11px] font-bold text-[#8FB4FF]">
            {completedTasks} / {tasks.length} {isRtl ? "مكتملة" : "Done"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {days.map((day) => {
            const dayTasks = tasks.filter((t) => t.day === day)
            return (
              <div
                key={day}
                className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3 space-y-2 min-h-[120px]"
              >
                <div className="flex items-center justify-between border-b border-[#1E3B75]/70 pb-1.5">
                  <span className="text-xs font-bold text-white">{day}</span>
                  <span className="text-[10px] font-bold text-[#8FB4FF]">{dayTasks.length}</span>
                </div>
                {dayTasks.length === 0 ? (
                  <p className="text-[11px] text-[#4C6599] pt-2">
                    {isRtl ? "لا مهام مجدولة" : "No tasks"}
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {dayTasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className={`w-full text-start rounded-lg border p-2 transition-colors cursor-pointer ${
                          task.done
                            ? "border-[#2F6BF0]/40 bg-[#2F6BF0]/10 text-[#D7E3F8]"
                            : "border-[#1E3B75] bg-[#0C1F44] text-white hover:border-[#2F6BF0]"
                        }`}
                      >
                        <div className="flex items-start gap-1.5">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              task.done ? "text-[#2F6BF0]" : "text-[#4C6599]"
                            }`}
                          />
                          <span className={`text-[11px] font-semibold leading-snug ${task.done ? "line-through text-[#A9BCDC]" : ""}`}>
                            {task.title}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#8FB4FF] mt-1 truncate ps-5">
                          {task.assignee}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Inline Task Creator */}
        {isOwner && (
          <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#1E3B75]/70">
            <select
              value={newTaskDay}
              onChange={(e) => setNewTaskDay(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-2.5 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
            >
              {days.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder={isRtl ? "أضف مهمة جديدة للفريق..." : "Add a weekly squad task..."}
              className="sm:col-span-5 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 text-xs text-white placeholder-[#7A94C2] focus:border-[#2F6BF0] focus:outline-none"
            />
            <select
              value={newTaskAssignee}
              onChange={(e) => setNewTaskAssignee(e.target.value)}
              className="sm:col-span-3 rounded-xl border border-[#1E3B75] bg-[#091936] px-2.5 py-2 text-xs text-white focus:border-[#2F6BF0] focus:outline-none"
            >
              {members.length > 0 ? (
                members.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name}
                  </option>
                ))
              ) : (
                <option value={teamName}>{teamName}</option>
              )}
            </select>
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-3 py-2 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isRtl ? "إضافة" : "Add"}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
