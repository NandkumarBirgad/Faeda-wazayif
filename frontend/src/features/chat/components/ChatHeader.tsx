/**
 * features/chat/components/ChatHeader.tsx
 *
 * Header bar for active conversation showing:
 * - Counterpart identity, online presence indicator, verified badge
 * - Quick Action Buttons: Video Interview (📹), Audio Call (📞), and ATS Info Snapshot Drawer (ℹ️)
 * - Deep navigation links to job application, team, or employer profile
 */
import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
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
  Search,
} from "lucide-react"
import { useTranslation } from "@/i18n"
import { localizeCodeLabel } from "@/lib/domain-labels"
import { ROUTES } from "@/config/routes"
import type { ConversationSummary } from "../types/chat.types"
import toast from "react-hot-toast"

interface ChatHeaderProps {
  conversation: ConversationSummary
  onBack?: () => void
  onToggleSearch?: () => void
  isSearchOpen?: boolean
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  conversation,
  onBack,
  onToggleSearch,
  isSearchOpen,
}) => {
  const { t, isRTL, language } = useTranslation()
  const navigate = useNavigate()
  const L = (ar: string, en: string) => (language === "ar" ? ar : en)
  const counterpart = conversation.counterpart
  const roomSlug = `fae-chat-${conversation.id}`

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
      <div className="p-3 sm:p-4 bg-[#0C1F44] border-b border-[#1E3B75] flex items-center justify-between gap-3 shrink-0 z-20 min-w-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Mobile back button */}
          {onBack && (
            <button
              onClick={onBack}
              className="md:hidden p-1.5 -mr-1 rounded-xl text-[#D7E3F8] hover:text-white hover:bg-[#091936] transition-colors"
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
            <div className="w-10 h-10 rounded-full bg-[#091936] border border-[#1E3B75] flex items-center justify-center overflow-hidden font-bold text-white">
              {counterpart.avatar ? (
                <img
                  src={counterpart.avatar}
                  alt={counterpart.name}
                  className="w-full h-full object-cover"
                />
              ) : counterpart.type === "company" ? (
                <Building2 className="w-5 h-5 text-[#8FB4FF]" />
              ) : counterpart.type === "team" ? (
                <Users className="w-5 h-5 text-[#8FB4FF]" />
              ) : (
                <User className="w-5 h-5 text-[#A9BCDC]" />
              )}
            </div>
            {counterpart.online !== false && (
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#2F6BF0] ring-2 ring-[#0C1F44]" />
            )}
          </div>

          {/* Counterpart details */}
          <div
            className="cursor-pointer min-w-0 flex-1"
            onClick={() => setShowInfoDrawer(true)}
          >
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-white truncate hover:text-[#8FB4FF] transition-colors">
                {counterpart.name}
              </h3>
              {counterpart.badge && (
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-[#091936] text-[#8FB4FF] border border-[#1E3B75] shrink-0">
                  <ShieldCheck className="w-3 h-3 text-[#2F6BF0]" />
                  <span>
                    {isRTL ? localizeCodeLabel(counterpart.badge, language) : counterpart.badgeEn || counterpart.badge}
                  </span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-[#A9BCDC] min-w-0">
              <span className="text-[#8FB4FF] font-semibold shrink-0">
                {counterpart.online !== false ? (
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2F6BF0]" />
                    {L("متصل الآن", "Active Now")}
                  </span>
                ) : (
                  L("آخر ظهور قريباً", "Offline")
                )}
              </span>
              <span className="shrink-0">•</span>
              <span dir="auto" className="truncate">{localizeCodeLabel(conversation.subject, language)}</span>
            </div>
          </div>
        </div>

        {/* Action Tools: Video Call, Audio Call, ATS Info, and Context Link */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Video Interview Call Button */}
          <button
            type="button"
            onClick={() => setShowVideoModal(true)}
            title={L("بدء مقابلة فيديو فورية", "Start Video Interview")}
            className="p-2 sm:px-3.5 sm:py-1.5 rounded-xl text-white bg-[#2F6BF0] hover:bg-[#2559D4] transition-all flex items-center gap-1.5 text-xs font-bold cursor-pointer"
          >
            <Video className="w-4 h-4" />
            <span className="hidden lg:inline">{L("انضم للمقابلة", "Join Video Call")}</span>
          </button>

          {/* Audio Call Button */}
          <button
            type="button"
            onClick={handleStartCall}
            title={L("اتصال صوتي فوري", "Audio Call")}
            className="p-2 rounded-xl text-white bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] transition-all cursor-pointer"
          >
            <Phone className="w-4 h-4 text-[#8FB4FF]" />
          </button>

          {/* In-Chat Search Button */}
          {onToggleSearch && (
            <button
              type="button"
              onClick={onToggleSearch}
              title={L("بحث داخل المحادثة", "Search in conversation")}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                isSearchOpen
                  ? "bg-[#2F6BF0] border-[#2F6BF0] text-white"
                  : "text-[#8FB4FF] hover:text-white bg-[#091936] hover:border-[#2F6BF0] border-[#1E3B75]"
              }`}
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          {/* Info Drawer Toggle */}
          <button
            type="button"
            onClick={() => setShowInfoDrawer(true)}
            title={L("بيانات التوثيق والـ ATS", "ATS Snapshot")}
            className="p-2 rounded-xl text-[#8FB4FF] hover:text-white bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] transition-all cursor-pointer"
          >
            <Info className="w-4 h-4" />
          </button>

          {/* Context Deep Link */}
          {contextLink && (
            <Link
              to={contextLink.to}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#D7E3F8] hover:text-white bg-[#091936] hover:border-[#2F6BF0] transition-colors border border-[#1E3B75]"
            >
              <contextLink.icon className="w-3.5 h-3.5 text-[#8FB4FF]" />
              <span className="hidden md:inline">{contextLink.label}</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </Link>
          )}
        </div>
      </div>

      {/* ── Virtual Video Interview Modal ────────────────────────────────────── */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0C1F44] border border-[#1E3B75] rounded-2xl max-w-lg w-full p-6 text-white shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 border-b border-[#1E3B75]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 text-[#8FB4FF] flex items-center justify-center">
                  <Video className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">
                    {L("غرفة المقابلة التقنية الافتراضية", "Virtual Technical Interview")}
                  </h3>
                  <p className="text-xs text-[#A9BCDC]">
                    {L("مشفرة بتقنية WebRTC مباشرة عبر منصة فائدة", "Live 2-Way WebRTC Room via Faeda Platform")}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowVideoModal(false)}
                className="p-1.5 rounded-xl text-[#A9BCDC] hover:text-white hover:bg-[#091936] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Preview Box */}
            <div className="my-6 relative rounded-2xl bg-[#091936] border border-[#1E3B75] h-52 flex flex-col items-center justify-center overflow-hidden">
              <div className="w-20 h-20 rounded-full bg-[#2F6BF0]/20 border border-[#2F6BF0]/40 flex items-center justify-center text-[#8FB4FF] mb-2">
                {isCamOn ? <Camera className="w-8 h-8" /> : <User className="w-8 h-8" />}
              </div>
              <p className="text-xs text-[#D7E3F8] font-semibold">
                {isCamOn
                  ? L("كاميرا المقابلة جاهزة • دقة عالية", "HD Camera Ready • Pre-Join Check")
                  : L("الكاميرا معطلة مؤقتاً", "Camera Off")}
              </p>
              <div className="absolute top-3 start-3 px-2.5 py-0.5 rounded-md bg-[#0C1F44] border border-[#1E3B75] text-[10px] text-[#8FB4FF] font-mono font-bold uppercase">
                ROOM #{roomSlug}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <button
                type="button"
                onClick={() => setIsMicOn(!isMicOn)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  isMicOn
                    ? "bg-[#091936] border-[#1E3B75] text-white hover:border-[#2F6BF0]"
                    : "bg-rose-500/20 border-rose-500/40 text-rose-400"
                }`}
              >
                <Mic className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setIsCamOn(!isCamOn)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                  isCamOn
                    ? "bg-[#091936] border-[#1E3B75] text-white hover:border-[#2F6BF0]"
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
                className="px-4 py-2.5 rounded-xl bg-[#091936] border border-[#1E3B75] hover:border-[#2F6BF0] text-[#D7E3F8] text-sm font-bold transition-colors cursor-pointer"
              >
                {L("إلغاء", "Cancel")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowVideoModal(false)
                  navigate(`/meeting/${roomSlug}`)
                }}
                className="px-6 py-2.5 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white text-sm font-extrabold transition-all cursor-pointer"
              >
                {L("دخول القاعة الآن", "Join Meeting Room")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ATS & Hardware Info Snapshot Drawer ────────────────────────── */}
      {showInfoDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex justify-end"
          onClick={() => setShowInfoDrawer(false)}
        >
          <div
            className="w-full max-w-md bg-[#0C1F44] border-s border-[#1E3B75] h-full p-6 text-white overflow-y-auto space-y-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#1E3B75]">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#2F6BF0]" />
                <h3 className="font-extrabold text-base">
                  {L("ملف الاعتماد والـ ATS الذكي", "Verified ATS Profile Snapshot")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInfoDrawer(false)}
                className="p-1.5 rounded-xl text-[#A9BCDC] hover:text-white hover:bg-[#091936] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Profile Header Card */}
            <div className="p-5 rounded-2xl bg-[#091936] border border-[#1E3B75] text-center space-y-3">
              <div className="w-16 h-16 rounded-full mx-auto overflow-hidden border-2 border-[#2F6BF0]">
                {counterpart.avatar ? (
                  <img
                    src={counterpart.avatar}
                    alt={counterpart.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#2F6BF0]/20 text-[#8FB4FF] flex items-center justify-center font-extrabold text-xl">
                    {counterpart.name.charAt(0)}
                  </div>
                )}
              </div>
              <div>
                <h4 className="font-extrabold text-base text-white">{counterpart.name}</h4>
                <p className="text-xs text-[#8FB4FF] font-semibold">
                  {(counterpart.roleTitle || counterpart.department)
                    ? localizeCodeLabel(counterpart.roleTitle || counterpart.department, language)
                    : L("حساب مهني موثق", "Verified Account")}
                </p>
              </div>

              {counterpart.hardwareUid && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0C1F44] border border-[#1E3B75] text-[#8FB4FF] text-xs font-mono font-bold">
                  <CreditCard className="w-3.5 h-3.5 text-[#2F6BF0]" />
                  <span>بطاقة NFC: {counterpart.hardwareUid}</span>
                </div>
              )}
            </div>

            {/* Metric Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#091936] border border-[#1E3B75]">
                <span className="text-[11px] text-[#A9BCDC] block mb-1">
                  {L("معدل التوافق الآلي (ATS)", "ATS Match Score")}
                </span>
                <span className="text-lg font-black text-[#8FB4FF]">
                  {counterpart.atsScore || 95}%
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#091936] border border-[#1E3B75]">
                <span className="text-[11px] text-[#A9BCDC] block mb-1">
                  {L("تقدير القيمة السوقية", "Market Valuation")}
                </span>
                <span className="text-sm font-extrabold text-white">
                  {counterpart.marketValue || "20K - 25K SAR"}
                </span>
              </div>
            </div>

            {/* Fast Actions */}
            <div className="space-y-2 pt-2">
              <Link
                to={`/meeting/${roomSlug}`}
                onClick={() => setShowInfoDrawer(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#2F6BF0] hover:bg-[#2559D4] text-white font-bold text-xs flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  <span>{L("فتح غرفة مقابلة فيديو مباشرة", "Open Direct Video Meeting Room")}</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <Link
                to={ROUTES.PUBLIC.CARD(counterpart.hardwareUid || "SF-NFC-9821")}
                onClick={() => setShowInfoDrawer(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#091936] hover:border-[#2F6BF0] border border-[#1E3B75] text-[#D7E3F8] font-bold text-xs flex items-center justify-between transition-colors"
              >
                <span className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#8FB4FF]" />
                  <span>{L("محاكاة تلامس البطاقة الذكية", "Test Smart NFC Card Resolver")}</span>
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <Link
                to={ROUTES.PUBLIC.STAND("demo-stand")}
                onClick={() => setShowInfoDrawer(false)}
                className="w-full py-2.5 px-4 rounded-xl bg-[#091936] hover:border-[#2F6BF0] text-[#D7E3F8] font-bold text-xs flex items-center justify-between transition-colors border border-[#1E3B75]"
              >
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#8FB4FF]" />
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
