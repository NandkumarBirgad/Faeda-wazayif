/**
 * features/candidate/pages/CandidateReportsPage.tsx
 * Screen #13 — My Reports (Trilingual AR / EN / HI).
 */
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Download, Mail, Eye, Briefcase, Megaphone, TrendingUp } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { ROUTES } from "@/config/routes"
import { MOCK_MY_REPORTS_DATA } from "@/mocks/marketAndReports.mock"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import { toArabicIndicDigits } from "@/lib/localization.utils"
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
  const { tl, language, isRTL } = useTrilingual()
  const fmtDigits = (v: string | number) => (language === "ar" ? toArabicIndicDigits(v) : String(v))
  const [liveData, setLiveData] = useState<any>(null)

  useEffect(() => {
    portalService
      .getMyReports()
      .then((res) => {
        if (res) setLiveData(res)
      })
      .catch(() => {})
  }, [])

  const kpis = liveData?.kpis || {
    profile_views: 1240,
    team_applications: 5,
    campaign_clicks: 480,
    market_value: 10000,
  }
  const profileViewsSeries = liveData?.profileViewsSeries || MOCK_MY_REPORTS_DATA.profileViewsSeries
  const teamPipelineFunnel = liveData?.teamPipelineFunnel || MOCK_MY_REPORTS_DATA.teamPipelineFunnel
  const marketValueSeries = liveData?.marketValueSeries || MOCK_MY_REPORTS_DATA.marketValueSeries
  const campaignPerformanceBars = liveData?.campaignPerformanceBars || MOCK_MY_REPORTS_DATA.campaignPerformanceBars

  const handleExportPdf = () => {
    toast.success(tl("جاري تحضير التقرير بصيغة PDF للطباعة والحفظ...", "Preparing PDF report...", "PDF रिपोर्ट तैयार हो रही है..."))
    setTimeout(() => window.print(), 250)
  }

  return (
    <div className="space-y-6 pb-12" dir={isRTL ? "rtl" : "ltr"}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{tl("تقاريري", "My Reports", "मेरी रिपोर्ट")}</h1>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)] mt-1">
            {tl(
              "أداء ملفك وفريقك وحملاتك وقيمتك السوقية في مكان واحد",
              "Profile, team, campaigns, and market value performance in one hub.",
              "एक ही जगह पर आपकी प्रोफ़ाइल, टीम, अभियान और बाज़ार मूल्य का प्रदर्शन।"
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <FaedaButton variant="outline" size="sm" onClick={() => navigate("/candidate/mail/compose")}>
            <Mail className="w-3.5 h-3.5" />
            <span>{tl("إرسال التقرير", "Send Report", "रिपोर्ट भेजें")}</span>
          </FaedaButton>
          <FaedaButton size="sm" onClick={handleExportPdf}>
            <Download className="w-3.5 h-3.5" />
            <span>{tl("تصدير PDF", "Export PDF", "PDF निर्यात")}</span>
          </FaedaButton>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: tl("مشاهدات الملف", "Profile Views", "प्रोफ़ाइल व्यूज़"), val: fmtDigits(Number(kpis.profile_views || 1240).toLocaleString("en-US")), sub: tl("آخر ٨ أسابيع", "Last 8 weeks", "पिछले 8 सप्ताह"), icon: Eye },
          { label: tl("طلبات الفريق", "Team Applications", "टीम आवेदन"), val: fmtDigits(kpis.team_applications || 5), sub: tl("أُرسلت للشركات", "Sent to employers", "कंपनियों को भेजे गए"), icon: Briefcase },
          { label: tl("أداء الحملة", "Campaign Clicks", "अभियान क्लिक"), val: fmtDigits(Number(kpis.campaign_clicks || 480).toLocaleString("en-US")), sub: tl("نقرة", "Clicks", "क्लिक"), icon: Megaphone },
          { label: tl("القيمة السوقية", "Market Value", "बाज़ार मूल्य"), val: fmtDigits(Number(kpis.market_value || 10000).toLocaleString("en-US")), sub: tl("ريال شهرياً (الوسيط)", "SAR/month (median)", "SAR/माह (औसत)"), icon: TrendingUp },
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
          <FaedaSectionTitle title={tl("مشاهدات الملف", "Profile Views", "प्रोफ़ाइल व्यूज़")} />
          <FaedaAreaTrendChart data={profileViewsSeries} />
        </FaedaCard>

        <FaedaCard className="space-y-4">
          <FaedaSectionTitle title={tl("مسار طلبات الفريق", "Team Application Pipeline", "टीम आवेदन पाइपलाइन")} />
          <div className="space-y-4 pt-2">
            {teamPipelineFunnel.map((item: { label: string; value: number; pct: number }) => (
              <FaedaProgressBar
                key={item.label}
                label={item.label}
                value={item.pct}
                valueText={fmtDigits(item.value)}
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
            title={tl("تطور القيمة السوقية", "Market Value Progression", "बाज़ार मूल्य वृद्धि")}
            subtitle={tl("بالآلاف · ريال شهرياً", "In thousands SAR/month", "हज़ार SAR/माह में")}
          />
          <FaedaAreaTrendChart data={marketValueSeries} />
        </FaedaCard>

        <FaedaCard className="space-y-3">
          <FaedaSectionTitle title={tl("أداء الحملات", "Campaign Performance", "अभियान प्रदर्शन")} />
          <FaedaBarChart data={campaignPerformanceBars} />
        </FaedaCard>
      </div>

      <p className="text-[11px] text-[var(--faeda-ink-muted)] text-start">
        {tl(
          "البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.",
          "Sample data and figures shown on this page are illustrative.",
          "इस पृष्ठ पर दिखाए गए आँकड़े केवल उदाहरण के लिए हैं।"
        )}
      </p>

      <ContinueJourneyStrip
        items={[
          {
            title: tl("الرئيسية", "Home", "होम"),
            description: tl("الصفحة الرئيسية", "Platform overview", "प्लेटफ़ॉर्म अवलोकन"),
            to: "/",
          },
          {
            title: tl("لوحتي · باحث عن عمل", "My Dashboard", "मेरा डैशबोर्ड"),
            description: tl("لوحة الباحث عن عمل", "Job seeker command center", "उम्मीदवार डैशबोर्ड"),
            to: ROUTES.CANDIDATE.DASHBOARD,
            accent: "sky",
          },
          {
            title: tl("القيمة السوقية", "Market Value", "बाज़ार मूल्य"),
            description: tl("احسب قيمتك السوقية الشهرية", "Benchmark your salary range", "अपना मासिक बाज़ार मूल्य देखें"),
            to: "/candidate/market-value",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
