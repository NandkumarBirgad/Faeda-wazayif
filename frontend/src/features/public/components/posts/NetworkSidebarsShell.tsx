import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { apiClient } from "@/lib/api-client"
import {
  Briefcase,
  Calendar,
  Check,
  Lightbulb,
  Plus,
  TrendingUp,
  ArrowLeft,
  ArrowRight,
} from "lucide-react"
import { useAuthStore } from "@/store/auth.store"
import { useTranslation } from "@/i18n"
import { toArabicIndicDigits } from "@/lib/localization.utils"

interface NetworkSidebarsShellProps {
  isRtl: boolean
}

export function NetworkSidebarsShell({ isRtl }: NetworkSidebarsShellProps) {
  const { user } = useAuthStore()
  const { language } = useTranslation()
  const role = user?.role
  const [joinedTeams, setJoinedTeams] = useState<string[]>([])
  const [liveTeams, setLiveTeams] = useState<Array<{ id: string; name: string; meta: string }>>([])
  const [liveJobs, setLiveJobs] = useState<Array<{ id: string; title: string; sub: string }>>([])

  useEffect(() => {
    apiClient
      .get("/api/v1/teams", { params: { page: 1, page_size: 3 } })
      .then(({ data }) => {
        const list = Array.isArray(data?.teams) ? data.teams : []
        setLiveTeams(
          list.slice(0, 3).map((t: any) => ({
            id: String(t.id),
            name: t.teamName || t.team_name || t.name || "—",
            meta: [t.field || t.general_program || t.special_program, t.memberCount ? `${t.memberCount}` : ""]
              .filter(Boolean)
              .join(" · "),
          }))
        )
      })
      .catch(() => {})

    apiClient
      .get("/api/v1/jobs", { params: { page: 1, page_size: 3 } })
      .then(({ data }) => {
        const list = Array.isArray(data?.jobs) ? data.jobs : []
        setLiveJobs(
          list.slice(0, 3).map((j: any) => ({
            id: String(j.id),
            title: j.title || "—",
            sub: [j.companyName || j.company?.name || j.company, j.town || j.location].filter(Boolean).join(" · "),
          }))
        )
      })
      .catch(() => {})
  }, [])

  const tl = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en
  const fmt = (s: string) => (language === "ar" ? toArabicIndicDigits(s) : s)
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  const toggleJoinTeam = (id: string) => {
    setJoinedTeams((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const interviewsHref =
    role === "company"
      ? "/company/interviews"
      : role === "university"
      ? "/university/coop-supervision"
      : role === "admin"
      ? "/admin/interviews"
      : "/candidate/interviews"

  const innovationsHref =
    role === "university"
      ? "/university/incubator"
      : role === "candidate"
      ? "/candidate/innovation"
      : "/universities-directory"

  const marketValueHref =
    role === "candidate" ? "/candidate/market-value" : "/market-trends"

  return (
    <div className="space-y-4 min-w-0">
      {/* 1. فرق مقترحة لك */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
        <h3 className="text-xs font-extrabold text-white">
          {tl("فرق مقترحة لك", "Suggested Teams", "सुझाई गई टीमें")}
        </h3>
        <div className="space-y-2">
          {(liveTeams.length
            ? liveTeams.map((t, i) => ({ id: t.id, n: String(i + 1), name: t.name, meta: t.meta || tl("فريق مهني", "Squad", "टीम"), href: `/teams/${t.id}` }))
            : [
                { id: "t1", n: "1", name: tl("فريق — نموذج ١", "Data Analytics Team", "डेटा टीम"), meta: tl("تحليل بيانات · ٤ أعضاء", "Analytics · 4 members", "विश्लेषण · 4 सदस्य"), href: "/teams" },
                { id: "t2", n: "2", name: tl("فريق — نموذج ٢", "Product Design Squad", "डिज़ाइन टीम"), meta: tl("تصميم · ٣ أعضاء", "Design · 3 members", "डिज़ाइन · 3 सदस्य"), href: "/teams" },
                { id: "t3", n: "3", name: tl("فريق — نموذج ٣", "Cybersecurity Guild", "सुरक्षा टीम"), meta: tl("أمن سيبراني · ٥ أعضاء", "Security · 5 members", "सुरक्षा · 5 सदस्य"), href: "/teams" },
              ]
          ).map((team) => {
            const joined = joinedTeams.includes(team.id)
            return (
              <div
                key={team.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2"
              >
                <Link to={team.href} className="flex items-center gap-2 min-w-0 hover:text-[#8FB4FF]">
                  <span className="w-7 h-7 rounded-lg bg-[#132C5C] border border-[#1E3B75] text-[10px] font-black text-[#8FB4FF] flex items-center justify-center shrink-0">
                    {fmt(team.n)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-white truncate">{team.name}</div>
                    <div className="text-[10px] text-[#7C95BC] truncate">{team.meta}</div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleJoinTeam(team.id)}
                  aria-label={joined ? tl("تم الطلب", "Requested") : tl("انضمام", "Join")}
                  className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                    joined
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#0C1F44] border-[#1E3B75] text-[#8FB4FF] hover:border-[#2F6BF0]"
                  }`}
                >
                  {joined ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {/* 2. مقابلات قادمة */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
        <h3 className="text-xs font-extrabold text-white">
          {tl("مقابلات قادمة", "Upcoming Interviews", "आगामी साक्षात्कार")}
        </h3>
        <div className="space-y-2">
          {[
            { title: tl("مقابلة شركة — نموذج ١", "Company Interview #1", "कंपनी साक्षात्कार #1"), time: tl("الأحد · ١٠:٠٠ ص", "Sun · 10:00 AM", "रवि · 10:00 AM") },
            { title: tl("تحضير العرض التقديمي", "Portfolio Pitch Prep", "प्रेजेंटेशन तैयारी"), time: tl("الإثنين · ٢:٠٠ م", "Mon · 2:00 PM", "सोम · 2:00 PM") },
          ].map((iv) => (
            <div key={iv.title} className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5">
              <span className="p-1.5 rounded-lg bg-[#132C5C] text-[#8FB4FF] shrink-0">
                <Calendar className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-white truncate">{iv.title}</div>
                <div className="text-[10px] text-[#7C95BC]">{iv.time}</div>
              </div>
            </div>
          ))}
        </div>
        <Link
          to={interviewsHref}
          className="w-full py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] flex items-center justify-center gap-1.5 transition-colors"
        >
          <span>{tl("كل المقابلات", "All Interviews", "सभी साक्षात्कार")}</span>
          <ArrowIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 3. ابتكارات من الجامعات */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5">
        <h3 className="text-xs font-extrabold text-white">
          {tl("ابتكارات من الجامعات", "University Innovations", "विश्वविद्यालय नवाचार")}
        </h3>
        <p className="text-[11px] text-[#A9BCDC] leading-relaxed">
          {tl("ابتكارات طلابية تبحث عن شركات تتبناها.", "Student innovations seeking industry adoption.", "छात्र नवाचार जो कंपनियों से जुड़ने को तैयार हैं।")}
        </p>
        <Link
          to={innovationsHref}
          className="w-full py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] flex items-center justify-center gap-1.5 transition-colors"
        >
          <Lightbulb className="w-3.5 h-3.5 text-[#8FB4FF]" />
          <span>{tl("استعرض الابتكارات", "Browse Innovations", "नवाचार देखें")}</span>
        </Link>
      </div>

      {/* 4. وظائف مقترحة لفريقك */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5">
        <h3 className="text-xs font-extrabold text-white">
          {tl("وظائف مقترحة لفريقك", "Jobs For Your Team", "आपकी टीम के लिए नौकरियां")}
        </h3>
        <div className="space-y-2">
          {(liveJobs.length
            ? liveJobs.map((j) => ({ id: j.id, t: j.title, s: j.sub || tl("فرصة متاحة", "Open role", "खुली नौकरी"), href: `/jobs/${j.id}` }))
            : [
                { id: "j1", t: tl("شركة — نموذج ١", "Tech Employer #1", "टेक कंपनी #1"), s: tl("فريق ويب · الرياض", "Web Squad · Riyadh", "वेब टीम · रियाद"), href: "/jobs" },
                { id: "j2", t: tl("شركة — نموذج ٢", "Data Partner #2", "डेटा पार्टनर #2"), s: tl("فريق بيانات · جدة", "Data Squad · Jeddah", "डेटा टीम · जेद्दा"), href: "/jobs" },
                { id: "j3", t: tl("جهة — نموذج ٣", "Digital Entity #3", "डिजिटल संस्था #3"), s: tl("فريق تحول رقمي · الدمام", "Transformation · Dammam", "परिवर्तन · दम्माम"), href: "/jobs" },
              ]
          ).map((j) => (
            <Link
              key={j.id}
              to={j.href}
              className="flex items-center justify-between gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2 hover:border-[#2F6BF0] transition-colors"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Briefcase className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-white truncate">{j.t}</div>
                  <div className="text-[10px] text-[#7C95BC] truncate">{j.s}</div>
                </div>
              </div>
              <ArrowIcon className="w-3 h-3 text-[#7C95BC] shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* 5. جهات تتابعها */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5">
        <h3 className="text-xs font-extrabold text-white">
          {tl("جهات تتابعها", "Following", "फ़ॉलो की गई संस्थाएं")}
        </h3>
        <div className="space-y-2">
          {[
            { g: language === "ar" ? "ج" : "U", name: tl("جامعة — نموذج", "Sample University", "विश्वविद्यालय"), sub: tl("جهة تعليمية", "Academic Institution", "शैक्षणिक संस्था") },
            { g: language === "ar" ? "ش" : "C", name: tl("شركة — نموذج ١", "Tech Company #1", "टेक कंपनी #1"), sub: tl("تقنية المعلومات", "IT Services", "आईटी सेवाएं") },
            { g: language === "ar" ? "ش" : "T", name: tl("شركة — نموذج ٤", "Telecom Corp #4", "टेलीकॉम कंपनी #4"), sub: tl("الاتصالات", "Telecommunications", "दूरसंचार") },
          ].map((org) => (
            <div key={org.name} className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2">
              <span className="w-7 h-7 rounded-full bg-[#132C5C] border border-[#1E3B75] text-[10px] font-black text-[#8FB4FF] flex items-center justify-center shrink-0">
                {org.g}
              </span>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-white truncate">{org.name}</div>
                <div className="text-[10px] text-[#7C95BC] truncate">{org.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. فعاليات قريبة */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5">
        <h3 className="text-xs font-extrabold text-white">
          {tl("فعاليات قريبة", "Upcoming Events", "आगामी कार्यक्रम")}
        </h3>
        <div className="space-y-2 text-[11px]">
          <div className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2">
            <div className="font-bold text-white">{tl("ملتقى التوظيف السنوي", "Annual Career Forum", "वार्षिक करियर फ़ोरम")}</div>
            <div className="text-[10px] text-[#7C95BC]">{fmt("١٢ يناير").replace("١٢ يناير", language === "ar" ? "١٢ يناير" : "Jan 12")}</div>
          </div>
          <div className="rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2">
            <div className="font-bold text-white">{tl("معرض الابتكارات الطلابية", "Student Innovation Expo", "छात्र नवाचार प्रदर्शनी")}</div>
            <div className="text-[10px] text-[#7C95BC]">{language === "ar" ? "٢٨ يناير" : "Jan 28"}</div>
          </div>
        </div>
      </div>

      {/* 7. قيمة فريقك السوقية — Mini Bar Chart (Matches PDF Page 18) */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-3">
        <h3 className="text-xs font-extrabold text-white">
          {tl("قيمة فريقك السوقية", "Team Market Value", "टीम बाज़ार मूल्य")}
        </h3>
        <div>
          <div className="text-lg font-black text-white tabular-nums" dir="auto">
            {language === "ar" ? "٣١ – ٤٦ ألف ر.س" : "31k – 46k SAR"}
          </div>
          <div className="text-[10px] text-[#7C95BC]">
            {tl("شهرياً · ٥ أعضاء", "Monthly · 5 members", "मासिक · 5 सदस्य")}
          </div>
        </div>
        <div className="flex items-end gap-1.5 h-12 pt-1">
          {[32, 42, 48, 56, 68, 82, 95].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-[#2F6BF0]"
              style={{ height: `${h}%`, opacity: 0.45 + i * 0.09 }}
            />
          ))}
        </div>
        <Link
          to={marketValueHref}
          className="w-full py-2 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] flex items-center justify-center gap-1.5 transition-colors"
        >
          <TrendingUp className="w-3.5 h-3.5 text-[#8FB4FF]" />
          <span>{tl("صفحة القيمة السوقية", "Market Value Page", "बाज़ार मूल्य पेज")}</span>
        </Link>
      </div>

      {/* 8. ابتكارات حديثة */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2.5">
        <h3 className="text-xs font-extrabold text-white">
          {tl("ابتكارات حديثة", "Recent Innovations", "हालिया नवाचार")}
        </h3>
        <div className="space-y-2">
          {[
            { t: tl("نظام الكشف المبكر عن الأعطال", "Predictive Fault Detection", "फॉल्ट डिटेक्शन सिस्टम"), s: tl("جاهز للتبني", "Ready", "तैयार") },
            { t: tl("أداة تقييم مهارات الخريجين", "Graduate Skills Profiler", "कौशल मूल्यांकन टूल"), s: tl("جاهز للتبني", "Ready", "तैयार") },
            { t: tl("لوحة تحليل مؤشرات التوظيف", "Hiring KPIs Dashboard", "भर्ती KPI डैशबोर्ड"), s: tl("قيد الاختبار", "In Trial", "परीक्षण में") },
          ].map((inn) => (
            <Link
              key={inn.t}
              to={innovationsHref}
              className="flex items-start gap-2 rounded-xl border border-[#1E3B75] bg-[#091936] p-2.5 hover:border-[#2F6BF0] transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-white truncate">{inn.t}</div>
                <div className="text-[10px] text-[#7C95BC]">{inn.s}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* 9. تلميحات مهنية */}
      <div className="rounded-2xl border border-[#1E3B75] bg-[#0C1F44] p-4 space-y-2">
        <h3 className="text-xs font-extrabold text-white">
          {tl("تلميحات مهنية", "Pro Tips", "करियर सुझाव")}
        </h3>
        <ul className="space-y-2 text-[10px] text-[#A9BCDC]">
          {[
            tl("أضف نتائج قابلة للقياس إلى كل عمل منجز.", "Add measurable outcomes to every project.", "हर प्रोजेक्ट में परिणाम जोड़ें।"),
            tl("حدّث جاهزية الفريق لتظهر في بحث الشركات.", "Keep team readiness updated for employers.", "टीम की उपलब्धता अपडेट रखें।"),
            tl("وثّق المقابلات لتحسين تقييمك.", "Document interviews to strengthen scores.", "स्कोर बढ़ाने हेतु साक्षात्कार दर्ज करें।"),
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0 mt-0.5" />
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
