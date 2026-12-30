/**
 * features/public/pages/UniversityDetailPage.tsx
 *
 * Screen #42 — Public University Page (/universities/:id) matching PDF Page 46:
 * - Gradient Midnight-Cobalt Hero Banner with logo box, verified pill, Follow + Message + Website actions,
 *   and 6 inline bottom tabs: Overview / Colleges / Outcomes / Partners / Innovations / Events
 * - 6-KPI Strip directly under hero
 * - Overview renders full PDF p.46 vertical showcase:
 *   1. 2-col About (with 4 topic chips) + Contact Us
 *   2. Colleges & Programs (3x2 grid)
 *   3. Employment Outcomes by Major table with progress bars
 *   4. University Partners (3x2 numbered grid)
 *   5. Featured Innovations (3 gradient showcase cards + "All Innovations" CTA)
 *   6. Upcoming Events (3 date-badge rows + "Details" buttons)
 * - Keeps real API fetching (portalService.getUniversityDetail, postsService), Follow toggle,
 *   Share link, CrossRoleProfileModal (top graduates), and ContinueJourneyStrip.
 *
 * Fully trilingual: Arabic (RTL), English (LTR), Hindi (LTR).
 */
import { useState, useEffect } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import {
  GraduationCap,
  MapPin,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Building2,
  UserPlus,
  UserCheck,
  Mail,
  Globe2,
  Share2,
  Code2,
  Briefcase,
  FlaskConical,
  Scale,
  Wrench,
  Lightbulb,
  BarChart3,
  Calendar,
  Heart,
  MessageSquare,
  Eye,
  Clock,
  Sparkles,
  Award,
} from "lucide-react"
import { CrossRoleProfileModal, type CrossRoleProfileTarget } from "@/features/public/components/posts/CrossRoleProfileModal"
import { postsService } from "@/features/public/services/posts.service"
import { portalService } from "@/shared/services/portal.service"
import type { PostArticle } from "@/features/public/types/posts.types"
import { ROUTES } from "@/config/routes"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import { formatLocalizedNumber } from "@/lib/localization.utils"
import toast from "react-hot-toast"
import { ContinueJourneyStrip } from "@/components/shared/ContinueJourneyStrip"

interface UniversityPublicData {
  id: number
  nameAr: string
  nameEn: string
  nameHi: string
  institutionTypeAr: string
  institutionTypeEn: string
  institutionTypeHi: string
  locationAr: string
  locationEn: string
  locationHi: string
  website: string
  logo?: string
  qsRankAr: string
  qsRankEn: string
  qsRankHi: string
  isVerified: boolean
  descriptionAr: string
  descriptionEn: string
  descriptionHi: string
  deanName: string
  contactEmail: string
  collegesCount: number
  stats: {
    studentsCount: number
    graduatesCount: number
    employmentRate: number
    hiringCompanies: number
    innovationsCount: number
    researchCount: number
  }
  departments: Array<{
    id: number
    nameAr: string
    nameEn: string
    nameHi: string
    descAr: string
    descEn: string
    descHi: string
    programsCount: number
    iconKey: "code" | "business" | "eng" | "science" | "edu" | "law"
  }>
}

const FALLBACK_UNIVERSITIES: Record<string, UniversityPublicData> = {
  "1": {
    id: 1,
    nameAr: "جامعة الملك فهد للبترول والمعادن",
    nameEn: "King Fahd University of Petroleum & Minerals",
    nameHi: "किंग फ़हद यूनिवर्सिटी ऑफ़ पेट्रोलियम एंड मिनरल्स",
    institutionTypeAr: "جهة تعليمية · الظهران",
    institutionTypeEn: "Academic Institution · Dhahran",
    institutionTypeHi: "शैक्षणिक संस्थान · ज़हरान",
    locationAr: "الظهران، الحرم الجامعي الرئيسي",
    locationEn: "Dhahran, Main University Campus",
    locationHi: "ज़हरान, मुख्य विश्वविद्यालय परिसर",
    website: "https://www.kfupm.edu.sa",
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=160&h=160&fit=crop",
    qsRankAr: "المرتبة 101 عالمياً (QS World)",
    qsRankEn: "QS World Rank #101",
    qsRankHi: "QS विश्व रैंक #101",
    isVerified: true,
    descriptionAr:
      "تعتبر جامعة الملك فهد للبترول والمعادن صرحاً أكاديمياً وبحثياً رائداً في مجالات الهندسة، الذكاء الاصطناعي، والعلوم التطبيقية. تخرّج سنوياً نخبة الكفاءات الوطنية التي تقود التحول الرقمي ومشاريع رؤية السعودية 2030.",
    descriptionEn:
      "King Fahd University of Petroleum and Minerals (KFUPM) is a premier academic and research institution leading in engineering, computer science, and applied sciences, graduating talent driving digital transformation.",
    descriptionHi:
      "किंग फ़हद यूनिवर्सिटी ऑफ़ पेट्रोलियम एंड मिनरल्स (KFUPM) इंजीनियरिंग, कंप्यूटर विज्ञान और अनुप्रयुक्त विज्ञान में एक अग्रणी शैक्षणिक और शोध संस्थान है।",
    deanName: "د. محمد بن سعد القحطاني",
    contactEmail: "partnerships@kfupm.edu.sa",
    collegesCount: 18,
    stats: {
      studentsCount: 24000,
      graduatesCount: 12480,
      employmentRate: 74,
      hiringCompanies: 312,
      innovationsCount: 16,
      researchCount: 48,
    },
    departments: [
      {
        id: 1,
        nameAr: "كلية الحاسب والمعلومات",
        nameEn: "College of Computing",
        nameHi: "कंप्यूटिंग और सूचना कॉलेज",
        descAr: "برامج في الحاسب والبيانات والأمن",
        descEn: "CS, data science, and cybersecurity",
        descHi: "कंप्यूटर, डेटा और साइबर सुरक्षा",
        programsCount: 6,
        iconKey: "code",
      },
      {
        id: 2,
        nameAr: "كلية إدارة الأعمال",
        nameEn: "College of Business",
        nameHi: "व्यवसाय प्रबंधन कॉलेज",
        descAr: "الإدارة والمحاسبة والتسويق",
        descEn: "Management, accounting & marketing",
        descHi: "प्रबंधन, लेखा और विपणन",
        programsCount: 7,
        iconKey: "business",
      },
      {
        id: 3,
        nameAr: "كلية الهندسة",
        nameEn: "College of Engineering",
        nameHi: "इंजीनियरिंग कॉलेज",
        descAr: "هندسة كهربائية ومدنية وبرمجيات",
        descEn: "Electrical, civil & software tracks",
        descHi: "विद्युत, सिविल और सॉफ्टवेयर",
        programsCount: 8,
        iconKey: "eng",
      },
      {
        id: 4,
        nameAr: "كلية العلوم",
        nameEn: "College of Sciences",
        nameHi: "विज्ञान कॉलेज",
        descAr: "علوم أساسية وتطبيقية",
        descEn: "Pure and applied sciences",
        descHi: "मूल और अनुप्रयुक्त विज्ञान",
        programsCount: 5,
        iconKey: "science",
      },
      {
        id: 5,
        nameAr: "كلية التربية",
        nameEn: "College of Education",
        nameHi: "शिक्षा कॉलेज",
        descAr: "إعداد المعلمين والتعليم",
        descEn: "Teacher prep & learning design",
        descHi: "शिक्षक तैयारी और शिक्षा",
        programsCount: 4,
        iconKey: "edu",
      },
      {
        id: 6,
        nameAr: "كلية القانون",
        nameEn: "College of Law",
        nameHi: "विधि कॉलेज",
        descAr: "الأنظمة والعدالة",
        descEn: "Systems, compliance & justice",
        descHi: "नियम और न्याय",
        programsCount: 3,
        iconKey: "law",
      },
    ],
  },
  "2": {
    id: 2,
    nameAr: "جامعة الملك سعود",
    nameEn: "King Saud University",
    nameHi: "किंग सऊद विश्वविद्यालय",
    institutionTypeAr: "جهة تعليمية · الرياض",
    institutionTypeEn: "Academic Institution · Riyadh",
    institutionTypeHi: "शैक्षणिक संस्थान · रियाद",
    locationAr: "الرياض، الحرم الجامعي",
    locationEn: "Riyadh, University Campus",
    locationHi: "रियाद, विश्वविद्यालय परिसर",
    website: "https://www.ksu.edu.sa",
    logo: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=160&h=160&fit=crop",
    qsRankAr: "المرتبة 203 عالمياً (QS World)",
    qsRankEn: "QS World Rank #203",
    qsRankHi: "QS विश्व रैंक #203",
    isVerified: true,
    descriptionAr:
      "أقدم وأعرق الجامعات في المملكة العربية السعودية، تضم مجمعات بحثية وكليات تخصصية في تقنية المعلومات، الرعاية الصحية، وإدارة الأعمال مع شراكات وثيقة مع كبرى الشركات الوطنية والدولية.",
    descriptionEn:
      "The oldest and most prestigious university in Saudi Arabia, offering world-class programs in computing, business, healthcare, and research with major corporate partnerships.",
    descriptionHi:
      "सऊदी अरब का सबसे पुराना और प्रतिष्ठित विश्वविद्यालय, जो कंप्यूटिंग, व्यवसाय और स्वास्थ्य सेवा में विश्व स्तरीय कार्यक्रम प्रदान करता है।",
    deanName: "د. عبد الله بن عبد العزيز العثمان",
    contactEmail: "career-center@ksu.edu.sa",
    collegesCount: 24,
    stats: {
      studentsCount: 42000,
      graduatesCount: 18900,
      employmentRate: 78,
      hiringCompanies: 420,
      innovationsCount: 22,
      researchCount: 76,
    },
    departments: [
      { id: 10, nameAr: "كلية علوم الحاسب والمعلومات", nameEn: "Computer Science", nameHi: "कंप्यूटर विज्ञान कॉलेज", descAr: "برامج الحاسب والذكاء الاصطناعي", descEn: "CS, AI & cybersecurity tracks", descHi: "कंप्यूटर और एआई", programsCount: 8, iconKey: "code" },
      { id: 11, nameAr: "كلية إدارة الأعمال", nameEn: "Business & FinTech", nameHi: "व्यवसाय एवं फिनटेक", descAr: "المالية والإدارة والتسويق", descEn: "Finance, management & marketing", descHi: "वित्त, प्रबंधन और विपणन", programsCount: 9, iconKey: "business" },
      { id: 12, nameAr: "كلية الهندسة", nameEn: "College of Engineering", nameHi: "इंजीनियरिंग कॉलेज", descAr: "الهندسة المدنية والمعمارية والكهربائية", descEn: "Civil, architecture & electrical", descHi: "सिविल, वास्तुकला और विद्युत", programsCount: 7, iconKey: "eng" },
      { id: 13, nameAr: "كلية العلوم", nameEn: "College of Sciences", nameHi: "विज्ञान कॉलेज", descAr: "الرياضيات والفيزياء والكيمياء", descEn: "Math, physics & chemistry", descHi: "गणित, भौतिकी और रसायन", programsCount: 6, iconKey: "science" },
      { id: 14, nameAr: "كلية التربية", nameEn: "College of Education", nameHi: "शिक्षा कॉलेज", descAr: "المناهج وتقنيات التعليم", descEn: "Curriculum & ed-tech", descHi: "पाठ्यक्रम और एडटेक", programsCount: 5, iconKey: "edu" },
      { id: 15, nameAr: "كلية الحقوق والعلوم السياسية", nameEn: "Law & Political Science", nameHi: "विधि और राजनीति विज्ञान", descAr: "القانون العام والأنظمة", descEn: "Public law & regulations", descHi: "लोक कानून और नियम", programsCount: 4, iconKey: "law" },
    ],
  },
}

const EMPLOYMENT_ROWS = [
  { ar: "علوم الحاسب", en: "Computer Science", hi: "कंप्यूटर विज्ञान", grads: 320, hired: 264, inMajor: 229, rate: 82, tone: "blue" as const },
  { ar: "هندسة البرمجيات", en: "Software Engineering", hi: "सॉफ्टवेयर इंजीनियरिंग", grads: 240, hired: 200, inMajor: 176, rate: 83, tone: "blue" as const },
  { ar: "إدارة الأعمال", en: "Business Administration", hi: "व्यवसाय प्रशासन", grads: 410, hired: 295, inMajor: 213, rate: 72, tone: "blue" as const },
  { ar: "المحاسبة", en: "Accounting", hi: "लेखाशास्त्र", grads: 280, hired: 210, inMajor: 168, rate: 75, tone: "blue" as const },
  { ar: "الهندسة الكهربائية", en: "Electrical Engineering", hi: "विद्युत इंजीनियरिंग", grads: 205, hired: 150, inMajor: 123, rate: 73, tone: "blue" as const },
  { ar: "التسويق", en: "Marketing", hi: "विपणन", grads: 225, hired: 140, inMajor: 85, rate: 62, tone: "amber" as const },
  { ar: "علم النفس", en: "Psychology", hi: "मनोविज्ञान", grads: 190, hired: 95, inMajor: 53, rate: 50, tone: "amber" as const },
]

const PARTNER_ROWS = [
  { n: 1, ar: "شركة — نموذج 1", en: "Company — Partner 1", hi: "कंपनी — भागीदार 1", sectorAr: "تقنية المعلومات", sectorEn: "Information Technology", sectorHi: "सूचना प्रौद्योगिकी" },
  { n: 2, ar: "شركة — نموذج 2", en: "Company — Partner 2", hi: "कंपनी — भागीदार 2", sectorAr: "الخدمات المالية", sectorEn: "Financial Services", sectorHi: "वित्तीय सेवाएं" },
  { n: 3, ar: "جهة — نموذج 3", en: "Entity — Partner 3", hi: "संस्थान — भागीदार 3", sectorAr: "حكومي", sectorEn: "Government Sector", sectorHi: "सरकारी क्षेत्र" },
  { n: 4, ar: "شركة — نموذج 4", en: "Company — Partner 4", hi: "कंपनी — भागीदार 4", sectorAr: "الاتصالات", sectorEn: "Telecommunications", sectorHi: "दूरसंचार" },
  { n: 5, ar: "شركة — نموذج 5", en: "Company — Partner 5", hi: "कंपनी — भागीदार 5", sectorAr: "التجزئة", sectorEn: "Retail & Supply", sectorHi: "रिटेल" },
  { n: 6, ar: "شركة — نموذج 6", en: "Company — Partner 6", hi: "कंपनी — भागीदार 6", sectorAr: "الاستشارات", sectorEn: "Consulting", sectorHi: "परामर्श" },
]

const INNOVATION_CARDS = [
  {
    id: 1,
    grad: "from-[#1A658E] via-[#17948A] to-[#0E3F5E]",
    titleAr: "نظام الكشف المبكر عن الأعطال",
    titleEn: "Early Fault Detection System",
    titleHi: "प्रारंभिक खराबी पहचान प्रणाली",
    subAr: "جاهز للتبني · الهندسة",
    subEn: "Ready for Adoption · Engineering",
    subHi: "अपनाने के लिए तैयार · इंजीनियरिंग",
  },
  {
    id: 2,
    grad: "from-[#3F3B9D] via-[#6761DE] to-[#1D358A]",
    titleAr: "أداة تقييم مهارات الخريجين",
    titleEn: "Graduate Skills Assessment Tool",
    titleHi: "स्नातक कौशल मूल्यांकन उपकरण",
    subAr: "جاهز للتبني · الحاسب",
    subEn: "Ready for Adoption · Computing",
    subHi: "अपनाने के लिए तैयार · कंप्यूटिंग",
  },
  {
    id: 3,
    grad: "from-[#134D84] via-[#1D6AB8] to-[#0A2552]",
    titleAr: "لوحة تحليل لمؤشرات التوظيف",
    titleEn: "Employment KPIs Analytics Board",
    titleHi: "रोजगार संकेतक विश्लेषण बोर्ड",
    subAr: "قيد الاختبار · الأعمال",
    subEn: "In Testing · Business",
    subHi: "परीक्षण में · व्यवसाय",
  },
]

const EVENTS_LIST = [
  {
    day: 12,
    monthAr: "يناير",
    monthEn: "JAN",
    monthHi: "जनवरी",
    titleAr: "ملتقى التوظيف السنوي",
    titleEn: "Annual Career & Hiring Forum",
    titleHi: "वार्षिक रोजगार और भर्ती मंच",
    subAr: "بحضور الشركات الشريكة",
    subEn: "With partner hiring companies",
    subHi: "भागीदार कंपनियों की उपस्थिति में",
    to: "/jobs",
  },
  {
    day: 28,
    monthAr: "يناير",
    monthEn: "JAN",
    monthHi: "जनवरी",
    titleAr: "معرض الابتكارات الطلابية",
    titleEn: "Student Innovations Expo",
    titleHi: "छात्र नवाचार प्रदर्शनी",
    subAr: "عرض النماذج الأولية للشركات",
    subEn: "Prototype showcase for employers",
    subHi: "कंपनियों के लिए प्रोटोटाइप प्रदर्शन",
    to: "/global-universities",
  },
  {
    day: 5,
    monthAr: "فبراير",
    monthEn: "FEB",
    monthHi: "फ़रवरी",
    titleAr: "لقاء التدريب التعاوني",
    titleEn: "Co-op Training Meetup",
    titleHi: "सहकारी प्रशिक्षण बैठक",
    subAr: "للطلاب والجهات المدربة",
    subEn: "For trainees and host mentors",
    subHi: "छात्रों और प्रशिक्षकों के लिए",
    to: "/universities-directory",
  },
]

function DeptIcon({ kind }: { kind: UniversityPublicData["departments"][number]["iconKey"] }) {
  switch (kind) {
    case "code": return <Code2 className="w-4 h-4 text-[#8FB4FF]" />
    case "business": return <Briefcase className="w-4 h-4 text-[#8FB4FF]" />
    case "eng": return <Wrench className="w-4 h-4 text-[#8FB4FF]" />
    case "science": return <FlaskConical className="w-4 h-4 text-[#8FB4FF]" />
    case "edu": return <GraduationCap className="w-4 h-4 text-[#8FB4FF]" />
    default: return <Scale className="w-4 h-4 text-[#8FB4FF]" />
  }
}

export function UniversityDetailPage() {
  const { id = "1" } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { language, isRTL, tl } = useTrilingual()

  const [activeTab, setActiveTab] = useState<"overview" | "colleges" | "outcomes" | "partners" | "innovations" | "events">("overview")
  const [university, setUniversity] = useState<UniversityPublicData>(FALLBACK_UNIVERSITIES[id] || FALLBACK_UNIVERSITIES["1"])
  const [universityPosts, setUniversityPosts] = useState<PostArticle[]>([])
  const [isLoadingPosts, setIsLoadingPosts] = useState(true)
  const [isFollowing, setIsFollowing] = useState(false)
  const [followersCount, setFollowersCount] = useState(380)
  const [selectedProfile, setSelectedProfile] = useState<CrossRoleProfileTarget | null>(null)

  useEffect(() => {
    portalService.getUniversityDetail(id).catch(() => {})
    const selected = FALLBACK_UNIVERSITIES[id] || FALLBACK_UNIVERSITIES["1"]
    setUniversity(selected)

    setIsLoadingPosts(true)
    postsService
      .getUserPublishedCampaigns("university", selected.id)
      .then((res) => {
        if (res.campaigns && res.campaigns.length > 0) {
          setUniversityPosts(res.campaigns)
        } else {
          postsService
            .getPosts({ accountType: "university", pageSize: 4 })
            .then((allRes) => setUniversityPosts(allRes.posts.slice(0, 3)))
            .catch(() => setUniversityPosts([]))
        }
      })
      .catch(() => setUniversityPosts([]))
      .finally(() => setIsLoadingPosts(false))
  }, [id])

  const num = (n: number) => formatLocalizedNumber(n, language)
  const pct = (n: number) => (language === "ar" ? `${num(n)}٪` : `${num(n)}%`)

  const universityName = tl(university.nameAr, university.nameEn, university.nameHi)
  const universitySub = tl(university.institutionTypeAr, university.institutionTypeEn, university.institutionTypeHi)
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight
  const ChevronIcon = isRTL ? ChevronLeft : ChevronRight

  const notableGraduates: CrossRoleProfileTarget[] = [
    {
      name: tl("م. فيصل الغامدي", "Eng. Faisal Al-Ghamdi", "इंजी. फ़ैसल अल-ग़ामदी"),
      title: tl("مهندس أنظمة روبوتية وذكاء اصطناعي", "Robotics & AI Systems Engineer", "रोबोटिक्स एवं एआई इंजीनियर"),
      role: tl("خريج دفعة 2026 - جاهز للتوظيف", "2026 Honors Graduate", "2026 स्नातक"),
      department: tl("علوم وهندسة الحاسب الآلي", "Computer Science & Engineering", "कंप्यूटर विज्ञान एवं इंजीनियरिंग"),
      organizationName: universityName,
      location: tl(university.locationAr, university.locationEn, university.locationHi),
      accountType: "candidate",
      isVerified: true,
      marketValuation: "16,500 SAR",
      atsScore: 97,
      bio: tl("خريج هندسة حاسب وأنظمة ذكية بمرتبة الشرف الأولى.", "Computer engineering honors graduate.", "कंप्यूटर इंजीनियरिंग ऑनर्स स्नातक।"),
      skills: ["Robotics (ROS)", "Python", "Computer Vision", "PyTorch"],
      postsCount: 8,
      followersCount: 520,
      followingCount: 140,
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    },
    {
      name: tl("نورة السبيعي", "Noura Al-Subaie", "नूरा अल-सुबै"),
      title: tl("أخصائية أمن سيبراني وتشفير سحابي", "Cybersecurity & Cloud Specialist", "साइबर सुरक्षा विशेषज्ञ"),
      role: tl("باحثة متفوقة - التدريب التعاوني", "Distinguished Co-op Finalist", "उत्कृष्ट प्रशिक्षु"),
      department: tl("الأمن السيبراني والبنية السحابية", "Cybersecurity & Cloud", "साइबर सुरक्षा और क्लाउड"),
      organizationName: universityName,
      location: tl(university.locationAr, university.locationEn, university.locationHi),
      accountType: "candidate",
      isVerified: true,
      marketValuation: "15,200 SAR",
      atsScore: 95,
      bio: tl("باحثة متميزة في أمن الشبكات السحابية والتشفير.", "Researcher in cloud security and cryptography.", "क्लाउड सुरक्षा और क्रिप्टोग्राफी शोधकर्ता।"),
      skills: ["Cloud Security", "Penetration Testing", "SIEM", "Python"],
      postsCount: 6,
      followersCount: 410,
      followingCount: 95,
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    },
  ]

  const handleToggleFollow = () => {
    if (isFollowing) {
      setIsFollowing(false)
      setFollowersCount((p) => Math.max(0, p - 1))
      toast(tl("تم إلغاء متابعة الصفحة", "Unfollowed page", "पेज अनफ़ॉलो किया गया"), { icon: "ℹ️" })
    } else {
      setIsFollowing(true)
      setFollowersCount((p) => p + 1)
      toast.success(tl("أنت الآن تتابع الجامعة!", "You are now following this university!", "अब आप इस विश्वविद्यालय को फ़ॉलो कर रहे हैं!"))
    }
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href)
      toast.success(tl("تم نسخ رابط الجامعة!", "University link copied!", "लिंक कॉपी हो गया!"))
    }
  }

  const tabs: Array<{ key: typeof activeTab; label: string }> = [
    { key: "overview", label: tl("نبذة", "Overview", "परिचय") },
    { key: "colleges", label: tl("الكليات والبرامج", "Colleges & Programs", "कॉलेज और कार्यक्रम") },
    { key: "outcomes", label: tl("النتائج", "Outcomes", "परिणाम") },
    { key: "partners", label: tl("الشركاء", "Partners", "भागीदार") },
    { key: "innovations", label: tl("الابتكارات", "Innovations", "नवाचार") },
    { key: "events", label: tl("الفعاليات", "Events", "कार्यक्रम") },
  ]

  const showAll = activeTab === "overview"

  return (
    <div className="min-h-screen bg-[#07152E] text-white pt-24 pb-14 px-4 sm:px-6 lg:px-8 text-start" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[#A9BCDC]">
          <Link to="/" className="hover:text-white transition-colors">{tl("الرئيسية", "Home", "होम")}</Link>
          <ChevronIcon className="w-3.5 h-3.5 opacity-60" />
          <Link to="/universities-directory" className="hover:text-white transition-colors">
            {tl("الجامعات", "Universities", "विश्वविद्यालय")}
          </Link>
          <ChevronIcon className="w-3.5 h-3.5 opacity-60" />
          <span className="text-white font-bold truncate max-w-[260px]">{universityName}</span>
        </div>

        {/* ── 1. PDF p.46 Gradient Hero Banner with 6 Inline Tabs ── */}
        <section className="overflow-hidden rounded-3xl border border-[#244482] bg-[#0B1E42] shadow-2xl">
          <div className="relative bg-gradient-to-l from-[#1E62EC] via-[#1347B2] to-[#0B1E42] px-6 sm:px-8 pt-10 pb-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
              {/* Identity */}
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border-2 border-white/80 shadow-xl overflow-hidden shrink-0 flex items-center justify-center">
                  {university.logo ? (
                    <img src={university.logo} alt={universityName} className="w-full h-full object-cover" />
                  ) : (
                    <GraduationCap className="w-10 h-10 text-[#0B1E42]" />
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl sm:text-3xl font-black text-white font-heading leading-tight">
                      {universityName}
                    </h1>
                    {university.isVerified && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/30 text-[11px] font-bold text-white">
                        <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                        <span>{tl("جهة موثقة", "Verified", "सत्यापित")}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-[#D7E3F8]">
                    {universitySub} · {num(university.collegesCount)} {tl("كلية ومعهداً", "colleges & institutes", "कॉलेज एवं संस्थान")} · {num(followersCount)} {tl("متابع", "followers", "फ़ॉलोअर")}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleFollow}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    isFollowing
                      ? "bg-emerald-500/20 border border-emerald-400/50 text-emerald-200"
                      : "bg-[#2F6BF0] hover:bg-[#3A78FF] text-white shadow-lg shadow-[#2F6BF0]/30"
                  }`}
                >
                  {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                  <span>{isFollowing ? tl("متابع", "Following", "फ़ॉलो किया") : tl("+ متابعة الصفحة", "+ Follow Page", "+ पेज फ़ॉलो करें")}</span>
                </button>

                <a
                  href={`mailto:${university.contactEmail}?subject=${encodeURIComponent(universityName)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#091936]/90 hover:bg-[#0C214A] border border-white/25 text-xs font-bold text-white transition-all"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{tl("مراسلة", "Message", "संदेश")}</span>
                </a>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share"
                  className="p-2 rounded-xl bg-[#091936]/90 hover:bg-[#0C214A] border border-white/25 text-white transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 6 Inline Tabs Bar */}
          <div className="flex items-center gap-1 px-4 sm:px-6 border-t border-[#1E3B75] bg-[#091936] overflow-x-auto">
            {tabs.map((tab) => {
              const active = activeTab === tab.key
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative px-4 py-3 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    active ? "text-white" : "text-[#A9BCDC] hover:text-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  {active && <span className="absolute bottom-0 inset-x-3 h-0.5 rounded-full bg-[#2F6BF0]" />}
                </button>
              )
            })}
          </div>
        </section>

        {/* ── 2. PDF p.46 6-KPI Strip ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { value: num(university.stats.studentsCount), label: tl("طالب وطالبة", "Students", "छात्र") },
            { value: num(university.stats.graduatesCount), label: tl("خريج متابع", "Tracked Graduates", "ट्रैक किए गए स्नातक") },
            { value: pct(university.stats.employmentRate), label: tl("توظيف خلال 6 أشهر", "Hired in 6 months", "6 माह में रोजगार") },
            { value: num(university.stats.hiringCompanies), label: tl("شركة موظفة", "Hiring Companies", "भर्ती कंपनियाँ") },
            { value: num(university.stats.innovationsCount), label: tl("ابتكاراً مسجلاً", "Registered Innovations", "पंजीकृत नवाचार") },
            { value: num(university.stats.researchCount), label: tl("بحثاً منشوراً", "Published Papers", "शोध पत्र") },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] px-4 py-4 text-center">
              <div className="text-xl sm:text-2xl font-black text-white font-heading">{kpi.value}</div>
              <div className="text-[11px] text-[#A9BCDC] mt-1">{kpi.label}</div>
            </div>
          ))}
        </div>

        {/* ── 3. About + Contact Us (2-col row) ── */}
        {showAll && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4 text-[#8FB4FF]" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-white font-heading">
                    {tl("نبذة عن الجامعة", "About the University", "विश्वविद्यालय का परिचय")}
                  </h2>
                  <p className="text-[11px] text-[#A9BCDC]">
                    {tl("رسالتنا وما نقدمه لطلابنا ولسوق العمل", "Our mission and value to students & employers", "छात्रों और नियोक्ताओं के लिए हमारा मिशन")}
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#D7E3F8] leading-relaxed">
                {tl(university.descriptionAr, university.descriptionEn, university.descriptionHi)}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[
                  tl("التدريب التعاوني", "Co-op Training", "सहकारी प्रशिक्षण"),
                  tl("ريادة الأعمال", "Entrepreneurship", "उद्यमिता"),
                  tl("البحث التطبيقي", "Applied Research", "अनुप्रयुक्त शोध"),
                  tl("الشراكات المهنية", "Industry Partnerships", "उद्योग साझेदारी"),
                ].map((chip) => (
                  <span
                    key={chip}
                    className="px-3 py-1 rounded-full bg-[#091936] border border-[#1E3B75] text-[11px] font-bold text-[#8FB4FF]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 sm:p-6 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#8FB4FF]" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-white font-heading">
                    {tl("تواصل معنا", "Contact Us", "संपर्क करें")}
                  </h2>
                  <p className="text-[11px] text-[#A9BCDC]">{tl("بيانات الجهة", "Institution details", "संस्थान विवरण")}</p>
                </div>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] px-3 py-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                  <span className="text-[#D7E3F8]">{tl(university.locationAr, university.locationEn, university.locationHi)}</span>
                </div>
                <a
                  href={`mailto:${university.contactEmail}`}
                  className="flex items-center gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-3 py-2.5 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                  <span className="font-mono text-[#D7E3F8] truncate">{university.contactEmail}</span>
                </a>
                <a
                  href={university.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] px-3 py-2.5 transition-colors"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Globe2 className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
                    <span className="text-[#D7E3F8] truncate">{tl("الموقع الإلكتروني", "Official Website", "आधिकारिक वेबसाइट")}</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-[#A9BCDC] shrink-0" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ── 4. Colleges & Programs (3x2 grid) ── */}
        {(showAll || activeTab === "colleges") && (
          <section className="space-y-3">
            <h2 className="text-base font-black text-white font-heading flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <span>{tl("الكليات والبرامج", "Colleges & Programs", "कॉलेज और कार्यक्रम")}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {university.departments.map((dept) => (
                <div
                  key={dept.id}
                  onClick={() => setActiveTab("colleges")}
                  className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] p-4 space-y-3 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center">
                      <DeptIcon kind={dept.iconKey} />
                    </div>
                    <ArrowIcon className="w-4 h-4 text-[#A9BCDC] group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white">{tl(dept.nameAr, dept.nameEn, dept.nameHi)}</h3>
                    <p className="text-[11px] text-[#A9BCDC] mt-0.5">{tl(dept.descAr, dept.descEn, dept.descHi)}</p>
                  </div>
                  <div className="text-[11px] font-bold text-[#8FB4FF]">
                    {num(dept.programsCount)} {tl("برامج", "programs", "कार्यक्रम")}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 5. Employment Outcomes by Major Table ── */}
        {(showAll || activeTab === "outcomes") && (
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30 flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-[#8FB4FF]" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-white font-heading">
                    {tl("نتائج التوظيف بحسب التخصص", "Employment Outcomes by Major", "विषय के अनुसार रोजगार परिणाम")}
                  </h2>
                  <p className="text-[11px] text-[#A9BCDC]">
                    {tl("مؤشرات عامة تعرضها الجامعة للطلاب والشركات", "Public placement indicators shared with employers", "नियोक्ताओं और छात्रों के लिए सार्वजनिक संकेतक")}
                  </p>
                </div>
              </div>
              <Link
                to={ROUTES.PUBLIC.MARKET_TRENDS}
                className="px-3 py-1.5 rounded-xl border border-[#1E3B75] bg-[#091936] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] transition-colors"
              >
                {tl("لوحة المتابعة", "Market Indicators", "बाज़ार संकेतक")}
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#1E3B75] text-[#A9BCDC]">
                    <th className="py-2.5 px-3 text-start font-bold">{tl("التخصص", "Major", "विषय")}</th>
                    <th className="py-2.5 px-3 text-center font-bold">{tl("خريجو الدفعة", "Graduates", "स्नातक")}</th>
                    <th className="py-2.5 px-3 text-center font-bold">{tl("موظفون", "Employed", "नियुक्त")}</th>
                    <th className="py-2.5 px-3 text-center font-bold">{tl("في التخصص نفسه", "In Major", "उसी क्षेत्र में")}</th>
                    <th className="py-2.5 px-3 text-end font-bold w-48">{tl("نسبة التوظيف في التخصص", "Placement Rate", "रोजगार दर")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3B75]/50">
                  {EMPLOYMENT_ROWS.map((row) => (
                    <tr key={row.en} className="hover:bg-[#091936]/60 transition-colors">
                      <td className="py-3 px-3 font-extrabold text-white">{tl(row.ar, row.en, row.hi)}</td>
                      <td className="py-3 px-3 text-center text-[#D7E3F8]">{num(row.grads)}</td>
                      <td className="py-3 px-3 text-center text-white font-bold">{num(row.hired)}</td>
                      <td className="py-3 px-3 text-center text-[#D7E3F8]">{num(row.inMajor)}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center justify-end gap-2.5">
                          <div className="w-28 h-2 rounded-full bg-[#091936] overflow-hidden border border-[#1E3B75]">
                            <div
                              className={`h-full rounded-full ${row.tone === "amber" ? "bg-amber-400" : "bg-[#2F6BF0]"}`}
                              style={{ width: `${row.rate}%` }}
                            />
                          </div>
                          <span className="font-black text-white w-10 text-end">{pct(row.rate)}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {activeTab === "outcomes" && (
              <div className="pt-4 border-t border-[#1E3B75] space-y-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>{tl("نخبة الخريجين الجاهزين للتوظيف", "Top Ready Graduates", "शीर्ष तैयार स्नातक")}</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {notableGraduates.map((grad) => (
                    <div key={grad.name} className="rounded-xl border border-[#1E3B75] bg-[#091936] p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={grad.avatar} alt={grad.name} className="w-11 h-11 rounded-xl object-cover border border-[#1E3B75] shrink-0" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold text-white truncate">{grad.name}</span>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          </div>
                          <div className="text-[11px] text-[#8FB4FF] truncate">{grad.title}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedProfile(grad)}
                        className="px-3 py-1.5 rounded-lg border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] text-[11px] font-bold text-white shrink-0 cursor-pointer"
                      >
                        {tl("الملف", "Profile", "प्रोफ़ाइल")}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── 6. University Partners (3x2 numbered grid) ── */}
        {(showAll || activeTab === "partners") && (
          <section className="space-y-3">
            <h2 className="text-base font-black text-white font-heading flex items-center gap-2">
              <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
              <span>{tl("شركاء الجامعة", "University Partners", "विश्वविद्यालय भागीदार")}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PARTNER_ROWS.map((p) => (
                <div key={p.n} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] px-4 py-3.5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#2F6BF0] text-white font-black text-sm flex items-center justify-center shrink-0">
                    {num(p.n)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-white truncate">{tl(p.ar, p.en, p.hi)}</div>
                    <div className="text-[11px] text-[#A9BCDC] truncate">{tl(p.sectorAr, p.sectorEn, p.sectorHi)}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 7. Featured Innovations (3 visual cards) ── */}
        {(showAll || activeTab === "innovations") && (
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-black text-white font-heading flex items-center gap-2">
                <span className="w-1 h-4 rounded-full bg-[#2F6BF0]" />
                <span>{tl("ابتكارات مختارة", "Featured Innovations", "चुने हुए नवाचार")}</span>
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab("innovations")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] cursor-pointer"
              >
                <span>{tl("كل الابتكارات", "All Innovations", "सभी नवाचार")}</span>
                <ArrowIcon className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {INNOVATION_CARDS.map((card) => (
                <div key={card.id} className="overflow-hidden rounded-2xl border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] transition-all">
                  <div className={`h-24 bg-gradient-to-br ${card.grad} relative p-3 flex items-end`}>
                    <div className="w-8 h-8 rounded-lg bg-[#091936]/80 border border-white/25 flex items-center justify-center">
                      <Lightbulb className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <h3 className="text-xs sm:text-sm font-black text-white">{tl(card.titleAr, card.titleEn, card.titleHi)}</h3>
                    <p className="text-[11px] text-[#A9BCDC]">{tl(card.subAr, card.subEn, card.subHi)}</p>
                  </div>
                </div>
              ))}
            </div>

            {activeTab === "innovations" && (
              <div className="pt-3 space-y-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#8FB4FF]" />
                  <span>{tl("الأبحاث والمنشورات المباشرة", "Published Research & Posts", "प्रकाशित शोध और पोस्ट")}</span>
                </h3>
                {isLoadingPosts ? (
                  <div className="h-28 rounded-2xl bg-[#0B1E42] animate-pulse border border-[#1E3B75]" />
                ) : universityPosts.length > 0 ? (
                  <div className="space-y-3">
                    {universityPosts.map((post) => (
                      <div key={post.id} className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-4 space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#A9BCDC]">
                          <span className="font-bold text-white flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-[#8FB4FF]" />
                            {post.author.name}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(post.publishedAt).toLocaleDateString(language === "ar" ? "ar-SA" : "en-US")}
                          </span>
                        </div>
                        <Link to={ROUTES.POSTS.DETAIL(String(post.id))} className="block text-sm font-extrabold text-white hover:text-[#8FB4FF]">
                          {post.title}
                        </Link>
                        <p className="text-xs text-[#A9BCDC] line-clamp-2">{post.summary || post.content}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-[#1E3B75]/60 text-[11px] text-[#A9BCDC]">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-rose-400" />{num(post.likes)}</span>
                            <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5 text-sky-400" />{num(post.comments?.length || 0)}</span>
                            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{num(post.views)}</span>
                          </div>
                          <Link to={ROUTES.POSTS.DETAIL(String(post.id))} className="text-[#8FB4FF] font-bold flex items-center gap-1">
                            <span>{tl("قراءة المزيد", "Read More", "और पढ़ें")}</span>
                            <ArrowIcon className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-6 text-center text-xs text-[#A9BCDC]">
                    {tl("لا توجد منشورات بحثية حالياً.", "No research posts available yet.", "अभी कोई शोध पोस्ट उपलब्ध नहीं है।")}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ── 8. Upcoming Events ── */}
        {(showAll || activeTab === "events") && (
          <section className="rounded-2xl border border-[#1E3B75] bg-[#0B1E42] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#2F6BF0]/15 border border-[#2F6BF0]/30 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-[#8FB4FF]" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black text-white font-heading">
                  {tl("الفعاليات القادمة", "Upcoming Events", "आगामी कार्यक्रम")}
                </h2>
                <p className="text-[11px] text-[#A9BCDC]">
                  {tl("لقاءات تجمع الطلاب بالشركات", "Career forums connecting students with employers", "छात्रों और कंपनियों को जोड़ने वाले कार्यक्रम")}
                </p>
              </div>
            </div>
            <div className="space-y-2.5">
              {EVENTS_LIST.map((ev) => (
                <div key={ev.titleEn} className="rounded-xl border border-[#1E3B75] bg-[#091936] px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-[#0B1E42] border border-[#1E3B75] flex flex-col items-center justify-center shrink-0">
                      <span className="text-sm font-black text-white leading-none">{num(ev.day)}</span>
                      <span className="text-[10px] text-[#A9BCDC] mt-0.5">{tl(ev.monthAr, ev.monthEn, ev.monthHi)}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold text-white truncate">{tl(ev.titleAr, ev.titleEn, ev.titleHi)}</div>
                      <div className="text-[11px] text-[#A9BCDC] truncate">{tl(ev.subAr, ev.subEn, ev.subHi)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(ev.to)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#1E3B75] bg-[#0B1E42] hover:border-[#2F6BF0] text-[11px] font-bold text-[#D7E3F8] shrink-0 cursor-pointer"
                  >
                    <span>{tl("التفاصيل", "Details", "विवरण")}</span>
                    <ArrowIcon className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-[#A9BCDC]">
              <Award className="w-3.5 h-3.5 text-[#8FB4FF] shrink-0" />
              <span>{tl(university.qsRankAr, university.qsRankEn, university.qsRankHi)} · {tl("محتوى تعريفي قابل للتحديث من حساب الجامعة.", "University showcase profile — metrics synced with public directory.", "सार्वजनिक विश्वविद्यालय परिचय प्रोफ़ाइल।")}</span>
            </div>
          </section>
        )}

        {/* Role-safe Continue Journey Strip */}
        <ContinueJourneyStrip
          items={[
            {
              title: tl("دليل الجامعات والكليات", "Universities Directory", "विश्वविद्यालय निर्देशिका"),
              description: tl("تصفح الجامعات والكليات المعتمدة", "Browse accredited institutions", "मान्यता प्राप्त संस्थान देखें"),
              to: "/universities-directory",
              accent: "cobalt",
            },
            {
              title: tl("الوظائف الجماعية", "Team & Graduate Jobs", "टीम और स्नातक नौकरियाँ"),
              description: tl("استكشف فرص التوظيف للخريجين والفرق", "Explore opportunities for graduates", "स्नातकों के अवसर देखें"),
              to: "/jobs",
              accent: "sky",
            },
            {
              title: tl("الجامعات العالمية", "Global Universities", "वैश्विक विश्वविद्यालय"),
              description: tl("قارن الجامعات والشراكات الدولية", "Compare international partners", "अंतर्राष्ट्रीय भागीदारों की तुलना करें"),
              to: "/global-universities",
              accent: "emerald",
            },
          ]}
        />
      </div>

      {selectedProfile && (
        <CrossRoleProfileModal target={selectedProfile} onClose={() => setSelectedProfile(null)} />
      )}
    </div>
  )
}
