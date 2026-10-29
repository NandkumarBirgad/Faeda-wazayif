import React from "react"
import { Link } from "react-router-dom"
import { ShieldCheck, CheckCircle2, Circle, ArrowLeft, ArrowRight, Sparkles } from "lucide-react"
import type { CompanyCompleteness } from "../types/company.types"
import { ROUTES } from "@/config/routes"

interface CompanyProfileHealthCardProps {
  completeness?: CompanyCompleteness
  isRtl?: boolean
}

export const CompanyProfileHealthCard: React.FC<CompanyProfileHealthCardProps> = ({
  completeness,
  isRtl = true,
}) => {
  if (!completeness) return null

  const { percentage, items, completedCount, totalCount, isComplete } = completeness
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  return (
    <div
      className="relative overflow-hidden rounded-3xl border-2 border-emerald-500/25 bg-gradient-to-r from-slate-900/95 via-[#071B2B]/90 to-slate-900/95 p-6 sm:p-7 shadow-2xl backdrop-blur-xl"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Soft gradient beam */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 text-emerald-400 shadow-lg shadow-emerald-950/50">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-white text-base font-heading">
                {isRtl ? "اكتمال وموثوقية ملف المنشأة" : "Company Profile Health & Verification"}
              </h3>
              {isComplete && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                  <Sparkles className="h-3 w-3" />
                  <span>{isRtl ? "مكتمل 100%" : "Optimal"}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              {isRtl
                ? `${completedCount} من أصل ${totalCount} متطلبات مكتملة وموثقة رسمياً`
                : `${completedCount} of ${totalCount} requirements completed and verified`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right rtl:text-left">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono tracking-tight">
              {percentage}%
            </span>
            <span className="text-[10px] text-slate-400 font-bold block">
              {isRtl ? "معدل الثقة والظهور" : "Trust Rating"}
            </span>
          </div>

          <div className="h-12 w-12 shrink-0 rounded-2xl bg-slate-950 border border-emerald-500/30 p-1 flex items-center justify-center shadow-inner">
            <div
              className={`h-full w-full rounded-xl transition-all flex items-center justify-center font-mono font-bold text-xs ${
                isComplete
                  ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-slate-950"
                  : "bg-emerald-500/20 text-emerald-300"
              }`}
            >
              {isComplete ? "✓" : `${percentage}%`}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar with glow */}
      <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-slate-950 border border-slate-800 p-0.5 shadow-inner">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-700 shadow-sm"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Checklist items */}
      <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((item) => (
          <div
            key={item.id}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors shadow-sm ${
              item.isCompleted
                ? "border-emerald-500/30 bg-emerald-500/10 text-white font-semibold"
                : "border-slate-800 bg-slate-950/60 text-slate-400"
            }`}
          >
            {item.isCompleted ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-slate-600" />
            )}
            <span className="truncate">{isRtl ? item.title_ar : item.title_en}</span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-slate-800/80 pt-4">
        <span className="text-xs text-slate-400">
          {isRtl
            ? "💡 المنشآت ذات التوثيق الكامل تحصل على أولوية الظهور في محرك استكشاف الكفاءات وحملات التوظيف."
            : "💡 Fully verified company profiles receive prioritized visibility across candidate search engines."}
        </span>

        <Link
          to={ROUTES.COMPANY.PROFILE}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
        >
          <span>{isRtl ? "تعديل واستكمال البيانات" : "Manage Profile Data"}</span>
          <ArrowIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  )
}
