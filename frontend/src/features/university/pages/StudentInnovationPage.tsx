import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { Lightbulb, Upload, CheckCircle2, Sparkles } from "lucide-react"
import { portalService } from "@/shared/services/portal.service"
import { useAuthStore } from "@/store/auth.store"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface Innovation {
  id: string
  title: string
  domain: string
  problem: string
  solution: string
  impact: string
  beneficiaries: string
  stage: "submitted" | "dept_head" | "vice_dean" | "university"
  stage_label: string
}

export function StudentInnovationPage() {
  const { tl, isRTL } = useTrilingual()
  const { user } = useAuthStore()
  const isUniversityRole = user?.role === "university"

  const DOMAINS = [
    { key: "الصحة", label: tl("الصحة", "Health", "स्वास्थ्य") },
    { key: "التعليم", label: tl("التعليم", "Education", "शिक्षा") },
    { key: "البيئة", label: tl("البيئة", "Environment", "पर्यावरण") },
    { key: "التمكين", label: tl("التمكين", "Empowerment", "सशक्तिकरण") },
    { key: "الاقتصاد", label: tl("الاقتصاد", "Economy", "अर्थव्यवस्था") },
    { key: "التقنية", label: tl("التقنية", "Technology", "प्रौद्योगिकी") },
  ]
  const STAGES = [
    { key: "submitted", label: tl("رفع", "Submitted", "जमा") },
    { key: "dept_head", label: tl("رئيس القسم", "Dept. Head", "विभागाध्यक्ष") },
    { key: "vice_dean", label: tl("وكيل الكلية", "Vice Dean", "उपाध्यक्ष") },
    { key: "university", label: tl("الجامعة", "University", "विश्वविद्यालय") },
  ] as const

  const [items, setItems] = useState<Innovation[]>([])
  const [title, setTitle] = useState("")
  const [domain, setDomain] = useState("الصحة")
  const [problem, setProblem] = useState("")
  const [solution, setSolution] = useState("")
  const [impact, setImpact] = useState("")
  const [beneficiaries, setBeneficiaries] = useState("")
  const [hasFile, setHasFile] = useState(true)
  const [notice, setNotice] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    portalService.getInnovations().then(setItems).catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setBusy(true)
    try {
      const res = await portalService.createInnovation({ title, domain, problem, solution, impact, beneficiaries })
      if (res?.innovations) setItems(res.innovations)
      setTitle("")
      setProblem("")
      setSolution("")
      setImpact("")
      setBeneficiaries("")
      setNotice(
        tl(
          "تم رفع الابتكار بنجاح وأُرسل إلى رئيس القسم للمراجعة!",
          "Innovation submitted and sent to the Department Head for review!",
          "नवाचार जमा हो गया और विभागाध्यक्ष को समीक्षा के लिए भेजा गया!"
        )
      )
      setTimeout(() => setNotice(""), 3500)
    } finally {
      setBusy(false)
    }
  }

  const stageIndex = (stage: string) => STAGES.findIndex((s) => s.key === stage)
  const domainLabel = (d: string) => DOMAINS.find((x) => x.key === d)?.label || d

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className="mx-auto max-w-7xl space-y-6 pb-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">{tl("ابتكاري", "My Innovation", "मेरा नवाचार")}</h1>
          <p className="mt-1 text-sm text-slate-400">
            {tl(
              "ارفع ابتكارك، وشاهد كيف يراه الآخرون: المشكلة والحل وكيف يساهم، وتابع مساره حتى الجامعة.",
              "Submit your innovation, preview how others see problem/solution/impact, and track its approval path.",
              "अपना नवाचार जमा करें, समस्या/समाधान का लाइव पूर्वावलोकन देखें और अनुमोदन प्रगति ट्रैक करें।"
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/universities-directory" className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-white/10">
            {tl("دليل الجامعات", "Universities", "विश्वविद्यालय निर्देशिका")}
          </Link>
          <Link to="/candidate/experience" className="rounded-xl bg-[#2F6BF0] px-4 py-2 text-xs font-bold text-white hover:bg-blue-500">
            {tl("خبراتي ومشاريعي", "My Experience", "मेरा अनुभव")}
          </Link>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-200">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-6 lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">1</span>
            <div>
              <h2 className="text-base font-bold text-white">{tl("ارفع ابتكارك", "Submit Your Innovation", "अपना नवाचार जमा करें")}</h2>
              <p className="text-xs text-slate-400">
                {tl(
                  "يراه رئيس القسم ثم وكيل الكلية ثم الجامعة، ويظهر للشركات بعد الاعتماد.",
                  "Reviewed by Dept. Head, Vice Dean, and University, then visible to employers.",
                  "विभागाध्यक्ष, उपाध्यक्ष और विश्वविद्यालय द्वारा समीक्षित होकर कंपनियों को दिखेगा।"
                )}
              </p>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">{tl("اسم الابتكار", "Innovation Title", "नवाचार का नाम")}</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={tl("اسم واضح ومختصر", "Clear and concise title", "स्पष्ट और संक्षिप्त शीर्षक")}
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-300">{tl("المجال", "Field", "क्षेत्र")}</label>
            <div className="flex flex-wrap gap-2">
              {DOMAINS.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setDomain(d.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    domain === d.key ? "bg-[#2F6BF0] text-white" : "border border-white/10 bg-[#061329] text-slate-300 hover:border-blue-400/50"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">{tl("المشكلة التي يحلها", "Problem Solved", "समस्या")}</label>
            <textarea
              rows={2}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              placeholder={tl("من يعاني منها؟ وما حجمها؟", "Who faces this problem and how big is it?", "यह समस्या किसे और कितनी प्रभावित करती है?")}
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">{tl("الحل الذي تقدمه", "Proposed Solution", "प्रस्तावित समाधान")}</label>
            <textarea
              rows={2}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              placeholder={tl("كيف يعمل ابتكارك؟", "How does your innovation work?", "आपका नवाचार कैसे काम करता है?")}
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">{tl("كيف يساهم الحل", "Expected Impact", "अपेक्षित प्रभाव")}</label>
            <textarea
              rows={2}
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              placeholder={tl("ما الأثر الذي يحققه للمستفيدين والمجتمع؟", "What impact does it create?", "इसका समाज और लाभार्थियों पर क्या प्रभाव है?")}
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-300">{tl("المستفيدون", "Beneficiaries", "लाभार्थी")}</label>
            <input
              type="text"
              value={beneficiaries}
              onChange={(e) => setBeneficiaries(e.target.value)}
              placeholder={tl("مثال: مرضى العيادات", "Example: clinic patients", "उदाहरण: क्लिनिक के मरीज़")}
              className="w-full rounded-xl border border-white/15 bg-[#061329] px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={hasFile} onChange={(e) => setHasFile(e.target.checked)} className="accent-blue-500" />
            <Upload className="h-3.5 w-3.5 text-blue-400" />
            {tl("إرفاق ملف العرض أو النموذج الأولي", "Attach pitch deck or prototype file", "प्रेज़ेंटेशन या प्रोटोटाइप संलग्न करें")}
          </label>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2F6BF0] py-3 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-60 cursor-pointer"
          >
            <Lightbulb className="h-4 w-4" />
            {busy ? tl("جاري الرفع...", "Submitting...", "जमा हो रहा है...") : tl("رفع الابتكار", "Submit Innovation", "नवाचार जमा करें")}
          </button>
        </form>

        <div className="space-y-5 lg:col-span-6">
          <section className="rounded-2xl border border-blue-500/30 bg-[#0A1D3D]/80 p-6">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-400" />
                <h2 className="text-base font-bold text-white">{tl("معاينة: كما يراه الآخرون", "Live Preview", "लाइव पूर्वावलोकन")}</h2>
              </div>
              <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-bold text-blue-300">{domainLabel(domain)}</span>
            </div>
            <p className="mb-4 text-xs text-slate-400">{tl("تتحدّث المعاينة مباشرة أثناء كتابتك.", "Preview updates live as you type.", "टाइप करते ही पूर्वावलोकन अपडेट होता है।")}</p>

            <div className="rounded-xl border border-white/10 bg-[#061329]/90 p-5">
              <p className="text-xs text-slate-400">{tl("المبتكر · كلية الحاسب والمعلومات", "Innovator · College of Computing", "नवाचारी · कंप्यूटर कॉलेज")}</p>
              <h3 className="mt-1 text-lg font-extrabold text-white">{title || tl("اسم ابتكارك", "Your innovation title", "आपके नवाचार का नाम")}</h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-[#0A1D3D]/70 p-3">
                  <p className="text-[11px] font-bold text-blue-300">{tl("المشكلة", "Problem", "समस्या")}</p>
                  <p className="mt-1 text-xs text-slate-300">{problem || tl("ستظهر هنا المشكلة التي يحلها ابتكارك.", "Your problem statement will appear here.", "आपकी समस्या यहाँ दिखेगी।")}</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-[#0A1D3D]/70 p-3">
                  <p className="text-[11px] font-bold text-emerald-300">{tl("الحل", "Solution", "समाधान")}</p>
                  <p className="mt-1 text-xs text-slate-300">{solution || tl("سيظهر هنا الحل الذي تقدمه.", "Your solution will appear here.", "आपका समाधान यहाँ दिखेगा।")}</p>
                </div>
              </div>
              <div className="mt-3 rounded-lg border border-white/10 bg-[#0A1D3D]/70 p-3">
                <p className="text-[11px] font-bold text-sky-300">{tl("كيف يساهم الحل", "Impact", "प्रभाव")}</p>
                <p className="mt-1 text-xs text-slate-300">{impact || tl("سيظهر هنا كيف يساهم الحل في المجتمع.", "Impact details will appear here.", "प्रभाव विवरण यहाँ दिखेगा।")}</p>
                <p className="mt-2 text-[11px] text-slate-400">{tl("المستفيدون:", "Beneficiaries:", "लाभार्थी:")} {beneficiaries || "—"}</p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#0A1D3D]/80 p-6">
            <h2 className="mb-4 text-base font-bold text-white">{tl("ابتكاراتي ومسارها", "My Innovations & Status", "मेरे नवाचार और स्थिति")}</h2>
            <div className="space-y-4">
              {items
                .filter((inn, idx, arr) => {
                  const sig = `${(inn.title || "").trim().toLowerCase()}|${inn.domain}|${inn.stage}`
                  return arr.findIndex((x) => `${(x.title || "").trim().toLowerCase()}|${x.domain}|${x.stage}` === sig) === idx
                })
                .map((inn) => {
                  const idx = stageIndex(inn.stage)
                  return (
                    <div key={inn.id} className="rounded-xl border border-white/10 bg-[#061329]/80 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-white">{inn.title}</p>
                          <p className="text-[11px] text-blue-300">{inn.stage_label} · {domainLabel(inn.domain)}</p>
                        </div>
                        <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                          {inn.stage_label}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-4 gap-2">
                        {STAGES.map((st, sIdx) => (
                          <div
                            key={st.key}
                            className={`rounded-lg px-2 py-1 text-center text-[10px] font-bold ${
                              sIdx <= idx ? "bg-[#2F6BF0]/30 text-blue-200 border border-blue-400/40" : "bg-white/5 text-slate-500"
                            }`}
                          >
                            {st.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
            </div>
          </section>
        </div>
      </div>

      <ContinueJourneyStrip
        items={
          isUniversityRole
            ? [
                { title: tl("أبحاثي العلمية", "Faculty Research", "शोध पत्र"), description: tl("رفع الأبحاث العلمية ومتابعة التحكيم والنشر.", "Submit and track faculty research.", "शोध पत्र जमा और ट्रैक करें।"), to: "/university/research", accent: "cobalt" },
                { title: tl("وكيل الكلية", "Vice Dean", "उपाध्यक्ष"), description: tl("بيانات الكلية ومراجعة مخرجات الأقسام.", "College outputs review.", "कॉलेज आउटपुट समीक्षा।"), to: "/university/vice-dean", accent: "sky" },
                { title: tl("دليل الجامعات", "Universities Directory", "विश्वविद्यालय निर्देशिका"), description: tl("استعراض الجامعات والكليات والمشاريع المعتمدة.", "Browse accredited universities.", "मान्यता प्राप्त विश्वविद्यालय देखें।"), to: "/universities-directory", accent: "emerald" },
              ]
            : [
                { title: tl("تدريبي التعاوني", "My Co-op Training", "मेरा को-ऑप प्रशिक्षण"), description: tl("متابعة ساعات التدريب والتقارير الأسبوعية.", "Track training hours & weekly reports.", "प्रशिक्षण घंटे और रिपोर्ट ट्रैक करें।"), to: "/candidate/coop-training", accent: "cobalt" },
                { title: tl("تقاريري", "My Reports", "मेरी रिपोर्ट"), description: tl("عرض تقارير الأداء والتقدم المهني.", "View performance reports.", "प्रदर्शन रिपोर्ट देखें।"), to: "/candidate/reports", accent: "sky" },
                { title: tl("بطاقتي (سيرة فائدة)", "My Smart Card", "मेरा स्मार्ट कार्ड"), description: tl("أرفق سيرتك وابتكاراتك ببطاقتك الذكية.", "Attach your CV to your NFC card.", "अपने कार्ड से CV लिंक करें।"), to: "/candidate/my-card", accent: "emerald" },
              ]
        }
      />
    </div>
  )
}
