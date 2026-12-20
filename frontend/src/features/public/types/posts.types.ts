/**
 * features/public/types/posts.types.ts
 *
 * Domain types for Career Articles, Insights, and Community Posts.
 * Supports segmented content by account type (University, Company, Job Seeker)
 * and tailored post sub-types.
 */

export type AccountType = "all" | "university" | "company" | "candidate"

// ── Budget types ──
export type BudgetType = "free" | "total" | "daily"

export interface BudgetConfig {
  budgetType: BudgetType
  totalBudget?: number | null
  dailyBudget?: number | null
  currency?: string      // default 'SAR'
  durationDays?: number | null
  startDate?: string
  endDate?: string
}


/** Estimated/proposed reach — NEVER guaranteed, always labeled as estimate */
export interface ProposedReach {
  isEstimate: true        // always true — never mix with actual views
  label: string           // e.g. "الوصول المقدر (تقديري)"
  min?: number | null
  max?: number | null
}

export type UniversityPostType =
  | "research_paper"
  | "job_fair"
  | "achievement"
  | "innovation"
  | "awards"
  | "coop_partnerships"

export type CompanyPostType =
  | "hiring_general"
  | "hiring_specialized"
  | "brand_image"
  | "talent_pool"
  | "team_spotlight"
  | "company_innovation"
  | "thought_leadership"
  | "coop_opportunity"

export type CandidatePostType =
  | "portfolio_showcase"
  | "seeking_work"
  | "certifications"
  | "career_tips"
  | "coop_seeking"
  | "capstone_project"
  | "academic_skills"
  | "supervisor_endorsement"

export type PostType = UniversityPostType | CompanyPostType | CandidatePostType | string

export interface PostTypeOption {
  key: string
  accountType: "university" | "company" | "candidate"
  iconName?: string
  labels: {
    ar: string
    en: string
    hi: string
  }
  description?: {
    ar: string
    en: string
    hi: string
  }
}

export const ACCOUNT_POST_TYPES: Record<"university" | "company" | "candidate", PostTypeOption[]> = {
  university: [
    {
      key: "research_paper",
      accountType: "university",
      iconName: "FileText",
      labels: {
        ar: "أوراق بحثية ودراسات",
        en: "Research Papers & Studies",
        hi: "शोध पत्र और अध्ययन",
      },
      description: {
        ar: "نشر الأبحاث العلمية المحكمة والدراسات الأكاديمية",
        en: "Peer-reviewed scientific research and academic discoveries",
        hi: "समीक्षित वैज्ञानिक शोध और अकादमिक अध्ययन",
      },
    },
    {
      key: "job_fair",
      accountType: "university",
      iconName: "Calendar",
      labels: {
        ar: "معارض وملتقيات التوظيف",
        en: "Job Fairs & Career Days",
        hi: "रोजगार मेला और करियर दिवस",
      },
      description: {
        ar: "أيام المهن، ملتقيات التوظيف، وبرامج ربط الخريجين بالشركات",
        en: "Career exhibitions, student hiring fairs, and industry networking",
        hi: "करियर प्रदर्शनियां और छात्र भर्ती मेले",
      },
    },
    {
      key: "achievement",
      accountType: "university",
      iconName: "Award",
      labels: {
        ar: "إنجازات واعتمادات أكاديمية",
        en: "Academic Achievements & Accreditations",
        hi: "शैक्षणिक उपलब्धियां व मान्यताएं",
      },
      description: {
        ar: "الاعتمادات المؤسسية الدولية وتخريج الدفعات المتميزة",
        en: "Institutional accreditations and outstanding cohort graduations",
        hi: "संस्थागत मान्यता और उत्कृष्ट छात्र उपलब्धियां",
      },
    },
    {
      key: "innovation",
      accountType: "university",
      iconName: "Lightbulb",
      labels: {
        ar: "ابتكارات وبراءات اختراع",
        en: "Innovations & Patents",
        hi: "नवाचार और पेटेंट",
      },
      description: {
        ar: "مشاريع التخرج الريادية وبراءات الاختراع والحلول التقنية",
        en: "Student graduation innovations, patents, and tech spinoffs",
        hi: "स्नातक नवाचार, पेटेंट और तकनीकी समाधान",
      },
    },
    {
      key: "awards",
      accountType: "university",
      iconName: "Trophy",
      labels: {
        ar: "جوائز وتصنيفات دولية",
        en: "International Awards & Rankings",
        hi: "अंतर्राष्ट्रीय पुरस्कार व रैंकिंग",
      },
      description: {
        ar: "حصد المراكز المتقدمة في التصنيفات العالمية والمسابقات الدولية",
        en: "Global university rankings (QS/THE) and international student awards",
        hi: "वैश्विक विश्वविद्यालय रैंकिंग और अंतर्राष्ट्रीय पुरस्कार",
      },
    },
    {
      key: "coop_partnerships",
      accountType: "university",
      iconName: "GraduationCap",
      labels: {
        ar: "شراكات التدريب التعاوني والإشراف الميداني",
        en: "Co-op Corporate Partnerships & Supervision",
        hi: "सहकारी कॉर्पोरेट भागीदारी और पर्यवेक्षण",
      },
      description: {
        ar: "تنسيق الشراكات مع كبرى الشركات لرعاية وتدريب الطلاب المتوقع تخرجهم ومتابعة تقييمهم الأكاديمي",
        en: "Partnering with leading employers to sponsor and supervise graduating seniors for graduation credit",
        hi: "स्नातक होने वाले छात्रों को प्रायोजित और पर्यवेक्षण करने के लिए कंपनियों से साझेदारी",
      },
    },
  ],

  company: [
    {
      key: "hiring_general",
      accountType: "company",
      iconName: "Users",
      labels: {
        ar: "بحث عام عن كفاءات",
        en: "General Talent Hiring",
        hi: "सामान्य प्रतिभा खोज",
      },
      description: {
        ar: "حملات التوظيف المفتوحة والفرص لجميع التخصصات والمستويات",
        en: "Open recruitment campaigns across multiple departments and levels",
        hi: "विभिन्न विभागों के लिए सामान्य भर्ती अभियान",
      },
    },
    {
      key: "hiring_specialized",
      accountType: "company",
      iconName: "Target",
      labels: {
        ar: "استقطاب كفاءات تخصصية",
        en: "Specialized Talent Search",
        hi: "विशिष्ट प्रतिभा खोज",
      },
      description: {
        ar: "فرص وظيفية دقيقة في مجالات الذكاء الاصطناعي، الأمن السيبراني، والسحابة",
        en: "Niche roles in AI, Cloud, Cybersecurity, Fintech, and Engineering",
        hi: "एआई, क्लाउड और साइबर सुरक्षा में विशिष्ट भूमिकाएं",
      },
    },
    {
      key: "brand_image",
      accountType: "company",
      iconName: "Sparkles",
      labels: {
        ar: "ثقافة وبيئة العمل",
        en: "Brand Image & Work Culture",
        hi: "ब्रांड छवि और कार्य संस्कृति",
      },
      description: {
        ar: "استعراض بيئة العمل الجاذبة، مزايا الموظفين، والمبادرات الداخلية",
        en: "Showcasing employer branding, workplace perks, and corporate values",
        hi: "कार्यस्थल संस्कृति, लाभ और कॉर्पोरेट मूल्यों का प्रदर्शन",
      },
    },
    {
      key: "talent_pool",
      accountType: "company",
      iconName: "Database",
      labels: {
        ar: "بناء قاعدة مواهب مستقبلية",
        en: "Talent Community & Pool",
        hi: "टैलेंट पूल और कम्युनिटी निर्माण",
      },
      description: {
        ar: "تسويق المنشأة وبناء علاقات مستدامة مع الكفاءات للتوظيف المستقبلي",
        en: "Building long-term engagement with prospective candidates and graduates",
        hi: "भावी उम्मीदवारों और स्नातकों के साथ दीर्घकालिक जुड़ाव",
      },
    },
    {
      key: "team_spotlight",
      accountType: "company",
      iconName: "UserCheck",
      labels: {
        ar: "التعريف بالفريق والقيادات",
        en: "Team & Leadership Spotlight",
        hi: "टीम और नेतृत्व की पहचान",
      },
      description: {
        ar: "تسليط الضوء على قيادات الشركة، فرق العمل، وقصص النجاح الفردية",
        en: "Spotlighting executives, high-performing teams, and employee stories",
        hi: "अधिकारियों, टीमों और कर्मचारी सफलता की कहानियों पर प्रकाश",
      },
    },
    {
      key: "company_innovation",
      accountType: "company",
      iconName: "Zap",
      labels: {
        ar: "إنجازات وابتكارات المنشأة",
        en: "Corporate Achievements & Innovations",
        hi: "कंपनी उपलब्धियां और नवाचार",
      },
      description: {
        ar: "إطلاق منتجات رقمية جديدة، توسعات السوق، والحلول التقنية المبتكرة",
        en: "New product launches, digital transformations, and industry milestones",
        hi: "नए उत्पाद लॉन्च और डिजिटल नवाचार मील के पत्थर",
      },
    },
    {
      key: "thought_leadership",
      accountType: "company",
      iconName: "Bookmark",
      labels: {
        ar: "رسالة علمية وصناعية ملهمة",
        en: "Scientific & Industry Insight",
        hi: "वैज्ञानिक और उद्योग संदेश",
      },
      description: {
        ar: "رؤى استراتيجية ومقالات قيادية حول مستقبل الصناعة واقتصاد المعرفة",
        en: "Executive thought leadership, market outlooks, and industrial foresight",
        hi: "उद्योग के भविष्य और नवाचार पर रणनीतिक अंतर्दृष्टि",
      },
    },
    {
      key: "coop_opportunity",
      accountType: "company",
      iconName: "GraduationCap",
      labels: {
        ar: "طرح برامج التدريب التعاوني للطلاب",
        en: "University Co-op Training Program",
        hi: "विश्वविद्यालय सहकारी प्रशिक्षण कार्यक्रम",
      },
      description: {
        ar: "استقطاب طلاب الجامعات قبل التخرج لبرامج التدريب التعاوني والإشراف الميداني في الشركة",
        en: "Recruiting university undergraduate seniors for semester-long co-op and field supervision programs",
        hi: "सेमेस्टर-लंबे सहकारी प्रशिक्षण और पर्यवेक्षण के लिए स्नातक पूर्व छात्रों की भर्ती",
      },
    },
  ],

  candidate: [
    {
      key: "coop_seeking",
      accountType: "candidate",
      iconName: "GraduationCap",
      labels: {
        ar: "طلب فرصة تدريب تعاوني (متطلب تخرج)",
        en: "Co-op Training Request (Graduation Requirement)",
        hi: "सहकारी प्रशिक्षण अनुरोध (स्नातक आवश्यकता)",
      },
      description: {
        ar: "طالب جامعي قيد التخرج يبحث عن فرصة تدريب تعاوني معتمدة لإتمام الساعات الأكاديمية المطلوبة للتخرج (لم يتخرج بعد)",
        en: "Undergraduate student seeking verified cooperative training placement to fulfill graduation credit (not graduated yet)",
        hi: "स्नातक क्रेडिट पूरा करने के लिए सत्यापित सहकारी प्रशिक्षण इंटर्नशिप की तलाश (अभी स्नातक नहीं हुआ)",
      },
    },
    {
      key: "capstone_project",
      accountType: "candidate",
      iconName: "Rocket",
      labels: {
        ar: "استعراض مشروع التخرج الأكاديمي",
        en: "Senior Capstone & Graduation Project",
        hi: "कैपस्टोन और स्नातक प्रोजेक्ट",
      },
      description: {
        ar: "مشاركة أفكار وحلول مشروع التخرج الأكاديمي، إشراف الدكاترة، والنموذج الأولي للابتكار التقني",
        en: "Showcasing senior capstone design, academic supervisor, and real-world problem solving",
        hi: "सीनियर कैपस्टोन डिज़ाइन, अकादमिक सुपरवाइजर और समाधानों का प्रदर्शन",
      },
    },
    {
      key: "academic_skills",
      accountType: "candidate",
      iconName: "Award",
      labels: {
        ar: "سجل المقررات والمهارات الجامعية (GPA)",
        en: "Coursework & Academic Skills (GPA)",
        hi: "कोर्सवर्क और अकादमिक कौशल (जीपीए)",
      },
      description: {
        ar: "استعراض المعدل التراكمي المتميز، المقررات المتفوق بها، والمهارات المكتسبة في المعامل الجامعية",
        en: "Highlighting GPA, standout university coursework, and laboratory competencies",
        hi: "जीपीए, प्रमुख विश्वविद्यालय कोर्सवर्क और प्रयोगशाला क्षमताओं को प्रदर्शित करना",
      },
    },
    {
      key: "supervisor_endorsement",
      accountType: "candidate",
      iconName: "BookOpen",
      labels: {
        ar: "خطاب التزكية والإشراف الأكاديمي",
        en: "Academic Recommendation & Supervision",
        hi: "अकादमिक सिफारिश और पर्यवेक्षण",
      },
      description: {
        ar: "توثيق التوصيات الرسمية من المشرف الأكاديمي بالجامعة وإثبات الجاهزية للتدريب الميداني بالشركة",
        en: "Faculty advisor recommendation letters and university verification for workplace entry",
        hi: "संकाय सलाहकार सिफारिश पत्र और कार्यस्थल प्रवेश सत्यापन",
      },
    },
    {
      key: "portfolio_showcase",
      accountType: "candidate",
      iconName: "Briefcase",
      labels: {
        ar: "استعراض مشاريع وأعمال مهنية",
        en: "Professional Portfolio Showcase",
        hi: "व्यावसायिक पोर्टफोलियो प्रदर्शन",
      },
      description: {
        ar: "مشاركة المشاريع العملية السابقة، روابط البرمجة، والحلول المنفذة للشركات والعملاء",
        en: "Showcase real-world projects, GitHub repositories, and client case studies",
        hi: "वास्तविक दुनिया की परियोजनाओं और कोड का प्रदर्शन",
      },
    },
    {
      key: "seeking_work",
      accountType: "candidate",
      iconName: "Search",
      labels: {
        ar: "متاح لفرص العمل والتوظيف الفوري",
        en: "Open to Full-Time Work",
        hi: "फुल-टाइम काम के अवसर के लिए उपलब्ध",
      },
      description: {
        ar: "إعلان الجاهزية الوظيفية للخريجين وأصحاب الخبرات واستعراض التخصص وسنوات الخبرة",
        en: "Announcing full-time job readiness for graduates, target role preferences, and availability",
        hi: "स्नातकों के लिए पूर्णकालिक नौकरी की तत्परता और उपलब्धता की घोषणा",
      },
    },
    {
      key: "certifications",
      accountType: "candidate",
      iconName: "ShieldCheck",
      labels: {
        ar: "شهادات مهنية وإنجازات معتمدة",
        en: "Professional Certifications & Milestones",
        hi: "प्रमाणपत्र और मील के पत्थर",
      },
      description: {
        ar: "توثيق الشهادات التخصصية العالمية (AWS, PMP, CFA) ومسابقات الهاكاثون",
        en: "Professional certifications, hackathon wins, and verified credentials",
        hi: "पेशेवर प्रमाणपत्र और हैकथॉन जीत का सत्यापन",
      },
    },
    {
      key: "career_tips",
      accountType: "candidate",
      iconName: "BookOpen",
      labels: {
        ar: "مقالات وتجارب مهنية متقدمة",
        en: "Career Insights & Thought Leadership",
        hi: "करियर सुझाव और अनुभव",
      },
      description: {
        ar: "مشاركة الدروس المستفادة، نصائح المقابلات، وحلول المشاكل التقنية في الميدان",
        en: "Sharing interview lessons, learning journeys, and technical guides",
        hi: "इंटरव्यू टिप्स और सीखने के अनुभवों को साझा करना",
      },
    },
  ],
}

export interface PostAuthor {
  name: string
  title: string
  avatar: string
  isVerified?: boolean
  username: string
  accountType?: "university" | "company" | "candidate"
  organizationName?: string
  badge?: string
  bio?: string
  department?: string
  website?: string
  followersCount?: number
  postsCount?: number
}

export interface PostMediaSlide {
  id: number | string
  type: "image" | "video"
  url: string
  thumbnail?: string
  title?: string
  aspectRatio?: "square" | "landscape" | "portrait"
}

export interface PostContributor {
  name: string
  role: string
  department?: string
  squad?: string
  avatar?: string
  field: string
  contributionSummary?: string
  profileUrl?: string
  skills?: string[]
}

export interface StorySlide {
  id: string | number
  mediaUrl: string
  mediaType: "image" | "video"
  duration?: number
  caption?: string
  ctaText?: string
  ctaUrl?: string
}

export interface StoryItem {
  id: string
  authorName: string
  authorRole: string
  authorAvatar: string
  accountType: "university" | "company" | "candidate" | "team"
  isVerified?: boolean
  hasUnseen?: boolean
  slides: StorySlide[]
  contributor?: PostContributor
}

export interface PostComment {
  id: number
  author: string
  avatar: string
  text: string
  content?: string
  time: string
  createdAt?: string
  authorTitle?: string
  authorUsername?: string
  userType?: string
  userId?: number
  parentId?: number | null
  isOwner?: boolean
  replies?: PostComment[]
}

export type TargetAudienceRole = "all" | "candidate" | "company" | "university"

export interface CampaignAudience {
  roles: ("candidate" | "company" | "university")[]
  targetSpecializations?: string[]
  targetLocations?: string[]
  experienceLevels?: string[]
}

export interface PostArticle {
  id: number
  title: string
  slug: string
  summary: string
  content: string
  category: string
  accountType: "university" | "company" | "candidate"
  postType: string
  postTypeLabel?: {
    ar: string
    en: string
    hi: string
  }
  tags: string[]
  coverImage: string
  mediaType?: "image" | "video" | "document"
  videoUrl?: string
  documentUrl?: string
  documentTitle?: string
  ctaText?: string
  ctaUrl?: string
  targetAudience?: CampaignAudience
  publishedAt: string
  readTime: string
  views: number
  likes: number
  commentsCount?: number
  sharesCount?: number
  savesCount?: number
  isLiked?: boolean
  isSaved?: boolean
  status?: string
  author: PostAuthor
  comments?: PostComment[]
  // Instagram-Style Multi-Media Carousel (2-5 slides)
  mediaSlides?: PostMediaSlide[]
  // Team Attribution Header (Team Logo + Underlined Name above Member Name & Role)
  teamAttribution?: PostTeamAttribution | null
  // Team Member Contributor Attribution (e.g. Zaid - UI Designer from Creative Squad)
  contributor?: PostContributor
  // Clickable Hashtags
  hashtags?: string[]
  // Role-Specific High-Impact Dwell Time Artifacts
  coopDetails?: {
    completedHours: number
    totalHours: number
    supervisorName: string
    supervisorTitle?: string
    supervisorDepartment?: string
    universityName: string
    hostCompanyName: string
  }
  marketDetails?: {
    valuationRange: string
    atsScore: number
    readiness: string
  }
  doctorDetails?: {
    facultySeal: string
    department: string
    supervisedStudentsCount: number
  }
  companyDetails?: {
    jobRole: string
    placementType: string
    location: string
  }
  // ── Budget & Estimated Reach ──
  budget?: BudgetConfig
  proposedReach?: ProposedReach
  contents?: CampaignContent[]
}

export interface PostTeamAttribution {
  teamId?: number | string | null
  teamName: string
  teamLogo?: string | null
  memberName?: string
  memberRole?: string
}

export interface CampaignContent {
  id: number
  campaign_id: number
  campaignId?: number
  content_type: string
  contentType?: string
  title?: string | null
  description?: string | null
  text_content?: string | null
  textContent?: string | null
  file_url?: string | null
  fileUrl?: string | null
  media_type?: string | null
  mediaType?: string | null
  display_order: number
  displayOrder?: number
  created_at?: string
  createdAt?: string
}

export interface NotificationItem {
  id: number
  recipientType: string
  recipientId: number
  actor: {
    type: string
    id: number
    name: string
    avatar: string
  }
  actionType: "like" | "comment" | "share" | "reply" | "interview_scheduled" | (string & {})
  campaignId?: number
  commentId?: number
  title: string
  message: string
  isRead: boolean
  readAt?: string
  createdAt?: string
}

export interface CampaignAnalyticsData {
  campaign_id: number
  title: string
  created_at?: string
  // ── ACTUAL real metrics from DB ──
  actual?: {
    views: number
    likes: number
    comments: number
    shares: number
    saves: number
    total_engagements: number
    engagement_rate: number
  }
  // ── ESTIMATED/PROPOSED reach (budget-based, never guaranteed) ──
  estimated?: {
    isEstimate: true
    label: string
    proposedReachMin?: number | null
    proposedReachMax?: number | null
    budgetType?: string
    totalBudget?: number | null
    dailyBudget?: number | null
    currency?: string
    durationDays?: number | null
  }
  // backward-compat flat fields
  views: number
  likes: number
  comments: number
  shares: number
  saves: number
  total_engagements: number
  engagement_rate: number
  recent_likes?: { user_name: string; user_type: string; time: string }[]
  recent_comments?: { author: string; content: string; time: string }[]
  recent_shares?: { user_name: string; quote?: string; time: string }[]
}

export interface PostCategory {
  name: string
  key: string
  count: number
}

export interface TrendingTopic {
  id: number
  title: string
  posts: string
  category: string
}

export interface SuggestedAuthor {
  name: string
  title: string
  avatar: string
  username: string
  articlesCount: number
  isVerified?: boolean
  accountType?: "university" | "company" | "candidate"
}

export interface PostsResponse {
  posts: PostArticle[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  categories: PostCategory[]
  trendingTopics: TrendingTopic[]
  suggestedAuthors: SuggestedAuthor[]
}

export interface PostDetailResponse {
  post: PostArticle
  related: PostArticle[]
}

export interface CreatePostDTO {
  title: string
  summary?: string
  content: string
  category?: string
  accountType?: "university" | "company" | "candidate"
  postType?: string
  coverImage?: string
  mediaType?: "image" | "video" | "document"
  videoUrl?: string
  documentUrl?: string
  documentTitle?: string
  ctaText?: string
  ctaUrl?: string
  targetAudience?: CampaignAudience
  tags?: string[]
  authorName?: string
  authorTitle?: string
  authorUsername?: string
  teamId?: number | string | null
  teamName?: string
  teamLogo?: string | null
  teamMemberRole?: string
  // ── Budget (optional, flows to backend) ──
  budgetType?: BudgetType
  totalBudget?: number | null
  dailyBudget?: number | null
  currency?: string
  durationDays?: number | null
  startDate?: string
  endDate?: string
}

// ── Structured Professional Activity & Milestone Types ──
export type ProfessionalActivityType =
  | "started_position"
  | "joined_company"
  | "completed_project"
  | "added_experience"
  | "completed_coop"
  | "added_qualification"
  | "completed_certification"
  | "professional_milestone"

export interface ProfessionalActivityItem {
  id: string | number
  type: ProfessionalActivityType
  badgeLabel: {
    ar: string
    en: string
    hi?: string
  }
  employeeName: string
  employeeRole: string
  employeeAvatar?: string
  isVerified?: boolean
  currentPosition: string
  companyName: string
  companyLogo?: string
  companyTier?: string
  institutionName?: string
  statusText: {
    ar: string
    en: string
    hi?: string
  }
  timestamp: string
  dateFormatted: string
  details?: {
    description?: string
    projectScale?: string
    projectOutcome?: string
    degreeOrCertName?: string
    skills?: string[]
    verifiedBy?: string
    coopHours?: number
  }
}


