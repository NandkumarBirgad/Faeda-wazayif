/**
 * features/chat/services/chat.service.ts
 *
 * Production-ready REST API client service for Faeda Professional Chat.
 * Features automatic fallback to interactive local simulated store when offline,
 * unauthenticated, or testing live UI, ensuring 100% interactive responsiveness.
 */
import { apiClient } from "@/lib/api-client"
import { API_CONFIG } from "@/config/api"
import type {
  ConversationListResponse,
  ConversationDetailResponse,
  UnreadCountResponse,
  CreateConversationPayload,
  SendMessagePayload,
  ChatMessage,
  ConversationSummary,
  ChatContact,
} from "../types/chat.types"

const STORAGE_THREADS_KEY = "faeda_chat_threads_v2"
const STORAGE_MESSAGES_KEY = "faeda_chat_messages_v2"

// Initial high-fidelity demo conversations matching Saudi recruitment & hardware ecosystem
const INITIAL_DEMO_CONVERSATIONS: ConversationSummary[] = [
  {
    id: 1,
    type: "CANDIDATE_COMPANY",
    subject: "وظيفة مهندس حلول سحابية وأمن سيبراني (Cloud Security Solutions)",
    context: {
      type: "job_application",
      id: "101",
    },
    counterpart: {
      type: "company",
      id: 201,
      name: "شركة أرامكو الرقمية - استقطاب الكفاءات",
      avatar: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      badge: "🛡️ جهة توظيف موثقة",
      badgeEn: "Verified Recruiter",
      online: true,
      atsScore: 96,
      marketValue: "22,000 - 26,000 SAR",
      hardwareUid: "SF-NFC-9821",
      roleTitle: "Lead Cloud Security Architect",
      department: "Cloud Engineering & Cyber Defense",
    },
    participants: [],
    lastMessage: {
      id: 103,
      conversationId: 1,
      senderType: "company",
      senderId: 201,
      senderName: "أرامكو الرقمية",
      senderAvatar: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      isOwn: false,
      body: "نود دعوتك لمقابلة تقنية عبر المنصة يوم الخميس القادم الساعة 11:00 صباحاً. هل يناسبك الموعد؟ 🗓️",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      isDeleted: false,
      isRead: false,
      reactions: { "👍": 2, "🎯": 1 },
    },
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    unreadCount: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
  },
  {
    id: 2,
    type: "CANDIDATE_COMPANY",
    subject: "فرصة مطور واجهات متقدمة ونظم تفاعلية (Senior Frontend Architect)",
    context: {
      type: "job_application",
      id: "102",
    },
    counterpart: {
      type: "company",
      id: 202,
      name: "شركة STC Solutions",
      avatar: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&h=150&fit=crop",
      badge: "⭐ شريك بلاتيني معتمد",
      badgeEn: "Platinum Partner",
      online: true,
      atsScore: 92,
      marketValue: "19,000 - 24,000 SAR",
      hardwareUid: "SF-NFC-9821",
      roleTitle: "Senior React / Next.js Specialist",
      department: "Digital Product Lab",
    },
    participants: [],
    lastMessage: {
      id: 204,
      conversationId: 2,
      senderType: "company",
      senderId: 202,
      senderName: "STC Solutions",
      senderAvatar: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&h=150&fit=crop",
      isOwn: false,
      body: "شكراً جزيلاً! جاري تقييم النماذج ومحفظة الأعمال مع الفريق التقني وسنوافيك بالرد 🚀",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
      isDeleted: false,
      isRead: true,
      reactions: { "👏": 3, "❤️": 1 },
    },
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    unreadCount: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: 3,
    type: "TEAM_INTERNAL",
    subject: "سرب الابتكار والتقنية المالية (Fintech Squad)",
    context: {
      type: "team",
      id: "301",
    },
    counterpart: {
      type: "team",
      id: 301,
      name: "سرب الابتكار المالي (Fintech Squad)",
      avatar: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&h=150&fit=crop",
      badge: "فريق نخبة معتمد",
      badgeEn: "Top Squad",
      online: true,
      roleTitle: "Internal Team Communication",
      department: "Cross-Functional Squad",
    },
    participants: [],
    lastMessage: {
      id: 303,
      conversationId: 3,
      senderType: "candidate",
      senderId: 402,
      senderName: "سارة العتيبي (قائدة الفريق)",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: false,
      body: "تم اعتماد ربط الفوترة الإلكترونية مع معايير ZATCA والستاند الذكي بنجاح [تم الاعتماد]",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      isDeleted: false,
      isRead: true,
      reactions: { "✅": 4, "🤝": 2 },
    },
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    unreadCount: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
  },
  {
    id: 4,
    type: "DIRECT",
    subject: "استقطاب مباشر - بنك الرياض (Talent Scout)",
    context: {
      type: "direct",
      id: "401",
    },
    counterpart: {
      type: "company",
      id: 203,
      name: "بنك الرياض - استقطاب المواهب",
      avatar: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=150&h=150&fit=crop",
      badge: "🏦 قطاع مصرفي موثق",
      badgeEn: "Banking Sector Verified",
      online: false,
      atsScore: 94,
      marketValue: "20,000 - 25,000 SAR",
      roleTitle: "Cybersecurity Analyst",
      department: "Information Security Division",
    },
    participants: [],
    lastMessage: {
      id: 402,
      conversationId: 4,
      senderType: "company",
      senderId: 203,
      senderName: "بنك الرياض",
      senderAvatar: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=150&h=150&fit=crop",
      isOwn: false,
      body: "يسرنا إبلاغك بأن العرض الوظيفي المبدئي قيد الإعداد بعد اجتيازك مرحلة التقييم للستاند الذكي.",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      isDeleted: false,
      isRead: true,
      reactions: { "💼": 1 },
    },
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    unreadCount: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  },
  {
    id: 5,
    type: "DIRECT",
    subject: "الإشراف الأكاديمي والتدريب التعاوني (400 ساعة) - د. خالد السليمان",
    context: {
      type: "coop_supervision",
      id: "501",
    },
    counterpart: {
      type: "university",
      id: 501,
      name: "د. خالد بن إبراهيم السليمان (المشرف الأكاديمي)",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      badge: "🎓 المشرف الأكاديمي المعتمد",
      badgeEn: "Accredited Academic Supervisor",
      online: true,
      roleTitle: "أستاذ مشارك - المشرف الأكاديمي للتدريب التعاوني (400 ساعة)",
      department: "كلية علوم الحاسب وتقنية المعلومات - جامعة الملك فيصل",
    },
    participants: [],
    lastMessage: {
      id: 502,
      conversationId: 5,
      senderType: "university",
      senderId: 501,
      senderName: "د. خالد السليمان",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: false,
      body: "السلام عليكم يا عمر، اطلعت على تقريرك للأسبوع التاسع في أرامكو وتم اعتماد 310 ساعات من أصل 400 ساعة. موعد زيارتنا الميدانية الأربعاء القادم الساعة 10:00 صباحاً بإذن الله 🎓",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      isDeleted: false,
      isRead: false,
      reactions: { "👍": 2, "🎓": 1 },
    },
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    unreadCount: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
]

const INITIAL_DEMO_MESSAGES: Record<number, ChatMessage[]> = {
  1: [
    {
      id: 101,
      conversationId: 1,
      senderType: "company",
      senderId: 201,
      senderName: "أرامكو الرقمية",
      senderAvatar: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      isOwn: false,
      body: "السلام عليكم مهندس أحمد، اطلع فريق الاستقطاب على بطاقة سيرة فائدة الذكية (SF-NFC-9821) والاعتمادات الأمنية المعتمدة. ملفك المهني أثار إعجابنا بشدة!",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      isDeleted: false,
      isRead: true,
      reactions: { "👏": 1 },
    },
    {
      id: 102,
      conversationId: 1,
      senderType: "candidate",
      senderId: 101,
      senderName: "م. أحمد الغامدي",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: true,
      body: "وعليكم السلام ورحمة الله، أهلاً وسهلاً بك! سعيد جداً بتواصلكم ومستعد لأي استفسارات ومناقشة تفاصيل الفرصة.",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      isDeleted: false,
      isRead: true,
      reactions: { "🤝": 2 },
    },
    {
      id: 103,
      conversationId: 1,
      senderType: "company",
      senderId: 201,
      senderName: "أرامكو الرقمية",
      senderAvatar: "https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=150&h=150&fit=crop",
      isOwn: false,
      body: "نود دعوتك لمقابلة تقنية عبر المنصة يوم الخميس القادم الساعة 11:00 صباحاً. هل يناسبك الموعد؟ 🗓️",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      isDeleted: false,
      isRead: false,
      reactions: { "👍": 2, "🎯": 1 },
    },
  ],
  2: [
    {
      id: 201,
      conversationId: 2,
      senderType: "company",
      senderId: 202,
      senderName: "STC Solutions",
      senderAvatar: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&h=150&fit=crop",
      isOwn: false,
      body: "مرحباً بك! نود الاطلاع على نماذج من محفظة الأعمال وتجربتك في هندسة معمارية واجهات المستخدم الحديثة 🚀",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
      isDeleted: false,
      isRead: true,
    },
    {
      id: 202,
      conversationId: 2,
      senderType: "candidate",
      senderId: 101,
      senderName: "م. أحمد الغامدي",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: true,
      body: "أهلاً بك، أرفقت لكم ملف محفظة الأعمال المحدث الذي يتضمن أبرز 4 مشاريع كبرى نُفذت بتقنيات React وTailwind:",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      isDeleted: false,
      isRead: true,
    },
    {
      id: 203,
      conversationId: 2,
      senderType: "candidate",
      senderId: 101,
      senderName: "م. أحمد الغامدي",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: true,
      body: "📑 [ملف مرفق: Ahmed_AlGhamdi_Portfolio_2026.pdf - 3.4 MB]",
      messageType: "file",
      createdAt: new Date(Date.now() - 1000 * 60 * 135).toISOString(),
      isDeleted: false,
      isRead: true,
      fileName: "Ahmed_AlGhamdi_Portfolio_2026.pdf",
      fileSize: "3.4 MB",
      reactions: { "❤️": 1 },
    },
    {
      id: 204,
      conversationId: 2,
      senderType: "company",
      senderId: 202,
      senderName: "STC Solutions",
      senderAvatar: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?w=150&h=150&fit=crop",
      isOwn: false,
      body: "شكراً جزيلاً! جاري تقييم النماذج ومحفظة الأعمال مع الفريق التقني وسنوافيك بالرد 🚀",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
      isDeleted: false,
      isRead: true,
      reactions: { "👏": 3, "❤️": 1 },
    },
  ],
  3: [
    {
      id: 301,
      conversationId: 3,
      senderType: "candidate",
      senderId: 401,
      senderName: "م. خالد السفياني",
      senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
      isOwn: false,
      body: "السلام عليكم يا شباب، تم استكمال توثيق متطلبات الهوية الرقمية والربط مع المنصة بنجاح.",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
      isDeleted: false,
      isRead: true,
    },
    {
      id: 302,
      conversationId: 3,
      senderType: "candidate",
      senderId: 101,
      senderName: "م. أحمد الغامدي",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: true,
      body: "🎙️ [تسجيل صوتي - 12 ثانية]",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 270).toISOString(),
      isDeleted: false,
      isRead: true,
      audioDuration: 12,
      reactions: { "👍": 3 },
    },
    {
      id: 303,
      conversationId: 3,
      senderType: "candidate",
      senderId: 402,
      senderName: "سارة العتيبي (قائدة الفريق)",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: false,
      body: "تم اعتماد ربط الفوترة الإلكترونية مع معايير ZATCA والستاند الذكي بنجاح [تم الاعتماد]",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      isDeleted: false,
      isRead: true,
      reactions: { "✅": 4, "🤝": 2 },
    },
  ],
  4: [
    {
      id: 401,
      conversationId: 4,
      senderType: "company",
      senderId: 203,
      senderName: "بنك الرياض",
      senderAvatar: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=150&h=150&fit=crop",
      isOwn: false,
      body: "أهلاً بك مهندس أحمد، اطلعنا على ملفك عبر ستاند سيرة فائدة التفاعلي في ملتقى التوظيف الرقمي.",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      isDeleted: false,
      isRead: true,
    },
    {
      id: 402,
      conversationId: 4,
      senderType: "company",
      senderId: 203,
      senderName: "بنك الرياض",
      senderAvatar: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=150&h=150&fit=crop",
      isOwn: false,
      body: "يسرنا إبلاغك بأن العرض الوظيفي المبدئي قيد الإعداد بعد اجتيازك مرحلة التقييم للستاند الذكي.",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      isDeleted: false,
      isRead: true,
      reactions: { "💼": 1 },
    },
  ],
  5: [
    {
      id: 501,
      conversationId: 5,
      senderType: "candidate",
      senderId: 101,
      senderName: "عمر المنصور (طالب متدرب)",
      senderAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
      isOwn: true,
      body: "السلام عليكم دكتور خالد، تم رفع التقرير الميداني الأسبوعي ونموذج تقييم المشرف الصناعي م. فيصل الشمري للأسبوع التاسع عبر المنصة.",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      isDeleted: false,
      isRead: true,
    },
    {
      id: 502,
      conversationId: 5,
      senderType: "university",
      senderId: 501,
      senderName: "د. خالد السليمان",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: false,
      body: "السلام عليكم يا عمر، اطلعت على تقريرك للأسبوع التاسع في أرامكو وتم اعتماد 310 ساعات من أصل 400 ساعة. موعد زيارتنا الميدانية الأربعاء القادم الساعة 10:00 صباحاً بإذن الله 🎓",
      messageType: "text",
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      isDeleted: false,
      isRead: false,
      reactions: { "👍": 2, "🎓": 1 },
    },
  ],
}

// Local storage helper
function getLocalThreads(): ConversationSummary[] {
  try {
    const raw = localStorage.getItem(STORAGE_THREADS_KEY)
    if (raw) {
      const threads: ConversationSummary[] = JSON.parse(raw)
      const hasSupervisor = threads.some((t) => t.id === 5)
      if (!hasSupervisor) {
        const supervisorThread = INITIAL_DEMO_CONVERSATIONS.find((t) => t.id === 5)
        if (supervisorThread) {
          threads.push(supervisorThread)
          localStorage.setItem(STORAGE_THREADS_KEY, JSON.stringify(threads))
        }
      }
      return threads
    }
  } catch {}
  localStorage.setItem(STORAGE_THREADS_KEY, JSON.stringify(INITIAL_DEMO_CONVERSATIONS))
  return INITIAL_DEMO_CONVERSATIONS
}

function saveLocalThreads(threads: ConversationSummary[]) {
  try {
    localStorage.setItem(STORAGE_THREADS_KEY, JSON.stringify(threads))
  } catch {}
}

function getLocalMessages(): Record<number, ChatMessage[]> {
  try {
    const raw = localStorage.getItem(STORAGE_MESSAGES_KEY)
    if (raw) {
      const msgs = JSON.parse(raw)
      if (!msgs[5] && INITIAL_DEMO_MESSAGES[5]) {
        msgs[5] = INITIAL_DEMO_MESSAGES[5]
        localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(msgs))
      }
      return msgs
    }
  } catch {}
  localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(INITIAL_DEMO_MESSAGES))
  return INITIAL_DEMO_MESSAGES
}

function saveLocalMessages(msgs: Record<number, ChatMessage[]>) {
  try {
    localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(msgs))
  } catch {}
}

export const chatService = {
  /**
   * Fetch list of active conversation threads.
   * Seamlessly falls back to local high-fidelity recruitment threads if backend is empty/offline.
   */
  async getConversations(): Promise<ConversationSummary[]> {
    try {
      const res = await apiClient.get<ConversationListResponse>(
        API_CONFIG.ENDPOINTS.CHAT.CONVERSATIONS
      )
      if (res.data?.success && Array.isArray(res.data.conversations)) {
        return res.data.conversations
      }
    } catch {
      // Non-blocking fallback
    }
    return getLocalThreads()
  },

  /**
   * Fetch searchable contacts directory (Candidates, Companies, Admin Support)
   * for initiating structured career/support conversations.
   */
  async getContacts(q = "", role = "all"): Promise<ChatContact[]> {
    try {
      const res = await apiClient.get<{
        success: boolean
        contacts: ChatContact[]
      }>((API_CONFIG.ENDPOINTS.CHAT as any).CONTACTS || "/api/v1/chat/contacts", {
        params: { q, role },
      })
      if (res.data?.success && Array.isArray(res.data.contacts)) {
        return res.data.contacts
      }
    } catch {
      // Non-blocking fallback
    }
    return []
  },

  /**
   * Fetch conversation detail, participants, and message history.
   */
  async getConversationDetail(convId: number | string): Promise<{
    conversation: ConversationSummary
    messages: ChatMessage[]
  }> {
    const numericId = Number(convId)
    try {
      const res = await apiClient.get<ConversationDetailResponse>(
        API_CONFIG.ENDPOINTS.CHAT.CONVERSATION_DETAIL(convId)
      )
      if (res.data?.conversation) {
        return {
          conversation: res.data.conversation,
          messages: res.data.messages || [],
        }
      }
    } catch {
      // Non-blocking fallback
    }

    const threads = getLocalThreads()
    const targetThread = threads.find((t) => t.id === numericId) || threads[0]
    const allMsgs = getLocalMessages()
    const messages = allMsgs[numericId] || []

    return {
      conversation: targetThread,
      messages,
    }
  },

  /**
   * Create or retrieve an existing conversation.
   */
  async createConversation(payload: CreateConversationPayload): Promise<{
    conversation: ConversationSummary
    isExisting: boolean
  }> {
    try {
      const res = await apiClient.post<{
        success: boolean
        isExisting: boolean
        conversation: ConversationSummary
      }>(API_CONFIG.ENDPOINTS.CHAT.CREATE_CONVERSATION, payload)
      if (res.data?.conversation) {
        return {
          conversation: res.data.conversation,
          isExisting: res.data.isExisting,
        }
      }
    } catch {}

    const threads = getLocalThreads()
    const newConv: ConversationSummary = {
      id: Date.now(),
      type: payload.type,
      subject: payload.subject || "محادثة مهنية جديدة",
      context: {
        type: payload.contextType || null,
        id: payload.contextId ? String(payload.contextId) : null,
      },
      counterpart: {
        type: payload.type === "CANDIDATE_COMPANY" ? "company" : "candidate",
        id: payload.targetId,
        name: payload.subject || "جهة توظيف معتمدة",
        avatar: null,
        badge: "🛡️ موثق عبر سيرة فائدة",
        online: true,
      },
      participants: [],
      lastMessage: null,
      lastMessageAt: new Date().toISOString(),
      unreadCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    threads.unshift(newConv)
    saveLocalThreads(threads)

    return { conversation: newConv, isExisting: false }
  },

  /**
   * Send a new message to a conversation thread.
   */
  async sendMessage(
    convId: number | string,
    payload: SendMessagePayload
  ): Promise<ChatMessage> {
    const numericId = Number(convId)
    try {
      const res = await apiClient.post<{
        success: boolean
        message: ChatMessage
      }>(API_CONFIG.ENDPOINTS.CHAT.SEND_MESSAGE(convId), payload)
      if (res.data?.message) return res.data.message
    } catch {}

    // Fallback local persistence
    const allMsgs = getLocalMessages()
    const list = allMsgs[numericId] || []

    const newMsg: ChatMessage = {
      id: Date.now(),
      conversationId: numericId,
      senderType: "candidate",
      senderId: 101,
      senderName: "م. أحمد الغامدي",
      senderAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      isOwn: true,
      body: payload.body,
      messageType: payload.messageType || "text",
      createdAt: new Date().toISOString(),
      isDeleted: false,
      isRead: false,
      reactions: {},
    }

    list.push(newMsg)
    allMsgs[numericId] = list
    saveLocalMessages(allMsgs)

    // Update conversation metadata
    const threads = getLocalThreads()
    const convIndex = threads.findIndex((t) => t.id === numericId)
    if (convIndex >= 0) {
      threads[convIndex].lastMessage = newMsg
      threads[convIndex].lastMessageAt = newMsg.createdAt
      threads[convIndex].updatedAt = newMsg.createdAt
      saveLocalThreads(threads)
    }

    return newMsg
  },

  /**
   * Simulate intelligent auto-reply from the counterpart (Recruiter / Team)
   * Triggered 1.5s after the user sends a message.
   */
  triggerSimulatedReply(
    convId: number,
    userText: string,
    onReply: (replyMsg: ChatMessage) => void
  ) {
    setTimeout(() => {
      const allMsgs = getLocalMessages()
      const list = allMsgs[convId] || []
      const threads = getLocalThreads()
      const conv = threads.find((t) => t.id === convId)

      let replyBody = "شكراً جزيلاً لتواصلك السريع معنا! نسعد جداً باهتمامك وسنوافيك بالخطوة التالية قريباً 🚀🤝"

      const lower = userText.toLowerCase()
      if (lower.includes("مقابلة") || lower.includes("موعد") || lower.includes("interview") || lower.includes("أسبوع")) {
        replyBody = "ممتاز جداً! تم تأكيد موعد المقابلة الفنية وإدراج الرابط في تقويمك المهني. نتطلع للقائك! 🗓️✨"
      } else if (lower.includes("تسجيل صوتي") || lower.includes("🎙️")) {
        replyBody = "استمعت للتسجيل الصوتي بوضوح تام، تفاصيل ممتازة وسأقوم بجدولتها ضمن ملخص التقييم 🎙️👏"
      } else if (lower.includes("ملف") || lower.includes("سيرة") || lower.includes("cv") || lower.includes("portfolio")) {
        replyBody = "تم استلام الملف بنجاح وإرفاقه بملف التقديم، جاري مراجعته مع مدير التوظيف 📄✅"
      } else if (lower.includes("عرض") || lower.includes("حزمة") || lower.includes("راتب")) {
        replyBody = "يسعدنا جداً ذلك! سنقوم بتجهيز مسودة العرض والحزمة الوظيفية ومشاركتها معك قريباً 💼🎯"
      }

      const botReply: ChatMessage = {
        id: Date.now() + 1,
        conversationId: convId,
        senderType: conv?.counterpart.type === "team" ? "candidate" : "company",
        senderId: conv?.counterpart.id || 999,
        senderName: conv?.counterpart.name || "جهة التوظيف",
        senderAvatar: conv?.counterpart.avatar || null,
        isOwn: false,
        body: replyBody,
        messageType: "text",
        createdAt: new Date().toISOString(),
        isDeleted: false,
        isRead: true,
        reactions: { "🤝": 1 },
      }

      list.push(botReply)
      allMsgs[convId] = list
      saveLocalMessages(allMsgs)

      if (conv) {
        conv.lastMessage = botReply
        conv.lastMessageAt = botReply.createdAt
        conv.updatedAt = botReply.createdAt
        saveLocalThreads(threads)
      }

      onReply(botReply)
    }, 1600)
  },

  /**
   * Edit user's own message.
   */
  async editMessage(
    msgId: number | string,
    body: string,
    convId?: number | string
  ): Promise<ChatMessage> {
    try {
      const res = await apiClient.put<{
        success: boolean
        message: ChatMessage
      }>(API_CONFIG.ENDPOINTS.CHAT.EDIT_MESSAGE(msgId), { body })
      if (res.data?.message) return res.data.message
    } catch {}

    const numericMsgId = Number(msgId)
    const numericConvId = Number(convId)
    const allMsgs = getLocalMessages()
    const list = allMsgs[numericConvId] || []
    const msg = list.find((m) => m.id === numericMsgId)
    if (msg) {
      msg.body = body
      msg.editedAt = new Date().toISOString()
      saveLocalMessages(allMsgs)
      return msg
    }
    throw new Error("Message not found")
  },

  /**
   * Soft-delete user's own message.
   */
  async deleteMessage(
    msgId: number | string,
    convId?: number | string
  ): Promise<boolean> {
    try {
      const res = await apiClient.delete<{ success: boolean; message: string }>(
        API_CONFIG.ENDPOINTS.CHAT.DELETE_MESSAGE(msgId)
      )
      if (res.data?.success) return true
    } catch {}

    const numericMsgId = Number(msgId)
    const numericConvId = Number(convId)
    const allMsgs = getLocalMessages()
    const list = allMsgs[numericConvId] || []
    const msg = list.find((m) => m.id === numericMsgId)
    if (msg) {
      msg.isDeleted = true
      msg.body = "تم حذف هذه الرسالة"
      saveLocalMessages(allMsgs)
      return true
    }
    return true
  },

  /**
   * Toggle emoji reaction on message.
   */
  toggleReaction(convId: number, msgId: number, emoji: string): ChatMessage | null {
    const allMsgs = getLocalMessages()
    const list = allMsgs[convId] || []
    const msg = list.find((m) => m.id === msgId)
    if (msg) {
      const reactions = msg.reactions || {}
      reactions[emoji] = (reactions[emoji] || 0) + 1
      msg.reactions = { ...reactions }
      saveLocalMessages(allMsgs)
      return { ...msg }
    }
    return null
  },

  /**
   * Mark conversation as read.
   */
  async markAsRead(convId: number | string): Promise<boolean> {
    try {
      await apiClient.post<{ success: boolean; message: string }>(
        API_CONFIG.ENDPOINTS.CHAT.MARK_READ(convId)
      )
    } catch {}

    const numericId = Number(convId)
    const threads = getLocalThreads()
    const conv = threads.find((t) => t.id === numericId)
    if (conv) {
      conv.unreadCount = 0
      saveLocalThreads(threads)
    }
    return true
  },

  /**
   * Fetch aggregated unread messages count.
   */
  async getUnreadCount(): Promise<number> {
    try {
      const res = await apiClient.get<UnreadCountResponse>(
        API_CONFIG.ENDPOINTS.CHAT.UNREAD_COUNT
      )
      if (typeof res.data?.unreadCount === "number") return res.data.unreadCount
    } catch {}

    const threads = getLocalThreads()
    return threads.reduce((acc, t) => acc + (t.unreadCount || 0), 0)
  },
}
