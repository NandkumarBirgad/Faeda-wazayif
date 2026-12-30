/**
 * features/university/components/UniversityPdfBands.tsx
 *
 * Modular Midnight Navy interactive visual bands matching PDF Pages 42–46:
 * - UniversityObservatoryBand (Page 42): "أين يعمل خريجوك اليوم؟", Major Placement Dual Bars,
 *   Cohort Trend Area Chart, Sectors Donut, Top Hiring Companies, Recent Employed Graduates, Alerts.
 * - UniversityGraduatesTrackerBand (Page 43): Interactive Graduates Table + Left Profile Drawer.
 * - UniversityCoopGeoMapBand (Page 44): Sun–Thu Mini Schedule + Company Placement Map Card + /coop-reports link.
 * - UniversityInnovationsKanbanBand (Page 45): 4-Column Innovation Pipeline (فكرة/نموذج/اختبار/جاهز) + "+ تسجيل ابتكار".
 * - UniversityShowcaseTabsBand (Page 46): Interactive Showcase Tabs (نبذة/الكليات/النتائج/الشركاء/الابتكارات/الفعاليات).
 */
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  MapPin,
  Building2,
  TrendingUp,
  Lightbulb,
  Plus,
  Calendar,
  FileText,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Users,
  Video,
} from "lucide-react"
import { useEcosystemStore } from "@/store/ecosystem.store"
import {
  MOCK_UNIV_MAJORS_EMPLOYMENT,
  MOCK_UNIV_COHORT_TREND,
  MOCK_UNIV_SECTORS,
  MOCK_GRADUATES_LIST,
  MOCK_COOP_SUPERVISEES,
  MOCK_UNIV_INNOVATIONS_KANBAN,
} from "@/mocks/universityCoop.mock"
import {
  FaedaCard,
  FaedaSubCard,
  FaedaButton,
  FaedaChip,
  FaedaStatusBadge,
  FaedaSectionTitle,
  FaedaTabs,
  FaedaTable,
  FaedaProgressBar,
  FaedaAreaTrendChart,
  FaedaDonutChart,
  FaedaAvatar,
  FaedaModal,
  FaedaInput,
  FaedaSelect,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

/* ── Page 42: Observatory Band ────────────────────────────────────────────── */
export function UniversityObservatoryBand({ language }: { language: string }) {
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const navigate = useNavigate()

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white font-heading">
            {L("مرصد الخريجين · أين يعمل خريجوك اليوم؟", "Alumni Observatory · Where Graduates Work Today")}
          </h2>
          <p className="text-xs text-[var(--faeda-ink-muted)] mt-0.5">
            {L("قياس مباشر لتوظيف التخصصات عبر الدفعات والقطاعات الموظفة.", "Placement rates by major, cohort trend, and hiring sectors.")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <FaedaButton size="xs" variant="outline" onClick={() => navigate("/university/students")}>
            <span>{L("قائمة الخريجين", "Graduates Tracker")}</span>
          </FaedaButton>
          <FaedaButton size="xs" onClick={() => navigate("/university/coop-reports")}>
            <FileText className="w-3.5 h-3.5" />
            <span>{L("تقارير الطلاب", "Student Reports")}</span>
          </FaedaButton>
        </div>
      </div>

      {/* Placement by Major Dual Bars + Trend + Sectors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <FaedaCard className="lg:col-span-6 space-y-3.5">
          <FaedaSectionTitle
            title={L("التوظيف بحسب التخصص", "Placement by Major")}
            subtitle={L("نسبة التوظيف الإجمالي وفي التخصص لكل برنامج", "Overall & in-field placement breakdown")}
          />
          <div className="space-y-3">
            {MOCK_UNIV_MAJORS_EMPLOYMENT.map((m) => (
              <div key={m.major} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-white">{m.major}</span>
                  <span className="text-[11px] text-[#8FB4FF] font-bold">
                    {m.employed} / {m.graduates} ({m.rate}٪) · <span className="text-emerald-300">{m.inMajor} {L("في التخصص", "in major")}</span>
                  </span>
                </div>
                <FaedaProgressBar value={m.rate} max={100} tone={m.tone} />
              </div>
            ))}
          </div>
        </FaedaCard>

        <div className="lg:col-span-6 space-y-5">
          <FaedaCard className="space-y-3">
            <FaedaSectionTitle
              title={L("اتجاه التوظيف عبر الدفعات (2021–2026)", "Cohort Employment Trend")}
              subtitle={L("ارتفاع مستمر يصل إلى 74% هذا العام", "Steady upward placement trajectory")}
            />
            <FaedaAreaTrendChart data={MOCK_UNIV_COHORT_TREND} height={155} />
          </FaedaCard>

          <FaedaCard className="space-y-3">
            <FaedaSectionTitle title={L("القطاعات التي توظف خريجيك", "Top Hiring Sectors")} />
            <FaedaDonutChart segments={MOCK_UNIV_SECTORS} centerLabel={L("موظف", "Hired")} centerValue="74%" />
          </FaedaCard>
        </div>
      </div>

      {/* Bottom Insights Strip: Top Hiring Companies + Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FaedaCard className="space-y-3">
          <FaedaSectionTitle title={L("أبرز الشركات الموظفة للخريجين", "Top Recruiting Companies")} />
          <div className="grid grid-cols-2 gap-2.5">
            {[
              { name: "شركة — نموذج 1", hired: "42 خريجاً", field: "تقنية المعلومات" },
              { name: "شركة — نموذج 2", hired: "28 خريجاً", field: "المالية" },
              { name: "جهة — نموذج 3", hired: "19 خريجاً", field: "حكومي" },
              { name: "شركة — نموذج 4", hired: "15 خريجاً", field: "الاتصالات" },
            ].map((comp) => (
              <FaedaSubCard key={comp.name} className="space-y-1">
                <div className="text-xs font-extrabold text-white">{comp.name}</div>
                <div className="text-[11px] text-[#8FB4FF] font-bold">{comp.hired}</div>
                <div className="text-[10px] text-[var(--faeda-ink-muted)]">{comp.field}</div>
              </FaedaSubCard>
            ))}
          </div>
        </FaedaCard>

        <FaedaCard className="space-y-3">
          <FaedaSectionTitle title={L("تنبيهات وتوصيات المرصد", "Observatory Alerts & Recommendations")} />
          <div className="space-y-2.5">
            <FaedaSubCard className="flex items-start gap-2.5 border-amber-500/35">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-extrabold text-white">{L("انخفاض التوظيف في التخصص لتخصص علم النفس (50%)", "Low in-field placement in Psychology (50%)")}</div>
                <div className="text-[11px] text-[var(--faeda-ink-muted)]">{L("يوصى بإضافة مسار تدريب تعاوني مع مراكز الموارد البشرية.", "Recommend adding HR/Co-op industry bridges.")}</div>
              </div>
            </FaedaSubCard>
            <FaedaSubCard className="flex items-start gap-2.5 border-[var(--faeda-brand)]/40">
              <TrendingUp className="w-4 h-4 text-[#8FB4FF] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-extrabold text-white">{L("توظيف مباشر لـ 68% من متدربي علوم الحاسب", "68% direct hire rate from CS Co-op cohort")}</div>
                <div className="text-[11px] text-[var(--faeda-ink-muted)]">{L("الربط مع الشركات الشريكة عبر فائدة رفع سرعة التعيين بـ 40%.", "Employer co-op integration cut hiring time by 40%.")}</div>
              </div>
            </FaedaSubCard>
          </div>
        </FaedaCard>
      </div>
    </div>
  )
}

/* ── Page 43: Graduates Tracker Table + Selected Profile Drawer ───────────── */
export function UniversityGraduatesTrackerBand({ language }: { language: string }) {
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const [selectedId, setSelectedId] = useState(MOCK_GRADUATES_LIST[0].id)
  const [statusFilter, setStatusFilter] = useState("الكل")

  const rows = MOCK_GRADUATES_LIST.filter((g) => statusFilter === "الكل" || g.status === statusFilter)
  const active = rows.find((r) => r.id === selectedId) || rows[0] || MOCK_GRADUATES_LIST[0]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <FaedaCard className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FaedaSectionTitle
            title={L("متابعة الخريجين ومسار التوظيف", "Graduates Career Tracker")}
            subtitle={L("اضغط على أي خريج لمعاينة مسيرته الزمنية", "Click any row to inspect timeline")}
          />
          <div className="w-44">
            <FaedaSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="الكل">كل الحالات</option>
              <option value="في التخصص">في التخصص</option>
              <option value="خارج التخصص">خارج التخصص</option>
              <option value="يبحث عن عمل">يبحث عن عمل</option>
            </FaedaSelect>
          </div>
        </div>

        <FaedaTable
          headers={[L("الخريج", "Graduate"), L("التخصص", "Major"), L("جهة العمل", "Employer"), L("الحالة", "Status")]}
        >
          {rows.map((g) => (
            <tr
              key={g.id}
              onClick={() => setSelectedId(g.id)}
              className={`cursor-pointer transition-colors ${
                g.id === active.id ? "bg-[#102652]" : "hover:bg-[#091936]/60"
              }`}
            >
              <td className="py-2.5 px-3 font-extrabold text-white text-xs">{g.name}</td>
              <td className="py-2.5 px-3 text-xs text-[var(--faeda-ink-soft)]">{g.major} · {g.batch}</td>
              <td className="py-2.5 px-3 text-xs text-[#8FB4FF]">{g.company}</td>
              <td className="py-2.5 px-3">
                <FaedaStatusBadge tone={g.status === "في التخصص" ? "success" : g.status === "خارج التخصص" ? "warning" : "primary"}>
                  {g.status}
                </FaedaStatusBadge>
              </td>
            </tr>
          ))}
        </FaedaTable>
      </FaedaCard>

      {/* Left Graduate Dossier Drawer */}
      <FaedaCard className="lg:col-span-4 space-y-4">
        <div className="flex items-center gap-3">
          <FaedaAvatar name={active.name} size="md" />
          <div>
            <div className="text-sm font-extrabold text-white">{active.name}</div>
            <div className="text-xs text-[#8FB4FF]">{active.role} · {active.major}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <FaedaSubCard>
            <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("الكلية", "College")}</div>
            <div className="font-bold text-white">{active.college}</div>
          </FaedaSubCard>
          <FaedaSubCard>
            <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("مدة حتى التعيين", "Time to Hire")}</div>
            <div className="font-bold text-white">{active.durationToHire}</div>
          </FaedaSubCard>
        </div>
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-white">{L("المسار الزمني للخريج", "Career Timeline")}</div>
          {active.timeline.map((step, i) => (
            <FaedaSubCard key={i} className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">{step.title}</span>
              <span className="text-[10px] text-[#8FB4FF] shrink-0">{step.date}</span>
            </FaedaSubCard>
          ))}
        </div>
      </FaedaCard>
    </div>
  )
}

/* ── Page 44: Academic Supervisor Geo-Map + Mini Schedule Band ────────────── */
export function UniversityCoopGeoMapBand({ language }: { language: string }) {
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const navigate = useNavigate()
  const [selectedSiteId, setSelectedSiteId] = useState(MOCK_COOP_SUPERVISEES[0].id)
  const activeSite = MOCK_COOP_SUPERVISEES.find((s) => s.id === selectedSiteId) || MOCK_COOP_SUPERVISEES[0]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <FaedaCard className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FaedaSectionTitle
            title={L("توزيع المتدربين ومواقع الجهات", "Co-op Placement Distribution & Locations")}
            subtitle={L("اضغط على زر الموقع لمعاينة الإحداثيات وجدولة زيارة ميدانية", "Inspect host site & schedule visit")}
          />
          <FaedaButton size="xs" onClick={() => navigate("/university/coop-reports")}>
            <FileText className="w-3.5 h-3.5" />
            <span>{L("مركز تقارير الطلاب", "Student Reports Hub")}</span>
          </FaedaButton>
        </div>

        <div className="space-y-2">
          {MOCK_COOP_SUPERVISEES.slice(0, 4).map((st) => (
            <FaedaSubCard
              key={st.id}
              className={`flex flex-wrap items-center justify-between gap-3 cursor-pointer ${
                st.id === activeSite.id ? "border-[var(--faeda-brand)] bg-[#102652]" : ""
              }`}
              onClick={() => setSelectedSiteId(st.id)}
            >
              <div>
                <div className="text-xs font-extrabold text-white">{st.name} · <span className="text-[#8FB4FF]">{st.company}</span></div>
                <div className="text-[11px] text-[var(--faeda-ink-muted)]">{st.district} · {st.progressText}</div>
              </div>
              <div className="flex items-center gap-2">
                <FaedaButton size="xs" variant="outline" onClick={(e) => { e.stopPropagation(); setSelectedSiteId(st.id) }}>
                  <MapPin className="w-3 h-3" />
                  <span>{L("الموقع", "Pin")}</span>
                </FaedaButton>
                <FaedaButton size="xs" onClick={(e) => { e.stopPropagation(); navigate(`/university/coop/report/${st.id}`) }}>
                  <span>{L("التقرير", "Report")}</span>
                </FaedaButton>
              </div>
            </FaedaSubCard>
          ))}
        </div>
      </FaedaCard>

      {/* Interactive Geo Pin Card */}
      <FaedaCard className="lg:col-span-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-sm font-extrabold text-white">{activeSite.company}</div>
          <FaedaStatusBadge tone="primary">{activeSite.district}</FaedaStatusBadge>
        </div>

        <div className="relative h-40 rounded-2xl border border-[#1E3B75] bg-[radial-gradient(circle_at_50%_45%,rgba(47,107,240,0.32),rgba(9,25,54,0.95))] overflow-hidden flex items-center justify-center">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(#8FB4FF 1px, transparent 1px)", backgroundSize: "18px 18px" }} />
          <div className="relative z-10 flex flex-col items-center gap-1.5 text-center">
            <div className="w-10 h-10 rounded-full bg-[#2F6BF0] text-white flex items-center justify-center shadow-lg shadow-[#2F6BF0]/40 animate-bounce">
              <MapPin className="w-5 h-5" />
            </div>
            <span className="px-3 py-1 rounded-full bg-[#061329]/90 border border-[#1E3B75] text-[11px] font-bold text-white">
              {activeSite.company} · {activeSite.traineesAtSite} {L("متدربين", "trainees")}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <FaedaSubCard>
            <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("ساعات الموقع", "Site Hours")}</div>
            <div className="font-extrabold text-white">{activeSite.hoursTotal} ساعة</div>
          </FaedaSubCard>
          <FaedaSubCard>
            <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("المشرفون", "Site Mentors")}</div>
            <div className="font-extrabold text-white">{activeSite.supervisorsAtSite}</div>
          </FaedaSubCard>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeSite.company + " الرياض")}`}
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-xs font-bold text-white transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{L("فتح في الخرائط", "Open Map")}</span>
          </a>
          <FaedaButton
            size="sm"
            className="flex-1"
            onClick={() => toast.success(L(`تم جدولة زيارة إشرافية إلى ${activeSite.company}`, `Site visit scheduled for ${activeSite.company}`))}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{L("جدولة زيارة", "Schedule Visit")}</span>
          </FaedaButton>
        </div>
      </FaedaCard>

      {/* PDF Page 44 Row: توزيع الطلاب على جهات التدريب + أسبوعك + الزيارات الإشرافية القادمة */}
      <FaedaCard className="lg:col-span-6 space-y-3">
        <FaedaSectionTitle
          title={L("توزيع الطلاب على جهات التدريب", "Trainees Distribution by Host Organization")}
          subtitle={L("عدد المتدربين في كل جهة", "Trainees assigned per partner site")}
        />
        <div className="space-y-2.5 text-xs">
          {[
            { name: L("شركة — نموذج ١", "Company — Sample 1"), count: 6, pct: 80 },
            { name: L("شركة — نموذج ٢", "Company — Sample 2"), count: 4, pct: 56 },
            { name: L("جهة — نموذج ٣", "Entity — Sample 3"), count: 3, pct: 42 },
            { name: L("شركة — نموذج ٤", "Company — Sample 4"), count: 5, pct: 68 },
          ].map((org) => (
            <div key={org.name} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{org.name}</span>
                <span className="text-[11px] font-black text-[#8FB4FF] font-mono">{org.count}</span>
              </div>
              <FaedaProgressBar value={org.pct} max={100} tone="primary" />
            </div>
          ))}
        </div>
      </FaedaCard>

      <FaedaCard className="lg:col-span-6 space-y-3">
        <FaedaSectionTitle
          title={L("أسبوعك · الزيارات والاجتماعات القادمة", "Your Week · Visits & Meetings")}
          subtitle={L("3 زيارات هذا الأسبوع", "3 scheduled visits this week")}
        />
        <div className="grid grid-cols-5 gap-2 text-center text-xs">
          {[
            { d: "الأحد", n: "21", dot: true },
            { d: "الاثنين", n: "22", dot: false },
            { d: "الثلاثاء", n: "23", dot: true },
            { d: "الأربعاء", n: "24", dot: false },
            { d: "الخميس", n: "25", dot: true },
          ].map((wd) => (
            <div key={wd.n} className="rounded-xl border border-[#1E3B75] bg-[#091936] py-2">
              <div className="text-[10px] text-[#A9BCDC]">{wd.d}</div>
              <div className="font-extrabold text-white mt-0.5">{wd.n}</div>
              {wd.dot && <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2F6BF0] mt-0.5" />}
            </div>
          ))}
        </div>
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2">
            <span className="font-bold text-white">{L("مراجعة تقارير الأسبوع الثامن", "Review Week 8 Reports")}</span>
            <FaedaStatusBadge tone="primary">{L("اليوم", "Today")}</FaedaStatusBadge>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2">
            <span className="font-bold text-white">{L("تقييم منتصف الفصل", "Midterm Evaluation")}</span>
            <FaedaStatusBadge tone="neutral">{L("الخميس", "Thu")}</FaedaStatusBadge>
          </div>
        </div>
      </FaedaCard>

      <FaedaCard className="lg:col-span-12 space-y-3">
        <FaedaSectionTitle title={L("الزيارات الإشرافية القادمة", "Upcoming Site Visits")} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          {[
            { site: "زيارة شركة — نموذج 1", detail: "2 طالبان · م. سعد الحربي", day: "الأحد" },
            { site: "زيارة جهة — نموذج 3", detail: "طالبان · م. ماجد القرني", day: "الثلاثاء" },
            { site: "اجتماع تقييم منتصف الفصل", detail: "جميع الطلاب · عن بُعد", day: "الخميس" },
          ].map((v) => (
            <FaedaSubCard key={v.site} className="flex items-center justify-between">
              <div>
                <div className="font-bold text-white">{v.site}</div>
                <div className="text-[11px] text-[var(--faeda-ink-muted)]">{v.detail}</div>
              </div>
              <FaedaStatusBadge tone="neutral">{v.day}</FaedaStatusBadge>
            </FaedaSubCard>
          ))}
        </div>
      </FaedaCard>
    </div>
  )
}

/* ── Page 45: Innovations 4-Stage Kanban Band ─────────────────────────────── */
const KANBAN_STAGE_I18N: Record<string, { en: string; hi: string }> = {
  idea: { en: "Idea", hi: "विचार" },
  prototype: { en: "Prototype", hi: "प्रोटोटाइप" },
  testing: { en: "In Testing", hi: "परीक्षण में" },
  ready: { en: "Ready to Adopt", hi: "अपनाने हेतु तैयार" },
}

const KANBAN_ITEM_I18N: Record<number, { titleEn: string; titleHi: string; teamEn: string; teamHi: string; tagEn: string; tagHi: string; noteEn: string; noteHi: string }> = {
  1: { titleEn: "Water Consumption Monitoring System", titleHi: "जल उपयोग निगरानी प्रणाली", teamEn: "Student Team · Engineering", teamHi: "छात्र टीम · इंजीनियरिंग", tagEn: "IoT", tagHi: "IoT", noteEn: "Seeking industry partner", noteHi: "उद्योग भागीदार की तलाश" },
  2: { titleEn: "Lab Waste Tracking Platform", titleHi: "प्रयोगशाला अपशिष्ट ट्रैकिंग मंच", teamEn: "Faculty Sample · Sciences", teamHi: "संकाय · विज्ञान", tagEn: "Sustainability", tagHi: "स्थिरता", noteEn: "Seeking funding", noteHi: "फंडिंग की तलाश" },
  3: { titleEn: "Clinic Appointment App", titleHi: "क्लिनिक अपॉइंटमेंट ऐप", teamEn: "Student Team · Computing", teamHi: "छात्र टीम · कंप्यूटिंग", tagEn: "Apps", tagHi: "ऐप्स", noteEn: "Seeking industry partner", noteHi: "उद्योग भागीदार की तलाश" },
  4: { titleEn: "Parcel Sorting Robot", titleHi: "पार्सल छँटाई रोबोट", teamEn: "Faculty Sample · Engineering", teamHi: "संकाय · इंजीनियरिंग", tagEn: "Robotics / Auto", tagHi: "रोबोटिक्स / ऑटो", noteEn: "Seeking corporate adoption", noteHi: "कंपनी गोद लेने की तलाश" },
  5: { titleEn: "Employment KPIs Analytics Board", titleHi: "रोजगार KPI विश्लेषण बोर्ड", teamEn: "Student Team · Business", teamHi: "छात्र टीम · व्यवसाय", tagEn: "Data", tagHi: "डेटा", noteEn: "Seeking pilot employer", noteHi: "पायलट कंपनी की तलाश" },
  6: { titleEn: "Early Fault Detection System", titleHi: "प्रारंभिक खराबी पहचान प्रणाली", teamEn: "Faculty Sample · Engineering", teamHi: "संकाय · इंजीनियरिंग", tagEn: "Predictive Maint.", tagHi: "रखरखाव", noteEn: "Open for company offers", noteHi: "कंपनियों के प्रस्तावों हेतु खुला" },
  7: { titleEn: "Graduate Skills Assessment Tool", titleHi: "स्नातक कौशल मूल्यांकन उपकरण", teamEn: "Student Team · Computing", teamHi: "छात्र टीम · कंप्यूटिंग", tagEn: "Skills", tagHi: "कौशल", noteEn: "Open for company offers", noteHi: "कंपनियों के प्रस्तावों हेतु खुला" },
}

export function UniversityInnovationsKanbanBand({ language }: { language: string }) {
  const L = (ar: string, en: string, hi?: string) => (language === "ar" ? ar : language === "hi" ? hi || en : en)
  const navigate = useNavigate()
  const incubatedProjects = useEcosystemStore((s) => s.incubatedProjects)
  const submitProjectToIncubator = useEcosystemStore((s) => s.submitProjectToIncubator)
  const [columns, setColumns] = useState(() =>
    MOCK_UNIV_INNOVATIONS_KANBAN.map((col, idx) =>
      idx === 0 && incubatedProjects.length > 0
        ? {
            ...col,
            count: col.count + incubatedProjects.length,
            items: [
              ...incubatedProjects.map((p) => ({
                id: p.id,
                title: p.title,
                team: p.team,
                tag: p.tag,
                note: p.note,
                views: p.views,
              })),
              ...col.items,
            ],
          }
        : col
    )
  )
  const [openAdd, setOpenAdd] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [newTag, setNewTag] = useState("الذكاء الاصطناعي")

  const moveNext = (stageIdx: number, itemId: number) => {
    if (stageIdx >= columns.length - 1) return
    const item = columns[stageIdx].items.find((x) => x.id === itemId)
    if (!item) return
    setColumns((prev) =>
      prev.map((col, idx) => {
        if (idx === stageIdx) return { ...col, count: Math.max(0, col.count - 1), items: col.items.filter((x) => x.id !== itemId) }
        if (idx === stageIdx + 1) return { ...col, count: col.count + 1, items: [item, ...col.items] }
        return col
      })
    )
    toast.success(L(`تم ترقية "${item.title}" إلى المرحلة التالية`, `Moved "${item.title}" to next stage`))
  }

  const handleCreateInnovation = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    const saved = submitProjectToIncubator({ title: newTitle.trim(), tag: newTag, team: "فريق طلابي جديد", note: "مفتوح للشركاء" })
    setColumns((prev) =>
      prev.map((col, idx) =>
        idx === 0
          ? {
              ...col,
              count: col.count + 1,
              items: [{ id: saved.id, title: saved.title, team: saved.team, tag: saved.tag, note: saved.note, views: saved.views }, ...col.items],
            }
          : col
      )
    )
    setNewTitle("")
    setOpenAdd(false)
    toast.success(L("تم تسجيل الابتكار في مرحلة الفكرة", "Innovation registered in Idea stage"))
  }

  return (
    <FaedaCard className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FaedaSectionTitle
          title={L("ابتكارات جامعتك أمام الشركات · مسار النضج (Kanban)", "University Innovations Pipeline (4 Stages)", "विश्वविद्यालय नवाचार पाइपलाइन (4 चरण)")}
          subtitle={L("اسحب أو رقِّ المشاريع الطلابية والبحثية، وشكّل فريقاً أو قابل الشركاء مباشرة", "Advance projects, form squads, or schedule corporate interviews", "परियोजनाओं को आगे बढ़ाएं, टीम बनाएं या कंपनियों से सीधे मिलें")}
        />
        <FaedaButton size="sm" onClick={() => setOpenAdd(true)}>
          <Plus className="w-4 h-4" />
          <span>{L("تسجيل ابتكار", "Register Innovation", "नवाचार दर्ज करें")}</span>
        </FaedaButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {columns.map((col, stageIdx) => (
          <FaedaSubCard key={col.stage} className="space-y-3 p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-white">
                {language === "ar" ? col.title : language === "hi" ? KANBAN_STAGE_I18N[col.stage]?.hi || col.title : KANBAN_STAGE_I18N[col.stage]?.en || col.title}
              </span>
              <FaedaStatusBadge tone={stageIdx === 3 ? "success" : "primary"}>{col.count}</FaedaStatusBadge>
            </div>
            <div className="space-y-2.5">
              {col.items.map((item) => {
                const tr = KANBAN_ITEM_I18N[item.id]
                const itemTitle = language === "ar" ? item.title : language === "hi" ? tr?.titleHi || item.title : tr?.titleEn || item.title
                const itemTeam = language === "ar" ? item.team : language === "hi" ? tr?.teamHi || item.team : tr?.teamEn || item.team
                const itemTag = language === "ar" ? item.tag : language === "hi" ? tr?.tagHi || item.tag : tr?.tagEn || item.tag
                const itemNote = language === "ar" ? item.note : language === "hi" ? tr?.noteHi || item.note : tr?.noteEn || item.note
                return (
                <div key={item.id} className="rounded-xl border border-[#1E3B75] bg-[#0C1F44] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-1">
                    <FaedaChip active>{itemTag}</FaedaChip>
                    <span className="text-[10px] text-[#8FB4FF]">{item.views} {L("اهتمام", "interest", "रुचि")}</span>
                  </div>
                  <div className="text-xs font-extrabold text-white leading-snug">{itemTitle}</div>
                  <div className="text-[11px] text-[var(--faeda-ink-muted)]">{itemTeam} · {itemNote}</div>
                  {stageIdx < columns.length - 1 && (
                    <FaedaButton size="xs" variant="outline" className="w-full" onClick={() => moveNext(stageIdx, item.id)}>
                      <span>{L("ترقية للمرحلة التالية", "Advance Stage", "अगले चरण में बढ़ाएं")}</span>
                    </FaedaButton>
                  )}
                  <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[#1E3B75]/60">
                    <button
                      type="button"
                      onClick={() => navigate(`/candidate/teams/create?projectName=${encodeURIComponent(item.title)}`)}
                      className="inline-flex items-center justify-center gap-1 py-1 rounded-lg bg-[#091936] hover:bg-[#2F6BF0] border border-[#1E3B75] text-[10px] font-bold text-[#D7E3F8] hover:text-white transition-all cursor-pointer"
                    >
                      <Users className="w-3 h-3" />
                      <span>{L("تشكيل فريق", "Form Squad", "टीम बनाएं")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toast.success(L(`تم فتح غرفة مقابلة وتبني المشروع: ${itemTitle}`, `Opening adoption room: ${itemTitle}`, `बैठक कक्ष खुल रहा है: ${itemTitle}`))
                        navigate("/meeting")
                      }}
                      className="inline-flex items-center justify-center gap-1 py-1 rounded-lg bg-[#091936] hover:bg-[#2F6BF0] border border-[#1E3B75] text-[10px] font-bold text-[#8FB4FF] hover:text-white transition-all cursor-pointer"
                    >
                      <Video className="w-3 h-3" />
                      <span>{L("تبنّي / مقابلة", "Adopt / Meet", "अपनाएं / मिलें")}</span>
                    </button>
                  </div>
                </div>
                )
              })}
            </div>
          </FaedaSubCard>
        ))}
      </div>

      <FaedaModal open={openAdd} onClose={() => setOpenAdd(false)} title={L("تسجيل ابتكار جديد", "Register University Innovation")}>
        <form onSubmit={handleCreateInnovation} className="space-y-4">
          <FaedaInput value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={L("اسم المشروع أو الابتكار...", "Project title...")} required />
          <FaedaInput value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder={L("المجال...", "Domain tag...")} />
          <div className="flex justify-end gap-2">
            <FaedaButton variant="outline" size="sm" onClick={() => setOpenAdd(false)}>{L("إلغاء", "Cancel")}</FaedaButton>
            <FaedaButton type="submit" size="sm">{L("حفظ وتسجيل", "Register")}</FaedaButton>
          </div>
        </form>
      </FaedaModal>
    </FaedaCard>
  )
}

/* ── Page 46: Interactive University Showcase Tabs ────────────────────────── */
export function UniversityShowcaseTabsBand({ language }: { language: string }) {
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const [tab, setTab] = useState("overview")

  return (
    <FaedaCard className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FaedaSectionTitle
          title={L("واجهة الجامعة العامة للشركاء والطلاب", "Public University Showcase Preview")}
          subtitle={L("تبويبات تفاعلية تعرض الكليات، مؤشرات التوظيف، الشركاء، الابتكارات والفعاليات", "Interactive tabs visible to employers & students")}
        />
        <FaedaTabs
          activeId={tab}
          onChange={setTab}
          tabs={[
            { id: "overview", label: L("نبذة", "Overview") },
            { id: "colleges", label: L("الكليات والبرامج", "Colleges") },
            { id: "outcomes", label: L("النتائج", "Outcomes") },
            { id: "partners", label: L("الشركاء", "Partners") },
            { id: "innovations", label: L("الابتكارات", "Innovations") },
            { id: "events", label: L("الفعاليات", "Events") },
          ]}
        />
      </div>

      {tab === "colleges" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { name: "كلية علوم الحاسب وتقنية المعلومات", rate: "82% توظيف", count: "560 خريجاً" },
            { name: "كلية الهندسة", rate: "76% توظيف", count: "420 خريجاً" },
            { name: "كلية إدارة الأعمال", rate: "74% توظيف", count: "690 خريجاً" },
            { name: "كلية العلوم الزراعية والأغذية", rate: "79% توظيف", count: "310 خريجين" },
            { name: "كلية العلوم", rate: "68% توظيف", count: "280 خريجاً" },
            { name: "كلية التربية", rate: "61% توظيف", count: "250 خريجاً" },
          ].map((col) => (
            <FaedaSubCard key={col.name} className="space-y-1">
              <div className="text-xs font-extrabold text-white">{col.name}</div>
              <div className="text-[11px] text-[#8FB4FF] font-bold">{col.rate} · {col.count}</div>
            </FaedaSubCard>
          ))}
        </div>
      ) : tab === "outcomes" ? (
        <FaedaTable headers={[L("التخصص", "Major"), L("الخريجون", "Grads"), L("الموظفون", "Hired"), L("النسبة", "Rate")]}>
          {MOCK_UNIV_MAJORS_EMPLOYMENT.slice(0, 5).map((m) => (
            <tr key={m.major}>
              <td className="py-2.5 px-3 font-extrabold text-white text-xs">{m.major}</td>
              <td className="py-2.5 px-3 text-xs text-[var(--faeda-ink-soft)]">{m.graduates}</td>
              <td className="py-2.5 px-3 text-xs text-white font-bold">{m.employed}</td>
              <td className="py-2.5 px-3"><FaedaStatusBadge tone="primary">{m.rate}٪</FaedaStatusBadge></td>
            </tr>
          ))}
        </FaedaTable>
      ) : tab === "partners" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {["شركة — نموذج 1", "شركة — نموذج 2", "جهة — نموذج 3", "شركة — نموذج 4", "حاضنة منشآت", "منصة وظائف فائدة"].map((p) => (
            <FaedaSubCard key={p} className="flex items-center gap-2 text-xs font-extrabold text-white">
              <Building2 className="w-4 h-4 text-[#8FB4FF]" />
              <span>{p}</span>
            </FaedaSubCard>
          ))}
        </div>
      ) : tab === "innovations" ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {MOCK_UNIV_INNOVATIONS_KANBAN[3].items.concat(MOCK_UNIV_INNOVATIONS_KANBAN[2].items).map((inv) => (
            <FaedaSubCard key={inv.id} className="space-y-1.5 border-[var(--faeda-brand)]/40">
              <FaedaStatusBadge tone="primary">{inv.tag}</FaedaStatusBadge>
              <div className="text-xs font-extrabold text-white">{inv.title}</div>
              <div className="text-[11px] text-[var(--faeda-ink-muted)]">{inv.note}</div>
            </FaedaSubCard>
          ))}
        </div>
      ) : tab === "events" ? (
        <div className="space-y-2.5">
          {[
            { date: "25 ديسمبر", title: "يوم المهنة والتدريب التعاوني الافتراضي", loc: "عبر منصة فائدة" },
            { date: "12 يناير", title: "معرض ابتكارات طلاب الحاسب أمام شركات التقنية", loc: "البهو الرئيسي" },
          ].map((ev) => (
            <FaedaSubCard key={ev.title} className="flex items-center justify-between">
              <div>
                <div className="text-xs font-extrabold text-white">{ev.title}</div>
                <div className="text-[11px] text-[var(--faeda-ink-muted)]">{ev.loc}</div>
              </div>
              <FaedaStatusBadge tone="success">{ev.date}</FaedaStatusBadge>
            </FaedaSubCard>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FaedaSubCard className="space-y-1">
            <Users className="w-4 h-4 text-[#8FB4FF]" />
            <div className="text-lg font-black text-white">6 كليات · 18 قسماً</div>
            <div className="text-[11px] text-[var(--faeda-ink-muted)]">{L("برامج معتمدة محلياً ودولياً", "Accredited academic programs")}</div>
          </FaedaSubCard>
          <FaedaSubCard className="space-y-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <div className="text-lg font-black text-white">84.6% توظيف</div>
            <div className="text-[11px] text-[var(--faeda-ink-muted)]">{L("في نفس التخصص خلال 6 أشهر", "In-field within 6 months")}</div>
          </FaedaSubCard>
          <FaedaSubCard className="space-y-1">
            <Lightbulb className="w-4 h-4 text-[#8FB4FF]" />
            <div className="text-lg font-black text-white">15 مشروعاً مبتكراً</div>
            <div className="text-[11px] text-[var(--faeda-ink-muted)]">{L("متاح للتبني والشراكة", "Open for industry adoption")}</div>
          </FaedaSubCard>
        </div>
      )}
    </FaedaCard>
  )
}
