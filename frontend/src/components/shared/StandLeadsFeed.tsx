/**
 * components/shared/StandLeadsFeed.tsx
 *
 * Displays live Card-to-Stand NFC tap submissions from GET /api/v1/hardware/stand-leads.
 * Shared across Company Dedicated Stand Pipeline and University Stand Career-Fair Tracking.
 */
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { apiClient } from "@/lib/api-client"
import { localizeCodeLabel } from "@/lib/domain-labels"
import { useTranslation } from "@/i18n"
import { Wifi, CheckCircle2, MessageSquare, ExternalLink, Laptop, RefreshCw } from "lucide-react"
import toast from "react-hot-toast"

export interface StandLeadItem {
  id: number
  stand_id: string
  card_uid: string
  candidate_id: number | null
  candidate_name: string
  candidate_email: string
  candidate_mobile: string
  candidate_headline: string
  job_title: string
  source: string
  status: string
  created_at: string
}

interface StandLeadsFeedProps {
  mode: "company" | "university"
  companyId?: number
  universityId?: number
}

export function StandLeadsFeed({ mode, companyId, universityId }: StandLeadsFeedProps) {
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const [leads, setLeads] = useState<StandLeadItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchLeads = () => {
    setLoading(true)
    const params: Record<string, string | number> = {}
    if (companyId) params.company_id = companyId
    if (universityId) params.university_id = universityId
    apiClient
      .get<{ success: boolean; leads: StandLeadItem[] }>("/api/v1/hardware/stand-leads", { params })
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.leads)) {
          const seen = new Set<string>()
          const unique = res.data.leads.filter((item) => {
            const key = (item.candidate_name || item.card_uid || String(item.id)).trim()
            if (seen.has(key)) return false
            seen.add(key)
            return true
          })
          setLeads(unique)
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchLeads()
  }, [companyId, universityId])

  const handleStatusChange = async (leadId: number, status: string) => {
    try {
      const res = await apiClient.put<{ success: boolean; lead: StandLeadItem }>(
        `/api/v1/hardware/stand-leads/${leadId}`,
        { status }
      )
      if (res.data?.success) {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? res.data.lead : l)))
        toast.success(L("تم تحديث حالة المرشح بنجاح", "Candidate stand status updated"))
      }
    } catch {
      toast.error(L("تعذر التحديث", "Update failed"))
    }
  }

  return (
    <div
      className="rounded-3xl border border-[#22C7F2]/30 bg-gradient-to-br from-[#0F2247]/90 via-[#0B1B38]/95 to-[#081628] p-5 sm:p-6 shadow-xl space-y-4"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#124BC9]/25 border border-[#22C7F2]/35 flex items-center justify-center text-[#22C7F2]">
            <Wifi className="w-5 h-5 rotate-90" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white">
              {mode === "university"
                ? L("الطلاب والخريجون عبر ستاند فائدة الجامعي", "Students Scanned via Faeda University Stand")
                : L("مرشحو ستاند سيرة فائدة المباشر (بدون أوراق)", "Candidates Captured via Faeda Smart Stand")}
            </h3>
            <p className="text-xs text-slate-300">
              {mode === "university"
                ? L("متابعة فورية لطلاب الجامعة المشاركين في معارض التوظيف والتدريب التعاوني", "Real-time tracking of students tapping Seerat Faeda Cards at career fairs")
                : L("كل بطاقة سيرة تُمرر في الستاند تظهر هنا مباشرة للتقييم والمقابلة والتواصل", "Every Seerat Faeda Card tap lands directly here for scoring, chat, and interviews")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={mode === "university" ? "/stand/SF-UNIV-01" : "/stand/SF-ALAHSA-01"}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#124BC9]/25 border border-[#22C7F2]/30 text-[#22C7F2] text-xs font-bold hover:text-white"
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>{L("فتح صفحة الستاند", "Open Live Stand")}</span>
          </Link>
          <button
            type="button"
            onClick={fetchLeads}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white cursor-pointer"
            title={L("تحديث", "Refresh")}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {loading && leads.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          {L("جاري تحميل قراءات الستاند...", "Loading Smart Stand taps...")}
        </div>
      ) : leads.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          {L("لم يتم تسجيل قراءات عبر الستاند بعد — استخدم زر فتح صفحة الستاند أعلاه لتجربة المسح.", "No stand taps recorded yet — click Open Live Stand to test a tap.")}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-2xl border border-white/10 bg-[#081628]/90 p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded-md bg-[#124BC9]/25 text-[#22C7F2] border border-[#22C7F2]/25 font-bold">
                    {lead.card_uid || "WALK-IN"} • {lead.stand_id}
                  </span>
                  <span className="text-slate-400">{lead.created_at}</span>
                </div>

                <div>
                  <h4 className="text-sm font-extrabold text-white">{lead.candidate_name}</h4>
                  {lead.candidate_headline && (
                    <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">
                      {localizeCodeLabel(lead.candidate_headline, language)}
                    </p>
                  )}
                  {lead.job_title && (
                    <p className="text-[11px] font-bold text-emerald-400 mt-1">
                      {localizeCodeLabel(lead.job_title, language)}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(lead.id, "shortlisted")}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold cursor-pointer ${
                      lead.status === "shortlisted"
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 inline me-1" />
                    {lead.status === "shortlisted" ? L("مؤهل", "Shortlisted") : L("تأهيل", "Shortlist")}
                  </button>

                  {mode === "company" && lead.candidate_id && (
                    <Link
                      to={`/company/chat?new=true&type=CANDIDATE_COMPANY&targetId=${lead.candidate_id}&subject=${encodeURIComponent(lead.job_title || lead.candidate_name)}`}
                      className="px-2.5 py-1 rounded-lg bg-[#124BC9]/25 text-[#22C7F2] border border-[#22C7F2]/30 text-[10px] font-bold inline-flex items-center gap-1 hover:text-white"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>{L("محادثة", "Chat")}</span>
                    </Link>
                  )}
                </div>

                {lead.card_uid && (
                  <Link
                    to={`/card/${lead.card_uid}`}
                    className="text-[11px] font-bold text-slate-300 hover:text-[#22C7F2] inline-flex items-center gap-1"
                  >
                    <span>{L("البطاقة", "Card")}</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
