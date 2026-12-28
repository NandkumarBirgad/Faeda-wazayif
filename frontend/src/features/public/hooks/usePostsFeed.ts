import { useState, useEffect, useMemo } from "react"
import { useAuthStore } from "@/store/auth.store"
import { postsService } from "../services/posts.service"
import type { PostArticle, CreatePostDTO, PostComment } from "../types/posts.types"
import type { RoleLensType } from "../components/posts/PostLensFilters"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import toast from "react-hot-toast"

export function usePostsFeed() {
  const { tl, language } = useTrilingual()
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

  // Handle Quick Post Publishing
  const handlePublishQuickPost = (content: string, mediaUrl?: string, quickType: string = "general") => {
    const newPost: PostArticle = {
      id: Date.now(),
      title: content.slice(0, 70) + (content.length > 70 ? "..." : ""),
      slug: `user-post-${Date.now()}`,
      summary: content.slice(0, 120),
      content,
      category: quickType === "coop" ? "التدريب التعاوني" : quickType === "job" ? "وظائف" : "تحديثات مهنية",
      accountType: activePersonaRole,
      postType: quickType === "coop" ? "coop_seeking" : "career_tips",
      tags: ["منصة_فائدة", "تحديث_مهني", "سوق_العمل_السعودي"],
      coverImage: mediaUrl || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1200&h=600&fit=crop",
      publishedAt: new Date().toISOString(),
      readTime: "Just now",
      views: 12,
      likes: 1,
      commentsCount: 0,
      sharesCount: 0,
      savesCount: 0,
      isLiked: true,
      author: {
        name: user?.name || "عمر بن خالد المنصور",
        title:
          activePersonaRole === "candidate"
            ? "طالب متدرب تعاوني (400 ساعة) • مهندس برمجيات"
            : activePersonaRole === "university"
            ? "المشرف الأكاديمي • جامعة الملك فيصل"
            : "مسؤول استقطاب المواهب • أرامكو الرقمية",
        avatar:
          activePersonaRole === "university"
            ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop"
            : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
        isVerified: true,
        username: "current-user",
        accountType: activePersonaRole,
        badge:
          activePersonaRole === "candidate"
            ? "🎓 طالب متدرب تعاوني (400 ساعة)"
            : activePersonaRole === "university"
            ? "🏛️ المشرف الأكاديمي المعتمد"
            : "🏢 شريك موثق",
      },
      coopDetails:
        activePersonaRole === "candidate"
          ? {
              completedHours: 310,
              totalHours: 400,
              supervisorName: "د. خالد بن إبراهيم السليمان",
              supervisorTitle: "أستاذ مشارك - المشرف الأكاديمي للتدريب التعاوني",
              supervisorDepartment: "كلية علوم الحاسب وتقنية المعلومات",
              universityName: "جامعة الملك فيصل",
              hostCompanyName: "أرامكو السعودية (مركز الابتكار)",
            }
          : undefined,
      comments: [],
    }

    setPosts((prev) => [newPost, ...prev])
    toast.success(
      language === "ar"
        ? "تم نشر تحديثك المهني بنجاح عبر منصة فائدة! 🚀"
        : "Your post has been published to Faeda Feed successfully! 🚀"
    )
  }

  // Handle Like Toggle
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
  }

  // Handle Follow Toggle
  const handleToggleFollow = (username: string) => {
    setFollowedAuthors((prev) => {
      const current = Boolean(prev[username])
      const next = !current
      toast.success(
        next
          ? tl(`تمت متابعة ${username} بنجاح! ⭐`, `Followed ${username} successfully! ⭐`, `सफलतापूर्वक फॉलो किया गया! ⭐`)
          : tl(`تم إلغاء متابعة ${username}`, `Unfollowed ${username}`, `अनफॉलो किया गया`)
      )
      return { ...prev, [username]: next }
    })
  }

  // Handle Add Comment
  const handleAddComment = (postId: number, text: string) => {
    const newComment: PostComment = {
      id: Date.now(),
      author: user?.name || "عمر المنصور",
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop",
      text,
      time: "Just now",
      createdAt: new Date().toISOString(),
    }

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const updatedComments = [...(p.comments || []), newComment]
          return {
            ...p,
            comments: updatedComments,
            commentsCount: (p.commentsCount || 0) + 1,
          }
        }
        return p
      })
    )
    toast.success(tl("تمت إضافة تعليقك المهني بنجاح!", "Comment added successfully!", "टिप्पणी जोड़ी गई!"))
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
