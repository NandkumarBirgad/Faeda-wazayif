import React, { useMemo, useState } from "react"
import {
  Crown,
  GitBranch,
  GraduationCap,
  Briefcase,
  CheckSquare,
  Plus,
  Pencil,
  Trash2,
  UserCheck,
  UserPlus,
  X,
  Loader2,
  Check,
} from "lucide-react"
import type { TeamMember, TeamOrgNode, TeamOrgNodePayload } from "../../types/candidate.types"
import { useCandidateTeamActions } from "../../hooks/useCandidateTeamActions"
import { ModalPortal } from "@/shared/components/ui/ModalPortal"
import toast from "react-hot-toast"

interface TeamOrgTreeProps {
  teamId: string | number
  teamName: string
  orgNodes: TeamOrgNode[]
  members?: TeamMember[]
  editable?: boolean
  isRtl?: boolean
}

interface TreeNodeWithChildren extends TeamOrgNode {
  children: TreeNodeWithChildren[]
}

export const TeamOrgTree: React.FC<TeamOrgTreeProps> = ({
  teamId,
  teamName,
  orgNodes,
  members = [],
  editable = false,
  isRtl = true,
}) => {
  const L = (ar: string, en: string) => (isRtl ? ar : en)
  const { addOrgNodeMutation, updateOrgNodeMutation, deleteOrgNodeMutation } = useCandidateTeamActions(teamId)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingNode, setEditingNode] = useState<TeamOrgNode | null>(null)
  const [parentIdForNew, setParentIdForNew] = useState<number | null>(null)

  const [positionTitle, setPositionTitle] = useState("")
  const [departmentBranch, setDepartmentBranch] = useState("")
  const [memberUserId, setMemberUserId] = useState("")
  const [memberName, setMemberName] = useState("")
  const [tasksText, setTasksText] = useState("")
  const [education, setEducation] = useState("")
  const [experience, setExperience] = useState("")
  const [selectedParentId, setSelectedParentId] = useState<number | null>(null)

  // Build hierarchical forest from flat orgNodes
  const { roots } = useMemo(() => {
    const map = new Map<number, TreeNodeWithChildren>()
    orgNodes.forEach((n) => {
      map.set(n.id, { ...n, children: [] })
    })
    const rootList: TreeNodeWithChildren[] = []
    map.forEach((node) => {
      if (node.parentId && map.has(node.parentId)) {
        map.get(node.parentId)!.children.push(node)
      } else {
        rootList.push(node)
      }
    })
    return { roots: rootList }
  }, [orgNodes])

  const openAddModal = (parentId: number | null) => {
    setEditingNode(null)
    setParentIdForNew(parentId)
    setSelectedParentId(parentId)
    setPositionTitle("")
    setDepartmentBranch("")
    setMemberUserId("")
    setMemberName("")
    setTasksText("")
    setEducation("")
    setExperience("")
    setModalOpen(true)
  }

  const openEditModal = (node: TeamOrgNode) => {
    setEditingNode(node)
    setParentIdForNew(node.parentId)
    setSelectedParentId(node.parentId)
    setPositionTitle(node.positionTitle || "")
    setDepartmentBranch(node.departmentBranch || "")
    setMemberUserId(node.memberUserId || "")
    setMemberName(node.memberName || "")
    setTasksText((node.tasks || []).join("\n"))
    setEducation(node.education || "")
    setExperience(node.experience || "")
    setModalOpen(true)
  }

  const handleSelectMember = (uid: string) => {
    setMemberUserId(uid)
    if (!uid) return
    const found = members.find((m) => String(m.userId) === String(uid) || String(m.id) === String(uid))
    if (found) {
      setMemberName(found.name)
      if (!education.trim() && found.education) setEducation(found.education)
      if (!experience.trim() && found.experience) setExperience(found.experience)
    }
  }

  const handleSaveNode = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!positionTitle.trim()) {
      toast.error(L("يرجى إدخال المسمى الوظيفي للدور", "Please enter position title"))
      return
    }
    const payload: TeamOrgNodePayload = {
      parentId: selectedParentId ?? parentIdForNew,
      positionTitle: positionTitle.trim(),
      departmentBranch: departmentBranch.trim(),
      memberUserId: memberUserId || null,
      memberName: memberName.trim() || null,
      tasks: tasksText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      education: education.trim(),
      experience: experience.trim(),
    }

    try {
      if (editingNode) {
        await updateOrgNodeMutation.mutateAsync({
          id: teamId,
          nodeId: editingNode.id,
          payload,
        })
        toast.success(L("تم تحديث بيانات العقدة في الهيكل بنجاح", "Role updated in team tree"))
      } else {
        await addOrgNodeMutation.mutateAsync({ id: teamId, payload })
        toast.success(L("تمت إضافة الدور للهيكل التنظيمي بنجاح", "Added role to team tree"))
      }
      setModalOpen(false)
    } catch (err: any) {
      toast.error(err?.response?.data?.message || L("تعذر حفظ التعديلات", "Failed to save"))
    }
  }

  const handleDeleteNode = async (node: TeamOrgNode) => {
    if (node.isRoot) return
    try {
      await deleteOrgNodeMutation.mutateAsync({ id: teamId, nodeId: node.id })
      toast.success(L("تم حذف الدور من الشجرة التنظيمية", "Removed role from team tree"))
    } catch (err: any) {
      toast.error(err?.response?.data?.message || L("تعذر حذف الدور", "Failed to remove"))
    }
  }

  const renderNodeCard = (node: TreeNodeWithChildren, depth: number) => {
    const isRootCard = node.isRoot || depth === 0
    return (
      <div
        className={`relative rounded-2xl border p-4 sm:p-5 text-start transition-all shadow-xl ${
          isRootCard
            ? "bg-gradient-to-br from-[#0F2247] via-[#0B1830] to-[#081326] border-[#22C7F2]/45 ring-1 ring-[#22C7F2]/20 w-full max-w-md mx-auto"
            : depth === 1
            ? "bg-[#0B182E]/95 border-emerald-400/30 hover:border-emerald-400/55 w-full"
            : "bg-[#081326]/95 border-white/12 hover:border-[#22C7F2]/40 w-full"
        }`}
      >
        {/* Top Header: Position Title (Underlined like org chart) + Branch Tag + Actions */}
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              {isRootCard ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-bold">
                  <Crown className="w-3 h-3" />
                  <span>{L("القيادة العليا", "Executive Root")}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-[10px] font-bold">
                  <GitBranch className="w-3 h-3" />
                  <span>{node.departmentBranch || L(`المستوى ${depth + 1}`, `Tier ${depth + 1}`)}</span>
                </span>
              )}
              {node.isOpenSeat && (
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-[10px] font-bold">
                  {L("مقعد قيد التشكيل", "Forming Seat")}
                </span>
              )}
            </div>
            <h4 className="text-sm sm:text-base font-extrabold text-white underline underline-offset-4 decoration-[#22C7F2]/60 leading-snug">
              {node.positionTitle}
            </h4>
          </div>

          {editable && (
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openAddModal(node.id)}
                title={L("إضافة دور تابع لهذا القسم", "Add subordinate role")}
                className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => openEditModal(node)}
                title={L("تعديل الدور والمهام والمؤهلات", "Edit role, tasks & credentials")}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              {!node.isRoot && (
                <button
                  type="button"
                  onClick={() => handleDeleteNode(node)}
                  title={L("إزالة من الشجرة", "Remove from tree")}
                  className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Assigned Member Bar */}
        <div className="flex items-center gap-2.5 py-2.5">
          {node.avatarUrl ? (
            <img
              src={node.avatarUrl}
              alt={node.memberName || node.positionTitle}
              className="w-8 h-8 rounded-xl object-cover border border-white/15 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center text-cyan-300 text-xs font-bold shrink-0">
              {node.memberName ? node.memberName.charAt(0) : <UserPlus className="w-3.5 h-3.5 opacity-70" />}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs font-bold text-white flex items-center gap-1.5 truncate">
              <span>{node.memberName || L("مرشح / شاغر ضمن التشكيل", "Assigned / Forming Role")}</span>
              {node.memberUserId && <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
            </div>
          </div>
        </div>

        {/* Tasks List (Bulleted like reference diagram) */}
        {node.tasks && node.tasks.length > 0 && (
          <div className="mt-1 pt-2 border-t border-white/8 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
              <CheckSquare className="w-3.5 h-3.5 shrink-0" />
              <span>{L("المهام والمسؤوليات:", "Tasks & Responsibilities:")}</span>
            </div>
            <ul className="space-y-1 text-[11px] text-slate-200 leading-relaxed ps-1">
              {node.tasks.map((task, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-cyan-400 font-bold mt-0.5">-</span>
                  <span>{task}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Educational Qualifications & Practical Experience */}
        {(node.education || node.experience) && (
          <div className="mt-2.5 pt-2.5 border-t border-white/8 space-y-1.5 text-[11px]">
            {node.education && (
              <div className="flex items-start gap-1.5 text-slate-300">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-indigo-200 me-1">
                    {L("المؤهل العلمي:", "Education:")}
                  </span>
                  <span>{node.education}</span>
                </div>
              </div>
            )}
            {node.experience && (
              <div className="flex items-start gap-1.5 text-slate-300">
                <Briefcase className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-emerald-300 me-1">
                    {L("الخبرة العملية:", "Practical Experience:")}
                  </span>
                  <span>{node.experience}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  // Recursive sub-branch tree renderer (matches vertical-rail tree under leads)
  const renderSubTree = (node: TreeNodeWithChildren, depth: number) => (
    <div key={node.id} className="flex flex-col">
      {renderNodeCard(node, depth)}
      {node.children.length > 0 && (
        <div
          className={`mt-3 ${isRtl ? "pe-3 sm:pe-5 border-e-2" : "ps-3 sm:ps-5 border-s-2"} border-cyan-400/30 space-y-3`}
        >
          {node.children.map((child) => (
            <div key={child.id} className="relative">
              <span
                className={`hidden sm:block absolute top-6 ${
                  isRtl ? "-end-5" : "-start-5"
                } w-4 h-0.5 bg-cyan-400/35`}
              />
              {renderSubTree(child, depth + 1)}
            </div>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B182E]/90 p-4 sm:p-5">
        <div className="space-y-1 text-start">
          <div className="flex items-center gap-2 text-sm font-extrabold text-white">
            <GitBranch className="w-4 h-4 text-[#22C7F2]" />
            <span>{L(`الهيكل الشجري لتشكيل فريق: ${teamName}`, `Team Org Tree Structure: ${teamName}`)}</span>
          </div>
          <p className="text-xs text-slate-400">
            {L(
              "توزيع هرمي متكامل يوضح القيادات، المسميات الوظيفية، المهام، المؤهلات العلمية، والخبرات العملية لكل عضو.",
              "Hierarchical org tree displaying titles, tasks, educational qualifications, and practical experience for each team role."
            )}
          </p>
        </div>

        {editable && (
          <button
            type="button"
            onClick={() => openAddModal(roots[0]?.id ?? null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#124BC9] to-cyan-600 hover:brightness-110 text-white text-xs font-bold shadow-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{L("إضافة دور / فرع جديد للشجرة", "Add Tree Role / Branch")}</span>
          </button>
        )}
      </div>

      {/* Tree Visualization */}
      {roots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0B182E]/60 p-8 text-center space-y-3">
          <GitBranch className="w-8 h-8 text-cyan-400 mx-auto opacity-60" />
          <p className="text-sm text-slate-300">
            {L("لم يتم بناء الهيكل الشجري بعد.", "No org tree roles configured yet.")}
          </p>
        </div>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-[#071224]/90 p-4 sm:p-7 overflow-x-auto">
          {roots.map((root) => (
            <div key={root.id} className="space-y-0">
              {/* Root Card (CEO / Founder) */}
              {renderNodeCard(root, 0)}

              {/* Level 2 Horizontal Branches */}
              {root.children.length > 0 && (
                <div className="relative pt-6">
                  {/* Vertical Stem down from Root */}
                  <div className="w-0.5 h-6 bg-cyan-400/45 mx-auto -mt-6" />

                  {/* Horizontal Connector Bar when 2+ Level-2 branches */}
                  {root.children.length > 1 && (
                    <div className="hidden lg:block h-0.5 bg-cyan-400/35 mx-16 mb-0" />
                  )}

                  <div
                    className={`grid grid-cols-1 ${
                      root.children.length === 1
                        ? "lg:grid-cols-1 max-w-xl mx-auto"
                        : root.children.length === 2
                        ? "lg:grid-cols-2"
                        : "lg:grid-cols-3"
                    } gap-6 items-start`}
                  >
                    {root.children.map((branch) => (
                      <div key={branch.id} className="flex flex-col">
                        <div className="hidden lg:block w-0.5 h-5 bg-cyan-400/40 mx-auto" />
                        {renderSubTree(branch, 1)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Org Node Modal */}
      {modalOpen && (
        <ModalPortal>
          <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
            <div
              className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#0B182E] p-6 shadow-2xl space-y-4 my-6"
              dir={isRtl ? "rtl" : "ltr"}
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <GitBranch className="w-4 h-4 text-[#22C7F2]" />
                  <span>
                    {editingNode
                      ? L("تعديل بيانات الدور في الشجرة", "Edit Role in Team Tree")
                      : L("إضافة دور / عضو جديد للهيكل الشجري", "Add New Role to Team Tree")}
                  </span>
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveNode} className="space-y-3.5 text-start">
                {/* Parent selector (hidden for root) */}
                {(!editingNode || !editingNode.isRoot) && orgNodes.length > 0 && (
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {L("يتبع إدارياً لـ (العقدة الأعلى)", "Reports To (Parent Role)")}
                    </label>
                    <select
                      value={selectedParentId ?? ""}
                      onChange={(e) => setSelectedParentId(e.target.value ? Number(e.target.value) : null)}
                      className="w-full rounded-xl border border-white/15 bg-[#081326] px-3 py-2 text-xs text-white focus:border-[#22C7F2] focus:outline-none"
                    >
                      {orgNodes
                        .filter((n) => !editingNode || n.id !== editingNode.id)
                        .map((n) => (
                          <option key={n.id} value={n.id}>
                            {n.positionTitle} {n.memberName ? `(${n.memberName})` : ""}
                          </option>
                        ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {L("المسمى الوظيفي (Title) *", "Position Title *")}
                    </label>
                    <input
                      type="text"
                      required
                      value={positionTitle}
                      onChange={(e) => setPositionTitle(e.target.value)}
                      placeholder={L("مثال: مطور برمجيات أول / مدير هندسي", "e.g. Senior Software Developer")}
                      className="w-full rounded-xl border border-white/15 bg-[#081326] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#22C7F2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {L("القسم / الفرع", "Department / Branch")}
                    </label>
                    <input
                      type="text"
                      value={departmentBranch}
                      onChange={(e) => setDepartmentBranch(e.target.value)}
                      placeholder={L("مثال: الإدارة الهندسية / التسويق / المالية", "e.g. Engineering / Marketing")}
                      className="w-full rounded-xl border border-white/15 bg-[#081326] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#22C7F2] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Assign Member */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {L("ربط بعضو من الفريق (اختياري)", "Assign Joined Member (Optional)")}
                    </label>
                    <select
                      value={memberUserId}
                      onChange={(e) => handleSelectMember(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#081326] px-3 py-2 text-xs text-white focus:border-[#22C7F2] focus:outline-none"
                    >
                      <option value="">{L("— مقعد قيد التشكيل / اسم مخصص —", "— Forming Seat / Custom —")}</option>
                      {members.map((m) => (
                        <option key={m.userId} value={m.userId}>
                          {m.name} ({m.role})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {L("الاسم المعروض", "Display Name")}
                    </label>
                    <input
                      type="text"
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder={L("مثال: علي السالم", "e.g. Ali")}
                      className="w-full rounded-xl border border-white/15 bg-[#081326] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#22C7F2] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Tasks */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    {L("المهام والمسؤوليات (مهمة في كل سطر)", "Tasks & Responsibilities (one per line)")}
                  </label>
                  <textarea
                    rows={3}
                    value={tasksText}
                    onChange={(e) => setTasksText(e.target.value)}
                    placeholder={L(
                      "تصميم معمارية النظام\nبرمجة الواجهات والخدمات الخلفية\nالتوثيق التقني وضمان الجودة QA",
                      "System architecture design\nBackend & frontend implementation\nTechnical documentation & QA"
                    )}
                    className="w-full rounded-xl border border-white/15 bg-[#081326] p-3 text-xs text-white placeholder-slate-500 focus:border-[#22C7F2] focus:outline-none"
                  />
                </div>

                {/* Education & Practical Experience */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {L("المؤهلات العلمية", "Educational Qualifications")}
                    </label>
                    <input
                      type="text"
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      placeholder={L("مثال: بكالوريوس هندسة برمجيات", "e.g. B.Sc. Software Engineering")}
                      className="w-full rounded-xl border border-white/15 bg-[#081326] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#22C7F2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      {L("الخبرة العملية", "Practical Experience")}
                    </label>
                    <input
                      type="text"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      placeholder={L("مثال: 4 سنوات تطوير أنظمة ويب", "e.g. 4 years Full-Stack Dev")}
                      className="w-full rounded-xl border border-white/15 bg-[#081326] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-[#22C7F2] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-white/15 bg-white/5 text-xs font-bold text-slate-300 hover:text-white cursor-pointer"
                  >
                    {L("إلغاء", "Cancel")}
                  </button>
                  <button
                    type="submit"
                    disabled={addOrgNodeMutation.isPending || updateOrgNodeMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#124BC9] to-cyan-600 text-white text-xs font-bold shadow-lg cursor-pointer disabled:opacity-50"
                  >
                    {(addOrgNodeMutation.isPending || updateOrgNodeMutation.isPending) ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>{L("حفظ في الهيكل الشجري", "Save Node")}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  )
}
