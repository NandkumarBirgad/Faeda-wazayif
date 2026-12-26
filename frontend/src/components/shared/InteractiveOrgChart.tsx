import { useEffect, useMemo, useState } from "react"
import {
  CheckCircle2,
  GitBranch,
  LayoutGrid,
  MoveRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react"
import { portalService } from "@/shared/services/portal.service"

export interface OrgNode {
  id: string
  name: string
  title: string
  department: string
  role_level: string
  color: string
  parent_id: string | null
  duties: string[]
}

const COLOR_STYLES: Record<string, { border: string; glow: string; avatar: string; badge: string }> = {
  rose: {
    border: "border-rose-500/50 hover:border-rose-400",
    glow: "hover:shadow-[0_0_28px_rgba(244,63,94,0.28)]",
    avatar: "bg-gradient-to-br from-rose-500 to-pink-600",
    badge: "bg-rose-500/20 text-rose-300 border-rose-500/30",
  },
  blue: {
    border: "border-blue-500/50 hover:border-blue-400",
    glow: "hover:shadow-[0_0_28px_rgba(59,130,246,0.28)]",
    avatar: "bg-gradient-to-br from-blue-500 to-cyan-500",
    badge: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  },
  fuchsia: {
    border: "border-fuchsia-500/50 hover:border-fuchsia-400",
    glow: "hover:shadow-[0_0_28px_rgba(217,70,239,0.28)]",
    avatar: "bg-gradient-to-br from-fuchsia-500 to-purple-600",
    badge: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30",
  },
  emerald: {
    border: "border-emerald-500/50 hover:border-emerald-400",
    glow: "hover:shadow-[0_0_28px_rgba(16,185,129,0.28)]",
    avatar: "bg-gradient-to-br from-emerald-500 to-teal-500",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  },
  amber: {
    border: "border-amber-500/50 hover:border-amber-400",
    glow: "hover:shadow-[0_0_28px_rgba(245,158,11,0.28)]",
    avatar: "bg-gradient-to-br from-amber-500 to-orange-500",
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  },
}

function getStyle(color: string) {
  return COLOR_STYLES[color] || COLOR_STYLES.blue
}

function getRoleBadgeLabel(roleLevel: string) {
  if (roleLevel === "executive") return "Executive"
  if (roleLevel === "department_head") return "Department head"
  return "Team member"
}

export function InteractiveOrgChart({
  scope = "default",
  title = "Organization Structure",
  subtitle = "Click any card to inspect duties, edit details, move between managers, or add direct reports.",
}: {
  scope?: string
  title?: string
  subtitle?: string
}) {
  const [nodes, setNodes] = useState<OrgNode[]>([])
  const [maxCapacity, setMaxCapacity] = useState(25)
  const [search, setSearch] = useState("")
  const [layout, setLayout] = useState<"tree" | "compact">("tree")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [modalMode, setModalMode] = useState<"view" | "edit" | "move" | "add_report">("view")
  const [showAddTop, setShowAddTop] = useState(false)
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  // Form states
  const [formName, setFormName] = useState("")
  const [formTitle, setFormTitle] = useState("")
  const [formDept, setFormDept] = useState("")
  const [formColor, setFormColor] = useState("blue")
  const [formRoleLevel, setFormRoleLevel] = useState("department_head")
  const [formParentId, setFormParentId] = useState<string>("")
  const [formDuties, setFormDuties] = useState("")

  const flash = (type: "ok" | "err", text: string) => {
    setNotice({ type, text })
    setTimeout(() => setNotice(null), 3200)
  }

  useEffect(() => {
    portalService
      .getOrgChart(scope)
      .then((res) => {
        if (Array.isArray(res?.nodes)) setNodes(res.nodes)
        if (res?.max_capacity) setMaxCapacity(res.max_capacity)
      })
      .catch(() => {})
  }, [scope])

  const nodeMap = useMemo(() => {
    const map = new Map<string, OrgNode>()
    nodes.forEach((n) => map.set(n.id, n))
    return map
  }, [nodes])

  const selectedNode = selectedId ? nodeMap.get(selectedId) || null : null
  const parentOfSelected = selectedNode?.parent_id ? nodeMap.get(selectedNode.parent_id) || null : null

  const filteredNodes = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return nodes
    return nodes.filter(
      (n) =>
        n.name.toLowerCase().includes(q) ||
        n.title.toLowerCase().includes(q) ||
        n.department.toLowerCase().includes(q)
    )
  }, [nodes, search])

  const childrenOf = (parentId: string | null) =>
    nodes.filter((n) => (parentId === null ? !n.parent_id || !nodeMap.has(n.parent_id) : n.parent_id === parentId))

  const openNode = (node: OrgNode) => {
    setSelectedId(node.id)
    setModalMode("view")
    setFormName(node.name)
    setFormTitle(node.title)
    setFormDept(node.department)
    setFormColor(node.color)
    setFormRoleLevel(node.role_level)
    setFormParentId(node.parent_id || "")
    setFormDuties((node.duties || []).join("\n"))
  }

  const openAddReport = (parent: OrgNode) => {
    setModalMode("add_report")
    setFormName("")
    setFormTitle("")
    setFormDept(parent.department)
    setFormColor("emerald")
    setFormRoleLevel("member")
    setFormParentId(parent.id)
    setFormDuties("")
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedNode) return
    setBusy(true)
    try {
      const res = await portalService.updateOrgNode(selectedNode.id, {
        scope,
        name: formName,
        title: formTitle,
        department: formDept,
        color: formColor,
        role_level: formRoleLevel,
        duties: formDuties,
      })
      setNodes(res.nodes)
      setModalMode("view")
      flash("ok", `Updated ${formName}`)
    } catch (err: any) {
      flash("err", err?.response?.data?.error || "Failed to update person")
    } finally {
      setBusy(false)
    }
  }

  const handleMove = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedNode) return
    setBusy(true)
    try {
      const res = await portalService.updateOrgNode(selectedNode.id, {
        scope,
        parent_id: formParentId || null,
      })
      setNodes(res.nodes)
      setModalMode("view")
      flash("ok", `Moved ${selectedNode.name} successfully`)
    } catch (err: any) {
      flash("err", err?.response?.data?.error || "Cannot move under that manager")
    } finally {
      setBusy(false)
    }
  }

  const handleCreateNode = async (e: React.FormEvent, isModalReport: boolean) => {
    e.preventDefault()
    setBusy(true)
    try {
      const res = await portalService.createOrgNode({
        scope,
        name: formName,
        title: formTitle,
        department: formDept || "Operations",
        color: formColor,
        role_level: formRoleLevel,
        parent_id: formParentId || null,
        duties: formDuties,
      })
      setNodes(res.nodes)
      if (isModalReport) {
        setModalMode("view")
      } else {
        setShowAddTop(false)
      }
      flash("ok", `Added ${formName} to the chart`)
    } catch (err: any) {
      flash("err", err?.response?.data?.error || "Failed to add person")
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (node: OrgNode) => {
    setBusy(true)
    try {
      const res = await portalService.deleteOrgNode(node.id, scope)
      setNodes(res.nodes)
      setSelectedId(null)
      flash("ok", `Removed ${node.name} (direct reports reassigned safely)`)
    } catch (err: any) {
      flash("err", err?.response?.data?.error || "Failed to remove person")
    } finally {
      setBusy(false)
    }
  }

  const renderCard = (node: OrgNode) => {
    const style = getStyle(node.color)
    const directCount = nodes.filter((n) => n.parent_id === node.id).length
    return (
      <button
        key={node.id}
        type="button"
        onClick={() => openNode(node)}
        className={`group w-64 cursor-pointer rounded-2xl border bg-[#0A1D3D]/95 p-4 text-left transition-all duration-200 hover:-translate-y-1 ${style.border} ${style.glow}`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold text-white shadow-md ${style.avatar}`}
          >
            {node.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-extrabold text-white group-hover:text-blue-100">{node.name}</p>
            <p className="truncate text-xs text-slate-300">{node.title}</p>
            <span className={`mt-1.5 inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold ${style.badge}`}>
              {getRoleBadgeLabel(node.role_level)}
            </span>
          </div>
        </div>

        <ul className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
          {(node.duties || []).slice(0, 2).map((d, idx) => (
            <li key={idx} className="flex items-start gap-1.5">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
              <span className="line-clamp-1">{d}</span>
            </li>
          ))}
        </ul>

        <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-400">
          <span className="truncate">{node.department}</span>
          <span className="shrink-0 font-semibold text-blue-300">
            {directCount} {directCount === 1 ? "report" : "reports"}
          </span>
        </div>
      </button>
    )
  }

  const renderTree = (node: OrgNode, depth = 0) => {
    const kids = childrenOf(node.id)
    return (
      <div key={node.id} className="flex flex-col items-center">
        {renderCard(node)}
        {kids.length > 0 && depth < 4 && (
          <>
            <div className="h-6 w-px bg-blue-400/50" />
            <div className="relative flex flex-wrap justify-center gap-6 pt-6 before:absolute before:top-0 before:left-12 before:right-12 before:h-px before:bg-blue-400/40">
              {kids.map((child) => (
                <div key={child.id} className="relative flex flex-col items-center before:absolute before:-top-6 before:h-6 before:w-px before:bg-blue-400/50">
                  {renderTree(child, depth + 1)}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    )
  }

  const roots = childrenOf(null)
  const hasHeads = nodes.some((n) => n.role_level === "department_head")
  const hasMembers = nodes.length >= 3

  return (
    <div className="space-y-6 pb-10">
      {/* Header & Top Toolbar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-blue-400">Interactive Structure · Video Reference</p>
          <h1 className="mt-1 text-2xl font-extrabold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xl border border-white/10 bg-[#0A1D3D] px-3 py-2 font-mono text-xs font-bold text-slate-200">
            {nodes.length} / {maxCapacity}
          </span>
          <button
            type="button"
            onClick={() => setLayout(layout === "tree" ? "compact" : "tree")}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-[#0A1D3D] px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-blue-400/50 hover:text-white"
          >
            {layout === "tree" ? <LayoutGrid className="h-3.5 w-3.5" /> : <GitBranch className="h-3.5 w-3.5" />}
            {layout === "tree" ? "Grid View" : "Tree View"}
          </button>
          <button
            type="button"
            onClick={() => {
              setFormName("")
              setFormTitle("")
              setFormDept("Engineering")
              setFormColor("blue")
              setFormRoleLevel("department_head")
              setFormParentId(nodes[0]?.id || "")
              setFormDuties("")
              setShowAddTop(true)
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#2F6BF0] px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            Add person
          </button>
        </div>
      </div>

      {/* Notice */}
      {notice && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            notice.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
              : "border-rose-500/30 bg-rose-500/10 text-rose-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Setup Steps Strip (like video) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { num: 1, label: "Create departments & heads", done: hasHeads },
          { num: 2, label: "Add team members", done: hasMembers },
          { num: 3, label: "Assign duties & colors", done: nodes.length > 0 },
          { num: 4, label: "Pick chart layout", done: true },
        ].map((step) => (
          <div
            key={step.num}
            className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
              step.done
                ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-200"
                : "border-white/10 bg-[#0A1D3D]/70 text-slate-300"
            }`}
          >
            {step.done ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-300">
                {step.num}
              </span>
            )}
            <span className="font-semibold">{step.label}</span>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search person, title, or department..."
          className="w-full rounded-xl border border-white/15 bg-[#0A1D3D]/90 py-2.5 pr-4 pl-10 text-xs text-white outline-none focus:border-blue-500"
        />
      </div>

      {/* Chart Canvas */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#061329]/80 p-6 sm:p-10">
        {layout === "compact" || search.trim() ? (
          <div className="flex flex-wrap justify-center gap-5">
            {filteredNodes.map((n) => renderCard(n))}
          </div>
        ) : (
          <div className="flex min-w-fit flex-col items-center gap-10">
            {roots.map((root) => renderTree(root, 0))}
          </div>
        )}
      </div>

      {/* Detail / Edit / Move / Add Report Modal (Exact Video Interaction) */}
      {selectedNode && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-blue-500/40 bg-[#0A1D3D] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-start justify-between">
              <span className={`rounded-full border px-3 py-1 text-[11px] font-bold ${getStyle(selectedNode.color).badge}`}>
                {getRoleBadgeLabel(selectedNode.role_level)}
              </span>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="cursor-pointer rounded-xl border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalMode === "view" && (
              <>
                <div className="text-center">
                  <div
                    className={`mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-extrabold text-white shadow-xl ${getStyle(selectedNode.color).avatar}`}
                  >
                    {selectedNode.name.charAt(0).toUpperCase()}
                  </div>
                  <h2 className="text-xl font-extrabold text-white">{selectedNode.name}</h2>
                  <p className="mt-0.5 text-sm font-semibold text-amber-300">{selectedNode.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{selectedNode.department}</p>
                </div>

                {/* Duties */}
                <div className="mt-6">
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                    Duties and responsibilities
                  </h3>
                  <div className="space-y-2">
                    {(selectedNode.duties || []).map((duty, i) => (
                      <div key={i} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#061329]/80 px-3.5 py-2.5 text-xs text-slate-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                        <span>{duty}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reports To */}
                {parentOfSelected && (
                  <div className="mt-5">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">Reports to</h3>
                    <button
                      type="button"
                      onClick={() => openNode(parentOfSelected)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#061329]/80 p-3 text-left transition hover:border-blue-400/50"
                    >
                      <div className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-extrabold text-white ${getStyle(parentOfSelected.color).avatar}`}>
                        {parentOfSelected.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{parentOfSelected.name}</p>
                        <p className="text-[11px] text-slate-400">{parentOfSelected.title}</p>
                      </div>
                    </button>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-6 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setModalMode("edit")}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#2F6BF0] py-2.5 text-xs font-bold text-white hover:bg-blue-500"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormParentId(selectedNode.parent_id || "")
                      setModalMode("move")
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-bold text-white hover:bg-white/10"
                  >
                    <MoveRight className="h-3.5 w-3.5" />
                    Move to...
                  </button>
                  <button
                    type="button"
                    onClick={() => openAddReport(selectedNode)}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2.5 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add report
                  </button>
                </div>

                {selectedNode.parent_id && (
                  <button
                    type="button"
                    onClick={() => handleDelete(selectedNode)}
                    disabled={busy}
                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove from chart
                  </button>
                )}
              </>
            )}

            {modalMode === "edit" && (
              <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
                <h3 className="text-base font-extrabold text-white">Edit {selectedNode.name}</h3>
                <input required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Full name" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
                <input required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Job title" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
                <input value={formDept} onChange={(e) => setFormDept(e.target.value)} placeholder="Department" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
                <div className="grid grid-cols-2 gap-2">
                  <select value={formRoleLevel} onChange={(e) => setFormRoleLevel(e.target.value)} className="rounded-xl border border-white/15 bg-[#061329] px-3 py-2 text-white outline-none">
                    <option value="executive">Executive</option>
                    <option value="department_head">Department head</option>
                    <option value="member">Team member</option>
                  </select>
                  <select value={formColor} onChange={(e) => setFormColor(e.target.value)} className="rounded-xl border border-white/15 bg-[#061329] px-3 py-2 text-white outline-none">
                    <option value="rose">Rose</option>
                    <option value="blue">Blue</option>
                    <option value="fuchsia">Purple</option>
                    <option value="emerald">Emerald</option>
                    <option value="amber">Amber</option>
                  </select>
                </div>
                <textarea rows={3} value={formDuties} onChange={(e) => setFormDuties(e.target.value)} placeholder="Duties (one per line)" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setModalMode("view")} className="flex-1 rounded-xl border border-white/15 py-2.5 font-bold text-slate-300">Cancel</button>
                  <button type="submit" disabled={busy} className="flex-1 rounded-xl bg-[#2F6BF0] py-2.5 font-bold text-white">Save Changes</button>
                </div>
              </form>
            )}

            {modalMode === "move" && (
              <form onSubmit={handleMove} className="space-y-4 text-xs">
                <h3 className="text-base font-extrabold text-white">Move {selectedNode.name}</h3>
                <p className="text-slate-400">Select the new manager this person should report to:</p>
                <select value={formParentId} onChange={(e) => setFormParentId(e.target.value)} className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none">
                  <option value="">Top level (No manager)</option>
                  {nodes.filter((n) => n.id !== selectedNode.id).map((n) => (
                    <option key={n.id} value={n.id}>{n.name} — {n.title}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setModalMode("view")} className="flex-1 rounded-xl border border-white/15 py-2.5 font-bold text-slate-300">Cancel</button>
                  <button type="submit" disabled={busy} className="flex-1 rounded-xl bg-[#2F6BF0] py-2.5 font-bold text-white">Confirm Move</button>
                </div>
              </form>
            )}

            {modalMode === "add_report" && (
              <form onSubmit={(e) => handleCreateNode(e, true)} className="space-y-3 text-xs">
                <h3 className="text-base font-extrabold text-white">Add direct report under {selectedNode.name}</h3>
                <input required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Full name" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
                <input required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Job title" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
                <input value={formDept} onChange={(e) => setFormDept(e.target.value)} placeholder="Department" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
                <textarea rows={3} value={formDuties} onChange={(e) => setFormDuties(e.target.value)} placeholder="Duties (one per line)" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setModalMode("view")} className="flex-1 rounded-xl border border-white/15 py-2.5 font-bold text-slate-300">Cancel</button>
                  <button type="submit" disabled={busy} className="flex-1 rounded-xl bg-emerald-600 py-2.5 font-bold text-white">Add Report</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Add Person Top Modal */}
      {showAddTop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowAddTop(false)}
        >
          <form
            onSubmit={(e) => handleCreateNode(e, false)}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-3 rounded-3xl border border-blue-500/40 bg-[#0A1D3D] p-6 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">Add person to chart</h3>
              <button type="button" onClick={() => setShowAddTop(false)} className="text-slate-400 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <input required value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Full name" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
            <input required value={formTitle} onChange={(e) => setFormTitle(e.target.value)} placeholder="Job title" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
            <input value={formDept} onChange={(e) => setFormDept(e.target.value)} placeholder="Department" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
            <select value={formParentId} onChange={(e) => setFormParentId(e.target.value)} className="w-full rounded-xl border border-white/15 bg-[#061329] px-3 py-2.5 text-white outline-none">
              <option value="">Top level (No manager)</option>
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>Reports to: {n.name} ({n.title})</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select value={formRoleLevel} onChange={(e) => setFormRoleLevel(e.target.value)} className="rounded-xl border border-white/15 bg-[#061329] px-3 py-2 text-white outline-none">
                <option value="executive">Executive</option>
                <option value="department_head">Department head</option>
                <option value="member">Team member</option>
              </select>
              <select value={formColor} onChange={(e) => setFormColor(e.target.value)} className="rounded-xl border border-white/15 bg-[#061329] px-3 py-2 text-white outline-none">
                <option value="blue">Blue</option>
                <option value="rose">Rose</option>
                <option value="fuchsia">Purple</option>
                <option value="emerald">Emerald</option>
                <option value="amber">Amber</option>
              </select>
            </div>
            <textarea rows={3} value={formDuties} onChange={(e) => setFormDuties(e.target.value)} placeholder="Duties & responsibilities (one per line)" className="w-full rounded-xl border border-white/15 bg-[#061329] px-3.5 py-2.5 text-white outline-none" />
            <div className="flex gap-2 pt-2">
              <button type="button" onClick={() => setShowAddTop(false)} className="flex-1 rounded-xl border border-white/15 py-2.5 font-bold text-slate-300">Cancel</button>
              <button type="submit" disabled={busy} className="flex-1 rounded-xl bg-[#2F6BF0] py-2.5 font-bold text-white">Add Person</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
