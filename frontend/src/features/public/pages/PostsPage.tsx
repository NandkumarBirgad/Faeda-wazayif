import { useState } from "react"
import { Link } from "react-router-dom"
import {
  Search,
  BookOpen,
  Sparkles,
  X,
  GraduationCap,
  Building2,
  UserCheck,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { PostArticle } from "../types/posts.types"
import { usePostsFeed } from "../hooks/usePostsFeed"
import { PostComposerCard } from "../components/posts/PostComposerCard"
import { PostLensFilters } from "../components/posts/PostLensFilters"
import { PostFeedCard } from "../components/posts/PostFeedCard"
import { PostSidebar } from "../components/posts/PostSidebar"
import { CoopDossierModal } from "../components/posts/CoopDossierModal"
import { CandidateCVModal } from "../components/posts/CandidateCVModal"
import { QuickApplyModal } from "../components/posts/QuickApplyModal"
import { CampaignCreateWizardModal } from "../components/CampaignCreateWizardModal"
import { CampaignShareModal } from "../components/CampaignShareModal"
import { CampaignAnalyticsModal } from "../components/CampaignAnalyticsModal"
import { CampaignCommentsModal } from "../components/CampaignCommentsModal"

export function PostsPage() {
  const { tl } = useTrilingual()
  const {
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
  } = usePostsFeed()

  // Modal inspection states
  const [selectedDossierPost, setSelectedDossierPost] = useState<PostArticle | null>(null)
  const [selectedCVPost, setSelectedCVPost] = useState<PostArticle | null>(null)
  const [selectedApplyPost, setSelectedApplyPost] = useState<PostArticle | null>(null)

  // Campaign management modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [shareModalPost, setShareModalPost] = useState<PostArticle | null>(null)
  const [commentsModalPost, setCommentsModalPost] = useState<PostArticle | null>(null)
  const [analyticsModalPost, setAnalyticsModalPost] = useState<PostArticle | null>(null)

  return (
    <div className="min-h-screen bg-[#060d19] text-foreground pt-24 pb-20 relative selection:bg-emerald-500/30 font-cairo">
      {/* Background Ambient Radial Glows */}
      <div className="fixed top-0 left-0 w-[650px] h-[550px] bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed top-96 right-0 w-[550px] h-[450px] bg-secondary/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 left-1/3 w-[650px] h-[450px] bg-amber-500/8 rounded-full blur-[170px] pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10 space-y-6">
        {/* ── SEERAT FAEDA BREADCRUMB & BRAND BAR ────────────────────── */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-white/8 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-emerald-400 transition-colors">
              {tl("الرئيسية", "Home", "होम")}
            </Link>
            <span>/</span>
            <span className="text-emerald-400 font-bold font-mono">
              {tl("News • الأخبار والمنشورات المهنية", "News & Professional Stream", "समाचार व पोस्ट्स")}
            </span>
            <span className="text-slate-600">•</span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{tl("هوية سيرة فائدة ووظائف فائدة الموحدة", "Unified Faeda Career Ecosystem", "एकीकृत फ़ायदा इकोसिस्टम")}</span>
            </span>
          </div>

          {/* Persona Switches for Interactive Preview */}
          <div className="flex items-center gap-1.5 p-1 bg-black/50 rounded-2xl border border-white/10 text-xs font-bold shadow-inner">
            <span className="text-[11px] text-muted-foreground px-2 hidden md:inline">
              {tl("محاكاة الحساب:", "Switch Session:", "खाता बदलें:")}
            </span>
            <button
              type="button"
              onClick={() => handleSwitchPersona("university")}
              className={`px-3 py-1 rounded-xl transition-all flex items-center gap-1.5 text-xs ${
                activePersonaRole === "university"
                  ? "bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>{tl("جامعة", "University", "विश्वविद्यालय")}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPersona("company")}
              className={`px-3 py-1 rounded-xl transition-all flex items-center gap-1.5 text-xs ${
                activePersonaRole === "company"
                  ? "bg-indigo-500/25 text-indigo-300 border border-indigo-500/40 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{tl("شركة", "Company", "कंपनी")}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPersona("candidate")}
              className={`px-3 py-1 rounded-xl transition-all flex items-center gap-1.5 text-xs ${
                activePersonaRole === "candidate"
                  ? "bg-amber-500/25 text-amber-300 border border-amber-500/40 shadow-sm"
                  : "text-muted-foreground hover:text-white"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{tl("باحث عن عمل / طالب", "Job Seeker / Student", "नौकरी चाहने वाले")}</span>
            </button>
          </div>
        </div>

        {/* ── MAIN RESPONSIVE GRID ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* MAIN STREAM COLUMN (8 COLS) */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. SEERAT FAEDA SEARCH BAR */}
            <div className="relative group">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400 pointer-events-none group-focus-within:text-emerald-300 transition-colors" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tl(
                  "ابحث عن المنشورات، الأشخاص، الشركات، أو فرص التدريب التعاوني...",
                  "Search posts, people, companies, or co-op training...",
                  "पोस्ट, लोग, कंपनियां या सहकारी प्रशिक्षण खोजें..."
                )}
                className="w-full ps-11 pe-10 py-3.5 rounded-2xl bg-[#0c1626]/85 border border-white/10 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20 shadow-xl backdrop-blur-xl transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute end-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* 2. SEERAT FAEDA QUICK COMPOSE CARD */}
            <PostComposerCard
              activePersonaRole={activePersonaRole}
              onPublish={handlePublishQuickPost}
              onOpenCreateModal={() => setIsCreateModalOpen(true)}
            />

            {/* 3. ROLE-DRIVEN LENSES & SORTING BAR */}
            <PostLensFilters
              selectedLens={selectedLens}
              onSelectLens={setSelectedLens}
              sortBy={sortBy}
              onSelectSort={setSortBy}
              counts={counts}
            />

            {/* 4. FEED STREAM CARDS */}
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-6 rounded-3xl bg-card/40 border border-white/5 animate-pulse space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-white/10" />
                      <div className="space-y-1.5 flex-1">
                        <div className="w-36 h-4 bg-white/10 rounded" />
                        <div className="w-24 h-3 bg-white/5 rounded" />
                      </div>
                    </div>
                    <div className="w-full h-20 bg-white/5 rounded-2xl" />
                  </div>
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-card/30 border border-white/5 space-y-3">
                <BookOpen className="w-10 h-10 text-muted-foreground mx-auto opacity-50" />
                <h3 className="text-base font-bold text-white">
                  {tl("لا توجد منشورات مطابقة للتصفية الحالية", "No posts match current lens", "कोई पोस्ट नहीं मिली")}
                </h3>
                <button
                  onClick={() => {
                    setSelectedLens("all")
                    setSearchQuery("")
                  }}
                  className="text-xs text-emerald-400 font-bold hover:underline"
                >
                  {tl("عرض جميع المنشورات", "View All Posts", "सभी पोस्ट देखें")}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredPosts.map((post) => (
                  <PostFeedCard
                    key={post.id}
                    post={post}
                    isFollowed={Boolean(followedAuthors[post.author.username])}
                    onToggleFollow={handleToggleFollow}
                    onToggleLike={handleToggleLike}
                    onAddComment={handleAddComment}
                    onOpenDossier={(p) => setSelectedDossierPost(p)}
                    onOpenCV={(p) => setSelectedCVPost(p)}
                    onOpenApply={(p) => setSelectedApplyPost(p)}
                    onOpenShareModal={(p) => setShareModalPost(p)}
                    onOpenCommentsModal={(p) => setCommentsModalPost(p)}
                    onTagClick={(tag) => setSearchQuery(tag)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* SIDEBAR COLUMN (4 COLS) */}
          <PostSidebar onSearchTopic={(topic) => setSearchQuery(topic)} />
        </div>
      </div>

      {/* ── MODAL 1: INTERACTIVE 400H CO-OP TRAINING DOSSIER INSPECTOR ── */}
      <CoopDossierModal
        post={selectedDossierPost}
        onClose={() => setSelectedDossierPost(null)}
      />

      {/* ── MODAL 2: CANDIDATE CV & MARKET VALUE INSPECTION DRAWER ── */}
      <CandidateCVModal
        post={selectedCVPost}
        onClose={() => setSelectedCVPost(null)}
      />

      {/* ── MODAL 3: FAST 1-CLICK APPLY MODAL ── */}
      <QuickApplyModal
        post={selectedApplyPost}
        user={user}
        onClose={() => setSelectedApplyPost(null)}
      />

      {/* ── Smart Campaign Launch Wizard Modal ── */}
      <CampaignCreateWizardModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        initialAccountType={activePersonaRole}
        onSuccess={handleCampaignCreated}
      />

      {/* ── Share / Repost Modal ── */}
      <CampaignShareModal
        isOpen={Boolean(shareModalPost)}
        onClose={() => setShareModalPost(null)}
        post={shareModalPost}
        onShared={updatePostShares}
      />

      {/* ── Threaded Comments & Discussion Modal ── */}
      <CampaignCommentsModal
        isOpen={Boolean(commentsModalPost)}
        onClose={() => setCommentsModalPost(null)}
        post={commentsModalPost}
        onCommentsUpdated={updatePostCommentsCount}
      />

      {/* ── Social Analytics Modal ── */}
      <CampaignAnalyticsModal
        isOpen={Boolean(analyticsModalPost)}
        onClose={() => setAnalyticsModalPost(null)}
        campaignId={analyticsModalPost?.id || 0}
        campaignTitle={analyticsModalPost?.title}
      />
    </div>
  )
}

export default PostsPage
