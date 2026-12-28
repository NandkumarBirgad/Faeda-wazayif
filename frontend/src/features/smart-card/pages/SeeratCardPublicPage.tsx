import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import {
  CheckCircle2,
  Download,
  Share2,
  MapPin,
  GraduationCap,
  Briefcase,
  Award,
  FolderGit2,
  Languages,
  Eye,
  Activity,
  Bookmark,
  MessageSquare,
  Phone,
  Mail,
  Sparkles,
  ArrowRight,
  Lock,
} from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { FaedaBrandMark } from "@/components/shared/FaedaBrandMark"

interface CardProfileData {
  crn: string
  full_name: string
  headline: string
  email: string
  phone: string
  location: string
  university: string
  is_active: boolean
  is_locked: boolean
  privacy: {
    show_phone: boolean
    show_email: boolean
    allow_pdf: boolean
  }
  activity_log: Array<{ id: string; entity: string; action: string; location: string; time: string }>
  profile: {
    bio: string
    completion: number
    experiences: Array<{ title: string; org: string; period: string; desc: string }>
    education: Array<{ title: string; org: string; period: string; meta: string }>
    projects: Array<{ title: string; desc: string; stack: string }>
    certificates: Array<{ title: string; issuer: string; year: string }>
    skills: Array<{ name: string; level: string; type: "tech" | "soft" }>
    languages: Array<{ name: string; level: string }>
    interests: string[]
  }
}

export function SeeratCardPublicPage() {
  const { crn = "CRN-00048291" } = useParams<{ crn?: string }>()
  const [card, setCard] = useState<CardProfileData | null>(null)
  const [skillTab, setSkillTab] = useState<"all" | "tech" | "soft">("all")
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    portalService
      .getPublicSmartCard(crn)
      .then((data) => setCard(data))
      .catch(() => setCard(null))
      .finally(() => setLoading(false))
  }, [crn])

  const handleTogglePrivacy = async (key: "show_phone" | "show_email" | "allow_pdf") => {
    if (!card) return
    const nextPrivacy = { ...card.privacy, [key]: !card.privacy[key] }
    setCard({ ...card, privacy: nextPrivacy })
    try {
      await portalService.updateSmartCardSettings({ privacy: nextPrivacy })
    } catch {
      // ignore demo network issues
    }
  }

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div dir="rtl" className="flex min-h-screen items-center justify-center bg-[#041411] text-emerald-300">
        جاري تحميل ملف سيرة فائدة...
      </div>
    )
  }

  if (!card) {
    return (
      <div dir="rtl" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#041411] p-6 text-center text-white">
        <p className="text-lg font-bold">تعذّر العثور على البطاقة {crn}</p>
        <Link to="/seerat/attach-cv" className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500">
          إرفاق سيرة ببطاقتك
        </Link>
      </div>
    )
  }

  const filteredSkills = card.profile.skills.filter((s) => skillTab === "all" || s.type === skillTab)

  return (
    <div dir="rtl" className="min-h-screen bg-[#041411] text-slate-100">
      {/* Emerald Seerat Top Bar */}
      <header className="sticky top-0 z-30 border-b border-emerald-500/20 bg-[#061D18]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <FaedaBrandMark site="seerat" />
            <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300 sm:inline-block">
              {card.crn || crn}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20"
            >
              <Share2 className="h-3.5 w-3.5" />
              {copied ? "تم نسخ الرابط" : "مشاركة السيرة"}
            </button>
            {card.privacy.allow_pdf ? (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-emerald-500"
              >
                <Download className="h-3.5 w-3.5" />
                تنزيل PDF
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-400">
                <Lock className="h-3.5 w-3.5" />
                التنزيل مقفل
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Confirmation Banner */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-gradient-to-l from-emerald-900/40 to-emerald-950/30 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
            <div>
              <p className="text-sm font-bold text-emerald-200">استُلمت سيرتك الذاتية بنجاح</p>
              <p className="text-xs text-emerald-100/70">
                وصلت عبر بطاقة سيرة فائدة الذكية وأصبحت جاهزة للجهة المستقبِلة في صفحتها على وظائف فائدة.
              </p>
            </div>
          </div>
          <span className="rounded-lg border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            اليوم · 09:41
          </span>
        </div>

        {/* Hero Profile Card */}
        <section className="mb-6 rounded-2xl border border-emerald-500/20 bg-[#08241D]/85 p-6 shadow-xl">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-emerald-400/40 bg-emerald-500/20 text-3xl font-extrabold text-emerald-200">
                {card.full_name.charAt(0)}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-white">{card.full_name}</h1>
                <p className="mt-0.5 text-sm font-medium text-emerald-300">{card.headline}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    {card.location}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                    <GraduationCap className="h-3.5 w-3.5 text-emerald-400" />
                    {card.university}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 text-emerald-300">
                    متاح للعمل فوراً
                  </span>
                </div>
                {(card.privacy.show_phone || card.privacy.show_email) && (
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-emerald-200/90">
                    {card.privacy.show_email && (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-emerald-400" />
                        {card.email}
                      </span>
                    )}
                    {card.privacy.show_phone && (
                      <span className="inline-flex items-center gap-1" dir="ltr">
                        <Phone className="h-3.5 w-3.5 text-emerald-400" />
                        {card.phone}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 md:flex-col">
              <Link
                to="/candidate/chat"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
              >
                <MessageSquare className="h-4 w-4" />
                تواصل مع الباحث
              </Link>
              <button
                type="button"
                onClick={() => setSaved(!saved)}
                className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition ${
                  saved
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                    : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                }`}
              >
                <Bookmark className="h-4 w-4" />
                {saved ? "تم حفظ الملف" : "حفظ الملف"}
              </button>
            </div>
          </div>
        </section>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Right (Primary) 2 columns */}
          <div className="space-y-5 lg:col-span-2">
            {/* Bio */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <h2 className="mb-2.5 flex items-center gap-2 text-base font-bold text-white">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                نبذة مهنية
              </h2>
              <p className="text-sm leading-7 text-slate-300">{card.profile.bio}</p>
            </section>

            {/* Experience */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-white">
                  <Briefcase className="h-4 w-4 text-emerald-400" />
                  الخبرات
                </h2>
                <span className="text-xs text-slate-400">الأحدث أولاً</span>
              </div>
              <div className="space-y-4">
                {card.profile.experiences.map((exp, i) => (
                  <div key={i} className="rounded-xl border border-white/10 bg-[#051814]/80 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">{exp.title}</h3>
                      <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] text-emerald-300">
                        {exp.period}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-emerald-400">{exp.org}</p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{exp.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-white">
                <GraduationCap className="h-4 w-4 text-emerald-400" />
                التعليم
              </h2>
              <div className="space-y-3">
                {card.profile.education.map((edu, i) => (
                  <div key={i} className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-white/10 bg-[#051814]/80 p-4">
                    <div>
                      <h3 className="text-sm font-bold text-white">{edu.title}</h3>
                      <p className="text-xs text-emerald-400">{edu.org}</p>
                      <p className="mt-1 text-xs text-slate-400">{edu.meta}</p>
                    </div>
                    <span className="text-xs text-emerald-300">{edu.period}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Projects */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-white">
                <FolderGit2 className="h-4 w-4 text-emerald-400" />
                المشاريع والابتكارات
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {card.profile.projects.map((p, i) => (
                  <div key={i} className="rounded-xl border border-white/10 bg-[#051814]/80 p-4">
                    <h3 className="text-sm font-bold text-white">{p.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{p.desc}</p>
                    <p className="mt-2.5 text-[11px] font-medium text-emerald-300">{p.stack}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Certificates */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-white">
                <Award className="h-4 w-4 text-emerald-400" />
                الشهادات
              </h2>
              <div className="space-y-2.5">
                {card.profile.certificates.map((c, i) => (
                  <div key={i} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#051814]/80 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{c.title}</p>
                      <p className="text-xs text-slate-400">{c.issuer}</p>
                    </div>
                    <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-mono text-emerald-300">{c.year}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Professional Interests (PDF p.37) */}
            {card.profile.interests && card.profile.interests.length > 0 && (
              <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
                <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-white">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  الاهتمامات المهنية
                </h2>
                <div className="flex flex-wrap gap-2">
                  {card.profile.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full border border-emerald-500/25 bg-[#051814]/80 px-3.5 py-1.5 text-xs font-semibold text-emerald-200"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Left Sidebar Column */}
          <div className="space-y-5">
            {/* Completion */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-emerald-400 bg-emerald-500/10 text-lg font-extrabold text-emerald-200">
                  {card.profile.completion}%
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">اكتمال الملف</h3>
                  <p className="mt-0.5 text-xs text-slate-400">كلما اكتمل ملفك زادت فرص ظهورك أمام الجهات.</p>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between text-emerald-300">
                  <span>✓ الملف التعريفي والخبرات</span>
                  <span>مكتمل</span>
                </div>
                <div className="flex items-center justify-between text-emerald-300">
                  <span>✓ الشهادات والمشاريع</span>
                  <span>مكتمل</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>○ صورة شخصية احترافية</span>
                  <span className="text-emerald-400">إضافة</span>
                </div>
              </div>
            </section>

            {/* Skills */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">المهارات</h3>
                <div className="flex gap-1 rounded-lg bg-[#051814] p-0.5 text-[11px]">
                  {(["all", "tech", "soft"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setSkillTab(tab)}
                      className={`rounded-md px-2 py-1 transition ${
                        skillTab === tab ? "bg-emerald-600 font-bold text-white" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {tab === "all" ? "الكل" : tab === "tech" ? "تقنية" : "شخصية"}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                {filteredSkills.map((s, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-[#051814]/80 px-3 py-2 text-xs">
                    <span className="font-medium text-slate-200">{s.name}</span>
                    <span className="text-emerald-400">{s.level}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Languages */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                <Languages className="h-4 w-4 text-emerald-400" />
                اللغات
              </h3>
              <div className="space-y-2 text-xs">
                {card.profile.languages.map((l, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg bg-[#051814]/80 px-3 py-2">
                    <span className="font-bold text-white">{l.name}</span>
                    <span className="text-slate-400">{l.level}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Privacy Controls */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <h3 className="mb-1 flex items-center gap-2 text-sm font-bold text-white">
                <Eye className="h-4 w-4 text-emerald-400" />
                من يرى سيرتي
              </h3>
              <p className="mb-3 text-[11px] text-slate-400">أنت تتحكم بما يظهر للجهات المستقبِلة.</p>
              <div className="space-y-3 text-xs">
                {([
                  { key: "show_phone", label: "رقم الجوال", desc: "يظهر للجهات المسجّلة فقط" },
                  { key: "show_email", label: "البريد الإلكتروني", desc: "يظهر عند التواصل" },
                  { key: "allow_pdf", label: "السماح بتنزيل PDF", desc: "للجهة التي اطلعت على ملفك" },
                ] as const).map((item) => (
                  <label key={item.key} className="flex cursor-pointer items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{item.label}</p>
                      <p className="text-[11px] text-slate-400">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTogglePrivacy(item.key)}
                      className={`relative h-5 w-10 shrink-0 rounded-full transition ${
                        card.privacy[item.key] ? "bg-emerald-500" : "bg-slate-600"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition ${
                          card.privacy[item.key] ? "left-0.5" : "right-0.5"
                        }`}
                      />
                    </button>
                  </label>
                ))}
              </div>
            </section>

            {/* Activity Log */}
            <section className="rounded-2xl border border-emerald-500/15 bg-[#08241D]/70 p-5">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                <Activity className="h-4 w-4 text-emerald-400" />
                نشاط سيرتي
              </h3>
              <div className="space-y-2.5 text-xs">
                {(() => {
                  const map = new Map<string, (typeof card.activity_log)[number] & { count: number }>()
                  for (const act of card.activity_log) {
                    const key = `${act.entity.trim()}|${act.action.trim()}`
                    const existing = map.get(key)
                    if (existing) existing.count += 1
                    else map.set(key, { ...act, count: 1 })
                  }
                  return Array.from(map.values()).slice(0, 5).map((act) => (
                    <div key={act.id} className="flex items-start justify-between gap-2 rounded-lg bg-[#051814]/80 p-3">
                      <div>
                        <p className="font-semibold text-white">
                          {act.entity}
                          {act.count > 1 && (
                            <span className="ms-1.5 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                              ×{act.count}
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-emerald-400">{act.action}</p>
                      </div>
                      <span className="shrink-0 text-[10px] text-slate-400">{act.time}</span>
                    </div>
                  ))
                })()}
              </div>
            </section>

            <Link
              to="/candidate/my-card"
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-3 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/20"
            >
              <ArrowRight className="h-4 w-4" />
              إدارة بطاقتي من وظائف فائدة
            </Link>
          </div>
        </div>
      </main>

      {/* Seerat Faeda Footer (PDF p.37) */}
      <footer className="mt-8 border-t border-emerald-500/20 bg-[#061D18]/90 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <FaedaBrandMark site="seerat" />
            <span>أحد مشاريع مجموعة فائدة · تحت إشراف حاضنة فائدة الرقمية</span>
          </div>
          <span className="font-mono text-emerald-300/80" dir="ltr">
            +966 55 974 2360 · faeda2022@outlook.com
          </span>
        </div>
      </footer>
    </div>
  )
}
