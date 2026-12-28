/**
 * Separate demo seed for Screen #74 (Finance & Accounting / قسم المالية والمحاسبة).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 78 verbatim.
 */
export const FINANCE_DEPT_DEMO_KPIS = {
  pendingEntries: "٦",
  unpaidInvoices: "٣",
  journalBalance: "٦٤,٧٠٠",
  bankReconciliation: "٩٠٪",
}

export const FINANCE_DEPT_DEMO_ENTRIES = [
  { id: "ق-١٠٠١", description: "تحصيل اشتراك جهة تعليمية", amount: "٣٠,٠٠٠", status: "مرحّل", tone: "posted" as const },
  { id: "ق-١٠٠٣", description: "رواتب الموظفين", amount: "١٨,٠٠٠", status: "بانتظار الاعتماد", tone: "pending" as const },
  { id: "ق-١٠٠٥", description: "حملة تسويقية", amount: "٣,٢٠٠", status: "بانتظار الاعتماد", tone: "pending" as const },
]

export const FINANCE_DEPT_DEMO_INVOICES = [
  { id: "ف-٢٠١", client: "شركة — نموذج ١", amount: "٩,٠٠٠", status: "غير مسددة", paid: false },
  { id: "ف-٢٠٢", client: "جهة تعليمية — نموذج ١", amount: "٣٠,٠٠٠", status: "مسددة", paid: true },
  { id: "ف-٢٠٣", client: "شركة — نموذج ٢", amount: "٥,٥٠٠", status: "غير مسددة", paid: false },
]

export const FINANCE_DEPT_DEMO_TASKS = [
  { id: "ft-1", title: "اعتماد قيد الرواتب", done: false },
  { id: "ft-2", title: "إصدار فواتير العملاء", done: false },
  { id: "ft-3", title: "ميزان المراجعة الشهري", done: false },
]
