import React from "react"
import { Globe, GraduationCap, Briefcase, ShieldCheck, Building2 } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"

export type RoleLensType = "all" | "coop" | "jobseeker" | "doctor" | "company"

interface PostLensFiltersProps {
  selectedLens: RoleLensType
  onSelectLens: (lens: RoleLensType) => void
  sortBy: "newest" | "popular" | "likes"
  onSelectSort: (sort: "newest" | "popular" | "likes") => void
  counts: {
    all: number
    coop: number
    jobseeker: number
    doctor: number
    company: number
  }
}

export const PostLensFilters: React.FC<PostLensFiltersProps> = ({
  selectedLens,
  onSelectLens,
  sortBy,
  onSelectSort,
  counts,
}) => {
  const { tl } = useTrilingual()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-3xl bg-[#0a1424]/90 border border-white/10 shadow-xl backdrop-blur-xl">
      {/* Role Lenses with counts */}
      <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
        <button
          type="button"
          onClick={() => onSelectLens("all")}
          className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            selectedLens === "all"
              ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
              : "bg-white/5 text-slate-300 hover:text-white hover:bg-white/10"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{tl("الكل", "All", "सभी")}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#07152E]/75 font-mono">
            {counts.all}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectLens("coop")}
          className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            selectedLens === "coop"
              ? "bg-secondary text-primary-foreground shadow-lg shadow-secondary/25"
              : "bg-secondary/10 text-secondary hover:bg-secondary/20"
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5" />
          <span>{tl("🎓 طالب متدرب (400 ساعة)", "Co-op Trainees (400h)", "सहकारी छात्र (400h)")}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#07152E]/75 font-mono">
            {counts.coop}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectLens("jobseeker")}
          className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            selectedLens === "jobseeker"
              ? "bg-amber-500 text-black shadow-lg shadow-amber-500/25"
              : "bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
          }`}
        >
          <Briefcase className="w-3.5 h-3.5" />
          <span>{tl("💼 باحث عن عمل مستقل", "Graduates (Single State)", "स्नातक")}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#07152E]/75 font-mono">
            {counts.jobseeker}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectLens("doctor")}
          className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            selectedLens === "doctor"
              ? "bg-purple-500 text-white shadow-lg shadow-purple-500/25"
              : "bg-purple-500/10 text-purple-300 hover:bg-purple-500/20"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{tl("🏛️ المشرف الأكاديمي", "Faculty Doctors", "पर्यवेक्षक")}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#07152E]/75 font-mono">
            {counts.doctor}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectLens("company")}
          className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
            selectedLens === "company"
              ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/25"
              : "bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>{tl("🏢 الشركات والفرص", "Companies", "कंपनियां")}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#07152E]/75 font-mono">
            {counts.company}
          </span>
        </button>
      </div>

      {/* Sorting Selector */}
      <div className="flex items-center gap-2 text-xs shrink-0">
        <span className="text-muted-foreground font-bold hidden sm:inline">
          {tl("ترتيب حسب:", "Sort by:", "क्रमबद्ध करें:")}
        </span>
        <select
          value={sortBy}
          onChange={(e) => onSelectSort(e.target.value as any)}
          className="px-3.5 py-1.5 rounded-xl bg-black/50 border border-white/10 text-emerald-400 font-mono text-xs font-bold focus:outline-none focus:border-emerald-500"
        >
          <option value="newest">RECENT • {tl("الأحدث", "Newest", "नवीनतम")}</option>
          <option value="popular">{tl("الأكثر مشاهدة", "Most Viewed", "सर्वाधिक देखे गए")}</option>
          <option value="likes">{tl("الأكثر تفاعلاً", "Most Liked", "सर्वाधिक पसंद")}</option>
        </select>
      </div>
    </div>
  )
}
