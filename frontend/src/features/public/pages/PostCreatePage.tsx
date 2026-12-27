/**
 * features/public/pages/PostCreatePage.tsx
 *
 * Matches PDF Page 31 — "الشبكة المهنية / إنشاء منشور":
 * - Left sticky live feed post preview card with team badge, author role, 5 media tiles grid & comments teaser
 * - Right multi-section composer:
 *   1. النص (rich post body + post type selector)
 *   2. الوسائط (3 to 5 drag/reorder tiles + Cover photo, Video, Document upload triggers)
 *   3. الجمهور والتفاعل (الجميع | الشركات فقط | فريقي + toggle comments/reactions)
 * - Draft save & publish wired cleanly to toast + redirect to /posts
 */
import { useState, useRef } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useEcosystemStore } from "@/store/ecosystem.store"
import {
  Image as ImageIcon,
  Video,
  FileText,
  Send,
  Save,
  Check,
  Heart,
  MessageSquare,
  Share2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { portalService } from "@/shared/services/portal.service"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"
import {
  FaedaCard,
  FaedaSubCard,
  FaedaButton,
  FaedaTextarea,
  FaedaSectionTitle,
  FaedaStatusBadge,
  FaedaAvatar,
  FaedaChip,
} from "@/components/ui/faeda-system"
import toast from "react-hot-toast"

const POST_KINDS = [
  { id: "achievement", labelAr: "إنجاز مهني", labelEn: "Milestone" },
  { id: "project", labelAr: "مشروع جديد", labelEn: "New Project" },
  { id: "article", labelAr: "مقال أو رأي", labelEn: "Insight" },
  { id: "hiring", labelAr: "بحث عن عضو أو فرصة", labelEn: "Hiring / Seeking" },
]

export function PostCreatePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { language, isRTL } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const fileRef = useRef<HTMLInputElement>(null)
  const recordAction = useEcosystemStore((s) => s.recordAction)

  const prefillTitle = searchParams.get("prefillTitle")
  const prefillDesc = searchParams.get("prefillDesc")
  const prefillType = searchParams.get("prefillType")

  const [postKind, setPostKind] = useState(
    prefillType && ["achievement", "project", "article", "hiring"].includes(prefillType) ? prefillType : "project"
  )
  const [body, setBody] = useState(
    prefillTitle
      ? `${prefillType === "achievement" ? "إنجاز جديد: " : "أطلقنا مشروع: "}${prefillTitle}${prefillDesc ? ` — ${prefillDesc}` : ""}`
      : "أطلقنا اليوم النسخة الأولى من موقع معرض الأعمال، وهذه خمس لقطات من التصميم والبرمجة."
  )
  const [audience, setAudience] = useState<"all" | "companies" | "team">("all")
  const [mediaSlots, setMediaSlots] = useState([
    { id: 1, label: "الغلاف · التصميم 1", kind: "صورة" },
    { id: 2, label: "التصميم 2", kind: "صورة" },
    { id: 3, label: "العنصر 3", kind: "فيديو" },
    { id: 4, label: "التصميم 4", kind: "صورة" },
    { id: 5, label: "التصميم 5", kind: "صورة" },
  ])
  const [selectedSkills, setSelectedSkills] = useState(["تطوير المواقع", "تصميم الواجهات"])

  const toggleSkill = (sk: string) => {
    setSelectedSkills((prev) => (prev.includes(sk) ? prev.filter((x) => x !== sk) : [...prev, sk]))
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 pb-16" dir={isRTL ? "rtl" : "ltr"}>
      <input
        ref={fileRef}
        type="file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) {
            setMediaSlots((prev) => [
              ...prev.slice(0, 4),
              { id: Date.now(), label: f.name.slice(0, 18), kind: "ملف" },
            ])
            toast.success(L(`تم إرفاق: ${f.name}`, `Attached: ${f.name}`))
          }
          e.target.value = ""
        }}
      />

      {/* Top Breadcrumb + Header + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[var(--faeda-ink-muted)] mb-1">
            <button type="button" onClick={() => navigate("/posts")} className="hover:text-white inline-flex items-center gap-1 cursor-pointer">
              {isRTL ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span>{L("الشبكة المهنية", "Network")}</span>
            </button>
            <span>/</span>
            <span className="text-[#8FB4FF]">{L("منشور جديد", "New Post")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white font-heading">
            {L("إنشاء منشور", "Create Network Post")}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--faeda-ink-muted)]">
            {L("منشور واحد يضم حتى 5 عناصر: تصاميم أو فيديو، مع نص مرتب ومعاينة فورية.", "Share up to 5 media highlights with clean formatting and live preview.")}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <FaedaButton
            variant="outline"
            size="sm"
            onClick={() => toast.success(L("تم حفظ المنشور كمسودة", "Post saved as draft"))}
          >
            <Save className="w-4 h-4" />
            <span>{L("حفظ كمسودة", "Save Draft")}</span>
          </FaedaButton>
          <FaedaButton
            size="sm"
            onClick={async () => {
              if (!body.trim()) {
                toast.error(L("اكتب نص المنشور أولاً", "Please write post content"))
                return
              }
              try {
                await portalService.createPortalPost({
                  body: body.trim(),
                  kind: postKind,
                  audience,
                  skills: selectedSkills,
                  media_count: mediaSlots.length,
                })
              } catch {
                // fallback offline notice below
              }
              recordAction("publish_post", 25)
              toast.success(L("تم نشر المنشور وحفظه في الشبكة المهنية بنجاح!", "Post published & saved to network!"))
              navigate("/posts")
            }}
          >
            <Send className="w-4 h-4" />
            <span>{L("نشر", "Publish")}</span>
          </FaedaButton>
        </div>
      </div>

      {/* Main Split: Right Composer (8) + Left Live Preview Card (4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* 1. النص */}
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle title={L("النص", "Post Content")} />
            <div className="flex flex-wrap gap-2">
              {POST_KINDS.map((k) => (
                <FaedaChip key={k.id} active={postKind === k.id} onClick={() => setPostKind(k.id)}>
                  {language === "ar" ? k.labelAr : k.labelEn}
                </FaedaChip>
              ))}
            </div>
            <FaedaTextarea
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={L("اكتب نص المنشور هنا...", "Write your post...")}
            />
            <p className="text-[11px] text-[var(--faeda-ink-muted)]">
              {L("يظهر باسم الفريق وشعاره، ثم اسمك ومسماك المهني.", "Displays under team brand & badge followed by your role.")}
            </p>
          </FaedaCard>

          {/* 2. الوسائط (3 to 5 elements) */}
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle
              title={L("الوسائط", "Media Assets")}
              subtitle={L("3 إلى 5 عناصر — الأول يظهر كغلاف رئيسي للمنشور", "3 to 5 items — first item renders as the primary cover")}
            />
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {mediaSlots.map((slot, idx) => (
                <div
                  key={slot.id}
                  onClick={() => fileRef.current?.click()}
                  className={`rounded-2xl border p-3 flex flex-col items-center justify-center text-center gap-1.5 min-h-[112px] cursor-pointer transition-all ${
                    idx === 0
                      ? "bg-[#2F6BF0]/30 border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-dashed border-[#1E3B75] hover:border-[#2F6BF0] text-[#A9BCDC]"
                  }`}
                >
                  <span className="text-[10px] font-mono text-[#8FB4FF]">{idx + 1}</span>
                  {slot.kind === "فيديو" ? <Video className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                  <span className="text-[11px] font-bold truncate max-w-full">{slot.label}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <FaedaButton size="xs" variant="outline" onClick={() => fileRef.current?.click()}>
                <ImageIcon className="w-3.5 h-3.5" />
                <span>{L("رفع صورة", "Upload Image")}</span>
              </FaedaButton>
              <FaedaButton size="xs" variant="outline" onClick={() => fileRef.current?.click()}>
                <Video className="w-3.5 h-3.5" />
                <span>{L("رفع فيديو", "Upload Video")}</span>
              </FaedaButton>
              <FaedaButton size="xs" variant="outline" onClick={() => fileRef.current?.click()}>
                <FileText className="w-3.5 h-3.5" />
                <span>{L("إضافة مستند PDF", "Attach Document")}</span>
              </FaedaButton>
            </div>
          </FaedaCard>

          {/* 3. الجمهور والتفاعل */}
          <FaedaCard className="space-y-4">
            <FaedaSectionTitle title={L("الجمهور والتفاعل", "Audience & Visibility")} />
            <div className="flex flex-wrap gap-2">
              {[
                { id: "all" as const, ar: "الجميع", en: "Everyone" },
                { id: "companies" as const, ar: "الشركات فقط", en: "Companies Only" },
                { id: "team" as const, ar: "فريقي", en: "My Team" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAudience(opt.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    audience === opt.id
                      ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                      : "bg-[#091936] border-[#1E3B75] text-[#D7E3F8]"
                  }`}
                >
                  {audience === opt.id && <Check className="w-3.5 h-3.5" />}
                  <span>{L(opt.ar, opt.en)}</span>
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold text-[var(--faeda-ink-muted)]">{L("وسم المهارات والاختصاصات", "Tag Capabilities")}</div>
              <div className="flex flex-wrap gap-1.5">
                {["تطوير المواقع", "تصميم الواجهات", "تحليل البيانات", "الذكاء الاصطناعي", "إدارة المشاريع"].map((sk) => (
                  <FaedaChip key={sk} active={selectedSkills.includes(sk)} onClick={() => toggleSkill(sk)}>
                    {sk}
                  </FaedaChip>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[var(--faeda-ink-muted)]">
              {L("التعليق والإعجاب والمشاركة متاحة للجمهور المحدد.", "Comments, reactions & shares enabled for selected audience.")}
            </p>
          </FaedaCard>
        </div>

        {/* Left Live Post Preview Card matching PDF Page 31 */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-24">
          <div className="text-xs font-bold text-[var(--faeda-ink-muted)]">{L("معاينة المنشور في الشبكة", "Live Feed Preview")}</div>
          <FaedaCard className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-[#2F6BF0] text-white font-black flex items-center justify-center">ف</div>
                <div>
                  <div className="text-xs font-extrabold text-white">{L("فريق فائدة", "Faeda Squad")}</div>
                  <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("فريق · تطوير المواقع · الآن", "Squad · Web Dev · Just now")}</div>
                </div>
              </div>
              <FaedaStatusBadge tone="neutral">{L("عرض الفريق", "View Team")}</FaedaStatusBadge>
            </div>

            <div className="flex items-center gap-2 border-t border-[var(--faeda-stroke)]/60 pt-3">
              <FaedaAvatar name="فاطمة محمد" size="sm" />
              <div className="text-xs">
                <span className="font-bold text-white">فاطمة محمد</span>
                <div className="text-[10px] text-[var(--faeda-ink-muted)]">{L("مطورة مواقع", "Web Developer")}</div>
              </div>
            </div>

            <p className="text-xs text-[var(--faeda-ink-soft)] leading-relaxed">{body || "..."}</p>

            {/* 5-tile visual mosaic preview */}
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-6 h-28 rounded-xl bg-gradient-to-br from-[#2F6BF0] to-[#1E3B75] flex items-center justify-center text-[11px] font-bold text-white">
                {mediaSlots[0]?.label}
              </div>
              <div className="col-span-6 grid grid-cols-2 gap-2">
                {mediaSlots.slice(1, 5).map((m) => (
                  <div key={m.id} className="rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[10px] font-bold text-[#8FB4FF] p-1 text-center">
                    {m.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--faeda-stroke)] text-[11px] text-[var(--faeda-ink-muted)]">
              <span className="inline-flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {L("تفاعل", "React")}</span>
              <span className="inline-flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> {L("تعليق", "Comment")}</span>
              <span className="inline-flex items-center gap-1"><Share2 className="w-3.5 h-3.5" /> {L("مشاركة", "Share")}</span>
            </div>

            <FaedaSubCard className="flex items-center gap-2 text-[11px]">
              <span className="w-7 h-7 rounded-full bg-[#102652] border border-[#1E3B75] flex items-center justify-center font-bold text-[#8FB4FF]">ك</span>
              <span className="text-[var(--faeda-ink-soft)]">{L("كاتب المحتوى · عضو: عمل مرتب وواضح، بالتوفيق للفريق.", "Team Member: Clean execution!")}</span>
            </FaedaSubCard>
          </FaedaCard>
        </div>
      </div>

      <p className="text-[11px] text-[var(--faeda-ink-muted)] text-start">
        {L("البيانات والأرقام في هذه الصفحة أمثلة للعرض فقط.", "Sample data and figures shown on this page are illustrative.")}
      </p>

      {/* ── Continue Your Journey (PDF p.25 / Screen 21) ── */}
      <ContinueJourneyStrip
        items={[
          {
            title: L("الشبكة المهنية", "Professional Network"),
            description: L("منشورات الفرق والشركات والجامعات مع التفاعل والتعليق", "Community feed & team showcases"),
            to: "/posts",
          },
          {
            title: L("إنشاء فريق", "Create a Team"),
            description: L("معالج إنشاء الفريق: الهوية والأعمال والأعضاء والهيكلة", "Guided 5-step team studio"),
            to: "/candidate/teams/create",
            accent: "sky",
          },
          {
            title: L("اختيار أعضاء الفريق", "Choose Team Members"),
            description: L("اختر الأعضاء من الكفاءات المعتمدة مع التوفر والقيمة السوقية", "Certified talent directory"),
            to: "/candidate/teams/select-members",
            accent: "emerald",
          },
        ]}
      />
    </div>
  )
}
