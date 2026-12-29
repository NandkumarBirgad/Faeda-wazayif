/**
 * features/admin/components/AdminDashboardPdfView.tsx
 *
 * Screen #68 — Control Dashboard (/admin/dashboard)
 * Matches PDF page 72 ("لوحة التحكم") section-for-section:
 *   1. Title "لوحة التحكم" + subtitle + "المستخدمون" + "رسالة جديدة"
 *   2. Full-width "توزيع مجتمع المنصة" stacked bar card
 *   3. 4-column secondary strip (exact PDF p.72 visual count)
 *   4. 3x2 KPI grid (6 cards matching PDF p.72)
 *   5. Bottom 3-column row:
 *        - "نشاط الشبكة المهنية" (4 rows + "فتح الشبكة ←")
 *        - "طلبات الاعتماد" (clean empty state or real pending jobs + "الصلاحيات والموافقات")
 *        - "آخر المسجلين" (4 latest registered users + "الكل")
 *   6. Data notice line
 * Demo data strictly gated behind `import.meta.env.DEV && ?demo=1`.
 */
import { Link } from "react-router-dom"
import {
  Users,
  Briefcase,
  Building2,
  GraduationCap,
  Clock,
  ShieldCheck,
  BarChart3,
  FileText,
  Mail,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Network,
} from "lucide-react"
import { toArabicIndicDigits } from "@/lib/localization.utils"
import { ADMIN_DASHBOARD_DEMO } from "@/mocks/adminDashboardDemo"
import { ROUTES } from "@/config/routes"
import type {
  AdminDashboardStats,
  AdminPendingJob,
  AdminUser,
} from "../types/admin.types"

interface Props {
  useDemoMode: boolean
  isRTL: boolean
  stats: AdminDashboardStats | null
  pendingJobs: AdminPendingJob[]
  recentUsers: AdminUser[]
  isLoadingUsers: boolean
}

function userTypeAr(type: string) {
  if (type === "company") return { label: "شركة", initial: "ش" }
  if (type === "university") return { label: "جامعة", initial: "ج" }
  if (type === "admin") return { label: "إدارة", initial: "م" }
  return { label: "كفاءة", initial: "ك" }
}

export function AdminDashboardPdfView({
  useDemoMode,
  isRTL,
  stats,
  pendingJobs,
  recentUsers,
  isLoadingUsers,
}: Props) {
  const fmt = (v: string | number | null | undefined) =>
    isRTL ? toArabicIndicDigits(v) : String(v ?? "")
  const fmtZero = (n: number) => (isRTL && n === 0 ? "صفر" : fmt(n))
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight

  const totalUsers = stats?.total_users || 0
  const candidates = stats?.total_candidates || 0
  const companies = stats?.total_companies || 0
  const universities = stats?.total_universities || 0
  const denom = Math.max(totalUsers, candidates + companies + universities, 1)
  const candPct = Math.round((candidates / denom) * 100)
  const compPct = Math.round((companies / denom) * 100)
  const univPct = Math.max(0, Math.round((universities / denom) * 100))

  const distribution = useDemoMode
    ? ADMIN_DASHBOARD_DEMO.distribution
    : [
        { label: "كفاءات", count: fmt(candidates), pct: candPct, pctDisplay: `٪${fmt(candPct)}`, color: "#2F6BF0" },
        { label: "شركات", count: fmt(companies), pct: compPct, pctDisplay: `٪${fmt(compPct)}`, color: "#60A5FA" },
        { label: "جامعات", count: fmt(universities), pct: univPct, pctDisplay: `٪${fmt(univPct)}`, color: "#F59E0B" },
      ]

  const secondaryStrip = useDemoMode
    ? ADMIN_DASHBOARD_DEMO.secondaryStrip
    : [
        { label: "وظائف مستحدثة هذا الشهر", value: "—", sub: "غير متوفر حالياً" },
        { label: "فرق تشكلت", value: fmt(stats?.total_teams ?? 0), sub: "داخل الشبكة المهنية" },
        { label: "ابتكارات جامعية", value: "—", sub: "غير متوفر حالياً" },
        { label: "مشاريع في الحاضنات", value: "—", sub: "غير متوفر حالياً" },
      ]

  const activeJobsPct =
    stats && stats.total_jobs > 0
      ? Math.round((stats.active_jobs / stats.total_jobs) * 100)
      : 0
  const verifiedCompPct =
    stats && stats.total_companies > 0
      ? Math.round((stats.verified_companies / stats.total_companies) * 100)
      : 0
  const pendingTotal = (stats?.pending_jobs || 0) + (stats?.pending_companies || 0)

  const kpiCards = useDemoMode
    ? [
        { ...ADMIN_DASHBOARD_DEMO.kpis[0], icon: Users },
        { ...ADMIN_DASHBOARD_DEMO.kpis[1], icon: Briefcase },
        { ...ADMIN_DASHBOARD_DEMO.kpis[2], icon: Building2 },
        { ...ADMIN_DASHBOARD_DEMO.kpis[3], icon: GraduationCap },
        { ...ADMIN_DASHBOARD_DEMO.kpis[4], icon: Clock },
        { ...ADMIN_DASHBOARD_DEMO.kpis[5], icon: ShieldCheck },
      ]
    : [
        {
          label: "إجمالي مجتمع المنصة",
          value: fmt(totalUsers),
          badge: "إجمالي مباشر",
          sub: `${fmt(candidates)} كفاءة · ${fmt(companies)} منشأة · ${fmt(universities)} صروح`,
          to: ROUTES.ADMIN.USERS,
          icon: Users,
        },
        {
          label: "الوظائف النشطة",
          value: fmtZero(stats?.active_jobs || 0),
          badge: `تفعيل ٪${fmt(activeJobsPct)}`,
          sub: `من أصل ${fmt(stats?.total_jobs || 0)} إعلان توظيف مدرج`,
          to: ROUTES.ADMIN.JOBS,
          icon: Briefcase,
        },
        {
          label: "الشركات المعتمدة والموثقة",
          value: fmtZero(stats?.verified_companies || 0),
          badge: `موثق ٪${fmt(verifiedCompPct)}`,
          sub: `${fmt(stats?.pending_companies || 0)} منشأة بانتظار استكمال التدقيق`,
          to: ROUTES.ADMIN.COMPANIES,
          icon: Building2,
        },
        {
          label: "الجامعات والمراكز الأكاديمية",
          value: fmtZero(universities),
          badge: "شراكات نشطة",
          sub: "برامج تدريب تعاوني وبحوث تخرج وتوظيف",
          to: `${ROUTES.ADMIN.USERS}?type=university`,
          icon: GraduationCap,
        },
        {
          label: "طلبات بانتظار الاعتماد",
          value: fmtZero(pendingTotal),
          badge: pendingTotal > 0 ? "إجراء فوري مطلوب" : "محدث ونظيف",
          sub: pendingTotal > 0
            ? `${fmt(stats?.pending_jobs || 0)} وظائف · ${fmt(stats?.pending_companies || 0)} شركات بانتظار المراجعة`
            : "لا توجد طلبات معلقة حالياً",
          to: ROUTES.ADMIN.APPROVALS,
          icon: Clock,
        },
        {
          label: "البلاغات وتذاكر النزاهة",
          value: fmtZero(stats?.pending_reports || 0),
          badge: `${fmt(stats?.pending_reports || 0)} بلاغ نشط`,
          sub: "حماية المنصة من الاحتيال والمخالفات",
          to: ROUTES.ADMIN.REPORTS,
          icon: ShieldCheck,
        },
      ]

  const networkRows = useDemoMode
    ? ADMIN_DASHBOARD_DEMO.networkActivity
    : [
        { label: "منشورات جديدة اليوم", sub: "في الشبكة المهنية", value: "—", key: "posts" as const },
        { label: "طلبات تواصل جديدة", sub: "بين الكفاءات والشركات", value: "—", key: "connections" as const },
        { label: "إجمالي الفرق النشطة", sub: "عبر استوديو الفرق", value: fmt(stats?.total_teams ?? 0), key: "teams" as const },
        { label: "رسائل مؤسسية مرسلة", sub: "من البريد المؤسسي", value: "—", key: "messages" as const },
      ]

  const signupRows = useDemoMode
    ? ADMIN_DASHBOARD_DEMO.recentSignups
    : recentUsers.slice(0, 4).map((u) => {
        const meta = userTypeAr(u.type)
        return {
          initial: meta.initial,
          name: u.name || u.email,
          meta: `${u.location || "السعودية"} · ${meta.label}`,
          status: u.is_verified ? "موثق" : u.status === "suspended" ? "معلّق" : "جديد",
          tone: u.is_verified ? ("teal" as const) : u.status === "suspended" ? ("amber" as const) : ("blue" as const),
        }
      })

  return (
    <div className="space-y-4 text-start" dir={isRTL ? "rtl" : "ltr"}>
      {/* 1. Header Row matching PDF p.72 */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight font-heading">
            لوحة التحكم
          </h1>
          <p className="text-xs sm:text-sm text-[#A9BCDC]">
            نظرة واحدة على مجتمع المنصة: من فيه، وما الذي ينتظر قرارك اليوم
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            to={ROUTES.ADMIN.USERS}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-[#D7E3F8] hover:text-white transition-colors"
          >
            <span>المستخدمون</span>
          </Link>
          <Link
            to="/admin/message-to-clients"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] px-4 py-2 text-xs font-extrabold text-white shadow-[0_6px_18px_-4px_rgba(47,107,240,0.6)] transition-colors"
          >
            <span>رسالة جديدة</span>
          </Link>
        </div>
      </section>

      {/* 2. Full-width Card: توزيع مجتمع المنصة */}
      <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] shrink-0">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-white">توزيع مجتمع المنصة</h2>
              <p className="text-[11px] text-[#A9BCDC]">نسبة الكفاءات والمنشآت والمؤسسات التعليمية</p>
            </div>
          </div>

          <div className="text-end shrink-0">
            <p className="text-2xl font-black text-white leading-none">
              {useDemoMode ? ADMIN_DASHBOARD_DEMO.totalUsers : fmt(totalUsers)}
            </p>
            <p className="text-[10px] text-[#A9BCDC] mt-0.5">عضو</p>
          </div>
        </div>

        {/* Stacked horizontal bar */}
        <div className="h-3 w-full rounded-full bg-[#091936] border border-[#1E3B75] overflow-hidden flex">
          {distribution.map((seg) => (
            <div
              key={seg.label}
              className="h-full transition-all duration-500"
              style={{ width: `${Math.max(seg.pct > 0 ? 2 : 0, seg.pct)}%`, backgroundColor: seg.color }}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 text-xs">
          {distribution.map((seg) => (
            <div key={seg.label} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
              <span className="text-[#D7E3F8] font-semibold">{seg.label}</span>
              <span className="text-white font-black">{seg.count}</span>
              <span className="text-[#7C95BC] font-bold">{seg.pctDisplay}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 4-Column Secondary Strip (exact PDF p.72 visual count) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {secondaryStrip.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 px-4 py-4 text-center space-y-1"
          >
            <p className="text-[11px] font-medium text-[#A9BCDC]">{item.label}</p>
            <p className="text-2xl font-black text-white leading-tight">{item.value}</p>
            <p className="text-[10px] text-[#7C95BC]">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* 4. 3x2 Primary KPI Grid (6 cards matching PDF p.72) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 hover:border-[#2F6BF0] p-5 space-y-3 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-9 h-9 rounded-xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF] group-hover:bg-[#2F6BF0] group-hover:text-white transition-colors shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="rounded-full border border-[#244482] bg-[#091936] px-2.5 py-0.5 text-[10px] font-bold text-[#D7E3F8] whitespace-nowrap">
                  {card.badge}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#A9BCDC]">{card.label}</p>
                <p className="text-2xl sm:text-3xl font-black text-white leading-none">{card.value}</p>
                <p className="text-[11px] text-[#7C95BC] pt-0.5">{card.sub}</p>
              </div>
            </Link>
          )
        })}
      </div>

      {/* 5. Bottom 3-Column Row: نشاط الشبكة المهنية | طلبات الاعتماد | آخر المسجلين */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Right (4/12): نشاط الشبكة المهنية */}
        <section className="lg:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-white">نشاط الشبكة المهنية</h2>
            <Link
              to="/posts"
              className="inline-flex items-center gap-1 rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3 py-1 text-[11px] font-bold text-[#D7E3F8] hover:text-white shrink-0"
            >
              <span>فتح الشبكة</span>
              <ArrowIcon className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {networkRows.map((row) => {
              const Icon =
                row.key === "posts" ? FileText : row.key === "connections" ? Users : row.key === "teams" ? Network : Mail
              return (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg border border-[#1E3B75] bg-[#0B1E42] flex items-center justify-center text-[#8FB4FF] shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{row.label}</p>
                      <p className="text-[10px] text-[#7C95BC] truncate">{row.sub}</p>
                    </div>
                  </div>
                  <span className="text-sm font-black text-white shrink-0">{row.value}</span>
                </div>
              )
            })}
          </div>
        </section>

        {/* Middle (4/12): طلبات الاعتماد */}
        <section className="lg:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 flex flex-col justify-between gap-4">
          <h2 className="text-sm font-extrabold text-white">طلبات الاعتماد</h2>

          {useDemoMode || (pendingTotal === 0 && pendingJobs.length === 0) ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2.5 py-6">
              <div className="w-11 h-11 rounded-2xl border border-[#1E3B75] bg-[#091936] flex items-center justify-center text-[#8FB4FF]">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-sm font-extrabold text-white">لا توجد طلبات معلقة</p>
              <p className="text-[11px] text-[#A9BCDC]">كل الطلبات الواردة تمت مراجعتها</p>
            </div>
          ) : (
            <div className="flex-1 space-y-2">
              {pendingJobs.slice(0, 4).map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{job.title}</p>
                    <p className="text-[10px] text-[#A9BCDC] truncate">{job.company_name}</p>
                  </div>
                  <span className="rounded-full bg-amber-500/15 border border-amber-500/35 px-2 py-0.5 text-[10px] font-bold text-amber-300 shrink-0">
                    معلق
                  </span>
                </div>
              ))}
              {pendingJobs.length === 0 && pendingTotal > 0 && (
                <p className="text-xs text-[#A9BCDC] text-center py-6">
                  {fmt(pendingTotal)} طلبات بانتظار المراجعة في قسم الموافقات.
                </p>
              )}
            </div>
          )}

          <Link
            to={ROUTES.ADMIN.APPROVALS}
            className="w-full rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-4 py-2 text-xs font-bold text-white text-center transition-colors"
          >
            الصلاحيات والموافقات
          </Link>
        </section>

        {/* Left (4/12): آخر المسجلين */}
        <section className="lg:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0B1E42]/90 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-white">آخر المسجلين</h2>
            <Link
              to={ROUTES.ADMIN.USERS}
              className="rounded-xl border border-[#244482] bg-[#091936] hover:border-[#2F6BF0] px-3 py-1 text-[11px] font-bold text-[#D7E3F8] hover:text-white shrink-0"
            >
              الكل
            </Link>
          </div>

          {!useDemoMode && isLoadingUsers ? (
            <div className="py-10 text-center text-xs text-[#A9BCDC]">جاري تحميل آخر المسجلين...</div>
          ) : signupRows.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#A9BCDC]">لا توجد تسجيلات حديثة متاحة.</div>
          ) : (
            <div className="space-y-2.5">
              {signupRows.map((u, i) => {
                const badgeCls =
                  u.tone === "teal"
                    ? "bg-teal-500/15 border-teal-500/40 text-teal-300"
                    : u.tone === "amber"
                    ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                    : "bg-[#2F6BF0]/15 border-[#2F6BF0]/40 text-[#8FB4FF]"
                return (
                  <div
                    key={`${u.name}-${i}`}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936]/90 px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[#2459C7] text-white text-xs font-black flex items-center justify-center shrink-0">
                        {u.initial}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{u.name}</p>
                        <p className="text-[10px] text-[#A9BCDC] truncate">{u.meta}</p>
                      </div>
                    </div>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold shrink-0 ${badgeCls}`}>
                      {u.status}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* 6. Notice Line */}
      <p className="text-[11px] text-[#A9BCDC]">
        {useDemoMode
          ? "الأرقام والأسماء أمثلة للعرض."
          : "البيانات المباشرة تعكس قاعدة البيانات الحالية للمنصة."}
      </p>
    </div>
  )
}
