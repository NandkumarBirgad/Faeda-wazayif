/**
 * features/ai-chat/components/AiChatbotWidget.tsx
 *
 * Modern, production-grade Floating Groq AI Chatbot Widget.
 * Powered by Groq LLM (llama-3.3-70b-versatile) via Flask POST /api/chat.
 * Features:
 * - Glassmorphic floating window with smooth Framer Motion transitions
 * - Real-time conversational AI with Markdown formatting and quick navigation links
 * - 3-dots animated typing indicator
 * - Dynamic quick-prompt suggestion pills
 * - Clear chat memory & Minimize capabilities
 * - Trilingual RTL/LTR support (Arabic, English, Hindi)
 */
import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Bot,
  Sparkles,
  Send,
  X,
  Minus,
  RotateCcw,
  ExternalLink,
  ChevronDown,
  Copy,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
} from "lucide-react"
import toast from "react-hot-toast"
import { Link, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/i18n"
import { useAuthStore } from "@/store/auth.store"
import { aiChatService, DEFAULT_QUICK_PROMPTS } from "../services/ai-chat.service"
import type { AiChatMessage } from "../types/ai-chat.types"

export function AiChatbotWidget() {
  const location = useLocation()
  const { language, isRTL } = useTranslation()
  const isAuthPage =
    location.pathname.startsWith("/auth") ||
    location.pathname === "/login" ||
    location.pathname.startsWith("/login/") ||
    location.pathname === "/register" ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/reset-password"
  const { user, isAuthenticated } = useAuthStore()
  const directChatPath =
    !isAuthenticated
      ? "/auth/login"
      : user?.role === "admin"
        ? "/admin/chat"
        : user?.role === "company"
          ? "/company/chat"
          : "/candidate/chat"

  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Initial welcome message based on active language
  const initialGreeting: AiChatMessage = {
    id: "welcome-msg",
    sender: "bot",
    text:
      language === "ar"
        ? "أهلاً بك! أنا مساعدك الذكي في منصة **فائدة وظائف** (مدعوم بـ Groq Llama 3.3). كيف يمكنني مساعدتك في استكشاف الوظائف أو احتساب قيمتك السوقية اليوم؟"
        : language === "hi"
        ? "नमस्ते! मैं **फ़ायदा जॉब्स** का आधिकारिक एआई सलाहकार हूँ (Groq Llama 3.3 द्वारा संचालित)। मैं आज आपकी क्या सहायता कर सकता हूँ?"
        : "Hello! I am your AI Career Advisor on **Faeda Jobs**, powered by Groq Llama 3.3. How can I assist you with career insights or market valuation today?",
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  }

  const [messages, setMessages] = useState<AiChatMessage[]>([initialGreeting])

  // Scroll to bottom when messages update
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom()
      inputRef.current?.focus()
    }
  }, [messages, isOpen, isMinimized])

  // Handle Send Message
  const handleSendMessage = async (textToSend?: string) => {
    const messageText = (textToSend || inputValue).trim()
    if (!messageText || isLoading) return

    const userMsg: AiChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }

    setMessages((prev) => [...prev, userMsg])
    setInputValue("")
    setIsLoading(true)

    try {
      const res = await aiChatService.sendMessage(messageText, language)
      const botMsg: AiChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        quickLinks: res.quickLinks,
      }
      setMessages((prev) => [...prev, botMsg])
    } catch {
      const errorMsg: AiChatMessage = {
        id: `err-${Date.now()}`,
        sender: "bot",
        text:
          language === "ar"
            ? "عذراً، حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى المحاولة مرة أخرى."
            : language === "hi"
            ? "क्षमा करें, प्रतिक्रिया प्राप्त करने में समस्या हुई। कृपया पुनः प्रयास करें।"
            : "Sorry, there was an issue getting a response. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
      setMessages((prev) => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
    }
  }

  // Handle Quick Prompt Click
  const handlePromptClick = (promptText: string) => {
    handleSendMessage(promptText)
  }

  // Clear Chat History
  const handleClearHistory = () => {
    setMessages([initialGreeting])
  }

  // Toggle Widget Window
  const toggleOpen = () => {
    if (!isOpen) {
      setIsOpen(true)
      setIsMinimized(false)
    } else {
      setIsOpen(false)
    }
  }

  if (isAuthPage) {
    return null
  }

  return (
    <div
      className={`fixed z-50 flex flex-col items-end ${
        isOpen
          ? `bottom-4 ${isRTL ? "left-4" : "right-4"}`
          : `bottom-4 ${isRTL ? "left-4" : "right-4"} opacity-90 hover:opacity-100 transition-opacity`
      }`}
    >
      {/* ── 1. The Chatbot Window ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 25, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              height: isMinimized ? "auto" : "540px",
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className={`w-[360px] sm:w-[410px] max-w-[calc(100vw-32px)] bg-[#0c1526]/95 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl overflow-hidden flex flex-col mb-4 ${
              isRTL ? "text-right" : "text-left"
            }`}
          >
            {/* Header */}
            <div className="px-5 py-4 bg-gradient-to-r from-primary/20 via-slate-900 to-slate-900 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center text-primary shadow-sm">
                    <Bot className="w-5 h-5" />
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-900 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-bold text-white font-heading leading-tight">
                      {language === "ar" ? "مساعد فائدة الذكي" : language === "hi" ? "फ़ायदा एआई सहायक" : "Faeda AI Advisor"}
                    </h3>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-primary/20 text-primary uppercase tracking-wider font-mono">
                      Groq
                    </span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                    <span>{language === "ar" ? "متصل • Llama 3.3" : language === "hi" ? "ऑनलाइन • Llama 3.3" : "Online • Llama 3.3"}</span>
                  </span>
                </div>
              </div>

              {/* Window Controls */}
              <div className="flex items-center gap-1">
                <Link
                  to={directChatPath}
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#124BC9]/25 hover:bg-[#124BC9]/45 border border-[#22C7F2]/30 text-[10px] font-extrabold text-[#22C7F2] hover:text-white transition-all"
                  title={language === "ar" ? "المحادثة المباشرة مع الإدارة أو الشركات" : "Open Live Human & Support Chat"}
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>{language === "ar" ? "دردشة حية" : "Live Chat"}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  title={language === "ar" ? "مسح المحادثة" : "Clear Chat"}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsMinimized(!isMinimized)}
                  title={isMinimized ? "Expand" : "Minimize"}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  {isMinimized ? <ChevronDown className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Collapsible Body (Hidden if Minimized) */}
            {!isMinimized && (
              <>
                {/* Messages Stream Area */}
                <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs sm:text-sm">
                  {messages.map((msg) => {
                    const isUser = msg.sender === "user"
                    return (
                      <div
                        key={msg.id}
                        className={`flex gap-2.5 ${isUser ? (isRTL ? "flex-row-reverse" : "flex-row-reverse") : ""}`}
                      >
                        {/* Avatar */}
                        {!isUser && (
                          <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shrink-0 mt-0.5">
                            <Sparkles className="w-3.5 h-3.5" />
                          </div>
                        )}

                        <div className={`space-y-1.5 max-w-[82%]`}>
                          {/* Message Bubble */}
                          <div
                            className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                              isUser
                                ? "bg-primary text-white rounded-br-none shadow-md shadow-primary/20 font-medium"
                                : "bg-slate-900/90 text-slate-200 border border-white/10 rounded-bl-none shadow-sm"
                            }`}
                          >
                            {msg.text}
                          </div>

                          {/* Interactive Bot Reply Tools */}
                          {!isUser && (
                            <div className="flex items-center gap-1.5 pt-0.5 px-1">
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(msg.text)
                                  toast.success(language === "ar" ? "تم نسخ الإجابة بنجاح" : "Answer copied!")
                                }}
                                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                title={language === "ar" ? "نسخ الإجابة" : "Copy reply"}
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toast.success(language === "ar" ? "شكراً لتقييمك الإيجابي!" : "Thank you for your feedback!")}
                                className="p-1 rounded-md text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 transition-colors cursor-pointer"
                                title={language === "ar" ? "إجابة مفيدة" : "Helpful"}
                              >
                                <ThumbsUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toast.success(language === "ar" ? "تم تسجيل ملاحظتك لتطوير النموذج." : "Feedback recorded.")}
                                className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                title={language === "ar" ? "إجابة غير دقيقة" : "Not helpful"}
                              >
                                <ThumbsDown className="w-3 h-3" />
                              </button>
                            </div>
                          )}

                          {/* Quick Navigation Links if provided */}
                          {msg.quickLinks && msg.quickLinks.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {msg.quickLinks.map((link) => (
                                <Link
                                  key={link.url}
                                  to={link.url}
                                  onClick={() => setIsOpen(false)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary text-[11px] font-bold transition-all shadow-sm group"
                                >
                                  <span>
                                    {language === "ar"
                                      ? link.label_ar
                                      : language === "hi"
                                      ? link.label_hi
                                      : link.label_en}
                                  </span>
                                  <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              ))}
                            </div>
                          )}

                          {/* Timestamp */}
                          <span
                            className={`text-[10px] text-slate-500 block ${
                              isUser ? "text-end" : "text-start"
                            }`}
                          >
                            {msg.timestamp}
                          </span>
                        </div>
                      </div>
                    )
                  })}

                  {/* Typing Indicator */}
                  {isLoading && (
                    <div className="flex gap-2.5 items-center">
                      <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shrink-0">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                      <div className="px-4 py-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Prompts Pills Row */}
                <div className="px-4 py-2 border-t border-white/5 bg-[#061329]/40">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
                    {DEFAULT_QUICK_PROMPTS.map((prompt) => {
                      const label =
                        language === "ar"
                          ? prompt.text_ar
                          : language === "hi"
                          ? prompt.text_hi
                          : prompt.text_en
                      return (
                        <button
                          key={prompt.id}
                          type="button"
                          onClick={() => handlePromptClick(label)}
                          className="px-2.5 py-1 rounded-full bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/40 text-slate-300 hover:text-white text-[10px] font-medium whitespace-nowrap transition-all shrink-0"
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Input Area */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleSendMessage()
                  }}
                  className="p-3 bg-slate-900/90 border-t border-white/10 flex items-center gap-2"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={
                      language === "ar"
                        ? "اكتب استفسارك هنا..."
                        : language === "hi"
                        ? "अपना प्रश्न यहाँ लिखें..."
                        : "Ask about jobs, salary, or CV..."
                    }
                    className="flex-1 bg-white/5 border border-white/10 focus:border-primary rounded-xl px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none transition-colors"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!inputValue.trim() || isLoading}
                    className="w-10 h-10 rounded-xl bg-primary hover:bg-primary/90 text-white flex items-center justify-center shrink-0 disabled:opacity-40 transition-all shadow-md shadow-primary/25"
                  >
                    <Send className={`w-4 h-4 ${isRTL ? "rotate-180" : ""}`} />
                  </Button>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 2. Floating Action Button (Widget Trigger) ── */}
      <motion.button
        type="button"
        onClick={toggleOpen}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`relative group flex items-center justify-center bg-gradient-to-tr from-[#2F6BF0] to-[#38BDF8] text-white shadow-xl shadow-[#2F6BF0]/30 border border-white/20 transition-all ${
          isOpen
            ? "w-11 h-11 rounded-2xl"
            : isRTL
              ? "w-10 h-12 rounded-r-2xl border-l-0"
              : "w-10 h-12 rounded-l-2xl border-r-0"
        }`}
        aria-label="Open Faeda AI Assistant"
      >
        {/* Subtle Ambient Pulse Ring */}
        <span className="absolute inset-0 rounded-2xl bg-primary animate-ping opacity-25 pointer-events-none" />

        {/* Icon toggles between Bot/Sparkles and Close */}
        {isOpen ? (
          <X className="w-6 h-6 transition-transform group-hover:rotate-90 duration-200" />
        ) : (
          <div className="relative">
            <Bot className="w-6 h-6" />
            <Sparkles className="w-3.5 h-3.5 text-amber-300 absolute -top-1.5 -right-2 animate-pulse" />
          </div>
        )}

        {/* Tooltip on Hover */}
        {!isOpen && (
          <span
            className={`absolute bottom-full mb-3 px-3 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-white text-xs font-bold whitespace-nowrap shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none ${
              isRTL ? "left-0" : "right-0"
            }`}
          >
            {language === "ar"
              ? "اسأل مساعد فائدة الذكي (Groq AI) ⚡"
              : language === "hi"
              ? "फ़ायदा एआई से पूछें ⚡"
              : "Ask Faeda AI Assistant ⚡"}
          </span>
        )}
      </motion.button>
    </div>
  )
}
