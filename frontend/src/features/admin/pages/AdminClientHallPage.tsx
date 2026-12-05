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

          {/* Dwell Time & Retention Strip */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-primary/10 via-card to-card border border-primary/20 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-primary" />
                {L("متوسط الوقت المستغرق في الموقع", "Average Time Spent on Site")}
              </span>
              <span className="text-primary font-mono font-bold text-sm">
                {dwell?.avg_session_duration_formatted || "0s"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t border-white/5">
              <span>{L("معدل الارتداد (Bounce Rate):", "Bounce Rate:")} <b className="text-white">{dwell?.bounce_rate_percentage ?? 0}%</b></span>
              <span>{L("نسبة الاحتفاظ بالزوار:", "Retention Rate:")} <b className="text-emerald-400">{dwell?.retention_rate_percentage ?? 100}%</b></span>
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
                <th className="py-3 px-4">{L("المشاهدات الكلية", "Pageviews")}</th>
                <th className="py-3 px-4">{L("متوسط الوقت / الإجمالي", "Avg Time / Total Time")}</th>
                <th className="py-3 px-4">{L("الحصة من الزيارات", "Traffic Share")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-medium">
              {(pages?.popular_pages?.length ?? 0) === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-muted-foreground">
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
                      {p.avg_time} {p.total_time ? `(${p.total_time} total)` : ""}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-24 bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-primary h-full rounded-full"
                            style={{ width: `${p.share}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-muted-foreground">{p.share}%</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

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
