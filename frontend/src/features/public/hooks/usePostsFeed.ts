import { useState, useEffect, useMemo } from "react"
import { useAuthStore } from "@/store/auth.store"
import { apiClient } from "@/lib/api-client"
import { API_CONFIG } from "@/config/api"
import { postsService } from "../services/posts.service"
import type { PostArticle, CreatePostDTO, PostComment } from "../types/posts.types"
import type { RoleLensType } from "../components/posts/PostLensFilters"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import toast from "react-hot-toast"

export function usePostsFeed() {
  const { tl } = useTrilingual()
  const { user, login } = useAuthStore()

  // Detected Account Persona (University, Company, Job Seeker)
  const userRole = user?.role
  const initialRole: "university" | "company" | "candidate" =
    userRole === "university" ? "university" : userRole === "candidate" ? "candidate" : "company"

  const [activePersonaRole, setActivePersonaRole] = useState<"university" | "company" | "candidate">(initialRole)
  const [posts, setPosts] = useState<PostArticle[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedLens, setSelectedLens] = useState<RoleLensType>("all")
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "likes">("newest")
  const [searchQuery, setSearchQuery] = useState("")
  const [followedAuthors, setFollowedAuthors] = useState<Record<string, boolean>>({
    "ahmed-farsi": true,
    "khalid-sulaiman": true,
  })

  // Load posts
  useEffect(() => {
    loadData()
  }, [sortBy])

  const loadData = async () => {
    setIsLoading(true)
    try {
      const res = await postsService.getPosts({
        sort: sortBy,
        pageSize: 20,
      })
      setPosts(res.posts)
    } catch (err) {
      console.warn("Using offline feed posts fallback:", err)
    } finally {
      setIsLoading(false)
    }
  }

  // Persona switcher for simulation (DEV only)
  const handleSwitchPersona = (role: "university" | "company" | "candidate") => {
    if (!import.meta.env.DEV) return
    setActivePersonaRole(role)
    const personaCreds = {
      university: { email: "k.sulaiman@kfu.edu.sa", name: "د. خالد بن إبراهيم السليمان" },
      company: { email: "hr@aramco-digital.sa", name: "مسؤول استقطاب المواهب • أرامكو" },
      candidate: { email: "ahmed.almansour@example.com", name: "عمر بن خالد المنصور" },
    }
    const target = personaCreds[role]
    login(
      {
        id: role === "candidate" ? "cand-1" : role === "university" ? "uni-1" : "comp-1",
        name: target.name,
        email: target.email,
        role: role as any,
      },
      "demo-session-token"
    )
    toast.success(
      tl(
        `تم تحويل جلسة المعاينة إلى: ${role === "university" ? "المشرف الأكاديمي" : role === "company" ? "شريك توظيف" : "طالب متدرب تعاوني"}`,
        `Switched view to ${role}`,
        `खाता बदल दिया गया: ${role}`
      )
    )
  }

  // Handle Quick Post Publishing — persists to real backend DB (POST /api/v1/posts)
  const handlePublishQuickPost = async (
    content: string,
    mediaUrl?: string,
    quickType: string = "general"
  ): Promise<boolean> => {
    const trimmed = content.trim()
    if (!trimmed) return false
    const acctType: "university" | "company" | "candidate" =
      user?.role === "university" ? "university" : user?.role === "company" ? "company" : "candidate"
    const postType =
      quickType === "innovation"
        ? "research_paper"
        : quickType === "project"
        ? "portfolio_showcase"
        : quickType === "achievement"
        ? "achievements"
        : quickType === "coop"
        ? "coop_seeking"
        : acctType === "company"
        ? "hiring_general"
        : acctType === "university"
        ? "research_paper"
        : "career_tips"
    const category =
      quickType === "innovation"
        ? "ابتكار وبحث"
        : quickType === "project"
        ? "المشاريع والأعمال"
        : quickType === "achievement"
        ? "إنجازات مهنية"
        : quickType === "coop"
        ? "التدريب التعاوني"
        : quickType === "job"
        ? "وظائف"
        : "تحديثات مهنية"

    try {
      const { data } = await apiClient.post<{ success: boolean; post: PostArticle }>(
        API_CONFIG.ENDPOINTS.POSTS.CREATE,
        {
          title: trimmed.length > 72 ? `${trimmed.slice(0, 72)}...` : trimmed,
          content: trimmed,
          summary: trimmed.slice(0, 140),
          accountType: acctType,
          postType,
          category,
          tags: [category],
          coverImage: mediaUrl || undefined,
        }
      )
      if (data?.post) {
        setPosts((prev) => [data.post, ...prev])
        toast.success(
          tl(
            "تم نشر وحفظ منشورك في الشبكة المهنية بنجاح!",
            "Your post has been published and saved!",
            "आपकी पोस्ट प्रकाशित और सहेजी गई!"
          )
        )
        return true
      }
      return false
    } catch (err: any) {
      const status = err?.response?.status
      if (status === 401) {
        toast.error(
          tl(
            "يرجى تسجيل الدخول أولاً لنشر منشور في الشبكة المهنية.",
            "Please sign in to publish a post.",
            "पोस्ट प्रकाशित करने के लिए साइन इन करें।"
          )
        )
      } else {
        toast.error(
          err?.response?.data?.error ||
            tl(
              "تعذّر حفظ المنشور حالياً. يرجى المحاولة لاحقاً.",
              "Could not save post right now. Please try again.",
              "पोस्ट सहेजी नहीं जा सकी। पुनः प्रयास करें।"
            )
        )
      }
      return false
    }
  }

  // Handle Like Toggle — real backend call (POST /api/v1/posts/:id/like)
  const handleToggleLike = (postId: number) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId) {
          const isLiked = !post.isLiked
          const likes = isLiked ? post.likes + 1 : Math.max(0, post.likes - 1)
          return { ...post, isLiked, likes }
        }
        return post
      })
    )
    apiClient
      .post<{ success: boolean; likes: number; isLiked: boolean }>(
        API_CONFIG.ENDPOINTS.POSTS.LIKE(postId)
      )
      .then(({ data }) => {
        if (typeof data?.likes === "number") {
          setPosts((prev) =>
            prev.map((p) => (p.id === postId ? { ...p, likes: data.likes, isLiked: data.isLiked } : p))
          )
        }
      })
      .catch(() => {})
  }

  // Handle Follow Toggle
  const handleToggleFollow = (username: string) => {
    setFollowedAuthors((prev) => {
      const current = Boolean(prev[username])
      const next = !current
      toast.success(
        next
          ? tl(`تمت متابعة ${username} بنجاح!`, `Followed ${username}!`, `फ़ॉलो किया गया!`)
          : tl(`تم إلغاء متابعة ${username}`, `Unfollowed ${username}`, `अनफ़ॉलो किया गया`)
      )
      return { ...prev, [username]: next }
    })
  }

  // Handle Add Comment — persists via POST /api/v1/posts/:id/comments
  const handleAddComment = (postId: number, text: string) => {
    apiClient
      .post<{ success: boolean; comment: PostComment; commentsCount: number }>(
        API_CONFIG.ENDPOINTS.POSTS.COMMENTS(postId),
        { text, author: user?.name || "عضو فائدة" }
      )
      .then(({ data }) => {
        if (data?.comment) {
          setPosts((prev) =>
            prev.map((p) =>
              p.id === postId
                ? {
                    ...p,
                    comments: [...(p.comments || []), data.comment],
                    commentsCount: data.commentsCount ?? (p.commentsCount || 0) + 1,
                  }
                : p
            )
          )
          toast.success(tl("تم حفظ تعليقك بنجاح!", "Comment saved!", "टिप्पणी सहेजी गई!"))
        }
      })
      .catch((err: any) => {
        if (err?.response?.status === 401) {
          toast.error(tl("سجّل الدخول لإضافة تعليق.", "Sign in to comment.", "टिप्पणी करने के लिए साइन इन करें।"))
        } else {
          toast.error(tl("تعذّر إرسال التعليق حالياً.", "Could not submit comment.", "टिप्पणी भेजी नहीं जा सकी।"))
        }
      })
  }

  // Handle Campaign Created
  const handleCampaignCreated = (newPostDto: CreatePostDTO) => {
    postsService.createPost(newPostDto).then((res) => {
      setPosts((prev) => [res.post, ...prev])
      toast.success(tl("تم إطلاق الحملة ونشرها بنجاح!", "Campaign launched successfully!", "अभियान प्रकाशित हुआ!"))
    })
  }

  const updatePostShares = (postId: number, count: number) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, sharesCount: count } : p)))
  }

  const updatePostCommentsCount = (postId: number, count: number) => {
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, commentsCount: count } : p)))
  }

  // Filter posts based on Lens & Search Query
  const filteredPosts = useMemo(() => {
    let list = posts
    if (selectedLens === "coop") {
      list = list.filter((p) => p.postType === "coop_seeking" || Boolean(p.coopDetails) || p.tags.includes("التدريب_التعاوني"))
    } else if (selectedLens === "jobseeker") {
      list = list.filter((p) => p.accountType === "candidate" && p.postType !== "coop_seeking")
    } else if (selectedLens === "doctor") {
      list = list.filter((p) => p.accountType === "university" || Boolean(p.doctorDetails))
    } else if (selectedLens === "company") {
      list = list.filter((p) => p.accountType === "company" || Boolean(p.companyDetails))
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.content?.toLowerCase().includes(q) ||
          p.author.name.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
      )
    }

    return list
  }, [posts, selectedLens, searchQuery])

  // Lens Counts
  const counts = useMemo(() => {
    return {
      all: posts.length,
      coop: posts.filter((p) => p.postType === "coop_seeking" || Boolean(p.coopDetails) || p.tags.includes("التدريب_التعاوني")).length,
      jobseeker: posts.filter((p) => p.accountType === "candidate" && p.postType !== "coop_seeking").length,
      doctor: posts.filter((p) => p.accountType === "university" || Boolean(p.doctorDetails)).length,
      company: posts.filter((p) => p.accountType === "company" || Boolean(p.companyDetails)).length,
    }
  }, [posts])

  return {
    posts,
    filteredPosts,
    isLoading,
    user,
    activePersonaRole,
    selectedLens,
    setSelectedLens,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    followedAuthors,
    counts,
    handleSwitchPersona,
    handlePublishQuickPost,
    handleToggleLike,
    handleToggleFollow,
    handleAddComment,
    handleCampaignCreated,
    updatePostShares,
    updatePostCommentsCount,
  }
}
