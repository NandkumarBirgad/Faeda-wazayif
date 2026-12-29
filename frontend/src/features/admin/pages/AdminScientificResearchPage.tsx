/**
 * features/admin/pages/AdminScientificResearchPage.tsx
 *
 * Scientific Research & Innovation Desk (حقل الأبحاث العلمية والابتكار)
 * For employees, faculty, and institutional researchers to publish and manage
 * whitepapers, studies, patents, and thesis contributions.
 */
import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { adminService } from "../services/admin.service"
import { useTranslation } from "@/i18n"
import {
  GraduationCap,
  Search,
  Plus,
  ExternalLink,
  Trash2,
  Layers,
  RefreshCw,
  X,
} from "lucide-react"
import { GlassCard } from "@/components/ui/glass-card"
import { Button } from "@/components/ui/button"
import toast from "react-hot-toast"

export function AdminScientificResearchPage() {
  const { language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const queryClient = useQueryClient()

  // Filters & Modal States
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedField, setSelectedField] = useState("")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    title: "",
    abstract: "",
    field: "الذكاء الاصطناعي وعلوم البيانات",
    authorName: "",
    authorRole: "",
    affiliation: "منصة فائدة للبحث والتطوير",
    doiOrUrl: "",
    keywords: "",
    citationsCount: 0,
  })

  // Fetch Scientific Researches
  const { data, refetch, isFetching } = useQuery({
    queryKey: ["admin", "scientific-research", searchQuery, selectedField],
    queryFn: () => adminService.getScientificResearches({ q: searchQuery, field: selectedField }),
  })

  const papers = data?.researches || []

  // Create Mutation
  const createMutation = useMutation({
    mutationFn: (payload: any) => adminService.createScientificResearch(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "scientific-research"] })
      toast.success(L("تم إضافة البحث العلمي ونشره بنجاح!", "Scientific research paper published successfully!"))
      setIsAddModalOpen(false)
      setFormData({
        title: "",
        abstract: "",
        field: "الذكاء الاصطناعي وعلوم البيانات",
        authorName: "",
        authorRole: "",
        affiliation: "منصة فائدة للبحث والتطوير",
        doiOrUrl: "",
        keywords: "",
        citationsCount: 0,
      })
    },
    onError: () => {
      toast.error(L("فشل في إضافة البحث العلمي", "Failed to add research paper"))
    },
  })

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: number) => adminService.deleteScientificResearch(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "scientific-research"] })
      toast.success(L("تم حذف البحث بنجاح", "Research paper deleted"))
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.abstract || !formData.authorName) {
      toast.error(L("يرجى ملء جميع الحقول المطلوبة", "Please fill all required fields"))
      return
    }
    createMutation.mutate(formData)
  }

  const fieldsList = [
    "الذكاء الاصطناعي وعلوم البيانات",
    "الحوسبة السحابية وهندسة المنصات",
    "التكنولوجيا المالية FinTech والمدفوعات",
    "التعليم التعاوني وتنمية رأس المال البشري",
    "الأمن السيبراني والبنى التحتية",
  ]

  return (
    <div className="space-y-8 animate-in fade-in duration-500 text-start pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900/40 via-card to-card border border-primary/20 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-xs font-bold font-mono">
              <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
              <span>{L("الأبحاث العلمية والابتكار المؤسسي", "Scientific Research & Institutional Innovation")}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight font-heading">
              {L("حقل الأبحاث العلمية والمشاريع الابتكارية", "Scientific Research Field & Whitepapers Desk")}
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {L(
                "مستودع الأوراق البحثية، الدراسات التطبيقية، وبراءات الاختراع المنشورة من قبل موظفي المنصة والباحثين وشركاء الجامعات.",
                "Repository of peer-reviewed papers, applied studies, and patents authored by platform employees, academic partners and R&D squads."
              )}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setIsAddModalOpen(true)}
              className="rounded-2xl bg-gradient-to-r from-primary to-accent text-white font-bold gap-2 text-xs h-11 px-5 shadow-lg shadow-primary/25 hover:opacity-90"
            >
              <Plus className="w-4 h-4" />
              <span>{L("إضافة بحث علمي جديد", "Publish Research Paper")}</span>
            </Button>
            <Button
              onClick={() => refetch()}
              disabled={isFetching}
              variant="outline"
              size="sm"
              className="rounded-2xl border-white/10 bg-white/5 text-white font-bold gap-2 text-xs h-11 px-4"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin text-primary" : ""}`} />
            </Button>
          </div>
        </div>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <GlassCard className="p-4 bg-[#0B1E42]/90 border-white/10 space-y-1">
          <span className="text-xs text-muted-foreground block">{L("إجمالي الأوراق البحثية", "Total Published Papers")}</span>
          <span className="text-2xl font-extrabold text-white font-heading">{papers.length}</span>
        </GlassCard>
        <GlassCard className="p-4 bg-[#0B1E42]/90 border-white/10 space-y-1">
          <span className="text-xs text-muted-foreground block">{L("الاستشهاد العلمي (Citations)", "Total Citations")}</span>
          <span className="text-2xl font-extrabold text-cyan-400 font-heading">
            {papers.reduce((acc, p) => acc + (p.citationsCount || 0), 0)}
          </span>
        </GlassCard>
        <GlassCard className="p-4 bg-[#0B1E42]/90 border-white/10 space-y-1">
          <span className="text-xs text-muted-foreground block">{L("حجم التنزيلات والمطالعة", "Downloads & Reads")}</span>
          <span className="text-2xl font-extrabold text-emerald-400 font-heading">
            {papers.reduce((acc, p) => acc + (p.downloadsCount || 0), 0).toLocaleString()}
          </span>
        </GlassCard>
        <GlassCard className="p-4 bg-[#0B1E42]/90 border-white/10 space-y-1">
          <span className="text-xs text-muted-foreground block">{L("مجالات البحث النشطة", "Active Research Tracks")}</span>
          <span className="text-2xl font-extrabold text-amber-400 font-heading">5</span>
        </GlassCard>
      </div>

      {/* Filters Bar */}
      <GlassCard className="p-4 bg-[#0B1E42]/90 border-white/10 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-muted-foreground absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={L("ابحث بالعنوان، اسم الباحث، أو الكلمات المفتاحية...", "Search by title, author, keywords...")}
            className="w-full bg-white/5 border border-white/10 rounded-2xl ps-10 pe-4 py-2 text-xs text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary/50"
          />
        </div>

        <select
          value={selectedField}
          onChange={(e) => setSelectedField(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-2xl px-4 py-2 text-xs text-white focus:outline-none focus:border-primary/50 shrink-0 w-full sm:w-auto"
        >
          <option value="" className="bg-[#0B1E42] text-white">{L("جميع المجالات البحثية", "All Research Fields")}</option>
          {fieldsList.map((f, i) => (
            <option key={i} value={f} className="bg-[#0B1E42] text-white">{f}</option>
          ))}
        </select>
      </GlassCard>

      {/* Research Papers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {papers.map((paper) => (
          <GlassCard
            key={paper.id}
            className="p-6 bg-[#0B1E42]/90 border-white/10 hover:border-primary/40 transition-all flex flex-col justify-between space-y-4 group"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold font-mono">
                  <Layers className="w-3 h-3" />
                  <span>{paper.field}</span>
                </span>
                <button
                  onClick={() => deleteMutation.mutate(paper.id)}
                  title={L("حذف البحث", "Delete Paper")}
                  className="text-muted-foreground hover:text-rose-400 p-1.5 rounded-xl hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <h3 className="text-base font-bold text-white leading-snug group-hover:text-primary transition-colors">
                {paper.title}
              </h3>

              <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                {paper.abstract}
              </p>

              {/* Author & Affiliation */}
              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                {paper.authorAvatar ? (
                  <img
                    src={paper.authorAvatar}
                    alt={paper.authorName}
                    className="w-9 h-9 rounded-full object-cover border border-white/10 shrink-0"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                    {paper.authorName.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate">{paper.authorName}</div>
                  <div className="text-[11px] text-muted-foreground truncate">{paper.authorRole || paper.affiliation}</div>
                </div>
              </div>
            </div>

            {/* Bottom Meta & Citations */}
            <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs text-muted-foreground">
              <div className="flex items-center gap-3 font-mono font-semibold">
                <span className="text-cyan-400 font-bold">{paper.citationsCount} {L("استشهاد", "Citations")}</span>
                <span>&bull;</span>
                <span>{paper.downloadsCount} {L("تحميل", "Downloads")}</span>
              </div>

              {paper.doiOrUrl && (
                <a
                  href={paper.doiOrUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:text-white font-bold transition-colors"
                >
                  <span>{L("الاطلاع على المصدر", "View DOI")}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Add New Paper Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-[#0B1E42] border border-white/15 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-primary" />
                  <span>{L("إضافة بحث علمي أو ورقة بيضاء", "Publish Scientific Research Paper")}</span>
                </h3>
                <p className="text-xs text-muted-foreground">
                  {L("إدراج مخرجات البحث والابتكار لموظفي المنصة أو الشركاء الأكاديميين", "Register new research study in the platform directory")}
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-muted-foreground hover:text-white p-2 rounded-2xl hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-white font-bold mb-1.5">{L("عنوان البحث العلمي *", "Paper Title *")}</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={L("أدخل عنوان البحث بدقة...", "Enter exact research paper title...")}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                />
              </div>

              <div>
                <label className="block text-white font-bold mb-1.5">{L("المستخلص الأكاديمي (Abstract) *", "Abstract *")}</label>
                <textarea
                  required
                  rows={4}
                  value={formData.abstract}
                  onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                  placeholder={L("ملخص لأهداف الدراسة والنتائج التطبيقية المستخلصة...", "Summary of methodology, objectives, and applied findings...")}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-primary/50 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-bold mb-1.5">{L("المجال التخصصي *", "Research Track *")}</label>
                  <select
                    value={formData.field}
                    onChange={(e) => setFormData({ ...formData, field: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  >
                    {fieldsList.map((f, i) => (
                      <option key={i} value={f} className="bg-[#0B1E42] text-white">{f}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-white font-bold mb-1.5">{L("اسم الباحث الرئيسي *", "Principal Author *")}</label>
                  <input
                    type="text"
                    required
                    value={formData.authorName}
                    onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                    placeholder={L("د. / م. فلان الفلاني", "Dr. / Eng. Author Name")}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-white font-bold mb-1.5">{L("الصفة أو الدور المهني", "Author Role")}</label>
                  <input
                    type="text"
                    value={formData.authorRole}
                    onChange={(e) => setFormData({ ...formData, authorRole: e.target.value })}
                    placeholder={L("كبير باحثي الذكاء الاصطناعي", "e.g. Lead AI Researcher")}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-white font-bold mb-1.5">{L("الجهة أو الانتساب", "Affiliation")}</label>
                  <input
                    type="text"
                    value={formData.affiliation}
                    onChange={(e) => setFormData({ ...formData, affiliation: e.target.value })}
                    placeholder={L("فريق البحث والتطوير - فائدة", "e.g. Faeda R&D Squad")}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-white font-bold mb-1.5">{L("رابط المعرف الرقمي أو التوثيق (DOI / Link)", "DOI or Link")}</label>
                <input
                  type="url"
                  value={formData.doiOrUrl}
                  onChange={(e) => setFormData({ ...formData, doiOrUrl: e.target.value })}
                  placeholder="https://doi.org/10.1016/..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-2xl border-white/10 text-white font-bold text-xs px-5 h-10"
                >
                  {L("إلغاء", "Cancel")}
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="rounded-2xl bg-primary text-white font-bold text-xs px-6 h-10 shadow-lg shadow-primary/25 hover:opacity-90"
                >
                  {createMutation.isPending ? L("جارٍ النشر...", "Publishing...") : L("نشر البحث الآن", "Publish Paper")}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
