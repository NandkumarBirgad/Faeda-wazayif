/**
 * features/admin/pages/AdminAuditLogsPage.tsx
 *
 * Immutable Security Audit Trail & Administrative Activity Log.
 */
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { adminService } from "../services/admin.service"
import {
  ScrollText,
  Search,
  ShieldCheck,
  Loader2,
} from "lucide-react"

const AUDIT_ACTION_LABELS: Record<string, { en: string; hi: string }> = {
  create_user: { en: "Create User", hi: "उपयोगकर्ता बनाया" },
  edit_user: { en: "Edit User", hi: "उपयोगकर्ता संपादित" },
  delete_user: { en: "Delete User", hi: "उपयोगकर्ता हटाया" },
  suspend_user: { en: "Suspend User", hi: "उपयोगकर्ता निलंबित" },
  ban_user: { en: "Ban User", hi: "उपयोगकर्ता प्रतिबंधित" },
  warn_user: { en: "Warn User", hi: "चेतावनी दी" },
  activate_user: { en: "Activate User", hi: "उपयोगकर्ता सक्रिय" },
  verify_user: { en: "Verify User", hi: "उपयोगकर्ता सत्यापित" },
  reset_password: { en: "Reset Password", hi: "पासवर्ड रीसेट" },
  verify_company: { en: "Verify Company", hi: "कंपनी सत्यापित" },
  suspend_company: { en: "Suspend Company", hi: "कंपनी निलंबित" },
  restore_company: { en: "Restore Company", hi: "कंपनी पुनर्स्थापित" },
  edit_company: { en: "Edit Company", hi: "कंपनी संपादित" },
  delete_company: { en: "Delete Company", hi: "कंपनी हटाई" },
  delete_team: { en: "Delete Team", hi: "टीम हटाई" },
  transfer_team: { en: "Transfer Team Ownership", hi: "टीम स्वामित्व बदला" },
  approve_job: { en: "Approve Job", hi: "नौकरी स्वीकृत" },
  reject_job: { en: "Reject Job", hi: "नौकरी अस्वीकृत" },
  edit_job: { en: "Edit Job", hi: "नौकरी संपादित" },
  delete_job: { en: "Delete Job", hi: "नौकरी हटाई" },
  resolve_report: { en: "Resolve Report", hi: "रिपोर्ट हल की" },
  dismiss_report: { en: "Dismiss Report", hi: "रिपोर्ट खारिज" },
  assign_report: { en: "Assign Report", hi: "रिपोर्ट सौंपी" },
  create_plan: { en: "Create Plan", hi: "प्लान बनाया" },
  edit_plan: { en: "Edit Plan", hi: "प्लान संपादित" },
  delete_plan: { en: "Delete Plan", hi: "प्लान हटाया" },
  update_settings: { en: "Update Settings", hi: "सेटिंग्स अपडेट" },
  create_admin: { en: "Create Admin", hi: "एडमिन बनाया" },
  edit_admin: { en: "Edit Admin", hi: "एडमिन संपादित" },
  delete_admin: { en: "Delete Admin", hi: "एडमिन हटाया" },
  create_category: { en: "Create Category", hi: "श्रेणी बनाई" },
  edit_category: { en: "Edit Category", hi: "श्रेणी संपादित" },
  delete_category: { en: "Delete Category", hi: "श्रेणी हटाई" },
  backup_database: { en: "Database Backup", hi: "डेटाबेस बैकअप" },
}

const AUDIT_TARGET_LABELS: Record<string, { en: string; hi: string }> = {
  customer: { en: "User", hi: "उपयोगकर्ता" },
  company: { en: "Company", hi: "कंपनी" },
  team: { en: "Team", hi: "टीम" },
  job: { en: "Job", hi: "नौकरी" },
  report: { en: "Report", hi: "रिपोर्ट" },
  plan: { en: "Plan", hi: "प्लान" },
  category: { en: "Category", hi: "श्रेणी" },
  admin: { en: "Admin", hi: "एडमिन" },
  settings: { en: "Settings", hi: "सेटिंग्स" },
  database: { en: "Database", hi: "डेटाबेस" },
}

export function AdminAuditLogsPage() {
  const { language, tl } = useTrilingual()
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [page, setPage] = useState<number>(1)

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["admin", "audit-logs", searchQuery, page],
    queryFn: () =>
      adminService.getAuditLogs({
        q: searchQuery || undefined,
        page,
        per_page: 25,
      }),
  })

  const getActionBadgeColor = (action: string) => {
    if (action.includes("approve") || action.includes("verify") || action.includes("activate")) {
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
    }
    if (action.includes("delete") || action.includes("reject") || action.includes("ban")) {
      return "bg-red-500/10 text-red-400 border-red-500/20"
    }
    if (action.includes("suspend") || action.includes("warn")) {
      return "bg-amber-500/10 text-amber-300 border-amber-500/20"
    }
    return "bg-blue-500/10 text-blue-400 border-blue-500/20"
  }

  return (
    <div className="space-y-6 pb-12">
      {/* ── Page Header ────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25 text-primary text-xs font-bold mb-2 shadow-inner">
            <ShieldCheck className="w-3.5 h-3.5 text-secondary" />
            <span>{tl("سجل التدقيق غير القابل للتعديل", "Immutable Audit Trail", "अपरिवर्तनीय ऑडिट लॉग")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
            {tl("سجل العمليات الإدارية", "Administrative Audit Trail", "प्रशासनिक ऑडिट लॉग")}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {tl(
              "توثيق رسمي لجميع الإجراءات المتخذة من قبل المسؤولين لضمان الشفافية والمساءلة.",
              "Full accountability log tracking every administrative action, IP address, and metadata.",
              "पारदर्शिता और जवाबदेही के लिए प्रत्येक प्रशासनिक कार्रवाई, आईपी और मेटाडेटा का लॉग।"
            )}
          </p>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 left-3 rtl:left-auto rtl:right-3 text-muted-foreground" />
          <input
            type="text"
            placeholder={tl("بحث بالإجراء، المدير، أو العنوان...", "Search action, admin, IP...", "कार्रवाई, एडमिन या आईपी खोजें...")}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setPage(1)
            }}
            className="w-full pl-9 pr-4 rtl:pr-9 rtl:pl-4 py-2.5 bg-background/60 border border-white/10 rounded-2xl text-xs text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 shadow-sm backdrop-blur-xl transition-all"
          />
        </div>
      </div>

      {/* ── Logs Table ─────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-card/85 via-card/55 to-card/35 backdrop-blur-xl shadow-2xl">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
        {isLoading ? (
          <div className="p-16 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-xs text-muted-foreground font-mono">
              {tl("جاري تحميل سجل التدقيق...", "Loading audit records...", "ऑडिट रिकॉर्ड लोड हो रहे हैं...")}
            </p>
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-red-400 text-xs">
            {error instanceof Error ? error.message : tl("حدث خطأ أثناء تحميل السجلات.", "Error loading logs.", "लॉग लोड करने में त्रुटि।")}
          </div>
        ) : !data?.logs || data.logs.length === 0 ? (
          <div className="p-16 text-center text-muted-foreground text-sm space-y-2">
            <ScrollText className="w-10 h-10 mx-auto text-muted-foreground/40" />
            <p>{tl("لا توجد سجلات تدقيق تطابق البحث.", "No audit logs found matching criteria.", "खोज से मेल खाने वाला कोई ऑडिट लॉग नहीं मिला।")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02] text-muted-foreground uppercase font-mono text-[11px]">
                  <th className="py-4 px-6 text-start">{tl("الوقت والتاريخ", "Timestamp", "समय और तिथि")}</th>
                  <th className="py-4 px-4 text-start">{tl("المسؤول", "Administrator", "प्रशासक")}</th>
                  <th className="py-4 px-4 text-start">{tl("الإجراء", "Action", "कार्रवाई")}</th>
                  <th className="py-4 px-4 text-start">{tl("الهدف", "Target", "लक्ष्य")}</th>
                  <th className="py-4 px-6 text-start">{tl("التفاصيل", "Details", "विवरण")}</th>
                  <th className="py-4 px-6 text-end">{tl("عنوان IP", "IP Address", "आईपी पता")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.logs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Timestamp */}
                    <td className="py-4 px-6 font-mono text-muted-foreground whitespace-nowrap">
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString(
                            language === "ar" ? "ar-SA" : language === "hi" ? "hi-IN" : "en-US",
                            { dateStyle: "short", timeStyle: "medium" }
                          )
                        : "—"}
                    </td>

                    {/* Admin User */}
                    <td className="py-4 px-4">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span>{log.admin_name}</span>
                        {log.admin_role && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/5 text-muted-foreground">
                            {log.admin_role}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Action badge */}
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-bold border ${getActionBadgeColor(
                          log.action
                        )}`}
                      >
                        {language === "ar"
                          ? log.action_label
                          : language === "hi"
                            ? AUDIT_ACTION_LABELS[log.action]?.hi || log.action_label
                            : AUDIT_ACTION_LABELS[log.action]?.en || log.action_label}
                      </span>
                    </td>

                    {/* Target */}
                    <td className="py-4 px-4 text-muted-foreground">
                      {log.target_type ? (
                        <span>
                          {language === "ar"
                            ? log.target_type_label
                            : language === "hi"
                              ? AUDIT_TARGET_LABELS[log.target_type]?.hi || log.target_type_label
                              : AUDIT_TARGET_LABELS[log.target_type]?.en || log.target_type_label}
                          : #{log.target_id}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>

                    {/* Details JSON preview */}
                    <td className="py-4 px-6 text-muted-foreground font-mono text-[11px] max-w-xs truncate">
                      {log.details && Object.keys(log.details).length > 0 ? (
                        <span title={JSON.stringify(log.details)}>
                          {Object.entries(log.details)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(" • ")}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>

                    {/* IP Address */}
                    <td className="py-4 px-6 text-end font-mono text-[11px] text-muted-foreground/80">
                      {log.ip_address || "127.0.0.1"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {data && data.total_pages > 1 && (
          <div className="p-4 border-t border-white/10 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {tl(
                `عرض الصفحة ${data.page} من ${data.total_pages} (إجمالي ${data.total} عملية مسجلة)`,
                `Page ${data.page} of ${data.total_pages} (${data.total} total logs)`,
                `पृष्ठ ${data.page} / ${data.total_pages} (कुल ${data.total} लॉग)`
              )}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary/30 transition-all disabled:opacity-40"
              >
                {tl("السابق", "Previous", "पिछला")}
              </button>
              <button
                onClick={() => setPage((p) => Math.min(data.total_pages, p + 1))}
                disabled={page >= data.total_pages}
                className="px-3.5 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary/30 transition-all disabled:opacity-40"
              >
                {tl("التالي", "Next", "अगला")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
