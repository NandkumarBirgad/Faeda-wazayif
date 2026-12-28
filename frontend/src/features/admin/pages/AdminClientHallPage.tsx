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
import { useState, useEffect } from "react"
import { useSearchParams } from "react-router-dom"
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
import { ClientDirectoryBroadcastPanel } from "../components/ClientDirectoryBroadcastPanel"
import { AdminMessageToClientsPage } from "./AdminMessageToClientsPage"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

export function AdminClientHallPage() {
  const { language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const [searchParams] = useSearchParams()
  const [timeframe] = useState<"today" | "7d" | "30d">("7d")
  const [hallTab, setHallTab] = useState<"directory" | "broadcast" | "telemetry">(() =>
    searchParams.get("tab") === "broadcast" ? "broadcast" : "directory"
  )

  useEffect(() => {
    const tab = searchParams.get("tab")
    if (tab === "broadcast") setHallTab("broadcast")
    else if (tab === "telemetry") setHallTab("telemetry")
    else setHallTab("directory")
  }, [searchParams])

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

  // Purposeful, unified surface & semantic badge helpers (Faeda Executive Palette)
  const cardSurface = "bg-[#0B182E]/90 border-white/10 shadow-xl shadow-black/25 backdrop-blur-xl"
  const getRoleBadgeClass = (role?: string) => {
    const r = (role || "").toLowerCase()
    if (r.includes("company") || r.includes("employer")) {
      return "bg-emerald-500/12 border-emerald-400/25 text-emerald-300"
    }
    if (r.includes("univ") || r.includes("college") || r.includes("acad")) {
      return "bg-purple-500/15 border-purple-400/30 text-purple-300"
    }
    if (r.includes("cand") || r.includes("student") || r.includes("seeker")) {
      return "bg-cyan-500/12 border-cyan-400/25 text-cyan-300"
    }
    if (r.includes("admin") || r.includes("staff")) {
      return "bg-indigo-500/15 border-indigo-400/30 text-indigo-200"
    }
    return "bg-white/[0.06] border-white/10 text-slate-300"
  }

  if (searchParams.get("tab") === "broadcast") {
    return <AdminMessageToClientsPage />
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 text-start pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[#0C1F44] border border-[#1E3B75] p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#091936] border border-[#1E3B75] text-[#8FB4FF] text-xs font-bold font-mono whitespace-nowrap">
              <Activity className="w-3.5 h-3.5 text-[#2F6BF0] shrink-0" />
              <span>{L("العملاء والتفاعل والمراسلات", "Clients Directory, Broadcast & Telemetry")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
              {hallTab === "broadcast"
                ? L("رسالة إلى العملاء", "Message to Clients")
                : hallTab === "directory"
                  ? L("العملاء وسجل المراسلات", "Clients & Correspondence")
                  : L("نبض المنظومة وتفاعل الكيانات", "Ecosystem Pulse & Telemetry Hall")}
            </h1>
            <p className="text-xs sm:text-sm text-[#A9BCDC] leading-relaxed">
              {L(
                "الجهات التعليمية والشركات والباحثون عن عمل: كل وارد وصادر وتحليلات التفاعل في سجل واحد.",
                "Universities, companies & job seekers: correspondence logs, targeted broadcasts, and live telemetry."
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center bg-[#091936] border border-[#1E3B75] rounded-xl p-1 text-xs font-bold">
              {[
                { id: "directory" as const, label: L("العملاء", "Clients") },
                { id: "broadcast" as const, label: L("رسالة إلى العملاء", "Broadcast") },
                { id: "telemetry" as const, label: L("التحليلات الحية", "Telemetry") },
              ].map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => setHallTab(tb.id)}
                  className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                    hallTab === tb.id ? "bg-[#2F6BF0] text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  {tb.label}
                </button>
              ))}
            </div>

            <Button
              onClick={() => refetch()}
              disabled={isFetching}
              variant="outline"
              size="sm"
              className="rounded-xl border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-white font-bold gap-2 text-xs h-9 px-3.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-[#8FB4FF]" : ""}`} />
              <span>{L("تحديث", "Refresh")}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Clients Directory or Client Broadcast Mode (Screenshots #23 & #15) */}
      {(hallTab === "directory" || hallTab === "broadcast") && (
        <ClientDirectoryBroadcastPanel
          mode={hallTab}
          counts={{
            universities: reg?.universities_count || 9,
            companies: reg?.companies_count || 12,
            candidates: reg?.candidates_count || 6,
          }}
        />
      )}

      {/* Telemetry Mode (Original Live Hall Data — preserved 100%) */}
      {hallTab === "telemetry" && (
        <div className="space-y-8">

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
              <GlassCard key={g.id} className={`p-5 ${cardSurface} space-y-3`}>
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-white">{language === "ar" ? g.title_ar : g.title_en}</span>
                  <span className="font-mono text-emerald-400 whitespace-nowrap tabular-nums">{g.progress_pct}%</span>
                </div>
                <div className="flex items-baseline justify-between font-mono tabular-nums">
                  <span className="text-2xl font-black text-white">
                    {g.current}{g.unit}
                  </span>
                  <span className="text-xs text-slate-400 whitespace-nowrap">
                    {L("الهدف:", "Goal:")} {g.target}{g.unit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-700"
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
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-cyan-400" />
            <span>{L("إجمالي العملاء المسجلين في المنصة", "Registered Clients Distribution")}</span>
          </h2>
          <span className="inline-flex items-center whitespace-nowrap text-xs font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 rounded-full">
            {reg?.weekly_growth_rate || "+12.4%"} {L("نمو أسبوعي", "Weekly Growth")}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <GlassCard className={`p-5 ${cardSurface} hover:border-cyan-400/40 transition-all space-y-2`}>
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{L("إجمالي الحسابات المسجلة", "Total Registered Clients")}</span>
              <div className="w-8 h-8 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-cyan-300">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-heading tabular-nums">
              {(reg?.total_registered ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-slate-400">
              {L("يشمل جميع الباحثين والشركات والجامعات", "Across Candidates, Companies & Universities")}
            </p>
          </GlassCard>

          <GlassCard className={`p-5 ${cardSurface} hover:border-cyan-400/40 transition-all space-y-2`}>
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{L("الباحثون عن عمل والكفاءات", "Candidates & Talent")}</span>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center text-cyan-300">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-heading tabular-nums">
              {(reg?.candidates_count ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-cyan-300/80 font-medium">
              {L("ملفات مكتملة وجاهزة للتوظيف والتدريب", "Active profiles with CV & Market Value")}
            </p>
          </GlassCard>

          <GlassCard className={`p-5 ${cardSurface} hover:border-emerald-400/40 transition-all space-y-2`}>
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{L("الشركات والمؤسسات", "Enterprise Employers")}</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center text-emerald-400">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-heading flex items-baseline gap-2 tabular-nums">
              <span>{(reg?.companies_count ?? 0).toLocaleString()}</span>
              <span className="text-xs text-emerald-300 font-semibold font-mono whitespace-nowrap">
                ({reg?.verified_companies_count ?? 0} {L("موثقة", "Verified")})
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {L("منشآت معتمدة ومسجلة في السجل التجاري", "Commercial entities with active subscriptions")}
            </p>
          </GlassCard>

          <GlassCard className={`p-5 ${cardSurface} hover:border-purple-400/40 transition-all space-y-2`}>
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-semibold">{L("الجامعات وحاضنات الأعمال", "Universities & Incubators")}</span>
              <div className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-400/25 flex items-center justify-center text-purple-300">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white font-heading tabular-nums">
              {(reg?.universities_count ?? 0).toLocaleString()}
            </div>
            <p className="text-xs text-purple-300/80 font-medium">
              {L("شراكات أكاديمية وتدريب تعاوني", "Academic partners, Co-op & Research")}
            </p>
          </GlassCard>
        </div>
      </div>

      {/* Row 2: Logins & Campaigns Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Logins & Active Sessions (6 cols) */}
        <GlassCard className={`lg:col-span-6 p-6 ${cardSurface} space-y-5`}>
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-white/10 pb-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-cyan-400" />
                <span>{L("نشاط وتسجيل دخول العملاء", "Client Authentication & Active Sessions")}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {L("معدلات الدخول اليومية والأسبوعية وساعات الذروة", "Daily/weekly active sessions and peak usage distribution")}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold whitespace-nowrap shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{logins?.active_sessions_now ?? 0} {L("متصل الآن", "Online Now")}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
              <span className="text-xs text-slate-400">{L("تسجيلات دخول اليوم", "Today's Logins")}</span>
              <div className="text-2xl font-extrabold text-white font-heading tabular-nums">
                {logins?.today_logins ?? 0}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
              <span className="text-xs text-slate-400">{L("عملاء نشطون هذا الأسبوع", "Weekly Active Clients")}</span>
              <div className="text-2xl font-extrabold text-white font-heading tabular-nums">
                {(logins?.weekly_active_clients ?? 0).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Peak Hours Distribution */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {L("توزيع ساعات الذروة لاستخدام المنصة", "Peak Usage Hours Distribution")}
            </span>
            <div className="space-y-2">
              {logins?.peak_hours?.map((h, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-white">{h.label}</span>
                    <span className="text-cyan-300 font-mono font-bold tabular-nums">{h.percentage}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-primary to-cyan-400 h-full rounded-full transition-all duration-1000"
                      style={{ width: `${h.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>

        {/* Advertising Campaigns Analytics (6 cols) */}
        <GlassCard className={`lg:col-span-6 p-6 ${cardSurface} space-y-5`}>
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-white/10 pb-4">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-cyan-400" />
                <span>{L("أداء الحملات الإعلانية ومحتوى الشركات", "Advertising Campaigns Performance")}</span>
              </h3>
              <p className="text-xs text-slate-400">
                {L("الشركات المعلنة، حجم الظهور، ونسب التفاعل", "Advertisers volume, impressions, clicks and CTR")}
              </p>
            </div>
            <span className="inline-flex items-center whitespace-nowrap shrink-0 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold font-mono">
              {camp?.active_campaigns ?? 0} {L("حملة نشطة", "Active Campaigns")}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
              <span className="text-[11px] text-slate-400 block">{L("شركات معلنة", "Advertisers")}</span>
              <span className="text-xl font-extrabold text-white font-heading tabular-nums">{camp?.companies_running_campaigns ?? 0}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
              <span className="text-[11px] text-slate-400 block">{L("إجمالي الظهور", "Impressions")}</span>
              <span className="text-xl font-extrabold text-cyan-300 font-heading tabular-nums">{(camp?.total_impressions ?? 0).toLocaleString()}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
              <span className="text-[11px] text-slate-400 block">{L("النقرات (CTR)", "Clicks (CTR)")}</span>
              <span className="text-xl font-extrabold text-emerald-400 font-heading tabular-nums">{camp?.average_ctr || "0.0%"}</span>
            </div>
          </div>

          {/* Dwell Time, Weekly & Monthly Averages */}
          <div className="p-4 rounded-2xl bg-[#081326]/90 border border-white/10 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-white pb-1">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{L("تحليلات وقت البقاء والعودة", "Stay Duration & Retention Averages")}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center pb-2 border-b border-white/10">
              <div>
                <span className="text-[11px] text-slate-400 block">{L("لكل زيارة", "Per Visit Avg")}</span>
                <span className="text-cyan-300 font-mono font-bold text-sm tabular-nums">{dwell?.avg_session_duration_formatted || "0s"}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">{L("المتوسط الأسبوعي", "Weekly Avg")}</span>
                <span className="text-cyan-300 font-mono font-bold text-sm tabular-nums">{dwell?.weekly_avg_session_formatted || "0s"}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">{L("المتوسط الشهري", "Monthly Avg")}</span>
                <span className="text-emerald-300 font-mono font-bold text-sm tabular-nums">{dwell?.monthly_avg_session_formatted || "0s"}</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>{L("المستخدمون العائدون (2+ دخول):", "Logged In Again (2+):")}{" "}
                <b className="text-cyan-300 font-mono tabular-nums">{logins?.returning_users_count ?? 0}</b>
              </span>
              <span>{L("نسبة الاحتفاظ:", "Retention:")} <b className="text-emerald-300 font-mono tabular-nums">{dwell?.retention_rate_percentage ?? 100}%</b></span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Row 3: Pages Count & Popular Pageviews Telemetry */}
      <GlassCard className={`p-6 ${cardSurface} space-y-5`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>{L("إحصائيات صفحات الموقع والزيارات الأكثر تفاعلاً", "Website Pages & Popular Pageviews")}</span>
            </h3>
            <p className="text-xs text-slate-400">
              {L(
                "رصد عدد الصفحات المفهرسة وتوزيع المشاهدات على أقسام الوظائف والشبكة المهنية والفرق وحاضنة الأعمال",
                "Breakdown of indexed portal routes and traffic share across catalog, posts, teams and incubator."
              )}
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono font-bold shrink-0">
            <span className="inline-flex items-center whitespace-nowrap px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/10 text-slate-200">
              {pages?.total_indexed_pages ?? 0} {L("صفحة مفتوحة", "Tracked Pages")}
            </span>
            <span className="inline-flex items-center whitespace-nowrap px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-300">
              {(pages?.total_pageviews ?? 0).toLocaleString()} {L("مشاهدة كلية", "Total Views")}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-start">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 font-semibold">
                <th className="py-3 px-4 whitespace-nowrap">{L("عنوان الصفحة والمسار", "Page Title & Route")}</th>
                <th className="py-3 px-4 whitespace-nowrap">{L("المشاهدات", "Pageviews")}</th>
                <th className="py-3 px-4 whitespace-nowrap">{L("متوسط الوقت / الإجمالي", "Avg Time / Total Time")}</th>
                <th className="py-3 px-4 whitespace-nowrap">{L("الحصة", "Share")}</th>
                <th className="py-3 px-4 whitespace-nowrap">{L("سبب البقاء والتفاعل", "Stay Reason / Insight")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] font-medium">
              {(pages?.popular_pages?.length ?? 0) === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    {L("لم يتم تسجيل زيارات صفحات بعد — سيتم التحديث تلقائياً عند تصفح الموقع.", "No tracked pageviews yet — updates live as pages are opened.")}
                  </td>
                </tr>
              ) : (
                pages?.popular_pages?.map((p, idx) => (
                  <tr key={idx} className="hover:bg-white/[0.04] transition-colors">
                    <td className="py-3.5 px-4 font-bold text-white flex items-center gap-2.5">
                      <span className="w-6 h-6 shrink-0 rounded-lg bg-cyan-500/10 border border-cyan-400/25 flex items-center justify-center text-cyan-300 text-[10px] font-mono">
                        {idx + 1}
                      </span>
                      <div>
                        <div>{p.title}</div>
                        <span className="text-[11px] font-mono text-slate-400 font-normal">{p.path}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white whitespace-nowrap tabular-nums">
                      {p.views.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-cyan-300 font-mono font-semibold whitespace-nowrap tabular-nums">
                      {p.avg_time} {p.total_time ? `(${p.total_time})` : ""}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-white/10 h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-primary to-cyan-400 h-full rounded-full"
                            style={{ width: `${p.share}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-300 tabular-nums">{p.share}%</span>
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
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                  <span className="flex items-center gap-1.5"><TrendingUp className="w-4 h-4" /> {L("أعلى صفحة في مدة البقاء", "Highest Stay Page")}</span>
                  <span className="font-mono whitespace-nowrap tabular-nums">{pages.highest_stay_page.avg_time}</span>
                </div>
                <div className="text-sm font-black text-white">{pages.highest_stay_page.title} ({pages.highest_stay_page.path})</div>
                <p className="text-xs text-slate-300">{language === "ar" ? pages.highest_stay_page.reason_ar : pages.highest_stay_page.reason_en}</p>
              </div>
            )}
            {pages?.lowest_stay_page && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/25 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-amber-300">
                  <span className="flex items-center gap-1.5"><TrendingDown className="w-4 h-4" /> {L("أقل صفحة في مدة البقاء", "Lowest Stay Page")}</span>
                  <span className="font-mono whitespace-nowrap tabular-nums">{pages.lowest_stay_page.avg_time}</span>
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
        <GlassCard className={`p-6 ${cardSurface} space-y-4`}>
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-white/10 pb-3.5">
            <h3 className="text-base font-bold text-white flex items-center gap-2 min-w-0">
              <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{L("المشتركون والعائدون (مع تحديد نوع الاشتراك)", "Subscribers & Returning Subscribers (Plan Details)")}</span>
            </h3>
            <span className="inline-flex items-center whitespace-nowrap shrink-0 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-mono font-bold tabular-nums">
              {data?.subscriptions_retention?.returning_subscribers_count ?? 0} {L("مشترك عائد", "returned")}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-semibold">
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("المشترك", "Subscriber")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("الباقة المحددة", "Subscription Plan")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("الإجمالي", "Total")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("العودة", "Returned?")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {(data?.subscriptions_retention?.subscribers?.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">
                      {L("لا توجد اشتراكات مدفوعة مسجلة بعد.", "No paid subscribers recorded yet.")}
                    </td>
                  </tr>
                ) : (
                  data?.subscriptions_retention?.subscribers?.map((s) => (
                    <tr key={s.subscriber_key} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-bold text-white whitespace-nowrap">{s.subscriber_name}</div>
                        <div className="text-[11px] font-mono text-slate-400 whitespace-nowrap">{s.email || s.subscriber_type}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-indigo-200 text-[11px] font-bold tracking-wide">
                          {s.subscription_plan}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-emerald-300 whitespace-nowrap tabular-nums">
                        {s.total_paid} {s.currency}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        {s.returned_again ? (
                          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-bold font-mono tabular-nums">
                            {L("نعم عاد", "Returned")} ({s.payments_count}x / {s.login_return_count} logins)
                          </span>
                        ) : (
                          <span className="inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300 font-mono text-[11px] tabular-nums">
                            {s.payments_count}x
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard className={`p-6 ${cardSurface} space-y-4`}>
          <div className="flex items-center justify-between gap-3 flex-wrap border-b border-white/10 pb-3.5">
            <h3 className="text-base font-bold text-white flex items-center gap-2 min-w-0">
              <Repeat className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{L("سجل الزيارات ومدة كل جلسة والعودة", "Per-Visit Session Stay & Repeat Logins")}</span>
            </h3>
            <span className="inline-flex items-center whitespace-nowrap shrink-0 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-mono font-bold tabular-nums">
              {logins?.returning_users_count ?? 0} {L("عائد للدخول", "repeat logins")}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-semibold">
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("المستخدم / الزائر", "User / Visitor")}</th>
                  <th className="py-2.5 px-3 text-center whitespace-nowrap">{L("الصفحات", "Pages")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("مدة الجلسة", "Stay Time")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("وقت الدخول", "Visited At")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {(dwell?.recent_sessions?.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-400">
                      {L("سيتم عرض مدة كل زيارة هنا تلقائياً.", "Session stay durations appear here automatically.")}
                    </td>
                  </tr>
                ) : (
                  dwell?.recent_sessions?.map((sess) => (
                    <tr key={sess.session_id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white">{sess.user_name}</span>
                          <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold uppercase ${getRoleBadgeClass(sess.user_type)}`}>
                            {sess.user_type}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-semibold text-slate-200 whitespace-nowrap tabular-nums">{sess.pages_count}</td>
                      <td className="py-3 px-3 font-mono font-bold text-cyan-300 whitespace-nowrap tabular-nums">{sess.duration_formatted}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">{sess.started_at}</td>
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
        <GlassCard className={`p-6 ${cardSurface} space-y-4`}>
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3.5">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>{L("تفاصيل العملاء المسجلين مؤخراً (الأسماء والبيانات)", "Detailed Registered Clients (Names & Info)")}</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-semibold">
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("الاسم / البريد", "Name & Email")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("النوع", "Type")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("تاريخ التسجيل", "Registered At")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {(reg?.recent?.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-400">
                      {L("لا توجد بيانات حديثة", "No recent registrations")}
                    </td>
                  </tr>
                ) : (
                  reg?.recent?.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-bold text-white">{item.name}</div>
                        <div className="text-[11px] font-mono text-slate-400">{item.email}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold uppercase ${getRoleBadgeClass(item.type)}`}>
                          {item.type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">{item.created_at || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard className={`p-6 ${cardSurface} space-y-4`}>
          <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3.5">
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>{L("سجل العملاء الذين قاموا بتسجيل الدخول", "Recent Logged-In Clients (Names & Timestamps)")}</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start">
              <thead>
                <tr className="border-b border-white/10 text-slate-400 font-semibold">
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("الاسم / البريد", "User & Email")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("الفئة", "Role")}</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">{L("وقت الدخول", "Login Time")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {(logins?.recent_logins?.length ?? 0) === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-6 text-center text-slate-400">
                      {L("سيتم تسجيل أسماء المستخدمين عند كل عملية دخول جديدة.", "Actual login events appear here as users sign in.")}
                    </td>
                  </tr>
                ) : (
                  logins?.recent_logins?.map((ev) => (
                    <tr key={ev.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-bold text-white">{ev.user_name}</div>
                        <div className="text-[11px] font-mono text-slate-400">{ev.user_email}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold uppercase ${getRoleBadgeClass(ev.user_type)}`}>
                          {ev.user_type}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap tabular-nums">{ev.logged_in_str}</td>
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
        <GlassCard className={`p-6 ${cardSurface} space-y-4`}>
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-white/10 pb-3.5">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>{L("الأسواق حسب دولة التسجيل (Multi-Country Markets)", "Markets by Country of Registration")}</span>
            </h3>
            <span className="text-xs text-slate-400">
              {L("يُحدد السوق والعملة بناءً على الدولة المختارة عند التسجيل", "Independent market & currency per registered country")}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {reg?.by_country?.map((c) => (
              <div key={c.code} className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white text-sm">
                    {language === "ar" ? c.country_ar : c.country_en}
                  </span>
                  <span className="inline-flex items-center whitespace-nowrap px-2 py-0.5 rounded-lg bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-[10px] font-mono font-bold">
                    {c.code} · {c.currency}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">{c.region}</p>
                <div className="flex items-center justify-between text-xs pt-1.5 border-t border-white/5 font-mono tabular-nums">
                  <span className="text-cyan-300">{L("مرشحون:", "Candidates:")} {c.candidates}</span>
                  <span className="text-emerald-300">{L("شركات:", "Companies:")} {c.companies}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
        </div>
      )}
      <ContinueJourneyStrip
        items={[
          {
            title: "بريد الإدارة",
            description: "صندوق المراسلات الرسمية الواردة والصادرة",
            to: "/admin/mail",
            accent: "cobalt",
          },
          {
            title: "استوديو التسويق",
            description: "تصميم حملات الوصول للعملاء",
            to: "/admin/marketing",
            accent: "sky",
          },
          {
            title: "إدارة المستخدمين",
            description: "استعراض حسابات الشركات والباحثين",
            to: "/admin/users",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
