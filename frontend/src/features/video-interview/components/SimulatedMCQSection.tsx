import React, { useState } from "react"
import { CheckCircle2, HelpCircle, Sparkles } from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { SpecializedTrack } from "../types/video-interview.types"

interface SimulatedMCQSectionProps {
  questions: SpecializedTrack["mcqQuestions"]
  onScoreCalculated: (scorePercent: number) => void
}

export const SimulatedMCQSection: React.FC<SimulatedMCQSectionProps> = ({
  questions,
  onScoreCalculated,
}) => {
  const { tl } = useTrilingual()
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [showExplanations, setShowExplanations] = useState<Record<number, boolean>>({})

  const handleSelectOption = (questionId: number, optionId: number) => {
    const updated = { ...selectedAnswers, [questionId]: optionId }
    setSelectedAnswers(updated)
    setShowExplanations((prev) => ({ ...prev, [questionId]: true }))

    // Calculate score
    let correctCount = 0
    questions.forEach((q) => {
      if (updated[q.id] === q.correctOptionIndex) {
        correctCount++
      }
    })
    const scorePct = Math.round((correctCount / questions.length) * 100)
    onScoreCalculated(scorePct)
  }

  const answeredCount = Object.keys(selectedAnswers).length

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#0c1626]/95 via-[#0a1424]/90 to-[#070e1b]/95 border border-white/10 p-5 sm:p-7 backdrop-blur-2xl shadow-2xl space-y-6 text-start">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            <h3 className="text-base sm:text-lg font-black text-white font-heading">
              {tl("المحاكاة التخصصية (اختبار خيارات متعددة)", "Simulated Multiple-Choice Assessment", "बहुविकल्पीय मूल्यांकन")}
            </h3>
          </div>
          <p className="text-xs text-slate-300">
            {tl(
              "اختبار تفاعلي يحاكي معايير التقييم للشركات الرائدة لتعزيز دقة حساب القيمة السوقية.",
              "Interactive simulation testing domain depth aligned with enterprise hiring benchmarks.",
              "डोमेन ज्ञान का परीक्षण करने के लिए इंटरैक्टिव सिमुलेशन।"
            )}
          </p>
        </div>

        <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/35">
          {answeredCount} / {questions.length} {tl("مكتمل", "Answered", "पूरा")}
        </span>
      </div>

      <div className="space-y-5">
        {questions.map((q, qIndex) => {
          const selectedOption = selectedAnswers[q.id]
          const isAnswered = selectedOption !== undefined
          const isCorrect = selectedOption === q.correctOptionIndex

          return (
            <div
              key={q.id}
              className="p-5 rounded-2xl bg-[#07152E]/85 border border-white/10 space-y-4 hover:border-white/20 transition-all"
            >
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-white/10 text-white font-bold text-xs flex items-center justify-center shrink-0">
                  {qIndex + 1}
                </span>
                <h4 className="text-sm font-bold text-white leading-relaxed">
                  {tl(q.question.ar, q.question.en)}
                </h4>
              </div>

              {/* Options Grid */}
              <div className="grid grid-cols-1 gap-2.5 pt-1">
                {q.options.map((opt) => {
                  const isThisSelected = selectedOption === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(q.id, opt.id)}
                      className={`p-3.5 rounded-xl border text-xs sm:text-sm font-medium transition-all text-start flex items-center justify-between gap-3 group ${
                        isThisSelected
                          ? isCorrect
                            ? "bg-emerald-500/20 border-emerald-500/50 text-white shadow-md shadow-emerald-500/20"
                            : "bg-red-500/20 border-red-500/50 text-white shadow-md shadow-red-500/20"
                          : "bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10 hover:border-white/20"
                      }`}
                    >
                      <span>{tl(opt.text.ar, opt.text.en)}</span>
                      {isThisSelected && (
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${isCorrect ? "text-emerald-400" : "text-red-400"}`}
                        />
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Explanation Note after selection */}
              {isAnswered && showExplanations[q.id] && (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1 animate-fadeIn ${
                    isCorrect
                      ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-300"
                      : "bg-amber-500/10 border-amber-500/25 text-amber-200"
                  }`}
                >
                  <span className="font-bold flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>{isCorrect ? tl("إجابة صحيحة ومطابقة للمعايير!", "Correct Answer!", "सही उत्तर!") : tl("توضيح المعيار المعتمد:", "Standard Explanation:", "स्पष्टीकरण:")}</span>
                  </span>
                  <p className="text-slate-300 font-normal leading-relaxed">
                    {tl(q.explanation.ar, q.explanation.en)}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
