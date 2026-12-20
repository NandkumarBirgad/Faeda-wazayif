/**
 * features/chat/components/EmptyConversationState.tsx
 *
 * Interactive empty & zero-states for Faeda Messaging:
 * - Zero-friction 1-click buttons to message Admin Support or pick a Company/Candidate
 * - Eliminates dead-end blank screens when inbox has 0 threads
 */
import React from "react"
import { MessageSquare, ShieldCheck, Sparkles, Plus, Headphones } from "lucide-react"
import { useTranslation } from "@/i18n"

interface EmptyConversationStateProps {
  type: "no_conversations" | "select_prompt" | "no_results"
  onStartNew?: () => void
  onQuickSupport?: () => void
}

export const EmptyConversationState: React.FC<EmptyConversationStateProps> = ({
  type,
  onStartNew,
  onQuickSupport,
}) => {
  const { t, language } = useTranslation()
  const L = (ar: string, en: string, hi?: string) =>
    language === "ar" ? ar : language === "hi" ? hi || en : en

  if (type === "select_prompt") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-[#07152E]">
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#0C1F44] flex items-center justify-center text-[#8FB4FF] mb-4 border border-[#1E3B75]">
          <MessageSquare className="w-8 h-8 sm:w-10 sm:h-10" />
        </div>
        <h3 className="text-lg sm:text-xl font-extrabold text-white mb-2">
          {t("chat.empty.selectPromptTitle")}
        </h3>
        <p className="text-xs sm:text-sm text-[#A9BCDC] max-w-md leading-relaxed mb-6">
          {t("chat.empty.selectPromptDesc")}
        </p>

        {(onQuickSupport || onStartNew) && (
          <div className="flex flex-wrap items-center justify-center gap-3 mb-5">
            {onQuickSupport && (
              <button
                type="button"
                onClick={onQuickSupport}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold transition-all cursor-pointer"
              >
                <Headphones className="w-4 h-4" />
                <span>{L("تواصل مع دعم فائدة الآن", "Chat with Faeda Support", "फ़ायदा सहायता से चैट करें")}</span>
              </button>
            )}
            {onStartNew && (
              <button
                type="button"
                onClick={onStartNew}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0C1F44] hover:border-[#2F6BF0] border border-[#1E3B75] text-[#D7E3F8] hover:text-white text-xs font-extrabold transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{L("بدء محادثة جديدة", "Start New Chat", "नई चैट शुरू करें")}</span>
              </button>
            )}
          </div>
        )}

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0C1F44] border border-[#1E3B75] text-xs font-bold text-[#A9BCDC]">
          <ShieldCheck className="w-4 h-4 text-[#2F6BF0]" />
          <span>{L("تواصل آمن وموثق ضمن بيئة منصة فائدة", "Verified & encrypted inside Faeda Platform")}</span>
        </div>
      </div>
    )
  }

  if (type === "no_results") {
    return (
      <div className="p-8 text-center">
        <div className="w-12 h-12 rounded-xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] mx-auto mb-3">
          <MessageSquare className="w-6 h-6" />
        </div>
        <p className="text-sm font-bold text-[#D7E3F8]">
          {t("chat.empty.noSearchResults")}
        </p>
      </div>
    )
  }

  return (
    <div className="p-6 text-center flex flex-col items-center justify-center">
      <div className="w-14 h-14 rounded-2xl bg-[#091936] border border-[#1E3B75] flex items-center justify-center text-[#8FB4FF] mb-3.5">
        <Sparkles className="w-7 h-7" />
      </div>
      <h4 className="text-base font-extrabold text-white mb-1.5">
        {t("chat.empty.noConversationsTitle")}
      </h4>
      <p className="text-xs text-[#A9BCDC] max-w-xs leading-relaxed mb-4">
        {t("chat.empty.noConversationsDesc")}
      </p>
      <div className="flex flex-col w-full gap-2">
        {onQuickSupport && (
          <button
            type="button"
            onClick={onQuickSupport}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-xs font-extrabold cursor-pointer"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>{L("مراسلة الدعم المباشر", "Chat with Support", "सहायता से चैट करें")}</span>
          </button>
        )}
        {onStartNew && (
          <button
            type="button"
            onClick={onStartNew}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-[#D7E3F8] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{L("اختيار شركة أو عميل", "Browse Contacts", "संपर्क चुनें")}</span>
          </button>
        )}
      </div>
    </div>
  )
}
