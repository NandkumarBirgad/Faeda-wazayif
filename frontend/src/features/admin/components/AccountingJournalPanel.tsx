/**
 * features/admin/components/AccountingJournalPanel.tsx
 *
 * Interactive Accounting Journal Entries, Chart of Accounts, Ledger & Trial Balance
 * matching the Midnight Navy & Electric Cobalt reference design.
 */
import { useState, useMemo } from "react"
import { useTranslation } from "@/i18n"
import { Plus, Download, CheckCircle2, BookOpen } from "lucide-react"
import toast from "react-hot-toast"

interface JournalEntry {
  id: string
  description: string
  debitAccount: string
  creditAccount: string
  amount: number
  status: "posted" | "pending" | "draft"
  date: string
}

const INITIAL_ENTRIES: JournalEntry[] = [
  { id: "ق-1001", description: "تحصيل اشتراك جهة تعليمية", debitAccount: "البنك", creditAccount: "إيرادات الاشتراكات", amount: 30000, status: "posted", date: "2026-12-10" },
  { id: "ق-1002", description: "سداد استضافة الموقع والخدمات السحابية", debitAccount: "مصروفات تقنية", creditAccount: "البنك", amount: 4500, status: "posted", date: "2026-12-12" },
  { id: "ق-1003", description: "رواتب الموظفين", debitAccount: "مصروف الرواتب", creditAccount: "البنك", amount: 18000, status: "pending", date: "2026-12-15" },
  { id: "ق-1004", description: "فاتورة خدمة توظيف لشركة", debitAccount: "العملاء", creditAccount: "إيرادات الخدمات", amount: 9000, status: "draft", date: "2026-12-17" },
  { id: "ق-1005", description: "حملة تسويقية رقمية", debitAccount: "مصروفات تسويق", creditAccount: "البنك", amount: 3200, status: "pending", date: "2026-12-18" },
]

const ACCOUNTS = [
  "الصندوق",
  "البنك",
  "العملاء",
  "إيرادات الاشتراكات",
  "إيرادات الخدمات",
  "مصروف الرواتب",
  "مصروفات تقنية",
  "مصروفات تسويق",
]

export function AccountingJournalPanel({ mode = "journal" }: { mode?: "journal" | "ledger" | "trial" }) {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [entries, setEntries] = useState<JournalEntry[]>(INITIAL_ENTRIES)
  const [selectedAccount, setSelectedAccount] = useState<string>("الكل")
  const [desc, setDesc] = useState("")
  const [debit, setDebit] = useState("البنك")
  const [credit, setCredit] = useState("إيرادات الاشتراكات")
  const [amount, setAmount] = useState("")

  const filtered = useMemo(() => {
    if (selectedAccount === "الكل") return entries
    return entries.filter((e) => e.debitAccount === selectedAccount || e.creditAccount === selectedAccount)
  }, [entries, selectedAccount])

  const totalAmount = useMemo(() => entries.reduce((sum, e) => sum + e.amount, 0), [entries])

  const trialRows = useMemo(() => {
    const map = new Map<string, { debit: number; credit: number }>()
    ACCOUNTS.forEach((a) => map.set(a, { debit: 0, credit: 0 }))
    entries.forEach((e) => {
      const d = map.get(e.debitAccount) || { debit: 0, credit: 0 }
      d.debit += e.amount
      map.set(e.debitAccount, d)
      const c = map.get(e.creditAccount) || { debit: 0, credit: 0 }
      c.credit += e.amount
      map.set(e.creditAccount, c)
    })
    return Array.from(map.entries()).map(([acc, vals]) => ({ account: acc, ...vals }))
  }, [entries])

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault()
    const num = Number(amount)
    if (!desc.trim() || !num || num <= 0) {
      toast.error(L("يرجى إدخال البيان والمبلغ بشكل صحيح", "Enter description and valid amount"))
      return
    }
    if (debit === credit) {
      toast.error(L("حساب المدين والدائن يجب أن يختلفا", "Debit and credit accounts must differ"))
      return
    }
    const nextNum = 1001 + entries.length
    const next: JournalEntry = {
      id: `ق-${nextNum}`,
      description: desc.trim(),
      debitAccount: debit,
      creditAccount: credit,
      amount: num,
      status: "posted",
      date: new Date().toISOString().slice(0, 10),
    }
    setEntries((prev) => [next, ...prev])
    setDesc("")
    setAmount("")
    toast.success(L(`تم ترحيل القيد ${next.id} بنجاح`, `Journal entry ${next.id} posted`))
  }

  const handleApprove = (id: string) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, status: "posted" } : e)))
    toast.success(L(`تم اعتماد وترحيل القيد ${id}`, `Entry ${id} posted`))
  }

  const handleExportCsv = () => {
    const csv = ["ID,Description,Debit,Credit,Amount,Status,Date", ...entries.map((e) => `${e.id},"${e.description}",${e.debitAccount},${e.creditAccount},${e.amount},${e.status},${e.date}`)].join("\n")
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "faeda_journal_entries.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* Chart of Accounts Sidebar */}
      <div className="lg:col-span-3 rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white">{L("شجرة الحسابات", "Chart of Accounts")}</h3>
          <BookOpen className="w-4 h-4 text-[#8FB4FF]" />
        </div>

        <button
          type="button"
          onClick={() => setSelectedAccount("الكل")}
          className={`w-full text-start px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            selectedAccount === "الكل" ? "bg-[#2F6BF0] text-white" : "bg-[#091936] text-[#D7E3F8] hover:text-white"
          }`}
        >
          {L("جميع الحسابات", "All Accounts")}
        </button>

        {[
          { group: L("الأصول", "Assets"), list: ["الصندوق", "البنك", "العملاء"] },
          { group: L("الإيرادات", "Revenues"), list: ["إيرادات الاشتراكات", "إيرادات الخدمات"] },
          { group: L("المصروفات", "Expenses"), list: ["مصروف الرواتب", "مصروفات تقنية", "مصروفات تسويق"] },
        ].map((grp) => (
          <div key={grp.group} className="space-y-1">
            <p className="text-[11px] font-extrabold text-[#8FB4FF] px-2 pt-1">{grp.group}</p>
            {grp.list.map((acc) => (
              <button
                key={acc}
                type="button"
                onClick={() => setSelectedAccount(acc)}
                className={`w-full text-start px-3 py-2 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                  selectedAccount === acc
                    ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                    : "border-transparent border-b-[#1E3B75]/40 text-[#D7E3F8] hover:bg-[#091936] hover:text-white"
                }`}
              >
                {acc}
              </button>
            ))}
          </div>
        ))}

        {/* PDF Page 29 Summary Cards: المطابقة البنكية ٩٠٪ & مهام القسم */}
        <div className="pt-3 border-t border-[#1E3B75] space-y-3">
          <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-white">{L("المطابقة البنكية", "Bank Reconciliation")}</span>
              <span className="font-black text-[#8FB4FF]">٩٠٪</span>
            </div>
            <div className="h-2 rounded-full bg-[#0C1F44] overflow-hidden">
              <div className="h-full bg-[#2F6BF0] rounded-full" style={{ width: "90%" }} />
            </div>
            <p className="text-[10px] text-[#A9BCDC]">{L("٩٠٪ من الحركات مطابقة للقيود", "90% of transactions reconciled")}</p>
          </div>

          <div className="rounded-xl border border-[#1E3B75] bg-[#091936] p-3.5 space-y-2 text-xs">
            <div className="font-extrabold text-white">{L("مهام القسم", "Department Tasks")}</div>
            {[
              L("اعتماد قيد الرواتب", "Approve payroll entry"),
              L("إصدار فواتير العملاء", "Issue client invoices"),
              L("ميزان المراجعة الشهري", "Monthly trial balance"),
            ].map((task) => (
              <div key={task} className="flex items-center gap-2 text-[11px] text-[#D7E3F8]">
                <span className="w-3.5 h-3.5 rounded border border-[#2F6BF0] bg-[#2F6BF0]/20 inline-flex items-center justify-center text-[9px] text-[#8FB4FF]">✓</span>
                <span>{task}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="lg:col-span-9 space-y-6">
        {mode === "trial" ? (
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white">{L("ميزان المراجعة", "Trial Balance")}</h3>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#2F6BF0] text-white text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{L("متوازن", "Balanced")}</span>
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="border-b border-[#1E3B75] text-[#8FB4FF]">
                    <th className="py-3 px-4">{L("الحساب", "Account")}</th>
                    <th className="py-3 px-4">{L("إجمالي المدين", "Total Debit")}</th>
                    <th className="py-3 px-4">{L("إجمالي الدائن", "Total Credit")}</th>
                    <th className="py-3 px-4">{L("الصافي", "Net Balance")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3B75]/50">
                  {trialRows.map((row) => (
                    <tr key={row.account} className="hover:bg-[#091936]/70">
                      <td className="py-3 px-4 font-bold text-white">{row.account}</td>
                      <td className="py-3 px-4 font-mono text-[#D7E3F8]">{row.debit.toLocaleString()} ر.س</td>
                      <td className="py-3 px-4 font-mono text-[#D7E3F8]">{row.credit.toLocaleString()} ر.س</td>
                      <td className="py-3 px-4 font-mono font-bold text-[#8FB4FF]">
                        {(row.debit - row.credit).toLocaleString()} ر.س
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-white">
                  {mode === "ledger"
                    ? L(`دفتر الأستاذ — ${selectedAccount}`, `General Ledger — ${selectedAccount}`)
                    : L("القيود اليومية", "Daily Journal Entries")}
                </h3>
                <p className="text-xs text-[#A9BCDC] mt-0.5">
                  {filtered.length} {L("قيود مسجلة", "entries")}
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-xs font-bold text-[#D7E3F8] hover:text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#8FB4FF]" />
                <span>{L("تصدير CSV", "Export CSV")}</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead>
                  <tr className="border-b border-[#1E3B75] text-[#8FB4FF]">
                    <th className="py-3 px-3">{L("رقم القيد", "Ref")}</th>
                    <th className="py-3 px-3">{L("البيان", "Description")}</th>
                    <th className="py-3 px-3">{L("حساب مدين", "Debit")}</th>
                    <th className="py-3 px-3">{L("حساب دائن", "Credit")}</th>
                    <th className="py-3 px-3">{L("المبلغ (ر.س)", "Amount (SAR)")}</th>
                    <th className="py-3 px-3">{L("الحالة", "Status")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3B75]/50">
                  {filtered.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#091936]/60 transition-colors">
                      <td className="py-3.5 px-3">
                        <span className="px-2.5 py-1 rounded-lg bg-[#091936] border border-[#1E3B75] font-mono font-bold text-white">
                          {entry.id}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 font-bold text-white">{entry.description}</td>
                      <td className="py-3.5 px-3 text-[#D7E3F8]">{entry.debitAccount}</td>
                      <td className="py-3.5 px-3 text-[#D7E3F8]">{entry.creditAccount}</td>
                      <td className="py-3.5 px-3 font-mono font-extrabold text-white">
                        {entry.amount.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-3">
                        {entry.status === "posted" ? (
                          <span className="px-3 py-1 rounded-lg bg-[#2F6BF0] text-white text-[11px] font-bold">
                            {L("مرحّل", "Posted")}
                          </span>
                        ) : entry.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => handleApprove(entry.id)}
                            title={L("اضغط للاعتماد والترحيل", "Click to post")}
                            className="px-3 py-1 rounded-lg bg-[#091936] border border-[#2F6BF0]/50 hover:bg-[#2F6BF0] text-[#8FB4FF] hover:text-white text-[11px] font-bold transition-all cursor-pointer"
                          >
                            {L("بانتظار الاعتماد", "Pending")}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApprove(entry.id)}
                            className="px-3 py-1 rounded-lg bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#A9BCDC] hover:text-white text-[11px] font-bold cursor-pointer"
                          >
                            {L("مسودة", "Draft")}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-3 border-t border-[#1E3B75] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-bold text-[#D7E3F8]">
                {L("إجمالي المدين = إجمالي الدائن", "Total Debit = Total Credit")}
              </span>
              <div className="flex items-center gap-2">
                <span className="px-3.5 py-1.5 rounded-xl bg-[#2F6BF0] text-white text-xs font-extrabold tabular-nums">
                  {totalAmount.toLocaleString()} ر.س
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs font-bold text-[#D7E3F8]">
                  {L("القيود متوازنة", "Balanced")}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* New Journal Entry Interactive Form */}
        <form
          onSubmit={handleAddEntry}
          className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-5 sm:p-6 space-y-4"
        >
          <h3 className="text-sm font-extrabold text-white">{L("قيد جديد", "New Journal Entry")}</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#A9BCDC] mb-1.5">{L("البيان", "Description")}</label>
              <input
                type="text"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                placeholder={L("مثال: تحصيل اشتراك جهة", "e.g. Subscription collection")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A9BCDC] mb-1.5">{L("حساب مدين", "Debit Account")}</label>
              <select
                value={debit}
                onChange={(e) => setDebit(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
              >
                {ACCOUNTS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#A9BCDC] mb-1.5">{L("حساب دائن", "Credit Account")}</label>
              <select
                value={credit}
                onChange={(e) => setCredit(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white focus:outline-none focus:border-[#2F6BF0]"
              >
                {ACCOUNTS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex-1 max-w-xs">
              <label className="block text-xs font-bold text-[#A9BCDC] mb-1.5">{L("المبلغ (ر.س)", "Amount (SAR)")}</label>
              <input
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] text-xs text-white placeholder-[#7C95BC] focus:outline-none focus:border-[#2F6BF0]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{L("ترحيل القيد", "Post Entry")}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
