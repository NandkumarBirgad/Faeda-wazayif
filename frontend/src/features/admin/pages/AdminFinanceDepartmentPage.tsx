/**
 * features/admin/pages/AdminFinanceDepartmentPage.tsx
 *
 * Screen #74 — Finance & Accounting Department (/admin/finance)
 * Rebuilt to match PDF page 78 ("قسم المالية والمحاسبة"):
 *   - Keeps Screen #81 ("المحاسبة والقيود") intact on /admin/finance?tab=journal
 *   - Real invoices from GET /api/v1/admin/billing/payments
 *   - Real department tasks from GET /api/v1/admin/tasks?department=Accounting
 *   - Honest "غير متوفر" for metrics with no connected backend ledger/bank API
 *   - Demo seed strictly gated behind import.meta.env.DEV && ?demo=1
 */
import React, { useState, useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
  FileText,
  Mail,
  BarChart3,
  ShieldCheck,
  Loader2,
  CheckSquare,
  Square,
} from "lucide-react"
import { adminService } from "../services/admin.service"
import type { EmployeeTaskItem } from "../types/admin.types"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import {
  FINANCE_DEPT_DEMO_KPIS,
  FINANCE_DEPT_DEMO_ENTRIES,
  FINANCE_DEPT_DEMO_INVOICES,
  FINANCE_DEPT_DEMO_TASKS,
} from "@/mocks/financeDepartmentDemo"
import toast from "react-hot-toast"

type FinTab = "overview" | "entries" | "invoices" | "reconcile"

export const AdminFinanceDepartmentPage: React.FC = () => {
  const { isRTL } = useTranslation()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()

  // Demo seed ONLY applies in dev mode with explicit ?demo=1
  const useDemoMode = import.meta.env.DEV && searchParams.get("demo") === "1"

  const [activeTab, setActiveTab] = useState<FinTab>("overview")
  const [demoDone, setDemoDone] = useState<Record<string, boolean>>({})

  const fmtDigits = (v: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(v) : String(v ?? "")

  const { data: billingData, isLoading: loadingBilling, isError: billingError } = useQuery({
    queryKey: ["admin", "billing", "payments", "dept-overview"],
    queryFn: () => adminService.getDetailedPayments({}),
    enabled: !useDemoMode,
  })

  const { data: tasksData, isLoading: loadingTasks } = useQuery({
    queryKey: ["admin", "tasks", "Accounting"],
    queryFn: () => adminService.getEmployeeTasks({ department: "Accounting" }),
    enabled: !useDemoMode,
  })

  const toggleTaskMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      adminService.updateTaskStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] })
      toast.success("تم تحديث حالة المهمة")
    },
    onError: () => toast.error("تعذر تحديث المهمة"),
  })

  const realPayments = billingData?.payments || []
  const realTasks: EmployeeTaskItem[] = tasksData?.tasks || []

  const unpaidRealCount = useMemo(() => {
    return realPayments.filter((p) => {
      const s = String(p.status || "").toLowerCase()
      return s !== "paid" && s !== "completed" && s !== "succeeded" && s !== "active"
    }).length
  }, [realPayments])

  const invoicesToShow = useMemo(() => {
    if (useDemoMode) return FINANCE_DEPT_DEMO_INVOICES
    return realPayments.slice(0, 6).map((p, idx) => {
      const s = String(p.status || "").toLowerCase()
      const paid = s === "paid" || s === "completed" || s === "succeeded" || s === "active"
      const rawId = String(p.invoice_number || p.id || 201 + idx)
      const amountVal = Number(p.amount ?? 0).toLocaleString("en-US")
      return {
        id: rawId.startsWith("INV-") ? rawId : fmtDigits(rawId.startsWith("ف-") ? rawId : `ف-${rawId}`),
        client: p.payer_name || p.plan_name || "عميل",
        amount: fmtDigits(amountVal),
        status: paid ? "مسددة" : "غير مسددة",
        paid,
      }
    })
  }, [useDemoMode, realPayments, isRTL])

  const entriesToShow = useMemo(() => {
    if (useDemoMode) return FINANCE_DEPT_DEMO_ENTRIES
    return []
  }, [useDemoMode])

  const kpiCards = [
    {
      label: "قيود بانتظار الاعتماد",
      value: useDemoMode ? FINANCE_DEPT_DEMO_KPIS.pendingEntries : "غير متوفر",
      sub: useDemoMode ? "تحتاج مراجعة" : "لا يوجد سجل قيود متصل",
      icon: FileText,
    },
    {
      label: "فواتير غير مسددة",
      value: useDemoMode ? FINANCE_DEPT_DEMO_KPIS.unpaidInvoices : fmtDigits(unpaidRealCount),
      sub: "من العملاء",
      icon: Mail,
    },
    {
      label: "توازن القيود",
      value: useDemoMode ? FINANCE_DEPT_DEMO_KPIS.journalBalance : "غير متوفر",
      sub: useDemoMode ? "المدين = الدائن" : "لا يوجد دفتر أستاذ متصل",
      icon: BarChart3,
    },
    {
      label: "مطابقة البنك",
      value: useDemoMode ? FINANCE_DEPT_DEMO_KPIS.bankReconciliation : "غير متوفر",
      sub: useDemoMode ? "مكتملة" : "لا يوجد ربط بنكي متصل",
      icon: ShieldCheck,
    },
  ]

  const renderEntriesCard = () => (
    <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
          <h3 className="text-sm sm:text-base font-extrabold text-white">آخر القيود</h3>
        </div>
        <Link
          to="/admin/finance?tab=journal"
          className="text-xs font-bold text-[#D7E3F8] hover:text-white transition-colors"
        >
          كل القيود
        </Link>
      </div>

      {entriesToShow.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-8 text-center space-y-2">
          <p className="text-xs text-[#A9BCDC]">
            لا يوجد سجل قيود محاسبية محفوظ على الخادم بعد.
          </p>
          <Link
            to="/admin/finance?tab=journal"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] px-3.5 py-1.5 text-[11px] font-bold text-[#D7E3F8] hover:text-white"
          >
            <span>فتح المحاسبة والقيود</span>
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                <th className="py-2.5 px-3 font-semibold text-start">القيد</th>
                <th className="py-2.5 px-3 font-semibold text-start">البيان</th>
                <th className="py-2.5 px-3 font-semibold text-start">المبلغ (ر.س.)</th>
                <th className="py-2.5 px-3 font-semibold text-start">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/60">
              {entriesToShow.map((row) => (
                <tr key={row.id} className="hover:bg-[#091936]/50">
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center rounded-full border border-[#244482] bg-[#091936] px-2.5 py-0.5 text-[11px] font-bold text-[#D7E3F8] whitespace-nowrap">
                      {row.id}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-bold text-white">{row.description}</td>
                  <td className="py-3 px-3 font-bold text-[#D7E3F8] tabular-nums">{row.amount}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold whitespace-nowrap ${
                        row.tone === "posted"
                          ? "bg-[#2F6BF0] text-white"
                          : "border border-[#244482] bg-[#091936] text-[#D7E3F8]"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )

  const renderInvoicesCard = () => (
    <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
          <h3 className="text-sm sm:text-base font-extrabold text-white">الفواتير</h3>
        </div>
        {!useDemoMode && (
          <Link
            to="/admin/finance?tab=invoices"
            className="text-xs font-bold text-[#D7E3F8] hover:text-white transition-colors"
          >
            عرض الكل
          </Link>
        )}
      </div>

      {!useDemoMode && loadingBilling ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-[#2F6BF0]" />
        </div>
      ) : invoicesToShow.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-4 py-8 text-center">
          <p className="text-xs text-[#A9BCDC]">لا توجد فواتير مسجلة حالياً.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                <th className="py-2.5 px-3 font-semibold text-start">الفاتورة</th>
                <th className="py-2.5 px-3 font-semibold text-start">العميل</th>
                <th className="py-2.5 px-3 font-semibold text-start">المبلغ</th>
                <th className="py-2.5 px-3 font-semibold text-start">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E3B75]/60">
              {invoicesToShow.map((inv) => (
                <tr key={inv.id} className="hover:bg-[#091936]/50">
                  <td className="py-3 px-3 font-bold text-[#D7E3F8] whitespace-nowrap">{inv.id}</td>
                  <td className="py-3 px-3 font-bold text-white">{inv.client}</td>
                  <td className="py-3 px-3 font-bold text-[#D7E3F8] tabular-nums">{inv.amount}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-[10px] font-bold whitespace-nowrap ${
                        inv.paid
                          ? "bg-[#2F6BF0] text-white"
                          : "border border-[#244482] bg-[#091936] text-[#D7E3F8]"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )

  const renderReconcileCard = () => (
    <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
      <div className="flex items-center gap-2">
        <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
        <h3 className="text-sm font-extrabold text-white">المطابقة البنكية</h3>
      </div>

      {useDemoMode ? (
        <div className="space-y-2.5">
          <div className="h-2 w-full rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]/60">
            <div className="h-full w-[90%] rounded-full bg-[#2F6BF0]" />
          </div>
          <p className="text-[11px] text-[#A9BCDC]">٩٠٪ من الحركات مطابقة للقيود</p>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#1E3B75] bg-[#091936]/50 px-3.5 py-4 text-start space-y-1">
          <p className="text-xs font-bold text-[#D7E3F8]">غير متوفر</p>
          <p className="text-[11px] text-[#A9BCDC]">لا يوجد ربط بنكي متصل حالياً</p>
        </div>
      )}
    </section>
  )

  const localizeTaskTitle = (title: string) => {
    const map: Record<string, string> = {
      Accounting: "المحاسبة",
      "Journal Entries": "القيود اليومية",
      "Invoices & Reconciliation": "الفواتير والمطابقة",
    }
    return map[title] || title
  }

  const renderTasksCard = () => (
    <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-3.5">
      <div className="flex items-center gap-2">
        <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
        <h3 className="text-sm font-extrabold text-white">مهام القسم</h3>
      </div>

      {useDemoMode ? (
        <ul className="space-y-2.5">
          {FINANCE_DEPT_DEMO_TASKS.map((t) => {
            const done = Boolean(demoDone[t.id])
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setDemoDone((prev) => ({ ...prev, [t.id]: !done }))}
                  className="w-full flex items-center gap-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer text-start"
                >
                  {done ? (
                    <CheckSquare className="w-4 h-4 text-[#2F6BF0] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#7C95BC] shrink-0" />
                  )}
                  <span className={done ? "line-through text-[#7C95BC]" : ""}>{localizeTaskTitle(t.title)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      ) : loadingTasks ? (
        <div className="flex justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-[#2F6BF0]" />
        </div>
      ) : realTasks.length === 0 ? (
        <p className="text-xs text-[#7C95BC]">لا توجد مهام مسجلة لقسم المالية حالياً.</p>
      ) : (
        <ul className="space-y-2.5">
          {realTasks.map((t) => {
            const done = t.status === "completed"
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() =>
                    toggleTaskMutation.mutate({
                      id: t.id,
                      status: done ? "todo" : "completed",
                    })
                  }
                  className="w-full flex items-center gap-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer text-start"
                >
                  {done ? (
                    <CheckSquare className="w-4 h-4 text-[#2F6BF0] shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[#7C95BC] shrink-0" />
                  )}
                  <span className={done ? "line-through text-[#7C95BC]" : ""}>{localizeTaskTitle(t.title)}</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )

  return (
    <div className="space-y-5 pb-12 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* ── Clean Header matching PDF Page 78 ── */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="text-xs text-[#A9BCDC] flex items-center gap-1.5">
            <Link to="/admin/tasks" className="hover:text-white transition-colors">
              الأقسام
            </Link>
            <span>/</span>
            <span className="text-[#D7E3F8]">المالية والمحاسبة</span>
          </div>
          <h1 className="text-3xl sm:text-[34px] font-black text-white tracking-tight leading-tight">
            قسم المالية والمحاسبة
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">
            القيود المحاسبية والفواتير والمطابقة البنكية
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/admin/finance?tab=journal"
            className="inline-flex items-center gap-2 rounded-xl border border-[#244482] bg-[#0C1F44] hover:border-[#2F6BF0] px-4 py-2.5 text-xs font-bold text-[#D7E3F8] hover:text-white transition-all"
          >
            المحاسبة والقيود
          </Link>
          <Link
            to="/admin/reports"
            className="inline-flex items-center gap-2 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-5 py-2.5 text-xs font-extrabold text-white shadow-[0_8px_24px_-6px_rgba(47,107,240,0.65)] transition-all"
          >
            التقارير المالية
          </Link>
        </div>
      </div>

      {/* ── 4 KPI Cards matching PDF Page 78 ── */}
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

      {/* ── 4 Tab Pills matching PDF Page 78 ── */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { key: "overview", label: "نظرة عامة" },
            { key: "entries", label: "القيود" },
            { key: "invoices", label: "الفواتير" },
            { key: "reconcile", label: "المطابقة" },
          ] as Array<{ key: FinTab; label: string }>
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

      {!useDemoMode && billingError && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs font-semibold text-rose-200">
          تعذر تحميل بيانات الفواتير من الخادم. يرجى التأكد من تسجيل الدخول كمدير ثم إعادة المحاولة.
        </div>
      )}

      {/* ── Main Content Grid matching PDF Page 78 ── */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 space-y-4">
            {renderEntriesCard()}
            {renderInvoicesCard()}
          </div>
          <div className="lg:col-span-4 space-y-4">
            {renderReconcileCard()}
            {renderTasksCard()}
          </div>
        </div>
      )}

      {activeTab === "entries" && renderEntriesCard()}
      {activeTab === "invoices" && renderInvoicesCard()}
      {activeTab === "reconcile" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderReconcileCard()}
          {renderTasksCard()}
        </div>
      )}

      <p className="text-[11px] text-[#A9BCDC] text-start">
        {useDemoMode
          ? "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط."
          : "الفواتير ومهام القسم مباشرة من قاعدة البيانات. القيود المحاسبية والمطابقة البنكية غير متصلة بخادم محاسبي بعد (تظهر «غير متوفر»)."}
      </p>

      {/* ── Continue Your Journey matching PDF Page 78 ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: "إدارة • محرر المحتوى",
            description: "محرر المحتوى",
            to: "/admin/marketing?tab=content",
          },
          {
            title: "إدارة • الخطط",
            description: "خطط الاشتراك",
            to: "/admin/reports?tab=plans",
          },
          {
            title: "إدارة • البريد",
            description: "بريد الإدارة",
            to: "/admin/mail",
          },
        ]}
      />
    </div>
  )
}
