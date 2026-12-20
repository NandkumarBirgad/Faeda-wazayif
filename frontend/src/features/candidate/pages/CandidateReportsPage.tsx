/**
 * features/candidate/pages/CandidateReportsPage.tsx
 *
 * Matches PDF Page 24 — "تقاريري" (Candidate & Team Analytics Command Center):
 * - PDF Export & Share Report actions
 * - 4 KPI cards (مشاهدات الملف، طلبات الفريق، أداء الحملة، القيمة السوقية)
 * - 8-Week Profile Views trend, Team Pipeline funnel bars,
 *   6-Month Market Value trend, Campaign Performance bar chart
 */
import { useNavigate } from "react-router-dom"
import { Download, Mail, Eye, Briefcase, Megaphone, TrendingUp } from "lucide-react"
import { useTranslation } from "@/i18n"
import { MOCK_MY_REPORTS_DATA } from "@/mocks/marketAndReports.mock"
import {
  FaedaCard,
  FaedaButton,
  FaedaSectionTitle,
  FaedaProgressBar,
  FaedaAreaTrendChart,
  FaedaBarChart,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

export function CandidateReportsPage() {
  const navigate = useNavigate()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)

  const handleExportPdf = () => {
    toast.success(L("جاري تحضير التقرير بصيغة PDF للطباعة والحفظ...", "Preparing PDF report..."))
    setTimeout(() => window.print(), 250)
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      {/* Header matching PDF Page 24 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{L("تقاريري", "My Reports")}</h1>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)] mt-1">
            {L("أداء ملفك وفريقك وحملاتك وقيمتك السوقية في مكان واحد", "Profile, team, campaigns, and market value performance in one hub.")}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <FaedaButton variant="outline" size="sm" onClick={() => navigate("/candidate/mail/compose")}>
            <Mail className="w-3.5 h-3.5" />
            <span>{L("إرسال التقرير", "Send Report")}</span>
          </FaedaButton>
          <FaedaButton size="sm" onClick={handleExportPdf}>
            <Download className="w-3.5 h-3.5" />
            <span>{L("تصدير PDF", "Export PDF")}</span>
          </FaedaButton>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: L("مشاهدات الملف", "Profile Views"), val: "١٬٢٤٠", sub: L("آخر ٨ أسابيع", "Last 8 weeks"), icon: Eye },
          { label: L("طلبات الفريق", "Team Applications"), val: "٥", sub: L("أُرسلت للشركات", "Sent to employers"), icon: Briefcase },
          { label: L("أداء الحملة", "Campaign Clicks"), val: "٤٨٠", sub: L("نقرة", "Clicks"), icon: Megaphone },
          { label: L("القيمة السوقية", "Market Value"), val: "١٠٬٠٠٠", sub: L("ريال شهرياً (الوسيط)", "SAR/month (median)"), icon: TrendingUp },
        ].map((kpi, idx) => {
          const Icon = kpi.icon
          return (
            <FaedaCard key={idx} className="flex items-center justify-between gap-3">
              <div className="w-10 h-10 rounded-xl bg-[var(--faeda-surface-sub)] border border-[var(--faeda-stroke)] flex items-center justify-center text-[var(--faeda-brand-soft)] shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-start flex-1 min-w-0">
                <div className="text-[11px] font-semibold text-[var(--faeda-ink-muted)] truncate">{kpi.label}</div>
                <div className="text-xl sm:text-2xl font-black text-white tabular-nums mt-0.5">{kpi.val}</div>
                <div className="text-[10px] text-[var(--faeda-ink-muted)]">{kpi.sub}</div>
              </div>
            </FaedaCard>
          )
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <FaedaCard className="space-y-3">
          <FaedaSectionTitle title={L("مشاهدات الملف", "Profile Views")} />
          <FaedaAreaTrendChart data={MOCK_MY_REPORTS_DATA.profileViewsSeries} />
        </FaedaCard>

        <FaedaCard className="space-y-4">
          <FaedaSectionTitle title={L("مسار طلبات الفريق", "Team Application Pipeline")} />
          <div className="space-y-4 pt-2">
            {MOCK_MY_REPORTS_DATA.teamPipelineFunnel.map((item) => (
              <FaedaProgressBar
                key={item.label}
                label={item.label}
                value={item.pct}
                valueText={String(item.value)}
                height="sm"
              />
            ))}
          </div>
        </FaedaCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <FaedaCard className="space-y-3">
          <FaedaSectionTitle
            title={L("تطور القيمة السوقية", "Market Value Progression")}
            subtitle={L("بالآلاف · ريال شهرياً", "In thousands SAR/month")}
          />
          <FaedaAreaTrendChart data={MOCK_MY_REPORTS_DATA.marketValueSeries} />
        </FaedaCard>

        <FaedaCard className="space-y-3">
          <FaedaSectionTitle title={L("أداء الحملات", "Campaign Performance")} />
          <FaedaBarChart data={MOCK_MY_REPORTS_DATA.campaignPerformanceBars} />
        </FaedaCard>
      </div>
    </div>
  )
}
