/**
 * features/admin/pages/AdminClientHallPage.tsx
 *
 * Client Engagement & Analytics Hall (بهو تفاعل وتحليلات العملاء)
 * Comprehensive telemetry for:
 * - Client registrations (Candidates, Companies, Universities, Teams)
 * - Client logins, active sessions, and peak login hours
 * - Advertising campaign execution and impression/click metrics
 * - Page dwell time, average session duration, and retention curves
 * - Total indexed pages and top popular pages telemetry
 */
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { adminService } from "../services/admin.service"
import { useTranslation } from "@/i18n"
import {
  Users,
  Building2,
  GraduationCap,
  Megaphone,
  Clock,
  Activity,
  RefreshCw,
  FileText,
  Flame,
  UserCheck,
  Target,
  TrendingUp,
  TrendingDown,
  Repeat,
  CreditCard,
} from "lucide-react"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"

export function AdminClientHallPage() {
  const { language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const [timeframe, setTimeframe] = useState<"today" | "7d" | "30d">("7d")

  const { data, refetch, isFetching } = useQuery({
    queryKey: ["admin", "client-hall", timeframe],
    queryFn: () => adminService.getClientHallAnalytics(),
    refetchInterval: 30000,
  })

  const reg = data?.registrations
  const logins = data?.logins
  const camp = data?.campaigns
  const dwell = data?.dwell_time
  const pages = data?.pages

  return (
    <div className="space-y-8 animate-in fade-in duration-500 text-start pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900/40 via-card to-card border border-primary/20 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold font-mono">
              <Activity className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
              <span>{L("بهو تحليلات وتفاعل العملاء الشامل", "Client Engagement & Telemetry Hall")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight font-heading">
              {L("نبض المنظومة وتفاعل الكيانات", "Ecosystem Pulse & Client Engagement Hall")}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {L(
                "رصد فوري لعدد المسجلين، عمليات الدخول، الحملات الإعلانية النشطة، متوسط بقاء المستخدم في الصفحات، وحجم المشاهدات الكلية عبر المنصة.",
                "Live telemetry tracking registered clients, authentication volumes, active ad campaigns, user page dwell time, and total indexed pageviews."
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl p-1 text-xs font-bold text-muted-foreground">
              {(["today", "7d", "30d"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`px-3 py-1.5 rounded-xl transition-all ${
                    timeframe === t
                      ? "bg-primary text-white shadow-lg shadow-primary/25"
                      : "hover:text-white"
                  }`}
                >
                  {t === "today" ? L("اليوم", "Today") : t === "7d" ? L("7 أيام", "7 Days") : L("30 يوماً", "30 Days")}
                </button>
              ))}
            </div>

            <Button
              onClick={() => refetch()}
              disabled={isFetching}
              variant="outline"
              size="sm"
              className="rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 text-white font-bold gap-2 text-xs h-10 px-4"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-primary" : ""}`} />
              <span>{L("تحديث", "Refresh")}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Row 0: Project Goals & Performance Indicators */}
      {(data?.goals_and_kpis?.length ?? 0) > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <span>{L("أهداف المشروع ومؤشرات الأداء (Goals & Performance Indicators)", "Project Success Goals & Performance Indicators (KPIs)")}</span>
            </h2>
            <span className="text-xs text-muted-foreground">
              {L("قياس مباشر للنجاح مقارنة بالأهداف الاستراتيجية", "Live KPI achievement vs. strategic targets")}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {data?.goals_and_kpis?.map((g) => (
              <GlassCard key={g.id} className="p-5 bg-card/60 border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-white">{language === "ar" ? g.title_ar : g.title_en}</span>
                  <span className="font-mono text-emerald-400">{g.progress_pct}%</span>
                </div>
                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-2xl font-black text-white">
                    {g.current}{g.unit}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {L("الهدف:", "Goal:")} {g.target}{g.unit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary to-emerald-400 transition-all duration-700"
                    style={{ width: `${Math.min(100, g.progress_pct)}%` }}
                  />
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* Row 1: Registered Clients Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            <span>{L("إجمالي العملاء المسجلين في المنصة", "Registered Clients Distribution")}</span>
          </h2>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
            {reg?.weekly_growth_rate || "+12.4%"} {L("نمو أسبوعي", "Weekly Growth")}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className="p-5 bg-card/60 border-white/10 hover:border-primary/40 transition-all space-y-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold">{L("إجمالي الحسابات المسجلة", "Total Registered Clients")}</span>
              <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-heading">
              {(reg?.total_registered ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              {L("يشمل جميع الباحثين والشركات والجامعات", "Across Candidates, Companies & Universities")}
            </p>
          </GlassCard>

          <GlassCard className="p-5 bg-card/60 border-white/10 hover:border-sky-500/40 transition-all space-y-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold">{L("الباحثون عن عمل والكفاءات", "Candidates & Talent")}</span>
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-400">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-heading">
              {(reg?.candidates_count ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-sky-400/80 font-medium">
              {L("ملفات مكتملة وجاهزة للتوظيف والتدريب", "Active profiles with CV & Market Value")}
            </p>
          </GlassCard>

          <GlassCard className="p-5 bg-card/60 border-white/10 hover:border-indigo-500/40 transition-all space-y-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold">{L("الشركات والمؤسسات", "Enterprise Employers")}</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-heading flex items-baseline gap-2">
              <span>{(reg?.companies_count ?? 0).toLocaleString()}</span>
              <span className="text-xs text-emerald-400 font-semibold font-mono">
                ({reg?.verified_companies_count ?? 0} {L("موثقة", "Verified")})
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {L("منشآت معتمدة ومسجلة في السجل التجاري", "Commercial entities with active subscriptions")}
            </p>
          </GlassCard>

          <GlassCard className="p-5 bg-card/60 border-white/10 hover:border-amber-500/40 transition-all space-y-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold">{L("الجامعات وحاضنات الأعمال", "Universities & Incubators")}</span>
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-heading">
              {(reg?.universities_count ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-amber-400/80 font-medium">
              {L("شراكات أكاديمية وتدريب تعاوني", "Academic partners, Co-op & Research")}
            </p>
          </GlassCard>
        </div>
      </div>

      {/* Row 2: Logins & Campaigns Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Logins & Active Sessions (6 cols) */}
        <GlassCard className="lg:col-span-6 p-6 bg-card/60 border-white/10 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-400" />
                <span>{L("نشاط وتسجيل دخول العملاء", "Client Authentication & Active Sessions")}</span>
              </h3>
              <p className="text-xs text-muted-foreground">
                {L("معدلات الدخول اليومية والأسبوعية وساعات الذروة", "Daily/weekly active sessions and peak usage distribution")}
              </p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{logins?.active_sessions_now ?? 0} {L("متصل الآن", "Online Now")}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-xs text-muted-foreground">{L("تسجيلات دخول اليوم", "Today's Logins")}</span>
              <div className="text-2xl font-extrabold text-white font-heading">
                {logins?.today_logins ?? 0}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-xs text-muted-foreground">{L("عملاء نشطون هذا الأسبوع", "Weekly Active Clients")}</span>
              <div className="text-2xl font-extrabold text-white font-heading">
                {(logins?.weekly_active_clients ?? 0).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Peak Hours Distribution */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
              {L("توزيع ساعات الذروة لاستخدام المنصة", "Peak Usage Hours Distribution")}
            </span>
            <div className="space-y-2">
              {logins?.peak_hours?.map((h, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-white">{h.label}</span>
                    <span className="text-primary font-mono font-bold">{h.percentage}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-primary to-accent h-full rounded-full transition-all duration-1000"
                      style={{ width: `${h.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Advertising Campaigns Analytics (6 cols) */}
        <GlassCard className="lg:col-span-6 p-6 bg-card/60 border-white/10 space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-primary" />
                <span>{L("أداء الحملات الإعلانية ومحتوى الشركات", "Advertising Campaigns Performance")}</span>
              </h3>
              <p className="text-xs text-muted-foreground">
                {L("الشركات المعلنة، حجم الظهور، ونسب التفاعل", "Advertisers volume, impressions, clicks and CTR")}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold font-mono">
              {camp?.active_campaigns ?? 0} {L("حملة نشطة", "Active Campaigns")}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-[11px] text-muted-foreground block">{L("شركات معلنة", "Advertisers")}</span>
              <span className="text-xl font-extrabold text-white font-heading">{camp?.companies_running_campaigns ?? 0}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-[11px] text-muted-foreground block">{L("إجمالي الظهور", "Impressions")}</span>
              <span className="text-xl font-extrabold text-sky-400 font-heading">{(camp?.total_impressions ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-[11px] text-muted-foreground block">{L("النقرات (CTR)", "Clicks (CTR)")}</span>
              <span className="text-xl font-extrabold text-emerald-400 font-heading">{camp?.average_ctr || "0.0%"}</span>
            </div>
          </div>

          {/* Dwell Time, Weekly & Monthly Averages */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-primary/10 via-card to-card border border-primary/20 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white pb-1">
              <Clock className="w-3.5 h-3.5 text-primary" />
              <span>{L("تحليلات وقت البقاء والعودة", "Stay Duration & Retention Averages")}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pb-2 border-b border-white/10">
              <div>
                <span className="text-[11px] text-muted-foreground block">{L("لكل زيارة", "Per Visit Avg")}</span>
                <span className="text-primary font-mono font-bold text-sm">{dwell?.avg_session_duration_formatted || "0s"}</span>
              </div>
              <div>
                <span className="text-[11px] text-muted-foreground block">{L("المتوسط الأسبوعي", "Weekly Avg")}</span>
                <span className="text-sky-400 font-mono font-bold text-sm">{dwell?.weekly_avg_session_formatted || "0s"}</span>
              </div>
              <div>
                <span className="text-[11px] text-muted-foreground block">{L("المتوسط الشهري", "Monthly Avg")}</span>
                <span className="text-emerald-400 font-mono font-bold text-sm">{dwell?.monthly_avg_session_formatted || "0s"}</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{L("المستخدمون العائدون (2+ دخول):", "Logged In Again (2+):")}{" "}
                <b className="text-amber-300 font-mono">{logins?.returning_users_count ?? 0}</b>
              </span>
              <span>{L("نسبة الاحتفاظ:", "Retention:")} <b className="text-emerald-400">{dwell?.retention_rate_percentage ?? 100}%</b></span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Row 3: Pages Count & Popular Pageviews Telemetry */}
      <GlassCard className="p-6 bg-card/60 border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>{L("إحصائيات صفحات الموقع والزيارات الأكثر تفاعلاً", "Website Pages & Popular Pageviews")}</span>
            </h3>
            <p className="text-xs text-muted-foreground">
              {L(
                "رصد عدد الصفحات المفهرسة وتوزيع المشاهدات على أقسام الوظائف والشبكة المهنية والفرق وحاضنة الأعمال",
                "Breakdown of indexed portal routes and traffic share across catalog, posts, teams and incubator."
              )}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono font-bold">
            <span className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white">
              {pages?.total_indexed_pages ?? 0} {L("صفحة مفتوحة", "Tracked Pages")}
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-primary/20 border border-primary/30 text-primary">
              {(pages?.total_pageviews ?? 0).toLocaleString()} {L("مشاهدة كلية", "Total Views")}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead>
              <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                <th className="py-3 px-4">{L("عنوان الصفحة والمسار", "Page Title & Route")}</th>
                <th className="py-3 px-4">{L("المشاهدات", "Pageviews")}</th>
                <th className="py-3 px-4">{L("متوسط الوقت / الإجمالي", "Avg Time / Total Time")}</th>
                <th className="py-3 px-4">{L("الحصة", "Share")}</th>
                <th className="py-3 px-4">{L("سبب البقاء والتفاعل", "Stay Reason / Insight")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {(pages?.popular_pages?.length ?? 0) === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-muted-foreground">
                    {L("لم يتم تسجيل زيارات صفحات بعد — سيتم التحديث تلقائياً عند تصفح الموقع.", "No tracked pageviews yet — updates live as pages are opened.")}
                  </td>
                </tr>
              ) : (
                pages?.popular_pages?.map((p, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-[10px] font-mono">
                        {idx + 1}
                      </span>
                      <div>
                        <div>{p.title}</div>
                        <span className="text-[11px] font-mono text-muted-foreground font-normal">{p.path}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white">
                      {p.views.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-cyan-400 font-mono font-semibold">
                      {p.avg_time} {p.total_time ? `(${p.total_time})` : ""}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-primary h-full rounded-full"
                            style={{ width: `${p.share}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-muted-foreground">{p.share}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs">
                      {language === "ar" ? p.reason_ar : p.reason_en}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Highest Stay vs Lowest Stay Highlight Boxes */}
        {(pages?.highest_stay_page || pages?.lowest_stay_page) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/10">
            {pages?.highest_stay_page && (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span className="flex items-center gap-1.5"><TrendingUp className="w-4 h-4" /> {L("أعلى صفحة في مدة البقاء", "Highest Stay Page")}</span>
                  <span className="font-mono">{pages.highest_stay_page.avg_time}</span>
                </div>
                <div className="text-sm font-black text-white">{pages.highest_stay_page.title} ({pages.highest_stay_page.path})</div>
                <p className="text-xs text-slate-300">{language === "ar" ? pages.highest_stay_page.reason_ar : pages.highest_stay_page.reason_en}</p>
              </div>
            )}
            {pages?.lowest_stay_page && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                  <span className="flex items-center gap-1.5"><TrendingDown className="w-4 h-4" /> {L("أقل صفحة في مدة البقاء", "Lowest Stay Page")}</span>
                  <span className="font-mono">{pages.lowest_stay_page.avg_time}</span>
                </div>
                <div className="text-sm font-black text-white">{pages.lowest_stay_page.title} ({pages.lowest_stay_page.path})</div>
                <p className="text-xs text-slate-300">{language === "ar" ? pages.lowest_stay_page.reason_ar : pages.lowest_stay_page.reason_en}</p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Row 3b: Subscribed & Returned Users (with Specific Subscription Plan) + Returning Logins */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6 bg-card/60 border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-400" />
              <span>{L("المشتركون والعائدون (مع تحديد نوع الاشتراك)", "Subscribers & Returning Subscribers (Plan Details)")}</span>
            </h3>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-xs font-mono font-bold">
              {data?.subscriptions_retention?.returning_subscribers_count ?? 0} {L("مشترك عائد", "returned")}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground">
                  <th className="py-2.5 px-3">{L("المشترك", "Subscriber")}</th>
                  <th className="py-2.5 px-3">{L("الباقة المحددة", "Subscription Plan")}</th>
                  <th className="py-2.5 px-3">{L("الإجمالي", "Total")}</th>
                  <th className="py-2.5 px-3">{L("العودة", "Returned?")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {(data?.subscriptions_retention?.subscribers?.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-muted-foreground">
                      {L("لا توجد اشتراكات مدفوعة مسجلة بعد.", "No paid subscribers recorded yet.")}
                    </td>
                  </tr>
                ) : (
                  data?.subscriptions_retention?.subscribers?.map((s) => (
                    <tr key={s.subscriber_key} className="hover:bg-white/5">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-white">{s.subscriber_name}</div>
                        <div className="text-[11px] font-mono text-muted-foreground">{s.email || s.subscriber_type}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-primary/15 text-secondary font-bold">
                          {s.subscription_plan}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">
                        {s.total_paid} {s.currency}
                      </td>
                      <td className="py-2.5 px-3">
                        {s.returned_again ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                            {L("نعم عاد", "Returned")} ({s.payments_count}x / {s.login_return_count} logins)
                          </span>
                        ) : (
                          <span className="text-muted-foreground">{s.payments_count}x</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard className="p-6 bg-card/60 border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Repeat className="w-4 h-4 text-amber-400" />
              <span>{L("سجل الزيارات ومدة كل جلسة والعودة", "Per-Visit Session Stay & Repeat Logins")}</span>
            </h3>
            <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-mono font-bold">
              {logins?.returning_users_count ?? 0} {L("عائد للدخول", "repeat logins")}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground">
                  <th className="py-2.5 px-3">{L("المستخدم / الزائر", "User / Visitor")}</th>
                  <th className="py-2.5 px-3">{L("الصفحات", "Pages")}</th>
                  <th className="py-2.5 px-3">{L("مدة الجلسة", "Stay Time")}</th>
                  <th className="py-2.5 px-3">{L("وقت الدخول", "Visited At")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {(dwell?.recent_sessions?.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-muted-foreground">
                      {L("سيتم عرض مدة كل زيارة هنا تلقائياً.", "Session stay durations appear here automatically.")}
                    </td>
                  </tr>
                ) : (
                  dwell?.recent_sessions?.map((sess) => (
                    <tr key={sess.session_id} className="hover:bg-white/5">
                      <td className="py-2.5 px-3 font-bold text-white">
                        {sess.user_name}
                        <span className="ms-2 text-[10px] font-mono text-muted-foreground uppercase">({sess.user_type})</span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-sky-300">{sess.pages_count}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-400">{sess.duration_formatted}</td>
                      <td className="py-2.5 px-3 font-mono text-muted-foreground">{sess.started_at}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      {/* Row 4: Detailed Names of Registered Clients & Recent Logins */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6 bg-card/60 border-white/10 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-400" />
            <span>{L("تفاصيل العملاء المسجلين مؤخراً (الأسماء والبيانات)", "Detailed Registered Clients (Names & Info)")}</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground">
                  <th className="py-2.5 px-3">{L("الاسم / البريد", "Name & Email")}</th>
                  <th className="py-2.5 px-3">{L("النوع", "Type")}</th>
                  <th className="py-2.5 px-3">{L("تاريخ التسجيل", "Registered At")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {(reg?.recent?.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-muted-foreground">
                      {L("لا توجد بيانات حديثة", "No recent registrations")}
                    </td>
                  </tr>
                ) : (
                  reg?.recent?.map((item) => (
                    <tr key={item.id} className="hover:bg-white/5">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-white">{item.name}</div>
                        <div className="text-[11px] font-mono text-muted-foreground">{item.email}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold uppercase text-sky-300">
                          {item.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-muted-foreground">{item.created_at || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard className="p-6 bg-card/60 border-white/10 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-emerald-400" />
            <span>{L("سجل العملاء الذين قاموا بتسجيل الدخول", "Recent Logged-In Clients (Names & Timestamps)")}</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground">
                  <th className="py-2.5 px-3">{L("الاسم / البريد", "User & Email")}</th>
                  <th className="py-2.5 px-3">{L("الفئة", "Role")}</th>
                  <th className="py-2.5 px-3">{L("وقت الدخول", "Login Time")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {(logins?.recent_logins?.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-muted-foreground">
                      {L("سيتم تسجيل أسماء المستخدمين عند كل عملية دخول جديدة.", "Actual login events appear here as users sign in.")}
                    </td>
                  </tr>
                ) : (
                  logins?.recent_logins?.map((ev) => (
                    <tr key={ev.id} className="hover:bg-white/5">
                      <td className="py-2.5 px-3">
                        <div className="font-bold text-white">{ev.user_name}</div>
                        <div className="text-[11px] font-mono text-muted-foreground">{ev.user_email}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-[10px] font-bold uppercase text-emerald-300">
                          {ev.user_type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-muted-foreground">{ev.logged_in_str}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>

      {/* Row 5: Country-Based Multi-Market Distribution */}
      {(reg?.by_country?.length ?? 0) > 0 && (
        <GlassCard className="p-6 bg-card/60 border-white/10 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>{L("الأسواق حسب دولة التسجيل (Multi-Country Markets)", "Markets by Country of Registration")}</span>
            </h3>
            <span className="text-xs text-muted-foreground">
              {L("يُحدد السوق والعملة بناءً على الدولة المختارة عند التسجيل", "Independent market & currency per registered country")}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {reg?.by_country?.map((c) => (
              <div key={c.code} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">
                    {language === "ar" ? c.country_ar : c.country_en}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-primary/20 text-primary text-[10px] font-mono font-bold">
                    {c.code} · {c.currency}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">{c.region}</p>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                  <span className="text-sky-300">{L("مرشحون:", "Candidates:")} {c.candidates}</span>
                  <span className="text-emerald-300">{L("شركات:", "Companies:")} {c.companies}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  )
}
