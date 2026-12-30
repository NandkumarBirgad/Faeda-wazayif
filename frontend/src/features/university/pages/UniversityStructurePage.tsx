import { useState, useEffect } from "react"
import { portalService } from "@/shared/services/portal.service"
import { Link } from "react-router-dom"
import { Building2, Users, Check, Plus, Trash2 } from "lucide-react"
import { useTranslation } from "@/i18n"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

const COLLEGES = [
  { id: "cs", name: "كلية الحاسب والمعلومات", depts: [
    { name: "علوم الحاسب", head: "د. عبدالله السالم", training: 33, employed: 43, seeking: 7, staff: 8 },
    { name: "نظم المعلومات", head: "د. منى الحربي", training: 22, employed: 42, seeking: 16, staff: 8 },
    { name: "الأمن السيبراني", head: "د. فهد العتيبي", training: 47, employed: 57, seeking: 9, staff: 7 },
    { name: "الذكاء الاصطناعي", head: "د. سارة القحطاني", training: 25, employed: 35, seeking: 14, staff: 7 },
  ]},
  { id: "eng", name: "كلية الهندسة", depts: [
    { name: "الهندسة الكهربائية", head: "د. خالد الزهراني", training: 28, employed: 39, seeking: 11, staff: 9 },
    { name: "الهندسة المدنية", head: "د. ريم الدوسري", training: 19, employed: 31, seeking: 12, staff: 7 },
  ]},
  { id: "bus", name: "كلية إدارة الأعمال", depts: [
    { name: "المحاسبة", head: "د. عمر الشهري", training: 30, employed: 45, seeking: 8, staff: 8 },
    { name: "التسويق", head: "د. نورة البقمي", training: 24, employed: 28, seeking: 15, staff: 6 },
  ]},
]

const PERM_COLS = ["عرض الطلاب", "اعتماد التقارير", "عرض التقييمات", "إدارة التوظيف", "نشر الابتكارات", "إدارة المستخدمين", "تصدير البيانات"]

const INITIAL_MATRIX: { role: string; perms: boolean[] }[] = [
  { role: "رئيس القسم", perms: [true, true, true, true, true, true, true] },
  { role: "مسؤول التدريب", perms: [true, true, true, true, false, false, true] },
  { role: "مشرف أكاديمي", perms: [true, false, true, false, true, false, false] },
  { role: "منسق التوظيف", perms: [true, false, false, true, false, false, true] },
  { role: "موظف إداري", perms: [true, false, false, false, false, false, false] },
]

export function UniversityStructurePage() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [collegeId, setCollegeId] = useState("cs")
  const [selectedDeptName, setSelectedDeptName] = useState("علوم الحاسب")
  const [matrix, setMatrix] = useState(INITIAL_MATRIX)

  useEffect(() => {
    portalService
      .getPermissionsMatrix()
      .then((data) => {
        if (Array.isArray(data) && data.length) setMatrix(data)
      })
      .catch(() => {})
  }, [])
  const [staffName, setStaffName] = useState("")
  const [staffRole, setStaffRole] = useState("مشرف أكاديمي")
  const [staffList, setStaffList] = useState([
    { id: "st1", name: "د. عبدالله السالم", role: "رئيس القسم", perms: "عرض الطلاب، اعتماد التقارير، إدارة المستخدمين" },
    { id: "st2", name: "أ. محمد الغامدي", role: "مسؤول التدريب", perms: "عرض الطلاب، اعتماد التقارير، عرض التقييمات" },
    { id: "st3", name: "د. سارة العتيبي", role: "مشرف أكاديمي", perms: "عرض الطلاب، عرض التقييمات، نشر الابتكارات" },
  ])

  const college = COLLEGES.find((c) => c.id === collegeId) || COLLEGES[0]

  const togglePerm = (rowIdx: number, colIdx: number) => {
    setMatrix((prev) => {
      const next = prev.map((row, r) =>
        r === rowIdx ? { ...row, perms: row.perms.map((v, c) => (c === colIdx ? !v : v)) } : row
      )
      portalService.savePermissionsMatrix(next).catch(() => {})
      return next
    })
    toast.success(L("تم تحديث مصفوفة الصلاحيات وتسجيله في سجل التدقيق", "Permission updated & audited"))
  }

  const addStaff = (e: React.FormEvent) => {
    e.preventDefault()
    if (!staffName.trim()) return
    setStaffList((p) => [...p, { id: `st-${Date.now()}`, name: staffName.trim(), role: staffRole, perms: "عرض الطلاب، عرض التقييمات" }])
    setStaffName("")
    toast.success(L("تمت إضافة الموظف للقسم", "Staff member added"))
  }

  return (
    <div className="space-y-6 pb-10" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{L("هيكل الجامعة", "University Structure")}</h1>
          <p className="text-sm text-[#A9BCDC]">{L("الكليات والأقسام ورؤساؤها وموظفو كل قسم ومصفوفة الصلاحيات.", "Colleges, departments, staff rosters and RBAC permissions matrix.")}</p>
        </div>
        <div className="flex gap-2">
          <Link to="/university/access" className="px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]">
            {L("إدارة الوصول", "Access Management")}
          </Link>
          <Link to="/university/college" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold">
            {L("صفحة الكلية", "College Page")}
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: L("الكليات", "Colleges"), value: 3, icon: Building2 },
          { label: L("الأقسام", "Departments"), value: 10, icon: Building2 },
          { label: L("الموظفون والأعضاء", "Staff & Faculty"), value: 75, icon: Users },
          { label: L("طلاب في التدريب", "Students in Co-op"), value: 401, icon: Users },
        ].map((k, i) => (
          <div key={i} className="faeda-card p-5 space-y-1">
            <div className="flex justify-between text-xs text-[#A9BCDC] font-bold"><span>{k.label}</span><k.icon className="w-4 h-4 text-[#8FB4FF]" /></div>
            <div className="text-3xl font-black text-white">{k.value}</div>
          </div>
        ))}
      </div>

      {/* College Tabs & Dept Cards */}
      <div className="faeda-card p-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {COLLEGES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCollegeId(c.id)
                setSelectedDeptName(c.depts[0].name)
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${collegeId === c.id ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC]"}`}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {college.depts.map((d) => {
            const isSelected = selectedDeptName === d.name
            return (
              <button
                key={d.name}
                type="button"
                onClick={() => setSelectedDeptName(d.name)}
                className={`text-start p-4 rounded-2xl border transition-all space-y-3 cursor-pointer ${isSelected ? "bg-[#132C5C] border-[#2F6BF0] shadow-lg shadow-[#2F6BF0]/15" : "bg-[#091936] border-[#1E3B75] hover:border-[#2F6BF0]/60"}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-black text-white">{d.name}</h3>
                    <div className="text-[11px] text-[#A9BCDC]">{d.head} · {L("رئيس القسم", "Dept. Head")}</div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#132C5C] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF]">{d.staff} {L("موظف", "staff")}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-lg bg-[#0C1F44]"><div className="text-base font-black text-white">{d.training}</div><div className="text-[10px] text-[#7C95BC]">{L("في التدريب", "Training")}</div></div>
                  <div className="p-2 rounded-lg bg-[#0C1F44]"><div className="text-base font-black text-emerald-400">{d.employed}</div><div className="text-[10px] text-[#7C95BC]">{L("وظفوا", "Employed")}</div></div>
                  <div className="p-2 rounded-lg bg-[#0C1F44]"><div className="text-base font-black text-amber-300">{d.seeking}</div><div className="text-[10px] text-[#7C95BC]">{L("باحثون", "Seeking")}</div></div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Staff Add + Table */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">
          {L(`موظفو قسم ${selectedDeptName}`, `${selectedDeptName} — Staff Roster`)}
        </h2>
        <form onSubmit={addStaff} className="space-y-3">
          <div className="flex gap-2">
            <input value={staffName} onChange={(e) => setStaffName(e.target.value)} placeholder={L("اسم الموظف أو العضو", "Staff or faculty name")} className="flex-1 px-4 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]" />
            <button type="submit" className="px-4 py-2 rounded-xl faeda-btn-primary text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> {L("إضافة للقسم", "Add")}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[#7C95BC] font-bold me-1">{L("الدور:", "Role:")}</span>
            {["رئيس القسم", "مسؤول التدريب", "مشرف أكاديمي", "منسق التوظيف", "موظف إداري"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setStaffRole(r)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                  staffRole === r
                    ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                    : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </form>
        <div className="space-y-2">
          {staffList.map((st) => (
            <div key={st.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs">
              <div>
                <span className="font-bold text-white">{st.name}</span>
                <span className="mx-2 text-[#8FB4FF] font-bold">· {st.role}</span>
                <div className="text-[11px] text-[#A9BCDC]">{st.perms}</div>
              </div>
              <button type="button" onClick={() => setStaffList((p) => p.filter((x) => x.id !== st.id))} className="p-1.5 rounded-lg text-rose-300 hover:bg-rose-500/20 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Permissions Matrix */}
      <div className="faeda-card p-6 space-y-4">
        <h2 className="text-base font-extrabold text-white faeda-section-title">{L("مصفوفة الصلاحيات", "Permissions Matrix")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[#7C95BC] border-b border-[#1E3B75]">
                <th className="py-2.5 text-start">{L("الدور", "Role")}</th>
                {PERM_COLS.map((c) => (
                  <th key={c} className="py-2.5 text-center whitespace-nowrap px-2">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/50">
              {matrix.map((row, rIdx) => (
                <tr key={row.role}>
                  <td className="py-3 font-bold text-white whitespace-nowrap">{row.role}</td>
                  {row.perms.map((val, cIdx) => (
                    <td key={cIdx} className="py-3 text-center">
                      <button type="button" onClick={() => togglePerm(rIdx, cIdx)} className={`w-6 h-6 rounded-md border inline-flex items-center justify-center cursor-pointer transition-colors ${val ? "bg-[#2F6BF0] border-[#2F6BF0] text-white" : "bg-[#091936] border-[#1E3B75] text-transparent"}`}>
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <ContinueJourneyStrip
        items={[
          {
            title: "إدارة الصلاحيات",
            description: "دعوة المستخدمين وإعدادات الأمان",
            to: "/university/access",
            accent: "cobalt",
          },
          {
            title: "رئيس القسم",
            description: "إدارة مخرجات القسم الأكاديمي",
            to: "/university/department-head",
            accent: "sky",
          },
          {
            title: "مخرجات الجامعة",
            description: "اعتماد تقارير الكليات والملخص",
            to: "/university/outputs",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
