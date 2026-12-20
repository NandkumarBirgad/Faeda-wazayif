/**
 * features/public/services/posts.service.ts
 *
 * Client HTTP service for Career Articles, Research, and Insights feed.
 * Includes complete fallback mock dataset segmented by Account Types
 * (University, Company, Candidate) and specific Post Types for resilient browsing.
 */
import { apiClient } from "@/lib/api-client"
import { API_CONFIG } from "@/config/api"
import type {
  PostsResponse,
  PostDetailResponse,
  PostArticle,
  CreatePostDTO,
  PostComment,
  AccountType,
  NotificationItem,
  CampaignAnalyticsData,
} from "../types/posts.types"

const FALLBACK_ARTICLES: PostArticle[] = [
  // ── FLAGSHIP STEP 3: Creative Squad UI/UX Post by Zaid Al-Tamimi ─────
  {
    id: 991,
    title: "إطلاق نظام التصميم التفاعلي الموحد لمنصة فائدة المهنية: مكونات رقمية وتجربة عميل غير جافة 🎨✨",
    slug: "creative-squad-zaid-design-system-launch",
    summary:
      "استعراض شامل لمخرجات الفريق الإبداعي بقيادة مصمم الواجهات زيد التميمي: دمج الخطوط العربية العصرية، المكونات التفاعلية، والربط المرن بين الشركات والجامعات.",
    content: `يسر الفريق الإبداعي (Creative Squad) الإعلان عن تدشين وتفعيل نظام التصميم التفاعلي الموحد لمنصة فائدة المهنية! 🚀
    
هدفنا الأساسي هو كسر النمطية وتقديم تجربة مستخدم وتجربة عميل راقية، سلسة، وغير جافة تليق بطموح المنشآت والكوادر الوطنية.

📌 أهم المخرجات المنجزة في هذا الإصدار:
1. دمج عائلة الخطوط العربية العصرية (Alexandria, Readex Pro, Cairo) لتحسين القراءة وجمالية الواجهات.
2. بناء معرض الوسائط التفاعلي المتعدد (Carousel 2-5 شرائح) لعرض الحملات الإعلانية ومشاريع التخرج باحترافية.
3. شريط القصص الحية (Live Stories Ribbon) لربط الجامعات والشركات والفرق التقنية في شبكة تواصل حيوية.
4. بطاقة الإسناد المهني (Contributor Attribution) لتوثيق مساهمة كل فرد داخل الفريق بدقة وتكريم جهوده.

نتطلع لآرائكم وملاحظاتكم التطويرية! 👇`,
    category: "تصميم النظم وتجربة المستخدم",
    accountType: "company",
    postType: "team_spotlight",
    tags: ["الفريق_الإبداعي", "زيد_التميمي", "UIUX_Design", "نظام_التصميم", "رؤية_2030"],
    hashtags: ["#الفريق_الإبداعي", "#زيد_التميمي", "#UIUX_Design", "#نظام_التصميم", "#رؤية_2030"],
    teamAttribution: {
      teamId: 1,
      teamName: "فريق الحلول الرقمية المتكاملة (Creative & Engineering Squad)",
      teamLogo: null,
      memberName: "علي (Ali)",
      memberRole: "Software Developer",
    },
    coverImage:
      "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1200&h=600&fit=crop",
    mediaSlides: [
      {
        id: 1,
        type: "image",
        url: "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=1200&h=800&fit=crop",
        title: "الشريحة 1: لوحة نظام التصميم ومكتبة المكونات التفاعلية في Figma",
      },
      {
        id: 2,
        type: "image",
        url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=800&fit=crop",
        title: "الشريحة 2: لوحات تحكم تفاعلية مع تجربة عميل نابضة بالحياة للمنشآت والجامعات",
      },
      {
        id: 3,
        type: "image",
        url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&h=800&fit=crop",
        title: "الشريحة 3: هندسة التجاوب السريع مع مختلف الشاشات والأجهزة اللوحية والمحمولة",
      },
      {
        id: 4,
        type: "image",
        url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=800&fit=crop",
        title: "الشريحة 4: مؤشرات الأداء اللحظية وسجل الأنشطة المهنية المعتمدة",
      },
    ],
    contributor: {
      name: "زيد التميمي",
      role: "مصمم واجهات وتجربة المستخدم (UI/UX Designer)",
      department: "الفريق الإبداعي • Creative Squad",
      field: "تصميم النظم التفاعلية وتجربة المستخدم المتقدمة",
      contributionSummary:
        "المصمم الرئيسي لنظام واجهات فائدة التفاعلي، حيث قاد دراسة رحلة العميل وتطوير مكتبة المكونات وتوحيد الهوية الرقمية.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      skills: ["Figma", "Design Systems", "User Experience (UX)", "Micro-interactions", "React"],
    },
    publishedAt: "2026-11-19T10:00:00Z",
    readTime: "منذ 25 دقيقة",
    views: 4890,
    likes: 1840,
    commentsCount: 94,
    sharesCount: 62,
    savesCount: 310,
    isLiked: true,
    author: {
      name: "الفريق الإبداعي • FAEDA Creative",
      title: "فريق تصميم وتطوير النظم الرقمية الموحدة",
      avatar:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&h=150&fit=crop",
      isVerified: true,
      username: "faeda-creative-squad",
      accountType: "company",
      organizationName: "FAEDA Ecosystem",
      badge: "🎨 فريق إبداعي موثق",
      bio: "فريق التصميم والتطوير الإبداعي المسؤول عن بناء وصقل تجربة المستخدم ومنظومة التفاعل في منصة فائدة.",
      followersCount: 3420,
      postsCount: 24,
    },
    comments: [
      {
        id: 9911,
        author: "م. عبد الله الشهري",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
        text: "عمل مبهر من الزميل زيد والفريق الإبداعي! تجربة الاستخدام فرقت بشكل ملحوظ والمكونات التفاعلية سريعة ومريحة للعين.",
        time: "15 دقيقة مضت",
      },
    ],
  },

  // ── FLAGSHIP STEP 3: Saudi Aramco Digital Multi-Slide Campaign ─────
  {
    id: 992,
    title: "أرامكو الرقمية: تحدي تسريع ابتكارات الطاقة وشبكات الذكاء الاصطناعي (Aramco AI Sprint 2026) ⚡🇸🇦",
    slug: "aramco-digital-ai-sprint-campaign",
    summary:
      "حملة مؤسسية موجهة لاستقطاب المطورين وطلاب التدريب التعاوني والمبتكرين في تقنيات البيانات والذكاء الاصطناعي مع جوائز وحوافز 85,000 ر.س.",
    content: `تعلن شركة أرامكو السعودية الرقمية (Saudi Aramco Digital) عن فتح باب التنافس في تحدي تسريع الذكاء الاصطناعي للطاقة الذكية! 🌟
    
الحملة مصممة بنظام متعدد الوسائط لاستعراض محاور التحدي، معايير التحكيم، والفرص الوظيفية المباشرة للمتميزين.

💡 مزايا المشاركة:
- جوائز نقدية وتمويل مشاريع بقيمة 85,000 ر.س
- إشراف ميداني من كبار خبراء الذكاء الاصطناعي بأرامكو
- فرصة توظيف وتدريب تعاوني (400 ساعة) في مركز الأبحاث المتقدمة`,
    category: "استقطاب كفاءات وحملات تسويقية",
    accountType: "company",
    postType: "company_innovation",
    tags: ["أرامكو_السعودية", "Aramco_AI", "الطاقة_الذكية", "تدريب_تعاوني", "رؤية_2030"],
    hashtags: ["#أرامكو_السعودية", "#Aramco_AI", "#الطاقة_الذكية", "#تدريب_تعاوني", "#رؤية_2030"],
    coverImage:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=600&fit=crop",
    mediaSlides: [
      {
        id: 1,
        type: "image",
        url: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=800&fit=crop",
        title: "الشريحة 1: إطلاق تحدي خوارزميات التنبؤ بالأحمال والشبكات الذكية",
      },
      {
        id: 2,
        type: "image",
        url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=800&fit=crop",
        title: "الشريحة 2: مرافق مركز الأبحاث المتقدمة بالظهران والرياض للمشاركين",
      },
      {
        id: 3,
        type: "image",
        url: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&h=800&fit=crop",
        title: "الشريحة 3: جلسات التوجيه المباشر مع خبراء هندسة البيانات والذكاء الاصطناعي",
      },
    ],
    publishedAt: "2026-11-19T08:00:00Z",
    readTime: "منذ ساعتين",
    views: 8420,
    likes: 2950,
    commentsCount: 160,
    sharesCount: 124,
    savesCount: 540,
    isLiked: false,
    author: {
      name: "أرامكو الرقمية (Aramco Digital)",
      title: "مركز استقطاب الابتكارات والتدريب الميداني",
      avatar:
        "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      isVerified: true,
      username: "aramco-digital",
      accountType: "company",
      organizationName: "Saudi Aramco",
      badge: "🏢 شريك وطني رائد",
      bio: "ذراع التحول الرقمي وحلول الطاقة الذكية لشركة أرامكو السعودية.",
      followersCount: 18500,
      postsCount: 56,
    },
    comments: [],
  },

  // ── FLAGSHIP STEP 3: King Saud University Incubator Showcase ───────
  {
    id: 993,
    title: "جامعة الملك فيصل: استعراض مخرجات 20 مشروع تخرج ريادي وتدشين صندوق التمويل الأولي 🎓💡",
    slug: "kfu-senior-projects-venture-fund-showcase",
    summary:
      "معرض افتراضي متعدد الوسائط يستعرض ابتكارات طلاب كلية علوم الحاسب وتقنية المعلومات المنجزة بالشراكة مع الشركات الوطنية الرائدة.",
    content: `يسعد عمادة البحث والابتكار بجامعة الملك فيصل تقديم المعرض التفاعلي لمشاريع التخرج التقنية المتميزة للفصل الدراسي الأول! 🏛️
    
تم ربط أكثر من 20 مشروعاً تطبيقياً باحتياجات حقيقية في قطاعات الصحة الرقمية، الطاقة، والأمن السيبراني، مع استكمال متطلبات التدريب التعاوني (400 ساعة) لكل طالب مشارك.`,
    category: "أبحاث وابتكارات الجامعات",
    accountType: "university",
    postType: "innovation",
    tags: ["جامعة_الملك_فيصل", "مشاريع_التخرج", "حاضنة_الأعمال", "التدريب_التعاوني", "KFU"],
    hashtags: ["#جامعة_الملك_فيصل", "#مشاريع_التخرج", "#حاضنة_الأعمال", "#التدريب_التعاوني", "#KFU"],
    coverImage:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&h=600&fit=crop",
    mediaSlides: [
      {
        id: 1,
        type: "image",
        url: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&h=800&fit=crop",
        title: "الشريحة 1: جناح المعرض والابتكارات الطلابية المحكمة أكاديمياً",
      },
      {
        id: 2,
        type: "image",
        url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&h=800&fit=crop",
        title: "الشريحة 2: معمل النمذجة السريعة وتطوير براءات الاختراع والحلول التقنية",
      },
      {
        id: 3,
        type: "image",
        url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=800&fit=crop",
        title: "الشريحة 3: حفل توقيع مذكرات التفاهم للتدريب التعاوني المباشر",
      },
    ],
    publishedAt: "2026-11-19T06:00:00Z",
    readTime: "منذ 4 ساعات",
    views: 6100,
    likes: 1420,
    commentsCount: 48,
    sharesCount: 39,
    savesCount: 220,
    isLiked: false,
    author: {
      name: "جامعة الملك فيصل (KFU)",
      title: "عمادة البحث والابتكار • كلية علوم الحاسب",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isVerified: true,
      username: "kfu-innovation",
      accountType: "university",
      organizationName: "جامعة الملك فيصل",
      badge: "🏛️ صرح أكاديمي معتمد",
      bio: "منارة أكاديمية وبحثية رائدة ترعى المواهب الوطنية وتدعم التدريب التعاوني الميداني.",
      followersCount: 9800,
      postsCount: 42,
    },
    comments: [],
  },
  // ── SEERAT FAEDA Flagship Post (Matches Screenshot) ─────────────────
  {
    id: 1,
    title: "دليلك الشامل لتحسين وتكييف السيرة الذاتية لأنظمة الفرز الآلي (ATS) في المملكة العربية السعودية 🇸🇦",
    slug: "ats-resume-optimization-saudi-arabia-2026",
    summary:
      "Just published a new guide on how to optimize your resume for ATS systems in Saudi Arabia! The landscape is changing rapidly with AI screening.",
    content: `Just published a new guide on how to optimize your resume for ATS systems in Saudi Arabia! 🇸🇦 The landscape is changing rapidly with AI screening. Make sure your keywords are perfectly aligned with the job description.

Key takeaways:
1. Avoid complex formatting and tables
2. Use standard job titles recognized by Saudi recruitment databases
3. Quantify your achievements using the STAR methodology

What's your biggest struggle with resume writing in the Saudi market?`,
    category: "السيرة الذاتية وATS",
    accountType: "candidate",
    postType: "career_tips",
    tags: ["ATS", "السيرة_الذاتية", "سوق_العمل_السعودي", "التوظيف_الذكي"],
    coverImage:
      "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&h=600&fit=crop",
    publishedAt: "2026-10-31T14:30:00Z",
    readTime: "2h ago",
    views: 5410,
    likes: 1245,
    commentsCount: 84,
    sharesCount: 32,
    savesCount: 190,
    isLiked: false,
    author: {
      name: "Ahmed Al-Farsi",
      title: "Senior Product Designer at Google",
      avatar:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop",
      isVerified: true,
      username: "ahmed-alfarsi",
      accountType: "candidate",
      organizationName: "Google",
      badge: "⭐ Verified Expert",
    },
    comments: [
      {
        id: 11,
        author: "سارة الشمري",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
        text: "نصائح ممتازة يا أحمد! أنظمة الفرز الجديدة أصبحت تدقق كثيراً في الكلمات المفتاحية باللغتين العربية والإنجليزية.",
        time: "1h ago",
      },
      {
        id: 12,
        author: "م. طارق العتيبي",
        avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
        text: "بالفعل، استخدام نموذج STAR يضاعف فرص الوصول للمقابلة الشخصية بنسبة تفوق 70%.",
        time: "45m ago",
      },
    ],
  },

  // ── Co-op Trainee Student Post (طالب متدرب تعاوني - 400 ساعة) ───────
  {
    id: 2,
    title: "توثيق إنجاز 310 ساعات من أصل 400 ساعة في برنامج التدريب التعاوني المعتمد لدى أرامكو السعودية 🎓",
    slug: "coop-student-omar-almansour-aramco-milestone",
    summary:
      "مشاركة مسيرة التدريب الميداني للفصل الحالي: توثيق الساعات، التقييم النصفي، ونماذج العمل بالتعاون مع المشرف الأكاديمي والمدرب الصناعي.",
    content: `يسعدني مشاركة تقدمي في برنامج التدريب التعاوني (400 ساعة معتمدة) لدى أرامكو السعودية (Saudi Aramco). 

تم بنجاح إنجاز 310 ساعات واجتياز التقييم النصفي بدرجة 28 من أصل 30 تحت إشراف سعادة المشرف الأكاديمي د. خالد بن إبراهيم السليمان من جامعة الملك فيصل، والمدرب الميداني م. فيصل الشمري من الشركة.

📌 أبرز المهام والمشاريع المنجزة:
1. بناء لوحة تحكم سحابية لمراقبة أمان المنشآت الصناعية.
2. أتمتة خطوط الاختبار المستمر CI/CD وتقليص زمن الإطلاق بنسبة 35%.
3. تقديم تقارير التدريب الأسبوعية وسجل المتابعة الأكاديمية بنجاح.

نتطلع بإذن الله للزيارة الميدانية المقررة الأربعاء القادم لاستعراض مشروع التخرج النهائي!`,
    category: "التدريب التعاوني والإشراف",
    accountType: "candidate",
    postType: "coop_seeking",
    tags: ["التدريب_التعاوني", "جامعة_الملك_فيصل", "أرامكو_السعودية", "400_ساعة"],
    coverImage:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&h=600&fit=crop",
    publishedAt: "2026-10-31T11:00:00Z",
    readTime: "4h ago",
    views: 3890,
    likes: 940,
    commentsCount: 36,
    sharesCount: 18,
    savesCount: 110,
    isLiked: true,
    coopDetails: {
      completedHours: 310,
      totalHours: 400,
      supervisorName: "د. خالد بن إبراهيم السليمان",
      supervisorTitle: "أستاذ مشارك - المشرف الأكاديمي للتدريب التعاوني",
      supervisorDepartment: "كلية علوم الحاسب وتقنية المعلومات",
      universityName: "جامعة الملك فيصل",
      hostCompanyName: "أرامكو السعودية (مركز الأبحاث المتقدمة)",
    },
    author: {
      name: "عمر بن خالد المنصور",
      title: "طالب متدرب تعاوني - هندسة برمجيات | جامعة الملك فيصل",
      avatar:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
      isVerified: true,
      username: "omar-almansour",
      accountType: "candidate",
      organizationName: "KFU & Aramco",
      badge: "🎓 طالب متدرب تعاوني (400 ساعة)",
    },
    comments: [
      {
        id: 21,
        author: "د. خالد بن إبراهيم السليمان",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
        text: "بارك الله فيك يا عمر، أداء مشرف ومتميز يمثل كلية علوم الحاسب بجامعة الملك فيصل خير تمثيل. موعدنا الأربعاء القادم في الزيارة الميدانية بإذن الله.",
        time: "3h ago",
      },
    ],
  },

  // ── Academic Supervisor Doctor Post (المشرف الأكاديمي) ─────────────
  {
    id: 3,
    title: "توجيهات المشرف الأكاديمي: انطلاق الجولة الإشرافية الميدانية لطلاب التدريب التعاوني (خريف 2026)",
    slug: "academic-doctor-khalid-sulaiman-supervision-tour",
    summary:
      "إرشادات أكاديمية معتمدة لطلبة التدريب التعاوني في كبرى الشركات الوطنية: توثيق ساعات الـ 400 ساعة، التقييم النهائي، ومواعيد الزيارات الميدانية.",
    content: `أبنائي وبناتي طلبة التدريب التعاوني في كلية علوم الحاسب وتقنية المعلومات (جامعة الملك فيصل):

مع وصولنا للأسبوع التاسع من التدريب، يسرنا الإعلان عن جدول الزيارات الميدانية التفقدية لمقرات الشركات الشريكة (أرامكو السعودية، عِلم، حلول stc، والمراعي).

📌 تنبيهات هامة لجميع الطلاب المتدربين:
1. التأكد من اعتماد الساعات المنجزة أسبوعياً (الهدف: استكمال 400 ساعة معتمدة).
2. تجهيز العرض التقديمي لمشروع التخرج الميداني لمناقشته مع المشرف الميداني بالشركة.
3. التفاعل عبر قناة الشات الجماعي المخصصة للدفعة في المنصة لأي استفسار طارئ.

نسأل الله لكم دوام التوفيق والتميز المهني!`,
    category: "الإشراف الأكاديمي والجامعات",
    accountType: "university",
    postType: "coop_partnerships",
    tags: ["المشرف_الأكاديمي", "التدريب_التعاوني", "جامعة_الملك_فيصل", "الزيارات_الميدانية"],
    coverImage:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&h=600&fit=crop",
    publishedAt: "2026-10-30T09:00:00Z",
    readTime: "1d ago",
    views: 6410,
    likes: 1120,
    commentsCount: 52,
    sharesCount: 45,
    savesCount: 310,
    isLiked: false,
    doctorDetails: {
      facultySeal: "الاعتماد الأكاديمي والبحثي المعتمد - جامعة الملك فيصل",
      department: "قسم علوم الحاسب ونظم المعلومات",
      supervisedStudentsCount: 5,
    },
    author: {
      name: "د. خالد بن إبراهيم السليمان",
      title: "أستاذ مشارك - المشرف الأكاديمي للتدريب التعاوني (400 ساعة)",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isVerified: true,
      username: "dr-khalid-sulaiman",
      accountType: "university",
      organizationName: "جامعة الملك فيصل",
      badge: "🏛️ المشرف الأكاديمي المعتمد",
    },
    comments: [
      {
        id: 31,
        author: "سارة العتيبي (طالبة متدربة)",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
        text: "شكراً جزيلاً دكتورنا الفاضل على المتابعة الحثيثة، تم رفع تقرير شركة عِلم بانتظار تشريفكم.",
        time: "18h ago",
      },
    ],
  },

  // ── Job Seeker Independent Post (باحث عن عمل مستقل / خريج) ─────────
  {
    id: 4,
    title: "باحثة عن عمل مستقلة: مهندسة أمن سيبراني واختبار اختراق معتمدة (OSCP, CEH) جاهزة للتوظيف الفوري 💼",
    slug: "candidate-renad-aldawsari-cybersecurity-profile",
    summary:
      "خريجة معتمدة تبحث عن فرص وظيفية: تقييم القيمة السوقية 20,000 - 25,000 ر.س مع جاهزية سيرة ذاتية 96% ومشاريع أمنية واقعية.",
    content: `السلام عليكم ورحمة الله،
يسعدني الإعلان عن جاهزيتي للانضمام إلى فرق الأمن السيبراني والدفاع الرقمي في المملكة العربية السعودية (الرياض أو عن بُعد).

📌 نبذة مهنية وسجل الإنجازات:
- حاصلة على اعتمادات عالمية: OSCP و CEH و Security+.
- خبرة عملية في اختبار الاختراق لتطبيقات الويب والأنظمة السحابية والامتثال لضوابط الهيئة الوطنية للأمن السيبراني (NCA).
- جاهزية السيرة الذاتية عبر نظام الفرز الذكي (ATS) بنسبة 96%، والقيمة السوقية التقديرية: 20,000 - 25,000 ر.س.

الملف المهني ونماذج الأعمال متاحة مباشرة عبر المنصة، ومستعدة للمقابلات الفورية!`,
    category: "متاح لفرص العمل",
    accountType: "candidate",
    postType: "seeking_work",
    tags: ["متاح_للعمل", "أمن_سيبراني", "OSCP", "وظائف_الرياض", "خريج_معتمد"],
    coverImage:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&h=600&fit=crop",
    publishedAt: "2026-10-29T16:00:00Z",
    readTime: "2d ago",
    views: 7200,
    likes: 1450,
    commentsCount: 92,
    sharesCount: 56,
    savesCount: 280,
    isLiked: true,
    marketDetails: {
      valuationRange: "20,000 - 25,000 ر.س",
      atsScore: 96,
      readiness: "جاهزة للتوظيف الفوري (Full-time Immediate)",
    },
    author: {
      name: "ريناد الدوسري",
      title: "مهندسة أمن سيبراني واختبار اختراق معتمدة | باحثة عن عمل مستقلة",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
      isVerified: true,
      username: "renad-aldawsari",
      accountType: "candidate",
      badge: "💼 باحث عن عمل مستقل (خريج)",
    },
    comments: [],
  },

  // ── Company Verified Co-op & Career Opening (الشركات) ──────────────
  {
    id: 5,
    title: "أرامكو الرقمية تعلن عن فتح باب التقديم لبرنامج التدريب التعاوني المعتمد ووظائف هندسة الذكاء الاصطناعي 🇸🇦",
    slug: "aramco-digital-coop-hiring-campaign-2026",
    summary:
      "استقطاب طلبة التدريب التعاوني المتميزين والكفاءات الوطنية لخوض تجربة عملية فريدة في أحدث مراكز الحوسبة السحابية وهندسة النماذج الذكية.",
    content: `تعلن أرامكو الرقمية (Aramco Digital) عن إطلاق حملة الاستقطاب السنوية لطلبة الجامعات السعودية (التدريب التعاوني 400 ساعة) والخريجين المتميزين.

📌 مسارات البرنامج المتاحة:
- هندسة النماذج اللغوية الضخمة والذكاء الاصطناعي (LLMOps)
- الحوسبة السحابية وهندسة البنية التحتية (Cloud Platform Engineering)
- أمن المعلومات والاستجابة للحوادث السيبرانية

نقدم مكافآت تنافسية، وإشرافاً مهنياً رفيع المستوى بالشراكة مع الجامعات، مع إمكانية التثبيت الوظيفي المباشر بعد انتهاء فترة التدريب.`,
    category: "استقطاب كفاءات وتدريب تعاوني",
    accountType: "company",
    postType: "coop_opportunity",
    tags: ["أرامكو_الرقمية", "تدريب_تعاوني", "وظائف_ذكاء_اصطناعي", "فرص_التخرج"],
    coverImage:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=600&fit=crop",
    publishedAt: "2026-10-28T10:00:00Z",
    readTime: "3d ago",
    views: 9800,
    likes: 2310,
    commentsCount: 148,
    sharesCount: 120,
    savesCount: 650,
    isLiked: false,
    companyDetails: {
      jobRole: "مهندس ذكاء اصطناعي وتدريب تعاوني (AI & Cloud Co-op)",
      placementType: "تدريب تعاوني 400 ساعة معتمد / قابل للتوظيف المباشر",
      location: "الظهران - الرياض",
    },
    author: {
      name: "أرامكو الرقمية (Aramco Digital)",
      title: "فريق استقطاب الكفاءات والتدريب الميداني",
      avatar:
        "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      isVerified: true,
      username: "aramco-digital",
      accountType: "company",
      organizationName: "Aramco Digital",
      badge: "🏢 شريك وطني موثق",
    },
    comments: [],
  },

  // ── University Posts ──────────────────────────────────────────────
  {
    id: 101,
    title: "ورقة بحثية: تحسين أداء نماذج معالجة اللغة الطبيعية للغة العربية في البيئات الصناعية",
    slug: "kfupm-arabic-nlp-research-paper-2026",
    summary:
      "نشرت جامعة الملك فهد للبترول والمعادن دراسة بحثية محكمة حول تقنيات تدريب النماذج اللغوية الضخمة على اللهجات والبيانات الهندسية بدقة فائقة.",
    content: `أعلن مركز أبحاث الذكاء الاصطناعي وهندسة البيانات في جامعة الملك فهد للبترول والمعادن (KFUPM) عن نشر ورقة بحثية جديدة في مؤتمر دولي مصنف Q1.

### أبرز محاور البحث:
1. معالجة التحديات الدلالية في استخلاص المصطلحات التقنية السعودية من الوثائق والعقود الصناعية.
2. خفض التكلفة الحسابية لعملية Fine-Tuning بنسبة 45% باستخدام خوارزميات الضغط الدلالي.
3. إتاحة النموذج الأولي والمفردات مفتوحة المصدر لدعم الباحثين والمطورين في المملكة.`,
    category: "الأبحاث والابتكار",
    accountType: "university",
    postType: "research_paper",
    tags: ["أبحاث", "ذكاء اصطناعي", "معالجة اللغة الطبيعية", "KFUPM"],
    coverImage:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-28T09:00:00Z",
    readTime: "6 دقائق قراءة",
    views: 4210,
    likes: 530,
    isLiked: false,
    author: {
      name: "جامعة الملك فهد للبترول والمعادن",
      title: "مركز التميز لأبحاث الذكاء الاصطناعي",
      avatar:
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=150&h=150&fit=crop",
      isVerified: true,
      username: "kfupm-ai-research",
      accountType: "university",
      organizationName: "KFUPM",
    },
    comments: [],
  },
  {
    id: 102,
    title: "ملتقى التوظيف السنوي وربط الخريجين 2026: بمشاركة أكثر من 85 شركة رائدة",
    slug: "ksu-annual-career-fair-2026",
    summary:
      "تنظم عمادة شؤون الطلاب ملتقى التوظيف والتدريب التعاوني لربط أكثر من 1,500 طالب وطالبة بمسؤولي التوظيف المباشر في كبرى الشركات الوطنية والدولية.",
    content: `يسر جامعة الملك سعود الإعلان عن انطلاق فعاليات "ملتقى التوظيف السنوي واليوم المهني 2026" في البهو الرئيسي للحرم الجامعي.

### مميزات الملتقى لهذا العام:
- مقابلات شخصية فورية للمرشحين المتفوقين في مجالات التقنية، الهندسة، وإدارة الأعمال.
- ورش عمل تفاعلية لبناء السير الذاتية وتجاوز اختبارات الجاهزية المهنية.
- منصة إلكترونية مشتركة بالتعاون مع منصة فائدة وظائف لتسليم السير الذاتية آلياً.`,
    category: "معارض التوظيف",
    accountType: "university",
    postType: "job_fair",
    tags: ["معارض التوظيف", "يوم المهنة", "جامعة الملك سعود", "تدريب تعاوني"],
    coverImage:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-26T11:30:00Z",
    readTime: "4 دقائق قراءة",
    views: 6120,
    likes: 870,
    isLiked: true,
    author: {
      name: "جامعة الملك سعود",
      title: "عمادة التطوير المهني وشؤون الخريجين",
      avatar:
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=150&h=150&fit=crop",
      isVerified: true,
      username: "ksu-career",
      accountType: "university",
      organizationName: "King Saud University",
    },
    comments: [],
  },
  {
    id: 103,
    title: "إنجاز أكاديمي: تجديد الاعتماد الدولي الكامل ABET لكافة البرامج الهندسية والحاسوبية",
    slug: "pnu-abet-accreditation-milestone",
    summary:
      "حصدت الجامعة الاعتماد الأكاديمي الدولي المرموق تأكيداً على جودة المخرجات ومواءمة البرامج مع أحدث المعايير الصناعية العالمية.",
    content: `حققت كلية علوم الحاسب والمعلومات إنجازاً نوعياً بتجديد الاعتماد الأكاديمي الدولي الكامل من هيئة (ABET) الأمريكية لبرامج هندسة البرمجيات، الشبكات، والأمن السيبراني حتى عام 2032.

يعكس هذا الاعتماد التزام الجامعة بتخريج كفاءات وطنية تنافس بثقة في سوق العمل المحلي والدولي.`,
    category: "الإنجازات الأكاديمية",
    accountType: "university",
    postType: "achievement",
    tags: ["اعتماد أكاديمي", "ABET", "جودة التعليم", "جامعات سعودية"],
    coverImage:
      "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-23T14:00:00Z",
    readTime: "3 دقائق قراءة",
    views: 2980,
    likes: 415,
    isLiked: false,
    author: {
      name: "جامعة الأميرة نورة",
      title: "وكالة الشؤون الأكاديمية وضمان الجودة",
      avatar:
        "https://images.unsplash.com/photo-1562774053-701939374585?w=150&h=150&fit=crop",
      isVerified: true,
      username: "pnu-official",
      accountType: "university",
      organizationName: "PNU",
    },
    comments: [],
  },
  {
    id: 104,
    title: "حاضنة الابتكار: تسجيل 12 براءة اختراع لطلاب الجامعة في إنترنت الأشياء والمدن الذكية",
    slug: "kau-tech-patents-innovation-incubator",
    summary:
      "مشاريع تخرج رائدة تتحول إلى شركات ناشئة واعدة مدعومة بحاضنة الأعمال الجامعية ومنظومة الابتكار والملكية الفكرية.",
    content: `أعلن مركز الابتكار وريادة الأعمال عن تسجيل 12 براءة اختراع جديدة لدى الهيئة السعودية للملكية الفكرية، شملت حلولاً لإدارة الطاقة الذكية والمستشعرات الطبية المحمولة المطورة بأيدي كوادر طلابية.`,
    category: "الابتكار والمشاريع",
    accountType: "university",
    postType: "innovation",
    tags: ["ابتكار", "براءات اختراع", "ريادة أعمال", "حاضنات تقنية"],
    coverImage:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-20T10:15:00Z",
    readTime: "5 دقائق قراءة",
    views: 3490,
    likes: 560,
    isLiked: false,
    author: {
      name: "جامعة الملك عبد العزيز",
      title: "مركز الابتكار وريادة الأعمال",
      avatar:
        "https://images.unsplash.com/photo-1576495199011-eb94736d05d6?w=150&h=150&fit=crop",
      isVerified: true,
      username: "kau-innovation",
      accountType: "university",
      organizationName: "KAU",
    },
    comments: [],
  },
  {
    id: 105,
    title: "فريق طلابي يحصد المركز الأول في أولمبياد الروبوتات والأنظمة الذكية الدولية في طوكيو",
    slug: "iau-robotics-international-award-tokyo",
    summary:
      "تتويج عالمي للشباب السعودي بعد منافسة قوية مع أكثر من 40 جامعة دولية في تصميم وبرمجة المركبات الذاتية القيادة.",
    content: `حصد فريق كلية علوم الحاسب وتكنولوجيا المعلومات المركز الأول والميدالية الذهبية في بطولة طوكيو للروبوتات المستقلة، تقديراً لابتكارهم نظام ملاحة ذكي يتفادى العوائق في البيئات الوعرة بدقة متناهية.`,
    category: "جوائز وتكريم",
    accountType: "university",
    postType: "awards",
    tags: ["جوائز دولية", "روبوتات", "أولمبياد", "إنجاز سعودي"],
    coverImage:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-17T16:00:00Z",
    readTime: "4 دقائق قراءة",
    views: 5120,
    likes: 980,
    isLiked: true,
    author: {
      name: "جامعة الإمام عبد الرحمن بن فيصل",
      title: "عمادة البحث العلمي والابتكار",
      avatar:
        "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&h=150&fit=crop",
      isVerified: true,
      username: "iau-official",
      accountType: "university",
      organizationName: "IAU",
    },
    comments: [],
  },

  // ── Company Posts ─────────────────────────────────────────────────
  {
    id: 201,
    title: "حملة التوظيف الوطنية الشاملة: فتح باب التقديم لأكثر من 150 شاغراً وظيفياً في مختلف الفروع",
    slug: "elm-national-general-hiring-campaign-2026",
    summary:
      "تعلن شركة علم عن إطلاق حملة استقطاب عامة تستهدف حديثي التخرج وذوي الخبرة في مجالات التقنية، العمليات، والمبيعات الرقمية.",
    content: `ضمن خطتنا التوسعية لعام 2026، تسر شركة علم فتح باب التوظيف العام لاستقطاب أكثر من 150 كفاءة طموحة في مدن الرياض، جدة، والدمام.

نرحب بجميع التخصصات الشغوفة بالمساهمة في بناء المنصات الرقمية الوطنية وتطوير منظومة الخدمات الحكومية الذكية.`,
    category: "استقطاب كفاءات",
    accountType: "company",
    postType: "hiring_general",
    tags: ["توظيف عام", "شركة علم", "وظائف الرياض", "فرص عمل"],
    coverImage:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-27T08:30:00Z",
    readTime: "4 دقائق قراءة",
    views: 7820,
    likes: 1240,
    isLiked: false,
    author: {
      name: "شركة علم (Elm)",
      title: "إدارة استقطاب المواهب والتوظيف الوطني",
      avatar:
        "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&h=150&fit=crop",
      isVerified: true,
      username: "elm-careers",
      accountType: "company",
      organizationName: "Elm",
    },
    comments: [],
  },
  {
    id: 202,
    title: "نبحث عن مهندسي ذكاء اصطناعي وبنية سحابية سيادية (LLMOps & Cloud Infrastructure)",
    slug: "aramco-digital-specialized-ai-cloud-roles",
    summary:
      "فرص هندسية متقدمة في أرامكو الرقمية لبناء حلول الحوسبة الفائقة ونماذج الذكاء الاصطناعي الصناعية الكبرى.",
    content: `تستقطب أرامكو الرقمية نخبة المهندسين في تخصصات هندسة البيانات الضخمة، معماريات السحابة الهجينة، وهندسة نماذج الذكاء الاصطناعي (LLMOps).

نقدم حزمة مزايا استثنائية وبيئة عمل عالمية المستوى تركز على الأثر الصناعي الضخم والحلول السيادية.`,
    category: "استقطاب كفاءات",
    accountType: "company",
    postType: "hiring_specialized",
    tags: ["هندسة السحابة", "أرامكو الرقمية", "ذكاء اصطناعي", "وظائف تخصصية"],
    coverImage:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-25T13:00:00Z",
    readTime: "5 دقائق قراءة",
    views: 6540,
    likes: 980,
    isLiked: true,
    author: {
      name: "أرامكو الرقمية (Aramco Digital)",
      title: "فريق توظيف الكفاءات الهندسية المتقدمة",
      avatar:
        "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      isVerified: true,
      username: "aramco-digital-talent",
      accountType: "company",
      organizationName: "Aramco Digital",
    },
    comments: [],
  },
  {
    id: 203,
    title: "داخل ثقافة تابي: كيف نبني بيئة عمل مرنة تكافئ روح المبادرة والنمو السريع؟",
    slug: "tabby-workplace-culture-brand-image",
    summary:
      "نظرة حصرية على نمط العمل المرن، الدعم النفسي والمهني، والتمكين القيادي الذي يجعل من تابي الوجهة المفضلة للمبدعين.",
    content: `في تابي، نؤمن بأن أفضل المنتجات المالية تُبنى عندما يشعر كل موظف بالملكية الكاملة لقراراته وحرية التجربة السريعة دون خوف من الخطأ.

نشارككم فلسفتنا في إدارة الأداء المستمر وساعات العمل المرنة ومبادرات الصحة الذهنية.`,
    category: "بيئة وثقافة العمل",
    accountType: "company",
    postType: "brand_image",
    tags: ["ثقافة العمل", "تابي", "بيئة العمل", "المرونة الوظيفية"],
    coverImage:
      "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-22T15:45:00Z",
    readTime: "5 دقائق قراءة",
    views: 5210,
    likes: 840,
    isLiked: false,
    author: {
      name: "شركة تابي (Tabby)",
      title: "فريق ثقافة المنشأة وهوية صاحب العمل",
      avatar:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop",
      isVerified: true,
      username: "tabby-people",
      accountType: "company",
      organizationName: "Tabby",
    },
    comments: [],
  },
  {
    id: 204,
    title: "انضم إلى مجتمع المواهب المستقبلي: برنامج التدريب التعاوني والمتابعة المهنية المبكرة",
    slug: "thiqah-talent-community-early-careers",
    summary:
      "نفتح أبواب التسجيل في مجتمع المواهب الرقمي للطلاب والمطورين الواعدين للحصول على إرشاد مهني مباشر وفرص توظيف استباقية.",
    content: `تهدف مبادرة "مجتمع مواهب ثقة" إلى بناء جسور مستدامة مع الكفاءات الشابة قبل تخرجهم، من خلال جلسات توجيه تقنية وتحديات برمجية ومشاريع واقعية تؤهلهم للانضمام المباشر لفرقنا الهندسية.`,
    category: "قاعدة المواهب",
    accountType: "company",
    postType: "talent_pool",
    tags: ["مجتمع المواهب", "شركة ثقة", "تدريب وتأهيل", "الخريجين الجدد"],
    coverImage:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-19T11:00:00Z",
    readTime: "4 دقائق قراءة",
    views: 4320,
    likes: 670,
    isLiked: false,
    author: {
      name: "شركة ثقة (Thiqah)",
      title: "برامج الكفاءات المبكرة وتطوير المواهب",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isVerified: true,
      username: "thiqah-talent-pool",
      accountType: "company",
      organizationName: "Thiqah",
    },
    comments: [],
  },
  {
    id: 205,
    title: "لقاء مع رئيس هندسة البيانات: كيف نعالج ملايين المعاملات اللحظية بأعلى موثوقية؟",
    slug: "jahez-meet-the-team-data-engineering",
    summary:
      "سلسلة التعريف بقيادات وفرق جاهز: حوار صريح حول البنية التحتية البرمجية، التحديات التشغيلية، وروح الفريق في بيئة العمل السريعة.",
    content: `في هذه الحلقة من سلسلة "أبطال جاهز"، نجلس مع المهندس عبد الله الصالح ليحدثنا عن تجربة الفريق في التوسع اللحظي لخدمة أكثر من مليوني طلب يومياً ومفاتيح النجاح لأي مهندس ينضم لفرقنا.`,
    category: "فريق العمل والقيادات",
    accountType: "company",
    postType: "team_spotlight",
    tags: ["فريق العمل", "جاهز", "هندسة البيانات", "مقابلات القيادة"],
    coverImage:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-16T14:20:00Z",
    readTime: "6 دقائق قراءة",
    views: 5910,
    likes: 910,
    isLiked: true,
    author: {
      name: "جاهز الدولية (Jahez)",
      title: "فريق الإعلام الرقمي والتواصل الداخلي",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
      isVerified: true,
      username: "jahez-team-spotlight",
      accountType: "company",
      organizationName: "Jahez",
    },
    comments: [],
  },
  {
    id: 206,
    title: "إطلاق محرك التوصيل الذكي: خفض زمن مطابقة الشحنات بنسبة 65% بالاعتماد على الذكاء الاصطناعي",
    slug: "hungerstation-ai-matching-engine-innovation",
    summary:
      "إنجاز تقني بارز حققه مهندسو هنقرستيشن بتطوير خوارزمية ذكية لمطابقة الطلبات مع السائقين في أقل من 40 ميلي ثانية.",
    content: `يسر الفريق التقني في هنقرستيشن مشاركة تفاصيل إطلاق الجيل الجديد من محرك Dispatching المبني على خوارزميات التعلم المعزز (Reinforcement Learning)، والذي ساهم في تقليص زمن الانتظار وزيادة كفاءة الأسطول بشكل قياسي.`,
    category: "الابتكار والمشاريع",
    accountType: "company",
    postType: "company_innovation",
    tags: ["ابتكارات تقنية", "هنقرستيشن", "ذكاء اصطناعي", "خدمات لوجستية"],
    coverImage:
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-14T10:00:00Z",
    readTime: "5 دقائق قراءة",
    views: 6340,
    likes: 1050,
    isLiked: false,
    author: {
      name: "هنقرستيشن (HungerStation)",
      title: "فريق التكنولوجيا والابتكار الرقمي",
      avatar:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop",
      isVerified: true,
      username: "hungerstation-tech",
      accountType: "company",
      organizationName: "HungerStation",
    },
    comments: [],
  },
  {
    id: 207,
    title: "رسالة في السيادة الرقمية: مستقبل البنية التحتية السحابية ومراكز البيانات الوطنية 2030",
    slug: "stc-cloud-sovereignty-thought-leadership",
    summary:
      "رؤية استراتيجية حول تمكين الاقتصاد الرقمي، توطين تقنيات السحابة المتقدمة، وحماية البيانات السيادية الحساسة في المنطقة.",
    content: `تستعرض مجموعة stc في هذا المقال التوجيهي ركائز التحول نحو الحوسبة السحابية فائقة الأمان، ودور مراكز البيانات المترابطة في جعل المملكة مركزاً رقمياً عالمياً يربط القارات الثلاث.`,
    category: "رؤية 2030",
    accountType: "company",
    postType: "thought_leadership",
    tags: ["سيادة رقمية", "stc", "حوسبة سحابية", "رؤية 2030"],
    coverImage:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-12T09:15:00Z",
    readTime: "7 دقائق قراءة",
    views: 8420,
    likes: 1390,
    isLiked: false,
    author: {
      name: "مجموعة stc",
      title: "قطاع الاستراتيجية والتحول المؤسسي",
      avatar:
        "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=150&h=150&fit=crop",
      isVerified: true,
      username: "stc-strategy",
      accountType: "company",
      organizationName: "stc Group",
    },
    comments: [],
  },

  // ── Job Seeker (Candidate) Posts ──────────────────────────────────
  {
    id: 301,
    title: "استعراض مشروع: بناء محرك فحص وتنسيق تلقائي للسير الذاتية بالذكاء الاصطناعي (ATS Evaluator)",
    slug: "candidate-portfolio-ats-evaluator-project",
    summary:
      "شاركت كود وهيكلية مشروع تخرجي: تطبيق مفتوح المصدر يحلل التوافق الدلالي للسيرة الذاتية مع إعلانات التوظيف بدقة 94%.",
    content: `مرحباً بمجتمع فائدة! كمهندس برمجيات شغوف بالذكاء الاصطناعي، صممت هذا المشروع لحل مشكلة الرفض العشوائي للسير الذاتية.

### المكدس التقني المستخدم:
- FastAPI مع PostgreSQL لتخزين المتجهات (pgvector).
- واجهة مستخدم سريعة باستخدام React 19 ও TailwindCSS.
- نموذج استدلال محلي يعتمد على Sentence-Transformers.`,
    category: "المشاريع والأعمال",
    accountType: "candidate",
    postType: "portfolio_showcase",
    tags: ["مشاريع", "GitHub", "مهندس برمجيات", "مفتوح المصدر"],
    coverImage:
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-24T12:00:00Z",
    readTime: "5 دقائق قراءة",
    views: 3280,
    likes: 470,
    isLiked: false,
    author: {
      name: "محمد العتيبي",
      title: "مطور Full-Stack ومهندس تعلم آلة",
      avatar:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
      isVerified: true,
      username: "mohammed-alotaibi",
      accountType: "candidate",
    },
    comments: [],
  },
  {
    id: 302,
    title: "متاحة لفرص العمل: مهندسة أمن سيبراني واختبار اختراق معتمدة (OSCP, CEH) في الرياض أو عن بعد",
    slug: "candidate-open-to-work-cybersecurity-engineer",
    summary:
      "بعد 4 سنوات من العمل على تأمين التطبيقات البنكية واختبار الاختراق، أبحث عن تحدٍ جديد كمسؤولة أمن سيبراني أو قائدة فريق Red Team.",
    content: `أعلن عن جهوزيتي للانضمام إلى فريق عمل تقني متميز. أمتلك خبرة عملية في:
- إجراء اختبارات الاختراق الشاملة لتطبيقات الويب والموبايل وفق معايير OWASP.
- إعداد تقارير التدقيق الأمني والامتثال لأنظمة الهيئة الوطنية للأمن السيبراني (NCA).
- التعامل مع حوادث الاختراق والاستجابة الفورية للأزمات.`,
    category: "متاح للعمل",
    accountType: "candidate",
    postType: "seeking_work",
    tags: ["متاح للعمل", "أمن سيبراني", "OSCP", "وظائف الرياض"],
    coverImage:
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-21T16:30:00Z",
    readTime: "3 دقائق قراءة",
    views: 4820,
    likes: 730,
    isLiked: true,
    author: {
      name: "ريناد الدوسري",
      title: "مهندسة أمن معلومات واختبار اختراق معتمدة",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
      isVerified: true,
      username: "renad-aldawsari",
      accountType: "candidate",
    },
    comments: [],
  },
  {
    id: 303,
    title: "رحلتي لاجتياز شهادة AWS Solutions Architect Professional في 90 يوماً: الخطة والمصادر المجانية",
    slug: "candidate-aws-sap-certification-journey",
    summary:
      "توثيق شامل لخطة المذاكرة، الاختبارات التجريبية، والنصائح العملية التي ساعدتني في الحصول على واحدة من أصعب شهادات الحوسبة السحابية.",
    content: `يسرني مشاركة تجربتي الناجحة في اجتياز امتحان AWS SAP-C02. قمت بتقسيم المذاكرة إلى 3 مراحل:
1. فهم المعماريات المعقدة وتصميم الحلول متعددة الحسابات (AWS Organizations).
2. استراتيجيات ترحيل قواعد البيانات الضخمة دون توقف العمليات.
3. حل أكثر من 500 سؤال واقعي لتثبيت المفاهيم والتوقيت الزمني.`,
    category: "الشهادات المهنية",
    accountType: "candidate",
    postType: "certifications",
    tags: ["شهادات مهنية", "AWS", "حوسبة سحابية", "تطوير الذات"],
    coverImage:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-18T14:10:00Z",
    readTime: "6 دقائق قراءة",
    views: 3950,
    likes: 610,
    isLiked: false,
    author: {
      name: "سلطان الحربي",
      title: "مهندس بنية سحابية معتمد",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop",
      isVerified: true,
      username: "sultan-alharbi",
      accountType: "candidate",
    },
    comments: [],
  },
  {
    id: 304,
    title: "دليلك الشامل لاجتياز أنظمة الفرز الذكي (ATS) والوصول إلى المقابلات الشخصية",
    slug: "ats-resume-optimization-guide-2026",
    summary:
      "كيف تصيغ سيرتك الذاتية بلغة تفهمها خوارزميات الذكاء الاصطناعي ومسؤولو التوظيف في السوق السعودي؟ 5 استراتيجيات عملية معتمدة.",
    content: `تعتمد اليوم أكثر من 85% من كبرى الشركات السعودية والدولية على أنظمة التتبع الآلي للمرشحين (ATS). وظيفة هذه الأنظمة هي فلترة مئات السير الذاتية وفرزها تلقائياً قبل أن تصل إلى عين مسؤول الموارد البشرية.
ابتعد عن التنسيقات المعقدة واحرص على الصياغة الرقمية الدقيقة بنموذج STAR.`,
    category: "السير الذاتية وATS",
    accountType: "candidate",
    postType: "career_tips",
    tags: ["ATS", "السيرة الذاتية", "التوظيف", "الذكاء الاصطناعي"],
    coverImage:
      "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&h=600&fit=crop",
    publishedAt: "2026-09-15T10:00:00Z",
    readTime: "5 دقائق قراءة",
    views: 4120,
    likes: 580,
    isLiked: false,
    author: {
      name: "أحمد الفارسي",
      title: "خبير استقطاب المواهب التقنية | مستشار مهني",
      avatar:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop",
      isVerified: true,
      username: "ahmed-alfarsi",
      accountType: "candidate",
    },
    comments: [],
  },
]

class PostsService {
  private localArticles = [...FALLBACK_ARTICLES]

  async getPosts(params?: {
    search?: string
    category?: string
    accountType?: AccountType
    postType?: string
    targetAudienceRole?: string
    sort?: string
    page?: number
    pageSize?: number
  }): Promise<PostsResponse> {
    try {
      const { data } = await apiClient.get<PostsResponse>(API_CONFIG.ENDPOINTS.POSTS.LIST, {
        params: {
          search: params?.search,
          category: params?.category,
          account_type: params?.accountType,
          post_type: params?.postType,
          target_audience_role: params?.targetAudienceRole,
          sort: params?.sort,
          page: params?.page,
          pageSize: params?.pageSize,
        },
      })
      return data
    } catch {
      // Local fallback
      let list = [...this.localArticles]
      const cat = params?.category
      const acc = params?.accountType
      const pt = params?.postType
      const targetRole = params?.targetAudienceRole
      const q = params?.search?.toLowerCase().trim()

      if (acc && acc !== "all") {
        list = list.filter((p) => p.accountType === acc)
      }

      if (pt && pt !== "all") {
        list = list.filter((p) => p.postType === pt)
      }

      if (targetRole && targetRole !== "all") {
        list = list.filter((p) => {
          if (!p.targetAudience?.roles || p.targetAudience.roles.length === 0) return true
          return p.targetAudience.roles.includes(targetRole as any)
        })
      }

      if (cat && cat !== "all" && cat !== "الكل") {
        list = list.filter((p) => p.category === cat || p.tags.includes(cat))
      }

      if (q) {
        list = list.filter(
          (p) =>
            p.title.toLowerCase().includes(q) ||
            p.summary.toLowerCase().includes(q) ||
            p.author.name.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q))
        )
      }

      if (params?.sort === "popular") {
        list.sort((a, b) => b.views - a.views)
      } else if (params?.sort === "likes") {
        list.sort((a, b) => b.likes - a.likes)
      } else {
        list.sort(
          (a, b) =>
            new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        )
      }

      const page = params?.page || 1
      const pageSize = params?.pageSize || 12
      const start = (page - 1) * pageSize
      const paged = list.slice(start, start + pageSize)

      return {
        posts: paged,
        total: list.length,
        page,
        pageSize,
        totalPages: Math.max(1, Math.ceil(list.length / pageSize)),
        categories: [
          { name: "الكل", key: "all", count: this.localArticles.length },
          {
            name: "الأبحاث والابتكار",
            key: "الأبحاث والابتكار",
            count: this.localArticles.filter((p) => p.category === "الأبحاث والابتكار").length,
          },
          {
            name: "معارض التوظيف",
            key: "معارض التوظيف",
            count: this.localArticles.filter((p) => p.category === "معارض التوظيف").length,
          },
          {
            name: "استقطاب كفاءات",
            key: "استقطاب كفاءات",
            count: this.localArticles.filter((p) => p.category === "استقطاب كفاءات").length,
          },
          {
            name: "بيئة وثقافة العمل",
            key: "بيئة وثقافة العمل",
            count: this.localArticles.filter((p) => p.category === "بيئة وثقافة العمل").length,
          },
          {
            name: "المشاريع والأعمال",
            key: "المشاريع والأعمال",
            count: this.localArticles.filter((p) => p.category === "المشاريع والأعمال").length,
          },
          {
            name: "السير الذاتية وATS",
            key: "السير الذاتية وATS",
            count: this.localArticles.filter((p) => p.category === "السير الذاتية وATS").length,
          },
        ],
        trendingTopics: [
          { id: 1, title: "#SaudiVision2030", posts: "45.2K", category: "رؤية 2030" },
          { id: 2, title: "#University_Job_Fairs", posts: "34.1K", category: "معارض التوظيف" },
          { id: 3, title: "#Aramco_AI_Recruitment", posts: "28.4K", category: "استقطاب كفاءات" },
          { id: 4, title: "#ATS_Optimization", posts: "22.6K", category: "السير الذاتية وATS" },
          { id: 5, title: "#Tech_Innovations_2026", posts: "19.8K", category: "الابتكار والمشاريع" },
        ],
        suggestedAuthors: [
          {
            name: "جامعة الملك فهد (KFUPM)",
            title: "مركز التميز لأبحاث الذكاء الاصطناعي",
            avatar:
              "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&h=100&fit=crop",
            username: "kfupm-ai-research",
            articlesCount: 18,
            isVerified: true,
            accountType: "university",
          },
          {
            name: "شركة علم (Elm)",
            title: "إدارة استقطاب المواهب الوطنية",
            avatar:
              "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop",
            username: "elm-careers",
            articlesCount: 24,
            isVerified: true,
            accountType: "company",
          },
          {
            name: "أحمد الفارسي",
            title: "خبير استقطاب المواهب التقنية",
            avatar:
              "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop",
            username: "ahmed-alfarsi",
            articlesCount: 14,
            isVerified: true,
            accountType: "candidate",
          },
        ],
      }
    }
  }

  async getPostById(id: number | string): Promise<PostDetailResponse> {
    try {
      const { data } = await apiClient.get<PostDetailResponse>(
        API_CONFIG.ENDPOINTS.POSTS.DETAIL(id)
      )
      return data
    } catch {
      const numericId = Number(id)
      const post = this.localArticles.find((p) => p.id === numericId)
      if (!post) {
        throw new Error("Post not found")
      }
      const related = this.localArticles
        .filter((p) => p.id !== numericId && (p.accountType === post.accountType || p.category === post.category))
        .slice(0, 3)

      return { post, related }
    }
  }

  async getPostDetail(id: number | string): Promise<PostDetailResponse> {
    return this.getPostById(id)
  }

  async createPost(dto: CreatePostDTO): Promise<{ success: boolean; post: PostArticle }> {
    try {
      const { data } = await apiClient.post<{ success: boolean; post: PostArticle }>(
        API_CONFIG.ENDPOINTS.POSTS.CREATE,
        dto
      )
      return data
    } catch {
      const newId = Math.max(...this.localArticles.map((p) => p.id), 0) + 1
      const accountType = dto.accountType || "candidate"
      const defaultPostType =
        accountType === "university"
          ? "research_paper"
          : accountType === "company"
          ? "hiring_general"
          : "career_tips"

      const created: PostArticle = {
        id: newId,
        title: dto.title,
        slug: `post-${newId}`,
        summary: dto.summary || dto.content.slice(0, 140) + "...",
        content: dto.content,
        category: dto.category || "التطوير المهني",
        accountType,
        postType: dto.postType || defaultPostType,
        tags: dto.tags || [dto.category || "عام"],
        coverImage:
          dto.coverImage ||
          "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1200&h=600&fit=crop",
        mediaType: dto.mediaType || "image",
        videoUrl: dto.videoUrl,
        ctaText: dto.ctaText,
        ctaUrl: dto.ctaUrl,
        targetAudience: dto.targetAudience || {
          roles: accountType === "university" ? ["candidate", "company"] : accountType === "company" ? ["candidate"] : ["company"],
          targetSpecializations: ["الكل"],
          targetLocations: ["جميع مناطق المملكة"]
        },
        publishedAt: new Date().toISOString(),
        readTime: `${Math.max(2, Math.round(dto.content.split(/\s+/).length / 150))} دقائق قراءة`,
        views: 1,
        likes: 0,
        isLiked: false,
        author: {
          name: dto.authorName || (accountType === "university" ? "جامعة الملك سعود" : accountType === "company" ? "شركة وطنية" : "كاتب متميز"),
          title: dto.authorTitle || (accountType === "university" ? "شؤون الأبحاث والطلاب" : accountType === "company" ? "إدارة التوظيف" : "عضو مجتمع فائدة"),
          avatar:
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
          isVerified: true,
          username: dto.authorUsername || `user-${accountType}`,
          accountType,
        },
        teamAttribution: dto.teamName || dto.teamId ? {
          teamId: dto.teamId,
          teamName: dto.teamName || "فريق فائدة المهني",
          teamLogo: dto.teamLogo || null,
          memberName: dto.authorName || "عضو الفريق",
          memberRole: dto.teamMemberRole || dto.authorTitle || "Software Developer",
        } : null,
        comments: [],
        // budget fallback for offline
        budget: dto.budgetType ? {
          budgetType: dto.budgetType,
          totalBudget: dto.totalBudget ?? null,
          dailyBudget: dto.dailyBudget ?? null,
          currency: dto.currency || "SAR",
          durationDays: dto.durationDays ?? null,
        } : undefined,
        proposedReach: {
          isEstimate: true,
          label: "الوصول المقدر (تقديري)",
          min: null,
          max: null,
        },
      }
      this.localArticles.unshift(created)
      return { success: true, post: created }
    }
  }

  async toggleLike(id: number | string): Promise<{ success: boolean; likes: number; isLiked: boolean }> {
    try {
      const { data } = await apiClient.post<{ success: boolean; likes: number; isLiked: boolean }>(
        API_CONFIG.ENDPOINTS.POSTS.LIKE(id)
      )
      return data
    } catch {
      const post = this.localArticles.find((p) => p.id === Number(id))
      if (post) {
        post.isLiked = !post.isLiked
        post.likes = post.isLiked ? post.likes + 1 : Math.max(0, post.likes - 1)
        return { success: true, likes: post.likes, isLiked: post.isLiked }
      }
      return { success: true, likes: 1, isLiked: true }
    }
  }

  async addComment(
    id: number | string,
    text: string,
    authorOrParent?: string | number | null,
    parentIdOrAuthor?: number | string | null
  ): Promise<{ success: boolean; comment: PostComment; commentsCount: number }> {
    let parentId: number | null = null
    let author = "زائر مهتم"

    if (typeof authorOrParent === "number") {
      parentId = authorOrParent
      if (typeof parentIdOrAuthor === "string") author = parentIdOrAuthor
    } else if (typeof authorOrParent === "string") {
      author = authorOrParent
      if (typeof parentIdOrAuthor === "number") parentId = parentIdOrAuthor
    }

    try {
      const { data } = await apiClient.post<{
        success: boolean
        comment: PostComment
        commentsCount: number
      }>(API_CONFIG.ENDPOINTS.POSTS.COMMENTS(id), { text, parent_id: parentId, author })
      return data
    } catch {
      const post = this.localArticles.find((p) => p.id === Number(id))
      const newComment: PostComment = {
        id: (post?.comments?.length || 0) + 1,
        author,
        avatar:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
        text,
        content: text,
        time: "الآن",
        parentId: parentId || null,
        isOwner: true,
        replies: []
      }
      if (post) {
        if (!post.comments) post.comments = []
        if (parentId) {
          const parent = post.comments.find(c => c.id === parentId)
          if (parent) {
            if (!parent.replies) parent.replies = []
            parent.replies.push(newComment)
          } else {
            post.comments.push(newComment)
          }
        } else {
          post.comments.push(newComment)
        }
      }
      return {
        success: true,
        comment: newComment,
        commentsCount: post?.comments?.length || 1,
      }
    }
  }

  async editComment(
    commentId: number | string,
    text: string
  ): Promise<{ success: boolean; comment: PostComment }> {
    const { data } = await apiClient.put<{ success: boolean; comment: PostComment }>(
      API_CONFIG.ENDPOINTS.POSTS.COMMENT_EDIT(commentId),
      { text }
    )
    return data
  }

  async deleteComment(
    commentId: number | string
  ): Promise<{ success: boolean; message: string; commentsCount: number }> {
    const { data } = await apiClient.delete<{ success: boolean; message: string; commentsCount: number }>(
      API_CONFIG.ENDPOINTS.POSTS.COMMENT_DELETE(commentId)
    )
    return data
  }

  async shareCampaign(
    id: number | string,
    quote?: string
  ): Promise<{ success: boolean; sharesCount: number; share: any }> {
    const { data } = await apiClient.post<{ success: boolean; sharesCount: number; share: any }>(
      API_CONFIG.ENDPOINTS.POSTS.SHARE(id),
      { quote }
    )
    return data
  }

  async toggleSave(
    id: number | string
  ): Promise<{ success: boolean; isSaved: boolean; savesCount: number }> {
    const { data } = await apiClient.post<{ success: boolean; isSaved: boolean; savesCount: number }>(
      API_CONFIG.ENDPOINTS.POSTS.SAVE(id)
    )
    return data
  }

  async getSavedPosts(): Promise<{ posts: PostArticle[]; total: number }> {
    const { data } = await apiClient.get<{ posts: PostArticle[]; total: number }>(
      API_CONFIG.ENDPOINTS.POSTS.SAVED
    )
    return data
  }

  async getCampaignAnalytics(
    id: number | string
  ): Promise<{ success: boolean; analytics: CampaignAnalyticsData }> {
    const { data } = await apiClient.get<{ success: boolean; analytics: CampaignAnalyticsData }>(
      API_CONFIG.ENDPOINTS.POSTS.ANALYTICS(id)
    )
    return data
  }

  async getUserPublishedCampaigns(
    userType?: string,
    userId?: number | string
  ): Promise<{ success: boolean; campaigns: PostArticle[]; total: number }> {
    try {
      const { data } = await apiClient.get<{ success: boolean; campaigns: PostArticle[]; total: number }>(
        API_CONFIG.ENDPOINTS.POSTS.BY_USER,
        { params: { user_type: userType, user_id: userId } }
      )
      return data
    } catch {
      let filtered = this.localArticles
      if (userType) {
        filtered = filtered.filter((p) => p.accountType === userType)
      }
      return {
        success: true,
        campaigns: filtered,
        total: filtered.length,
      }
    }
  }

  async getNotifications(): Promise<{ success: boolean; notifications: NotificationItem[]; unreadCount: number }> {
    const { data } = await apiClient.get<{ success: boolean; notifications: NotificationItem[]; unreadCount: number }>(
      API_CONFIG.ENDPOINTS.NOTIFICATIONS.LIST
    )
    return data
  }

  async markNotificationRead(id: number | string): Promise<{ success: boolean }> {
    const { data } = await apiClient.patch<{ success: boolean }>(
      API_CONFIG.ENDPOINTS.NOTIFICATIONS.READ(id)
    )
    return data
  }

  async markAllNotificationsRead(): Promise<{ success: boolean }> {
    const { data } = await apiClient.post<{ success: boolean }>(
      API_CONFIG.ENDPOINTS.NOTIFICATIONS.READ_ALL
    )
    return data
  }
}

export const postsService = new PostsService()
