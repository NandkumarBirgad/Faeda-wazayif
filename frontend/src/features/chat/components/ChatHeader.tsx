/**
 * features/chat/components/ChatHeader.tsx
 *
 * Header bar for active conversation showing:
 * - Counterpart identity, online presence indicator, verified badge
 * - Quick Action Buttons: Video Interview (📹), Audio Call (📞), and ATS Info Snapshot Drawer (ℹ️)
 * - Deep navigation links to job application, team, or employer profile
 */
import React, { useState } from "react"
import { Link } from "react-router-dom"
import {
  ChevronRight,
  ChevronLeft,
  Building2,
  Users,
  User,
  ExternalLink,
  Briefcase,
  ShieldCheck,
  Video,
  Phone,
  Info,
  X,
  CreditCard,
  Sparkles,
  Award,
  Mic,
  Camera,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { ROUTES } from "@/config/routes"
import type { ConversationSummary } from "../types/chat.types"
import toast from "react-hot-toast"

interface ChatHeaderProps {
  conversation: ConversationSummary
  onBack?: () => void
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  conversation,
  onBack,
}) => {
  const { t, isRTL, language } = useTranslation()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const counterpart = conversation.counterpart

  const [showVideoModal, setShowVideoModal] = useState(false)
  const [showInfoDrawer, setShowInfoDrawer] = useState(false)
  const [isMicOn, setIsMicOn] = useState(true)
  const [isCamOn, setIsCamOn] = useState(true)

  // Resolve contextual link if applicable
  const getContextLink = () => {
    if (!conversation.context.id) return null
    if (conversation.context.type === "job_application") {
      return {
        to: ROUTES.CANDIDATE.APPLICATION_DETAIL(conversation.context.id),
        label: t("chat.actions.viewApplication"),
        icon: Briefcase,
      }
    }
    if (conversation.context.type === "team" || counterpart.type === "team") {
      return {
        to: ROUTES.TEAMS.DETAIL(String(counterpart.id || conversation.context.id)),
        label: t("chat.actions.viewTeam"),
        icon: Users,
      }
    }
    if (counterpart.type === "company") {
      return {
        to: ROUTES.COMPANIES.DETAIL(String(counterpart.id)),
        label: "ملف المنشأة",
        icon: Building2,
      }
    }
    return null
  }

  const contextLink = getContextLink()

  const handleStartCall = () => {
    toast.success(L(`جاري الاتصال بـ ${counterpart.name}... 📞`, `Calling ${counterpart.name}... 📞`))
  }

  return (
    <>
      <div className="p-3.5 sm:p-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0 shadow-sm z-20">
        <div className="flex items-center gap-3">
          {/* Mobile back button */}
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-1.5 -mr-1 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isRTL ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <ChevronLeft className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Avatar with Online Pulse */}
          <div
            className="relative cursor-pointer"
            onClick={() => setShowInfoDrawer(true)}
            title={L("عرض بطاقة المعلومات والتوثيق", "View ATS Profile Snapshot")}
          >
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden font-bold text-slate-600 dark:text-slate-300">
              {counterpart.avatar ? (
                <img
                  src={counterpart.avatar}
                  alt={counterpart.name}
                  className="w-full h-full object-cover"
                />
              ) : counterpart.type === "company" ? (
                <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              ) : counterpart.type === "team" ? (
                <Users className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              ) : (
                <User className="w-5 h-5 text-slate-500" />
              )}
            </div>
            {counterpart.online !== false && (
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 animate-pulse" />
            )}
          </div>

          {/* Counterpart details */}
          <div
            className="cursor-pointer"
            onClick={() => setShowInfoDrawer(true)}
          >
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate max-w-[180px] sm:max-w-[280px] hover:text-emerald-500 transition-colors">
                {counterpart.name}
              </h3>
              {counterpart.badge && (
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                  <ShieldCheck className="w-3 h-3 text-emerald-500" />
                  <span>
                    {isRTL ? counterpart.badge : counterpart.badgeEn || counterpart.badge}
                  </span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px] sm:max-w-[360px]">
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                {counterpart.online !== false ? (
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {L("متصل الآن", "Active Now")}
                  </span>
                ) : (
                  L("آخر ظهور قريباً", "Offline")
                )}
              </span>
              <span>•</span>
              <span className="truncate">{conversation.subject}</span>
            </div>
          </div>
        </div>

        {/* Action Tools: Video Call, Audio Call, ATS Info, and Context Link */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Video Interview Call Button */}
          <button
            type="button"
            onClick={() => setShowVideoModal(true)}
            title={L("بدء مقابلة فيديو فورية", "Start Video Interview")}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl text-slate-700 dark:text-slate-200 hover:text-emerald-600 bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200 dark:border-slate-700/80 transition-all flex items-center gap-1.5 text-xs font-semibold"
          >
            <Video className="w-4 h-4 text-emerald-500" />
            <span className="hidden lg:inline">{L("مقابلة فيديو", "Video Meet")}</span>
          </button>

          {/* Audio Call Button */}
          <button
            type="button"
            onClick={handleStartCall}
            title={L("اتصال صوتي فوري", "Audio Call")}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:text-teal-600 bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/40 border border-slate-200 dark:border-slate-700/80 transition-all"
          >
            <Phone className="w-4 h-4 text-teal-500" />
          </button>

          {/* ATS Info Snapshot Drawer Toggle */}
          <button
            type="button"
            onClick={() => setShowInfoDrawer(true)}
            title={L("بيانات التوثيق والـ ATS", "ATS Snapshot")}
            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:text-cyan-600 bg-slate-100 dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 border border-slate-200 dark:border-slate-700/80 transition-all"
          >
            <Info className="w-4 h-4 text-cyan-500" />
          </button>

          {/* Context Deep Link */}
          {contextLink && (
            <Link
              to={contextLink.to}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700/80 transition-colors border border-slate-200/80 dark:border-slate-700/80"
            >
              <contextLink.icon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{contextLink.label}</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </Link>
          )}
        </div>
      </div>

      {/* ── Virtual Video Interview Modal ────────────────────────────────────── */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 text-white shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base">
                    {L("غرفة المقابلة التقنية الافتراضية", "Virtual Technical Interview")}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {L("مشفرة بتقنية WebRTC عبر منصة سيرة فائدة", "End-to-End Encrypted via Faeda Platform")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Preview Box */}
            <div className="my-6 relative rounded-2xl bg-slate-950 border border-slate-800 h-52 flex flex-col items-center justify-center overflow-hidden">
              <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-2xl font-bold mb-2">
                {isCamOn ? "📹" : "👤"}
              </div>
              <p className="text-xs text-slate-400">
                {isCamOn
                  ? L("كاميرا المقابلة جاهزة • دقة عالية 1080p", "HD Camera Ready • 1080p")
                  : L("الكاميرا معطلة مؤقتاً", "Camera Off")}
              </p>
              <div className="absolute top-3 start-3 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-[10px] text-emerald-300 font-mono">
                ROOM #FAEDA-8821
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <button
                type="button"
                onClick={() => setIsMicOn(!isMicOn)}
                className={`p-3 rounded-2xl border transition-all ${
                  isMicOn
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-rose-500/20 border-rose-500/40 text-rose-400"
                }`}
              >
                <Mic className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setIsCamOn(!isCamOn)}
                className={`p-3 rounded-2xl border transition-all ${
                  isCamOn
                    ? "bg-slate-800 border-slate-700 text-white"
                    : "bg-rose-500/20 border-rose-500/40 text-rose-400"
                }`}
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors"
              >
                {L("إلغاء", "Cancel")}
              </button>
              <button
                type="button"
                onClick={() => {
                  toast.success(
                    L(
                      "تم الانضمام لقاعة المقابلة! رابط الجلسة نشط الآن.",
                      "Joined Interview Room successfully!"
                    )
                  )
                  setShowVideoModal(false)
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-bold shadow-lg shadow-emerald-950/50 transition-all hover:scale-105"
              >
                {L("دخول القاعة الآن 🚀", "Join Meeting Now 🚀")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ATS & Hardware Info Snapshot Drawer ────────────────────────── */}
      {showInfoDrawer && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end">
          <div className="w-full max-w-md bg-slate-900 border-s border-slate-800 h-full p-6 text-white overflow-y-auto space-y-6 shadow-2xl animate-in slide-in-from-right">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base">
                  {L("ملف الاعتماد والـ ATS الذكي", "Verified ATS Profile Snapshot")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInfoDrawer(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Header Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-800/80 to-slate-900 border border-slate-700/80 text-center space-y-3">
              <div className="w-16 h-16 rounded-full mx-auto overflow-hidden border-2 border-emerald-500/50 shadow-md">
                {counterpart.avatar ? (
                  <img
                    src={counterpart.avatar}
                    alt={counterpart.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-800 flex items-center justify-center font-bold text-xl">
                    {counterpart.name.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <h4 className="font-bold text-base">{counterpart.name}</h4>
                <p className="text-xs text-emerald-400 font-medium">
                  {counterpart.roleTitle || counterpart.department || "جهة معتمدة"}
                </p>
              </div>

              {counterpart.hardwareUid && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>بطاقة NFC: {counterpart.hardwareUid}</span>
                </div>
              )}
            </div>

            {/* Metric Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-[11px] text-slate-400 block mb-1">
                  {L("معدل التوافق الآلي (ATS)", "ATS Match Score")}
                </span>
                <span className="text-lg font-black text-emerald-400">
                  {counterpart.atsScore || 95}%
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <span className="text-[11px] text-slate-400 block mb-1">
                  {L("تقدير القيمة السوقية", "Market Valuation")}
                </span>
                <span className="text-sm font-bold text-teal-300">
                  {counterpart.marketValue || "20K - 25K SAR"}
                </span>
              </div>
            </div>

            {/* Fast Actions */}
            <div className="space-y-2 pt-2">
              <Link
                to={ROUTES.PUBLIC.CARD(counterpart.hardwareUid || "SF-NFC-9821")}
                onClick={() => setShowInfoDrawer(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  <span>{L("محاكاة تلامس البطاقة الذكية", "Test Smart NFC Card Resolver")}</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <Link
                to={ROUTES.PUBLIC.STAND("demo-stand")}
                onClick={() => setShowInfoDrawer(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-between transition-colors border border-slate-700"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>{L("الستاند الذكي لمقر العمل", "Smart Office Stand Hub")}</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
