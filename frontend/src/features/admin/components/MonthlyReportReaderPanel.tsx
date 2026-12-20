/**
 * features/admin/components/MonthlyReportReaderPanel.tsx
 *
 * Matches PDF Page 26 — "التقارير / قارئ التقارير الشهري":
 * In-app report reader (الإصدار ٢ · صفحة 1 من 4) with page navigation,
 * live KPIs & bar chart, approval chain stepper (التسويق -> التحليل -> الإدارة العليا),
 * interactive report uploader modal ("ارفع تقريرك هنا"), and live comments drawer.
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
  FaedaSectionTitle,
  FaedaStepper,
  FaedaInput,
  FaedaTextarea,
  FaedaBarChart,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

interface ReportItem {
  id: string
  title: string
  dept: string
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
    title: "تقرير الأداء الشهري · النمو والاستقطاب",
    dept: "التحليل والنمو",
    version: "الإصدار ٢",
    author: "أحمد السلمان",
    date: "٢٠ ديسمبر ٢٠٢٦",
    status: "in_review",
    approvalStep: 2,
    pages: [
      {
        heading: "الملخص التنفيذي ومؤشرات الوصول",
        body: "شهدت منصة وظائف فائدة خلال الشهر المنصرم ارتفاعاً ملحوظاً في معدل تسجيل الشركات الجديدة بنسبة +٢٣٪ مقارنة بالربع السابق، مع تضاعف التقديمات الجماعية عبر فرق العمل في قطاع التقنية والتصميم.",
        metrics: [
          { label: "تسجيلات جديدة", value: "+٢٣٪", note: "مقارنة بالشهر الماضي" },
          { label: "زيارات الشبكة", value: "١٤,٨٠٠", note: "زائر فريد" },
          { label: "تقديمات الوظائف", value: "١,٢٤٠", note: "منها ٣٤٠ كفريق" },
          { label: "إتمام المقابلات", value: "٩٢٪", note: "عبر غرف فائدة" },
        ],
        chartData: [
          { label: "أسبوع ١", visits: 3200, signups: 410 },
          { label: "أسبوع ٢", visits: 3650, signups: 485 },
          { label: "أسبوع ٣", visits: 3920, signups: 530 },
          { label: "أسبوع ٤", visits: 4030, signups: 590 },
        ],
      },
      {
        heading: "أداء الفرق مقابل الأفراد في سوق العمل",
        body: "أظهرت بيانات الاستقطاب أن ٤٦٪ من الشركات الناشئة والمتوسطة أبدت اهتماماً مباشراً بتوظيف فرق متكاملة جاهزة للتسليم بدلاً من التوظيف الفردي المنفصل، مما قلص زمن البدء في المشاريع بمقدار ٣ أسابيع.",
        metrics: [
          { label: "فرق نشطة", value: "٨٤ فريقاً", note: "متوسط ٣.٤ عضو" },
          { label: "عقود فرق", value: "٢٨ عقداً", note: "+٤٠٪ نمو شهري" },
          { label: "زمن المطابقة", value: "٥ أيام", note: "أسرع بـ ٦٢٪" },
          { label: "رضا الشركات", value: "٤.٨/٥", note: "استبيان ما بعد التعيين" },
        ],
        chartData: [
          { label: "تقنية", visits: 4400, signups: 680 },
          { label: "تصميم", visits: 2900, signups: 420 },
          { label: "تسويق", visits: 2500, signups: 310 },
          { label: "إدارة", visits: 1800, signups: 240 },
        ],
      },
      {
        heading: "مخرجات الجامعات والتدريب التعاوني",
        body: "التحق ٣١٢ طالباً ببرنامج التدريب التعاوني الموثق مع ربط كامل بين المشرف الأكاديمي ومشرف الجهة، وبلغت نسبة تسليم التقارير الأسبوعية في موعدها ٩٤٪.",
        metrics: [
          { label: "طلاب متدربون", value: "٣١٢", note: "في ٤٨ جهة" },
          { label: "تقارير معتمدة", value: "٢٨٤", note: "خلال ٤ أسابيع" },
          { label: "ابتكارات حاضنات", value: "٤٢", note: "تحت التقييم" },
          { label: "معدل التوظيف", value: "٨٤٪", note: "بعد ٦ أشهر من التخرج" },
        ],
        chartData: [
          { label: "هندسة", visits: 3100, signups: 510 },
          { label: "حاسب", visits: 4800, signups: 740 },
          { label: "أعمال", visits: 2200, signups: 330 },
          { label: "تصميم", visits: 1950, signups: 280 },
        ],
      },
      {
        heading: "التوصيات التنفيذية للربع القادم",
        body: "توصي إدارة التحليل بتوسيع حملات الاستقطاب الموجهة للجامعات في المنطقة الشرقية والغربية، وإطلاق باقات تجريبية مجانية للمنشآت المحتضنة لمدة ١٤ يوماً.",
        metrics: [
          { label: "الميزانية المقترحة", value: "٤٥,٠٠٠ ر.س", note: "عائد متوقع ٣.٢x" },
          { label: "شركات مستهدفة", value: "١٢٠ شركة", note: "قطاع التقنية والخدمات" },
          { label: "هدف التوظيف", value: "٥٠٠ مرشح", note: "الربع القادم" },
          { label: "جاهزية النظام", value: "٩٩.٩٪", note: "توافر الخوادم" },
        ],
        chartData: [
          { label: "الرياض", visits: 5200, signups: 820 },
          { label: "جدة", visits: 3800, signups: 540 },
          { label: "الدمام", visits: 2600, signups: 390 },
          { label: "أخرى", visits: 1600, signups: 210 },
        ],
      },
    ],
  },
  {
    id: "REP-2026-11",
    title: "تقرير الحملات والعائد التسويقي",
    dept: "التسويق والنمو",
    version: "الإصدار ١",
    author: "سارة المنصور",
    date: "١٠ ديسمبر ٢٠٢٦",
    status: "approved",
    approvalStep: 4,
    pages: [
      {
        heading: "ملخص أداء الحملات الإعلانية",
        body: "حققت حملات استقطاب فرق التطوير ١٤,٢٠٠ ظهور داخل الشبكة المهنية بمعدل نقر ٣.٤٪ وتكلفة استحواذ أقل بنسبة ١٨٪ من المستهدف.",
        metrics: [
          { label: "الظهور الإعلاني", value: "١٤,٢٠٠", note: "داخل الشبكة" },
          { label: "معدل النقر", value: "٣.٤٪", note: "+٠.٧٪ تحسن" },
          { label: "حملات نشطة", value: "١٢", note: "شركات وأفراد" },
          { label: "التكلفة/تقديم", value: "١١ ر.س", note: "أقل من المستهدف" },
        ],
        chartData: [
          { label: "شركات", visits: 4800, signups: 620 },
          { label: "أفراد", visits: 6100, signups: 780 },
          { label: "جامعات", visits: 3300, signups: 410 },
        ],
      },
    ],
  },
]

export function MonthlyReportReaderPanel() {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const fileRef = useRef<HTMLInputElement>(null)

  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS)
  const [selectedId, setSelectedId] = useState(INITIAL_REPORTS[0].id)
  const [pageIdx, setPageIdx] = useState(0)
  const [comments, setComments] = useState([
    {
      id: 1,
      author: "منى الشمري · مديرة التحليل",
      time: "منذ ساعتين",
      text: "أرقام نمو الفرق ممتازة، يوصى بإبراز شريحة الجامعات في الصفحة الأولى قبل العرض التنفيذي.",
    },
    {
      id: 2,
      author: "المدير العام",
      time: "منذ ٣٥ دقيقة",
      text: "تمت المراجعة الأولية. بانتظار اعتماد قسم المالية لميزانية التوسع.",
    },
  ])
  const [newComment, setNewComment] = useState("")
  const [uploadTitle, setUploadTitle] = useState("")
  const [showUploadBox, setShowUploadBox] = useState(false)

  const active = reports.find((r) => r.id === selectedId) || reports[0]
  const currentPage = active.pages[pageIdx] || active.pages[0]

  const approvalSteps = [
    { id: 1, label: L("رفع التقرير", "Submitted"), sublabel: active.author },
    { id: 2, label: L("مراجعة القسم", "Dept Review"), sublabel: L("التسويق والتحليل", "Analytics") },
    { id: 3, label: L("موافقة الإدارة العليا", "Executive Approval"), sublabel: L("المدير العام", "Super Admin") },
    { id: 4, label: L("النشر والأرشفة", "Published"), sublabel: L("متاح للشركاء", "Shared") },
  ]

  const handleAdvanceApproval = () => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== active.id) return r
        const nextStep = Math.min(4, r.approvalStep + 1)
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
      dept: "إدارة المنصة",
      version: "الإصدار ١",
      author: "المستخدم الحالي",
      date: L("اليوم", "Today"),
      status: "in_review",
      approvalStep: 1,
      pages: [
        {
          heading: uploadTitle.trim(),
          body: "تم رفع التقرير المخصص بنجاح وجاهز لدورة المراجعة والاعتماد بين الأقسام والإدارة العليا.",
          metrics: [
            { label: "الحالة", value: "قيد المراجعة", note: "المستوى ١" },
            { label: "الإصدار", value: "١.٠", note: "أولي" },
          ],
          chartData: [
            { label: "البيان ١", visits: 1200, signups: 180 },
            { label: "البيان ٢", visits: 1550, signups: 240 },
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
      { id: Date.now(), author: L("الإدارة العليا · أنت", "Executive Admin · You"), time: L("الآن", "Just now"), text: newComment.trim() },
    ])
    setNewComment("")
  }

  return (
    <div className="space-y-5">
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sidebar Reports Selector & Drop Upload */}
        <div className="lg:col-span-4 space-y-4">
          <FaedaCard className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <FaedaSectionTitle title={L("التقارير المرفوعة", "Submitted Reports")} />
              <FaedaButton size="xs" onClick={() => setShowUploadBox((v) => !v)}>
                <Upload className="w-3.5 h-3.5" />
                <span>{L("رفع تقرير", "Upload")}</span>
              </FaedaButton>
            </div>

            {showUploadBox && (
              <FaedaSubCard className="space-y-2.5 border-[var(--faeda-brand)]/60">
                <FaedaInput
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder={L("عنوان التقرير...", "Report title...")}
                />
                <div className="flex items-center gap-2">
                  <FaedaButton size="xs" className="flex-1" onClick={handleUploadReport}>
                    {L("اعتماد الرفع", "Submit Report")}
                  </FaedaButton>
                  <FaedaButton size="xs" variant="outline" onClick={() => fileRef.current?.click()}>
                    {L("ملف PDF", "Browse File")}
                  </FaedaButton>
                </div>
              </FaedaSubCard>
            )}

            <div className="space-y-2">
              {reports.map((rep) => {
                const isSel = rep.id === active.id
                return (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(rep.id)
                      setPageIdx(0)
                    }}
                    className={`w-full text-start rounded-xl border p-3.5 transition-all cursor-pointer ${
                      isSel
                        ? "border-[var(--faeda-brand)] bg-[#102652]"
                        : "border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] hover:border-[var(--faeda-stroke-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-white">{rep.title}</span>
                      <FaedaStatusBadge tone={rep.status === "approved" ? "success" : "warning"}>
                        {rep.status === "approved" ? L("معتمد", "Approved") : L("قيد المراجعة", "In Review")}
                      </FaedaStatusBadge>
                    </div>
                    <div className="text-[11px] text-[var(--faeda-ink-muted)] mt-1">
                      {rep.dept} · {rep.version} · {rep.date}
                    </div>
                  </button>
                )
              })}
            </div>
          </FaedaCard>

          {/* Dropzone Card ("ارفع تقريرك هنا") */}
          <FaedaCard className="space-y-3 text-center">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full py-6 rounded-xl border-2 border-dashed border-[var(--faeda-stroke)] hover:border-[var(--faeda-brand)] bg-[var(--faeda-surface-sub)] flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Upload className="w-6 h-6 text-[#8FB4FF]" />
              <div className="text-xs font-extrabold text-white">{L("ارفع تقريرك هنا", "Upload Your Report Here")}</div>
              <div className="text-[11px] text-[var(--faeda-ink-muted)]">{L("PDF أو Excel للمراجعة المباشرة", "PDF or Excel for instant review")}</div>
            </button>
          </FaedaCard>

          {/* Comments Drawer ("التعليقات") */}
          <FaedaCard className="space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#8FB4FF]" />
              <span className="text-sm font-extrabold text-white">{L("التعليقات والملاحظات", "Review Comments")}</span>
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {comments.map((c) => (
                <FaedaSubCard key={c.id} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-white">{c.author}</span>
                    <span className="text-[var(--faeda-ink-muted)]">{c.time}</span>
                  </div>
                  <p className="text-xs text-[var(--faeda-ink-soft)] leading-relaxed">{c.text}</p>
                </FaedaSubCard>
              ))}
            </div>
            <div className="space-y-2">
              <FaedaTextarea
                rows={2}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={L("أضف تعليقاً أو توجيهاً للقسم...", "Add review comment...")}
              />
              <FaedaButton size="sm" className="w-full" onClick={addComment}>
                <Send className="w-3.5 h-3.5" />
                <span>{L("نشر التعليق", "Post Comment")}</span>
              </FaedaButton>
            </div>
          </FaedaCard>
        </div>

        {/* Main In-App Reader ("قارئ التقارير") */}
        <div className="lg:col-span-8 space-y-5">
          <FaedaCard className="space-y-5">
            {/* Reader Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--faeda-stroke)] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[#8FB4FF] flex items-center gap-1.5">
                    <FileText className="w-4 h-4" />
                    {active.version}
                  </span>
                  <FaedaStatusBadge tone="primary">
                    {L(`صفحة ${pageIdx + 1} من ${active.pages.length}`, `Page ${pageIdx + 1} of ${active.pages.length}`)}
                  </FaedaStatusBadge>
                </div>
                <h2 className="text-lg sm:text-xl font-black text-white mt-1">{active.title}</h2>
              </div>

              <div className="flex items-center gap-2">
                <FaedaButton
                  size="xs"
                  variant="outline"
                  disabled={pageIdx === 0}
                  onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                >
                  {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  <span>{L("السابق", "Prev")}</span>
                </FaedaButton>
                <FaedaButton
                  size="xs"
                  variant="outline"
                  disabled={pageIdx >= active.pages.length - 1}
                  onClick={() => setPageIdx((p) => Math.min(active.pages.length - 1, p + 1))}
                >
                  <span>{L("التالي", "Next")}</span>
                  {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </FaedaButton>
                <FaedaButton size="xs" variant="secondary" onClick={() => window.print()}>
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </FaedaButton>
              </div>
            </div>

            {/* Active Page Content */}
            <div className="space-y-4">
              <h3 className="text-base font-extrabold text-white">{currentPage.heading}</h3>
              <p className="text-xs sm:text-sm text-[var(--faeda-ink-soft)] leading-relaxed">{currentPage.body}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {currentPage.metrics.map((m, idx) => (
                  <FaedaSubCard key={idx} className="space-y-0.5">
                    <div className="text-[11px] font-bold text-[var(--faeda-ink-muted)]">{m.label}</div>
                    <div className="text-lg font-black text-white tabular-nums">{m.value}</div>
                    <div className="text-[10px] text-[#8FB4FF]">{m.note}</div>
                  </FaedaSubCard>
                ))}
              </div>

              <FaedaSubCard className="space-y-3">
                <div className="text-xs font-extrabold text-white">
                  {L("التوزيع والتفاعل المسجل بالتقرير", "Logged Traffic & Engagement Chart")}
                </div>
                <FaedaBarChart
                  data={currentPage.chartData.map((item) => ({
                    label: `${item.label} (${item.signups})`,
                    value: item.visits,
                    highlight: true,
                  }))}
                  height={190}
                />
              </FaedaSubCard>
            </div>
          </FaedaCard>

          {/* Approval Stepper ("الاعتماد") */}
          <FaedaCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <FaedaSectionTitle
                title={L("الاعتماد", "Approval Chain")}
                subtitle={L("سير اعتماد التقرير بين الأقسام والإدارة العليا", "Cross-department approval flow")}
              />
              {active.approvalStep < 4 ? (
                <FaedaButton size="sm" onClick={handleAdvanceApproval}>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{L("اعتماد المرحلة الحالية", "Approve Current Stage")}</span>
                </FaedaButton>
              ) : (
                <FaedaStatusBadge tone="success">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{L("معتمد ومؤرشف نهائياً", "Final Approval Completed")}</span>
                </FaedaStatusBadge>
              )}
            </div>
            <FaedaStepper steps={approvalSteps} currentStep={active.approvalStep} />
          </FaedaCard>
        </div>
      </div>
    </div>
  )
}
