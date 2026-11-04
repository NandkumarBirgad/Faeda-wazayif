import React, { useState } from "react"
import { Sparkles, TrendingUp, Award, CheckCircle2, MessageCircle } from "lucide-react"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import toast from "react-hot-toast"

interface PostSidebarProps {
  onSearchTopic?: (topic: string) => void
}

export const PostSidebar: React.FC<PostSidebarProps> = ({ onSearchTopic }) => {
  const { tl, language } = useTrilingual()
  const [newsletterEmail, setNewsletterEmail] = useState("")
  const [isSubscribed, setIsSubscribed] = useState(false)

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsletterEmail || !newsletterEmail.includes("@")) return
    setIsSubscribed(true)
    toast.success(
      language === "ar"
        ? "شكراً لاشتراكك! ستصلك أحدث المقالات والفرص أسبوعياً."
        : "Thank you for subscribing to Faeda Digest!"
    )
    setNewsletterEmail("")
  }

  const trendingTopics = [
    { tag: "التدريب_التعاوني_400_ساعة", count: "3.4k", desc: "جامعة الملك فيصل وأرامكو" },
    { tag: "الذكاء_الاصطناعي_السعودي", count: "8.1k", desc: "مشاريع التخرج والوظائف" },
    { tag: "رؤية_2030_والكفاءات", count: "12.6k", desc: "مبادرات التوطين القيادي" },
    { tag: "أمن_المعلومات_NCA", count: "4.8k", desc: "شهادات OSCP والامتثال" },
    { tag: "مهندسو_السحابة_DevOps", count: "2.9k", desc: "وظائف الحوسبة والمنصات" },
  ]

  const suggestedConnections = [
    {
      name: "د. خالد بن إبراهيم السليمان",
      role: "المشرف الأكاديمي للتدريب التعاوني • جامعة الملك فيصل",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      chatId: 5,
    },
    {
      name: "أرامكو الرقمية (Aramco Digital)",
      role: "شريك توظيف وتدريب تعاوني وطني",
      avatar: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      chatId: 1,
    },
    {
      name: "ريناد الدوسري",
      role: "مهندسة أمن سيبراني معتمدة (OSCP) • باحثة مستقلة",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
      chatId: 4,
    },
  ]

  return (
    <div className="lg:col-span-4 space-y-6 text-start">
      {/* 1. FAEDA IDENTITY & IMPACT CARD */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0c1c2e] via-[#091524] to-[#07111c] border border-emerald-500/30 shadow-2xl space-y-3.5 relative overflow-hidden">
        <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>{tl("هوية فائدة والأثر الحقيقي", "Faeda Identity & Impact", "फ़ायदा पहचान")}</span>
        </div>
        <h3 className="text-base font-black text-white font-heading leading-snug">
          {tl(
            "لسنا مجرد شبكة مهنية، بل منظومة أثر تربط الطالب والمشرف وسوق العمل.",
            "Not just another social network: A certified career impact ecosystem.",
            "हम सिर्फ एक नेटवर्क नहीं बल्कि प्रभावकारी इकोसिस्टम हैं।"
          )}
        </h3>
        <p className="text-xs text-slate-300 leading-relaxed">
          {tl(
            "ما يميز فائدة هو التوثيق الميداني المعتمد: ساعات التدريب التعاوني (400 ساعة)، الإشراف المباشر من دكاترة الجامعات، وحساب القيمة السوقية الحقيقية لكل كفاءة.",
            "Faeda stands apart through verified graduation training hours (400h), direct faculty supervision, and market valuation.",
            "फ़ायदा वास्तविक 400 घंटे के प्रशिक्षण और विश्वविद्यालय पर्यवेक्षण द्वारा संचालित है।"
          )}
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1 text-center">
          <div className="p-3 rounded-2xl bg-black/45 border border-white/5">
            <div className="text-lg font-black text-emerald-400 font-mono">400h</div>
            <span className="text-[10px] text-slate-400">{tl("تدريب معتمد", "Co-op Credit", "प्रशिक्षण")}</span>
          </div>
          <div className="p-3 rounded-2xl bg-black/45 border border-white/5">
            <div className="text-lg font-black text-secondary font-mono">100%</div>
            <span className="text-[10px] text-slate-400">{tl("إشراف أكاديمي", "Faculty Led", "पर्यवेक्षित")}</span>
          </div>
        </div>
      </div>

      {/* 2. TRENDING CAREER TOPICS IN SAUDI ARABIA */}
      <GlassCard className="p-6 bg-[#0b1524]/90 border-white/10 rounded-3xl space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>{tl("الأكثر تداولاً في سوق العمل", "Trending Career Topics", "ट्रेंडिंग विषय")}</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/25">
            {tl("السعودية 🇸🇦", "Saudi Market 🇸🇦", "सऊदी 🇸🇦")}
          </span>
        </div>

        <div className="space-y-2.5">
          {trendingTopics.map((item, idx) => (
            <div
              key={idx}
              onClick={() => onSearchTopic?.(item.tag)}
              className="p-3 rounded-2xl bg-white/5 hover:bg-white/10 cursor-pointer transition-colors flex items-center justify-between group"
            >
              <div>
                <span className="text-xs font-bold text-white group-hover:text-emerald-400 block font-mono transition-colors">
                  #{item.tag}
                </span>
                <span className="text-[10px] text-muted-foreground block mt-0.5">{item.desc}</span>
              </div>
              <span className="text-xs font-mono font-bold text-secondary">{item.count}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 3. SUGGESTED CONNECTIONS */}
      <GlassCard className="p-6 bg-[#0b1524]/90 border-white/10 rounded-3xl space-y-4 shadow-xl">
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <Award className="w-4 h-4 text-secondary" />
          <span>{tl("نخب مقترحة للمتابعة والتواصل", "Suggested Connections", "सुझाए गए संपर्क")}</span>
        </div>

        <div className="space-y-3">
          {suggestedConnections.map((author, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
            >
              <img
                src={author.avatar}
                alt={author.name}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500/30"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-white truncate block">{author.name}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </div>
                <span className="text-[10px] text-muted-foreground block truncate">{author.role}</span>
              </div>

              <Link
                to={`/chat?conversationId=${author.chatId}`}
                className="p-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 transition-all shrink-0"
                title={tl("مراسلة في الشات", "Open Chat", "चैट खोलें")}
              >
                <MessageCircle className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 4. NEWSLETTER & FAEDA DIGEST */}
      <GlassCard className="p-6 bg-[#0b1524]/90 border-white/10 rounded-3xl space-y-3">
        <h4 className="text-sm font-bold text-white">
          {tl("نشرة فائدة المهنية والأكاديمية", "Faeda Professional Digest", "फ़ायदा न्यूज़लेटर")}
        </h4>
        <p className="text-xs text-muted-foreground leading-relaxed">
          {tl(
            "احصل على ملخص أسبوعي بأهم أبحاث الجامعات، شواغر التدريب التعاوني، ومواعيد الزيارات الميدانية.",
            "Receive weekly breakdowns of verified 400h co-op placements, university directives, and hiring drives.",
            "सत्यापित प्रशिक्षण अवसरों और विश्वविद्यालय समाचारों का साप्ताहिक सारांश प्राप्त करें।"
          )}
        </p>

        {isSubscribed ? (
          <div className="p-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{tl("أنت مشترك الآن بنجاح!", "Subscribed successfully!", "सफलतापूर्वक सदस्यता ली गई!")}</span>
          </div>
        ) : (
          <form onSubmit={handleNewsletterSubmit} className="space-y-2 pt-1">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/45 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500"
            />
            <Button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white text-xs font-bold py-2.5 shadow-md shadow-emerald-500/25 transition-all"
            >
              {tl("اشتراك مجاني", "Subscribe for Free", "मुफ़्त सदस्यता लें")}
            </Button>
          </form>
        )}
      </GlassCard>
    </div>
  )
}
