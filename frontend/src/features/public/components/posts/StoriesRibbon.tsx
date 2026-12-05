import React, { useState } from "react"
import { Plus, Sparkles, Building2, GraduationCap, Users } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { StoryItem } from "../../types/posts.types"
import { StoryViewerModal } from "./StoryViewerModal"
import toast from "react-hot-toast"

const DEFAULT_STORIES: StoryItem[] = [
  {
    id: "story-creative-zaid",
    authorName: "الفريق الإبداعي • Creative Squad",
    authorRole: "زيد التميمي (UI/UX Designer)",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
    accountType: "team",
    isVerified: true,
    hasUnseen: true,
    contributor: {
      name: "زيد التميمي",
      role: "مصمم واجهات المستخدم (UI/UX)",
      department: "الفريق الإبداعي (Creative Squad)",
      field: "تصميم النظم التفاعلية وتجربة المستخدم",
      contributionSummary:
        "إطلاق وتطوير نظام التصميم الموحد لمنصة فائدة مع أكثر من 30 مكون تفاعلي حديث وخطوط عربية متقدمة.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      skills: ["Figma", "Design Systems", "UI/UX", "Micro-interactions", "Vision 2030"],
    },
    slides: [
      {
        id: "zaid-s1",
        mediaUrl: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "🎨 نظام التصميم الموحد الجديد: ألوان عصرية وخطوط الإسكندرية وريديكس برو لإثراء تجربة المستخدم.",
        ctaText: "استعراض ملف الفريق الإبداعي",
      },
      {
        id: "zaid-s2",
        mediaUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "✨ لوحات تحكم تفاعلية مع تجربة عميل غير جافة ومؤشرات أداء حية للشركات والجامعات.",
        ctaText: "مشاهدة مشاريع زيد التميمي",
      },
      {
        id: "zaid-s3",
        mediaUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "🚀 من الفكرة إلى الواقع: تحويل تجربة المنصة لتلائم معايير التطبيقات الرقمية الرائدة.",
        ctaText: "تواصل مع الفريق الإبداعي",
      },
    ],
  },
  {
    id: "story-aramco",
    authorName: "أرامكو الرقمية",
    authorRole: "Saudi Aramco Digital",
    authorAvatar: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
    accountType: "company",
    isVerified: true,
    hasUnseen: true,
    slides: [
      {
        id: "aramco-s1",
        mediaUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "⚡ تحدي تسريع الذكاء الاصطناعي وشبكات الطاقة الذكية: جوائز تصل إلى 85,000 ر.س!",
        ctaText: "الانضمام للتحدي المؤسسي",
      },
      {
        id: "aramco-s2",
        mediaUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "🏢 فتح باب التقديم لبرنامج التدريب التعاوني المعتمد لدفعة خريف 2026 في الظهران والرياض.",
        ctaText: "التقديم الفوري على التدريب",
      },
    ],
  },
  {
    id: "story-ksu",
    authorName: "جامعة الملك فيصل",
    authorRole: "عمادة البحث والابتكار",
    authorAvatar: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=150&h=150&fit=crop",
    accountType: "university",
    isVerified: true,
    hasUnseen: true,
    slides: [
      {
        id: "ksu-s1",
        mediaUrl: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "🏛️ انطلاق معرض مشاريع التخرج التقنية وبراءات الاختراع بحضور كبرى الشركات الوطنية.",
        ctaText: "استعراض الأبحاث وبراءات الاختراع",
      },
      {
        id: "ksu-s2",
        mediaUrl: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "🎓 توثيق أكثر من 400 ساعة تدريبية معتمدة لطلاب الحاسب في كبرى بيئات العمل بالمملكة.",
        ctaText: "متابعة سجل التدريب التعاوني",
      },
    ],
  },
  {
    id: "story-monshaat",
    authorName: "منشآت • Monsha'at",
    authorRole: "حاضنة الابتكار الرقمي",
    authorAvatar: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&h=150&fit=crop",
    accountType: "company",
    isVerified: true,
    hasUnseen: true,
    slides: [
      {
        id: "monshaat-s1",
        mediaUrl: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "💡 دعم وتمويل الفرق الريادية ومشاريع التخرج الممتازة لتحويلها إلى منشآت تقنية مسجلة.",
        ctaText: "التقديم على حاضنة المنشآت",
      },
    ],
  },
  {
    id: "story-elm",
    authorName: "شركة عِلم • Elm",
    authorRole: "شريك التحول الرقمي",
    authorAvatar: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=150&h=150&fit=crop",
    accountType: "company",
    isVerified: true,
    hasUnseen: false,
    slides: [
      {
        id: "elm-s1",
        mediaUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "🚀 احتفاء بتخريج دفعة باحثي الذكاء الاصطناعي وتثبيت التوظيف الكامل للمتدربين المتميزين.",
        ctaText: "استعراض بيئة العمل وفرص عِلم",
      },
    ],
  },
  {
    id: "story-omar",
    authorName: "عمر المنصور",
    authorRole: "طالب متدرب تعاوني (310/400h)",
    authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
    accountType: "candidate",
    isVerified: true,
    hasUnseen: false,
    slides: [
      {
        id: "omar-s1",
        mediaUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&h=800&fit=crop",
        mediaType: "image",
        duration: 5,
        caption: "👨‍💻 إنجاز المرحلة الثانية من مشروع أنظمة الطاقة السحابية بنجاح واعتمادها من المشرفين.",
        ctaText: "عرض السيرة الذاتية لـ عمر",
      },
    ],
  },
]

interface StoriesRibbonProps {
  onOpenProfile?: (story: StoryItem) => void
}

export const StoriesRibbon: React.FC<StoriesRibbonProps> = ({ onOpenProfile }) => {
  const { tl } = useTrilingual()
  const [stories] = useState<StoryItem[]>(DEFAULT_STORIES)
  const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null)

  const handleOpenStory = (index: number) => {
    setSelectedStoryIndex(index)
  }

  const handleCreateStory = () => {
    toast.success(
      tl(
        "خاصية نشر قصة جديدة متاحة للمؤسسات والفرق المعتمدة. جاري فتح المحرر قريباً!",
        "Story publishing feature is available for verified accounts.",
        "कहानी प्रकाशित करने की सुविधा उपलब्ध है!"
      )
    )
  }

  return (
    <>
      <div className="relative rounded-3xl bg-[#0a1424]/90 border border-white/10 p-4 sm:p-5 backdrop-blur-2xl shadow-xl overflow-hidden text-start">
        {/* Subtle glow behind ribbon */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-secondary to-indigo-500 opacity-80" />

        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs sm:text-sm font-black text-white font-heading">
              {tl("قصص المنظومة المهنية والجامعات", "Ecosystem & University Stories", "सिस्टम कहानियां")}
            </span>
          </div>

          <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
            {tl("تحديثات تفاعلية حية (24 ساعة)", "Live Interactive Updates (24h)", "लाइव अपडेट")}
          </span>
        </div>

        {/* Horizontal Story Avatars Row */}
        <div className="flex items-center gap-3.5 sm:gap-4 overflow-x-auto scrollbar-none py-1 px-1">
          {/* Post Your Story CTA Circle */}
          <button
            type="button"
            onClick={handleCreateStory}
            className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
          >
            <div className="relative w-15 h-15 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-white/30 hover:border-emerald-400 bg-white/5 flex items-center justify-center transition-all group-hover:scale-105 shadow-md">
              <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Plus className="w-4 h-4" />
              </div>
            </div>
            <span className="text-[11px] font-bold text-slate-300 group-hover:text-white transition-colors truncate max-w-[70px]">
              {tl("قصتك", "Your Story", "आपकी कहानी")}
            </span>
          </button>

          {/* Stories List */}
          {stories.map((story, idx) => (
            <button
              key={story.id}
              type="button"
              onClick={() => handleOpenStory(idx)}
              className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
            >
              {/* Glowing animated gradient ring around avatar */}
              <div
                className={`relative p-0.5 rounded-full transition-all group-hover:scale-105 shadow-md ${
                  story.hasUnseen
                    ? "bg-gradient-to-tr from-emerald-400 via-teal-400 to-amber-400 shadow-emerald-500/20"
                    : "bg-slate-700/80"
                }`}
              >
                <div className="p-0.5 rounded-full bg-[#0a1424]">
                  <img
                    src={story.authorAvatar}
                    alt={story.authorName}
                    className="w-14 h-14 sm:w-15 sm:h-15 rounded-full object-cover"
                  />
                </div>

                {/* Badge indicator on bottom right */}
                <div className="absolute bottom-0 end-0 p-1 rounded-full bg-black/90 border border-white/20 shadow-md">
                  {story.accountType === "university" ? (
                    <GraduationCap className="w-2.5 h-2.5 text-emerald-400" />
                  ) : story.accountType === "company" ? (
                    <Building2 className="w-2.5 h-2.5 text-secondary" />
                  ) : (
                    <Users className="w-2.5 h-2.5 text-amber-400" />
                  )}
                </div>
              </div>

              {/* Author Label */}
              <span className="text-[11px] font-bold text-slate-200 group-hover:text-emerald-300 transition-colors truncate max-w-[82px] text-center">
                {story.authorName.split("•")[0].trim()}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Fullscreen Story Viewer Modal */}
      {selectedStoryIndex !== null && (
        <StoryViewerModal
          stories={stories}
          initialStoryIndex={selectedStoryIndex}
          onClose={() => setSelectedStoryIndex(null)}
          onOpenProfile={(story) => {
            setSelectedStoryIndex(null)
            if (onOpenProfile) onOpenProfile(story)
          }}
        />
      )}
    </>
  )
}
