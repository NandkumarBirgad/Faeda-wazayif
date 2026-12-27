import React from "react"
import { PenTool, Wand2, Check } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { SpecializedTrack } from "../types/video-interview.types"
import toast from "react-hot-toast"

interface OptionalWrittenSectionProps {
  question: SpecializedTrack["writtenQuestion"]
  writtenAnswer: string
  onChangeAnswer: (val: string) => void
}

export const OptionalWrittenSection: React.FC<OptionalWrittenSectionProps> = ({
  question,
  writtenAnswer,
  onChangeAnswer,
}) => {
  const { tl } = useTrilingual()

  const handleAIAssist = () => {
    const aiDraft =
      "أقترح تبني معمارية النظم الموحدة (Design Systems) مع التركيز على واجهات فائقة التجاوب، تقليص خطوات التقديم إلى نقرة واحدة، واستخدام مؤشرات الأداء الحية لدعم الكوادر الوطنية بما يتواكب مع تطلعات رؤية المملكة 2030."
    onChangeAnswer(aiDraft)
    toast.success(
      tl(
        "تم إدراج مقترح مهني ذكي! يمكنك تعديله وإضافة لمستك الخاصة.",
        "Smart draft inserted! Feel free to edit.",
        "स्मार्ट मसौदा जोड़ा गया!"
      )
    )
  }

  const charCount = writtenAnswer.length

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#0c1626]/95 via-[#0a1424]/90 to-[#070e1b]/95 border border-white/10 p-5 sm:p-7 backdrop-blur-2xl shadow-2xl space-y-4 text-start">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-secondary/15 text-secondary border border-secondary/30">
              <PenTool className="w-3.5 h-3.5" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-white font-heading">
              {tl(question.title.ar, question.title.en)}
            </h3>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 inline-block">
            {tl("اختياري • يمنح نقاط تميز إضافية (+10%)", "Optional • Awards +10% Bonus Points", "वैकल्पिक")}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAIAssist}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/35 text-xs font-bold transition-all shadow-sm"
        >
          <Wand2 className="w-3.5 h-3.5 text-purple-400" />
          <span>{tl("مساعد الصياغة الذكي", "AI Draft Assistant", "एआई सहायक")}</span>
        </button>
      </div>

      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
        {tl(question.prompt.ar, question.prompt.en)}
      </p>

      <div className="relative">
        <textarea
          rows={4}
          value={writtenAnswer}
          onChange={(e) => onChangeAnswer(e.target.value)}
          maxLength={500}
          placeholder={tl(question.placeholder.ar, question.placeholder.en)}
          className="w-full p-4 rounded-2xl bg-[#07152E]/85 border border-white/10 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-secondary/60 transition-colors resize-none leading-relaxed"
        />

        <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
          <span className="text-[11px]">
            {charCount >= question.recommendedMinChars ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>{tl("مستوى الاستجابة مكتمل ومؤهل للبونص", "Qualified for bonus", "योग्य")}</span>
              </span>
            ) : (
              <span>{tl(`الموصى به: لا يقل عن ${question.recommendedMinChars} حرف`, `Recommended: at least ${question.recommendedMinChars} chars`, `न्यूनतम ${question.recommendedMinChars} वर्ण`)}</span>
            )}
          </span>

          <span className="font-mono text-slate-400 text-xs">
            {charCount} / 500
          </span>
        </div>
      </div>
    </div>
  )
}
