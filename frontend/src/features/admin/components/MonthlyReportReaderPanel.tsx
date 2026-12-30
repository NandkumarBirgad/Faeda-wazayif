/**
 * features/admin/components/MonthlyReportReaderPanel.tsx
 *
 * Screen #84 — Matches PDF Page 88 ("التقارير"):
 * - Top department filter pills row (الكل / التسويق / تقنية المعلومات / الموارد البشرية / المالية) + Upload CTA
 * - 3-Column layout:
 *   1. Start column (3 cols): Department reports list (4 items with status badges)
 *   2. Center column (6 cols): In-app report reader (toolbar, page nav, summary, 4 KPIs, bar chart)
 *   3. End column (3 cols): Dropzone upload box + vertical Approval chain + Review comments
 */
import { useState, useRef } from "react"
import {
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  Send,
  ChevronRight,
  ChevronLeft,
  MessageSquare,
  Download,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import {
  FaedaCard,
  FaedaSubCard,
  FaedaButton,
  FaedaStatusBadge,
  FaedaInput,
  FaedaTextarea,
  FaedaBarChart,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

interface ReportItem {
  id: string
  title: string
  dept: string
  deptKey: "marketing" | "it" | "hr" | "finance"
  version: string
  author: string
  date: string
  status: "approved" | "in_review" | "draft"
  approvalStep: number
  pages: Array<{
    heading: string
    body: string
    metrics: Array<{ label: string; value: string; note: string }>
    chartData: Array<{ label: string; visits: number; signups: number }>
  }>
}

const INITIAL_REPORTS: ReportItem[] = [
  {
    id: "REP-2026-12",
    title: "تقرير التوظيف الشهري",
    dept: "الموارد البشرية",
    deptKey: "hr",
    version: "الإصدار 2",
    author: "أخصائي التوظيف",
    date: "اليوم",
    status: "in_review",
    approvalStep: 2,
    pages: [
      {
        heading: "1. الملخص",
        body: "يستعرض هذا التقرير حركة التوظيف خلال الشهر: الطلبات الواردة، والمرشحون الذين وصلوا إلى المقابلة، والعروض المرسلة، ومعدلات القبول.",
        metrics: [
          { label: "طلبات", value: "120", note: "+18% شهرياً" },
          { label: "مقابلات", value: "28", note: "عبر المنصة" },
          { label: "عروض", value: "9", note: "معتمدة" },
          { label: "قبول", value: "4", note: "تم التعيين" },
        ],
        chartData: [
          { label: "طلبات", visits: 120, signups: 120 },
          { label: "مقابلات", visits: 28, signups: 28 },
          { label: "عروض", visits: 9, signups: 9 },
          { label: "قبول", visits: 4, signups: 4 },
        ],
      },
      {
        heading: "2. أداء الفرق مقابل الأفراد",
        body: "أظهرت بيانات الاستقطاب أن 46% من الشركات الناشئة والمتوسطة أبدت اهتماماً مباشراً بتوظيف فرق متكاملة جاهزة للتسليم.",
        metrics: [
          { label: "فرق نشطة", value: "56", note: "متوسط 3.4 عضو" },
          { label: "عقود فرق", value: "28", note: "+40% نمو" },
          { label: "زمن المطابقة", value: "5 أيام", note: "أسرع بـ 62%" },
          { label: "رضا الشركات", value: "4.8/5", note: "تقييم مباشر" },
        ],
        chartData: [
          { label: "تقنية", visits: 44, signups: 44 },
          { label: "تصميم", visits: 29, signups: 29 },
          { label: "تسويق", visits: 25, signups: 25 },
          { label: "إدارة", visits: 18, signups: 18 },
        ],
      },
      {
        heading: "3. مخرجات الجامعات",
        body: "التحق الطلاب ببرنامج التدريب التعاوني الموثق مع ربط كامل بين المشرف الأكاديمي ومشرف الجهة، وبلغت نسبة تسليم التقارير 94%.",
        metrics: [
          { label: "طلاب متدربون", value: "312", note: "في 48 جهة" },
          { label: "تقارير معتمدة", value: "284", note: "خلال 4 أسابيع" },
          { label: "ابتكارات", value: "16", note: "تحت التقييم" },
          { label: "التوظيف", value: "74%", note: "خلال 6 أشهر" },
        ],
        chartData: [
          { label: "هندسة", visits: 31, signups: 31 },
          { label: "حاسب", visits: 48, signups: 48 },
          { label: "أعمال", visits: 22, signups: 22 },
          { label: "علوم", visits: 19, signups: 19 },
        ],
      },
      {
        heading: "4. التوصيات للربع القادم",
        body: "توسيع حملات الاستقطاب الموجهة للجامعات في المنطقة الشرقية والغربية وإطلاق باقات تجريبية للمنشآت المحتضنة.",
        metrics: [
          { label: "ميزانية مقترحة", value: "45K", note: "عائد متوقع 3.2x" },
          { label: "شركات مستهدفة", value: "120", note: "قطاع التقنية" },
          { label: "هدف التوظيف", value: "500", note: "الربع القادم" },
          { label: "جاهزية النظام", value: "99.9%", note: "توافر الخوادم" },
        ],
        chartData: [
          { label: "الرياض", visits: 52, signups: 52 },
          { label: "جدة", visits: 38, signups: 38 },
          { label: "الدمام", visits: 26, signups: 26 },
          { label: "أخرى", visits: 16, signups: 16 },
        ],
      },
    ],
  },
  {
    id: "REP-2026-11",
    title: "تقرير أداء الحملات",
    dept: "التسويق",
    deptKey: "marketing",
    version: "الإصدار 1",
    author: "سارة المنصور",
    date: "أمس",
    status: "approved",
    approvalStep: 4,
    pages: [
      {
        heading: "1. ملخص الحملات الإعلانية",
        body: "حققت حملات استقطاب فرق التطوير 14,200 ظهور داخل الشبكة المهنية بمعدل نقر 3.4% وتكلفة استحواذ أقل بنسبة 18%.",
        metrics: [
          { label: "الظهور", value: "14,200", note: "داخل الشبكة" },
          { label: "معدل النقر", value: "3.4%", note: "+0.7%" },
          { label: "حملات نشطة", value: "12", note: "شركات وأفراد" },
          { label: "التكلفة/تقديم", value: "11 ر.س", note: "أقل من الهدف" },
        ],
        chartData: [
          { label: "شركات", visits: 48, signups: 48 },
          { label: "أفراد", visits: 61, signups: 61 },
          { label: "جامعات", visits: 33, signups: 33 },
        ],
      },
    ],
  },
  {
    id: "REP-2026-10",
    title: "تقرير الصلاحيات",
    dept: "تقنية المعلومات",
    deptKey: "it",
    version: "الإصدار 1",
    author: "فريق الأمان",
    date: "قبل 3 أيام",
    status: "approved",
    approvalStep: 4,
    pages: [
      {
        heading: "1. مراجعة أمنية وصلاحيات الحسابات",
        body: "تم تشفير كافة كلمات المرور باستخدام scrypt وتقييد سياسة CORS للإنتاج مع مراجعة صلاحيات الإدارة العليا.",
        metrics: [
          { label: "حسابات مشفرة", value: "588", note: "100%" },
          { label: "ثغرات حرجة", value: "0", note: "تم الإغلاق" },
          { label: "جلسات نشطة", value: "14", note: "موثقة" },
          { label: "الجاهزية", value: "99.9%", note: "مستقر" },
        ],
        chartData: [
          { label: "أدمن", visits: 4, signups: 4 },
          { label: "شركات", visits: 58, signups: 58 },
          { label: "جامعات", visits: 4, signups: 4 },
        ],
      },
    ],
  },
  {
    id: "REP-2026-09",
    title: "ميزان المراجعة",
    dept: "المالية",
    deptKey: "finance",
    version: "مسودة 1",
    author: "خالد السلمان",
    date: "الأسبوع الماضي",
    status: "draft",
    approvalStep: 1,
    pages: [
      {
        heading: "1. ملخص القيود والميزانية",
        body: "ميزان المراجعة المبدئي للشهر الحالي متوازن بالكامل بانتظار المراجعة الختامية من المدير المالي.",
        metrics: [
          { label: "إجمالي المدين", value: "64.7K", note: "ر.س" },
          { label: "إجمالي الدائن", value: "64.7K", note: "ر.س" },
          { label: "نسبة المطابقة", value: "90%", note: "بنكية" },
          { label: "الفواتير", value: "38", note: "مسددة" },
        ],
        chartData: [
          { label: "إيرادات", visits: 64, signups: 64 },
          { label: "مصروفات", visits: 29, signups: 29 },
          { label: "صافي", visits: 35, signups: 35 },
        ],
      },
    ],
  },
]

export function MonthlyReportReaderPanel() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const fileRef = useRef<HTMLInputElement>(null)

  const [deptFilter, setDeptFilter] = useState<"all" | "marketing" | "it" | "hr" | "finance">("all")
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS)
  const [selectedId, setSelectedId] = useState(INITIAL_REPORTS[0].id)
  const [pageIdx, setPageIdx] = useState(0)
  const [comments, setComments] = useState([
    {
      id: 1,
      author: L("المدير العام", "General Manager"),
      time: L("منذ ساعة", "1h ago"),
      text: L("تقرير واضح ومرتب، بانتظار اعتماد مدير القسم.", "Clear report, pending department sign-off."),
    },
  ])
  const [newComment, setNewComment] = useState("")
  const [uploadTitle, setUploadTitle] = useState("")
  const [showUploadBox, setShowUploadBox] = useState(false)

  const visibleReports = reports.filter((r) => deptFilter === "all" || r.deptKey === deptFilter)
  const active = visibleReports.find((r) => r.id === selectedId) || visibleReports[0] || reports[0]
  const currentPage = active.pages[pageIdx] || active.pages[0]

  const deptPills: Array<{ key: typeof deptFilter; label: string }> = [
    { key: "all", label: L("الكل", "All") },
    { key: "marketing", label: L("التسويق", "Marketing") },
    { key: "it", label: L("تقنية المعلومات", "IT") },
    { key: "hr", label: L("الموارد البشرية", "HR") },
    { key: "finance", label: L("المالية", "Finance") },
  ]

  const approvalSteps = [
    { id: 1, label: L("رفع التقرير", "Submitted"), sub: active.dept },
    { id: 2, label: L("مراجعة مدير القسم", "Dept Manager Review"), sub: active.approvalStep >= 2 ? L("جارية", "Active") : L("بانتظار", "Pending") },
    { id: 3, label: L("الاعتماد", "Final Approval"), sub: active.approvalStep >= 4 ? L("معتمد", "Done") : L("بانتظار", "Pending") },
  ]

  const handleAdvanceApproval = () => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== active.id) return r
        const nextStep = r.approvalStep >= 2 ? 4 : r.approvalStep + 1
        return {
          ...r,
          approvalStep: nextStep,
          status: nextStep >= 4 ? "approved" : "in_review",
        }
      })
    )
    toast.success(L("تم تسجيل مرحلة الاعتماد بنجاح", "Approval step recorded"))
  }

  const handleUploadReport = () => {
    if (!uploadTitle.trim()) return
    const item: ReportItem = {
      id: `REP-${Date.now().toString().slice(-4)}`,
      title: uploadTitle.trim(),
      dept: L("إدارة المنصة", "Platform Ops"),
      deptKey: deptFilter === "all" ? "it" : deptFilter,
      version: L("الإصدار 1", "v1"),
      author: L("المستخدم الحالي", "Current User"),
      date: L("اليوم", "Today"),
      status: "in_review",
      approvalStep: 1,
      pages: [
        {
          heading: uploadTitle.trim(),
          body: L("تم رفع التقرير بنجاح وجاهز لدورة المراجعة والاعتماد.", "Uploaded report is ready for executive review."),
          metrics: [
            { label: L("الحالة", "Status"), value: L("قيد المراجعة", "Review"), note: "v1.0" },
            { label: L("الصفحات", "Pages"), value: "1", note: "PDF" },
          ],
          chartData: [
            { label: "1", visits: 40, signups: 40 },
            { label: "2", visits: 65, signups: 65 },
          ],
        },
      ],
    }
    setReports((prev) => [item, ...prev])
    setSelectedId(item.id)
    setPageIdx(0)
    setUploadTitle("")
    setShowUploadBox(false)
    toast.success(L("تم رفع التقرير وإدخاله دورة الاعتماد", "Report uploaded to approval pipeline"))
  }

  const addComment = () => {
    if (!newComment.trim()) return
    setComments((prev) => [
      ...prev,
      { id: Date.now(), author: L("أنت · الإدارة", "You · Admin"), time: L("الآن", "Just now"), text: newComment.trim() },
    ])
    setNewComment("")
  }

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.xlsx,.docx"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) {
            setUploadTitle(f.name.replace(/\.[^.]+$/, ""))
            setShowUploadBox(true)
          }
          e.target.value = ""
        }}
      />

      {/* PDF p.88 Department Filter Pills Row + Upload Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {deptPills.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => {
                setDeptFilter(p.key)
                setPageIdx(0)
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                deptFilter === p.key
                  ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                  : "bg-[#091936] border-[#1E3B75] text-[#A9BCDC] hover:text-white"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <FaedaButton size="xs" onClick={() => setShowUploadBox((v) => !v)}>
          <Upload className="w-3.5 h-3.5" />
          <span>{L("رفع تقرير", "Upload Report")}</span>
        </FaedaButton>
      </div>

      {/* PDF p.88 3-Column Layout: Reports List | Reader | Upload + Approval + Comments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Column 1 (Start, 3 cols): تقارير القسم */}
        <FaedaCard className="lg:col-span-3 space-y-2.5 p-4">
          <div className="text-xs font-extrabold text-[#A9BCDC]">{L("تقارير القسم", "Department Reports")}</div>
          <div className="space-y-2">
            {visibleReports.map((rep) => {
              const isSel = rep.id === active.id
              return (
                <button
                  key={rep.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(rep.id)
                    setPageIdx(0)
                  }}
                  className={`w-full text-start rounded-xl border p-3 transition-all cursor-pointer space-y-1.5 ${
                    isSel
                      ? "border-[#2F6BF0] bg-[#102652]"
                      : "border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0]/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-extrabold text-white leading-snug">{rep.title}</span>
                    <FileText className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0 mt-0.5" />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[#A9BCDC] truncate">{rep.dept} · {rep.date}</span>
                    <FaedaStatusBadge
                      tone={rep.status === "approved" ? "success" : rep.status === "draft" ? "neutral" : "warning"}
                    >
                      {rep.status === "approved"
                        ? L("معتمد", "Approved")
                        : rep.status === "draft"
                          ? L("مسودة", "Draft")
                          : L("قيد المراجعة", "Review")}
                    </FaedaStatusBadge>
                  </div>
                </button>
              )
            })}
          </div>
        </FaedaCard>

        {/* Column 2 (Center, 6 cols): In-App Document Reader */}
        <FaedaCard className="lg:col-span-6 space-y-4 p-5">
          {/* Reader Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E3B75] pb-3">
            <span className="text-[11px] font-bold text-[#A9BCDC]">{L("القراءة داخل المنصة", "In-App Reader")}</span>
            <div className="flex items-center gap-1.5">
              <FaedaButton
                size="xs"
                variant="outline"
                disabled={pageIdx === 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
              >
                {isRTL ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
              </FaedaButton>
              <span className="px-2.5 py-1 rounded-lg bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-white">
                {pageIdx + 1} / {active.pages.length}
              </span>
              <FaedaButton
                size="xs"
                variant="outline"
                disabled={pageIdx >= active.pages.length - 1}
                onClick={() => setPageIdx((p) => Math.min(active.pages.length - 1, p + 1))}
              >
                {isRTL ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              </FaedaButton>
              <FaedaButton size="xs" variant="secondary" onClick={() => window.print()}>
                <Download className="w-3.5 h-3.5" />
              </FaedaButton>
            </div>
          </div>

          {/* Paper Header */}
          <div className="rounded-2xl border border-[#1E3B75] bg-[#091936] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
                {L("وثيقة داخل المنصة", "Platform Document")}
              </span>
              <span className="text-[#A9BCDC] font-bold">
                {active.version} · {L(`صفحة ${pageIdx + 1} من ${active.pages.length}`, `Page ${pageIdx + 1} of ${active.pages.length}`)}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-black text-white font-heading">{active.title}</h2>
              <p className="text-[11px] text-[#A9BCDC] mt-0.5">
                {active.dept} · {active.author} · {active.date}
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="text-xs font-black text-[#8FB4FF]">{currentPage.heading}</h3>
              <p className="text-xs text-[#D7E3F8] leading-relaxed">{currentPage.body}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-black text-[#8FB4FF]">{L("2. المؤشرات", "2. Indicators")}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {currentPage.metrics.map((m, idx) => (
                  <div key={idx} className="rounded-xl border border-[#1E3B75] bg-[#0B1E42] p-3 text-center">
                    <div className="text-lg font-black text-white tabular-nums">{m.value}</div>
                    <div className="text-[10px] text-[#A9BCDC] mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-1">
              <FaedaBarChart
                data={currentPage.chartData.map((item) => ({
                  label: item.label,
                  value: item.visits,
                  highlight: true,
                }))}
                height={155}
              />
            </div>
          </div>
        </FaedaCard>

        {/* Column 3 (End, 3 cols): Upload + Approval Chain + Comments */}
        <div className="lg:col-span-3 space-y-4">
          <FaedaCard className="p-4 space-y-3 text-center">
            {showUploadBox ? (
              <div className="space-y-2 text-start">
                <FaedaInput
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder={L("عنوان التقرير...", "Report title...")}
                />
                <div className="flex items-center gap-2">
                  <FaedaButton size="xs" className="flex-1" onClick={handleUploadReport}>
                    {L("اعتماد الرفع", "Submit")}
                  </FaedaButton>
                  <FaedaButton size="xs" variant="outline" onClick={() => setShowUploadBox(false)}>
                    {L("إلغاء", "Cancel")}
                  </FaedaButton>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full py-5 rounded-xl border border-dashed border-[#244482] hover:border-[#2F6BF0] bg-[#091936] flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Upload className="w-5 h-5 text-[#8FB4FF]" />
                <div className="text-xs font-extrabold text-white">{L("ارفع تقريرك هنا", "Upload Report Here")}</div>
                <div className="text-[10px] text-[#A9BCDC]">{L("PDF أو Word أو Excel", "PDF, Word, or Excel")}</div>
                <span className="mt-1 px-3 py-1 rounded-lg bg-[#2F6BF0] text-white text-[10px] font-bold">
                  {L("اختيار ملف", "Choose File")}
                </span>
              </button>
            )}
          </FaedaCard>

          <FaedaCard className="p-4 space-y-3">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <span>{L("الاعتماد", "Approval")}</span>
            </h3>
            <div className="space-y-2.5 text-xs">
              {approvalSteps.map((s) => {
                const done = active.approvalStep >= s.id + 1 || active.status === "approved"
                const current = !done && active.approvalStep === s.id
                return (
                  <div key={s.id} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          done ? "bg-emerald-400" : current ? "bg-[#2F6BF0]" : "bg-[#1E3B75]"
                        }`}
                      />
                      <span className="font-bold text-white truncate">{s.label}</span>
                    </div>
                    <span className="text-[10px] text-[#A9BCDC] shrink-0">{s.sub}</span>
                  </div>
                )
              })}
            </div>
            {active.status !== "approved" ? (
              <FaedaButton size="xs" className="w-full" onClick={handleAdvanceApproval}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{L("اعتماد المرحلة الحالية", "Approve Stage")}</span>
              </FaedaButton>
            ) : (
              <FaedaStatusBadge tone="success">
                <Clock className="w-3 h-3" />
                <span>{L("معتمد نهائياً", "Final Approval")}</span>
              </FaedaStatusBadge>
            )}
          </FaedaCard>

          <FaedaCard className="p-4 space-y-2.5">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#8FB4FF]" />
              <span>{L("تعليقات", "Comments")}</span>
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {comments.map((c) => (
                <FaedaSubCard key={c.id} className="space-y-0.5 p-2.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-white">{c.author}</span>
                    <span className="text-[#A9BCDC]">{c.time}</span>
                  </div>
                  <p className="text-[11px] text-[#D7E3F8] leading-snug">{c.text}</p>
                </FaedaSubCard>
              ))}
            </div>
            <div className="space-y-2">
              <FaedaTextarea
                rows={2}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={L("أضف تعليقاً على فقرة محددة...", "Add review note...")}
              />
              <FaedaButton size="xs" className="w-full" onClick={addComment}>
                <Send className="w-3 h-3" />
                <span>{L("نشر التعليق", "Post Comment")}</span>
              </FaedaButton>
            </div>
          </FaedaCard>
        </div>
      </div>
    </div>
  )
}
