import React, { useState, useEffect, useRef } from "react"
import {
  X,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Building2,
  GraduationCap,
  Users,
} from "lucide-react"
import { useTrilingual } from "@/shared/hooks/useTrilingual"
import type { StoryItem } from "../../types/posts.types"

interface StoryViewerModalProps {
  stories: StoryItem[]
  initialStoryIndex: number
  onClose: () => void
  onOpenProfile?: (story: StoryItem) => void
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  stories,
  initialStoryIndex,
  onClose,
  onOpenProfile,
}) => {
  const { tl } = useTrilingual()
  const [currentStoryIndex, setCurrentStoryIndex] = useState(initialStoryIndex)
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [progress, setProgress] = useState(0)

  const activeStory = stories[currentStoryIndex]
  const slides = activeStory?.slides || []
  const activeSlide = slides[currentSlideIndex]
  const slideDuration = (activeSlide?.duration || 5) * 1000 // 5 seconds default

  const progressIntervalRef = useRef<number | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  // Handle slide advance
  const advanceSlide = () => {
    if (currentSlideIndex < slides.length - 1) {
      setCurrentSlideIndex((prev) => prev + 1)
      setProgress(0)
    } else if (currentStoryIndex < stories.length - 1) {
      setCurrentStoryIndex((prev) => prev + 1)
      setCurrentSlideIndex(0)
      setProgress(0)
    } else {
      onClose()
    }
  }

  // Handle slide previous
  const prevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex((prev) => prev - 1)
      setProgress(0)
    } else if (currentStoryIndex > 0) {
      setCurrentStoryIndex((prev) => prev - 1)
      const prevSlides = stories[currentStoryIndex - 1]?.slides || []
      setCurrentSlideIndex(Math.max(0, prevSlides.length - 1))
      setProgress(0)
    }
  }

  // Timer loop for auto progression
  useEffect(() => {
    if (isPaused || !activeSlide) return

    const stepMs = 50
    const increment = (stepMs / slideDuration) * 100

    progressIntervalRef.current = window.setInterval(() => {
      setProgress((old) => {
        if (old >= 100) {
          advanceSlide()
          return 0
        }
        return old + increment
      })
    }, stepMs)

    return () => {
      if (progressIntervalRef.current) clearInterval(progressIntervalRef.current)
    }
  }, [isPaused, currentSlideIndex, currentStoryIndex, slideDuration])

  // Reset slide index if story changes externally
  useEffect(() => {
    setProgress(0)
  }, [currentSlideIndex, currentStoryIndex])

  // Keyboard navigation & Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight") advanceSlide()
      if (e.key === "ArrowLeft") prevSlide()
      if (e.key === " ") {
        e.preventDefault()
        setIsPaused((p) => !p)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [currentSlideIndex, currentStoryIndex, slides.length])

  if (!activeStory || !activeSlide) return null

  const getRoleIcon = (type: string) => {
    if (type === "university") return <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
    if (type === "company") return <Building2 className="w-3.5 h-3.5 text-secondary" />
    return <Users className="w-3.5 h-3.5 text-amber-400" />
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-xl p-2 sm:p-4 select-none">
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 end-4 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all shadow-xl"
        title="Close (Esc)"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Main Story Container (Instagram-like vertical card) */}
      <div
        className="relative w-full max-w-md h-[92vh] sm:h-[86vh] max-h-[820px] rounded-3xl overflow-hidden bg-[#061329] border border-white/15 shadow-2xl flex flex-col justify-between"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        {/* Progress Bars for each slide in current story */}
        <div className="absolute top-3 inset-x-3 z-30 flex items-center gap-1.5 pointer-events-none">
          {slides.map((_, idx) => {
            let widthPercent = 0
            if (idx < currentSlideIndex) widthPercent = 100
            else if (idx === currentSlideIndex) widthPercent = progress

            return (
              <div
                key={idx}
                className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden backdrop-blur-sm"
              >
                <div
                  className="h-full bg-white transition-all duration-75"
                  style={{ width: `${widthPercent}%` }}
                />
              </div>
            )
          })}
        </div>

        {/* Story Header: Avatar, Name, Role, Controls */}
        <div className="absolute top-7 inset-x-3 z-30 flex items-center justify-between text-white pointer-events-auto">
          <div
            onClick={() => onOpenProfile?.(activeStory)}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="relative">
              <img
                src={activeStory.authorAvatar}
                alt={activeStory.authorName}
                className="w-10 h-10 rounded-full object-cover border-2 border-emerald-400 shadow-md group-hover:scale-105 transition-transform"
              />
              <div className="absolute -bottom-0.5 -end-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 border border-black flex items-center justify-center">
                <CheckCircle2 className="w-2.5 h-2.5 text-black" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-xs sm:text-sm drop-shadow-md group-hover:text-emerald-300 transition-colors">
                  {activeStory.authorName}
                </span>
                {activeStory.isVerified && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                )}
              </div>
              <p className="text-[10px] text-white/80 drop-shadow flex items-center gap-1">
                {getRoleIcon(activeStory.accountType)}
                <span>{activeStory.authorRole}</span>
              </p>
            </div>
          </div>

          {/* Pause / Play & Mute Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setIsPaused((p) => !p)
              }}
              className="p-1.5 rounded-full bg-[#07152E]/85 hover:bg-black/60 text-white backdrop-blur-md transition-all"
              title={isPaused ? "Play" : "Pause"}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>

            {activeSlide.mediaType === "video" && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setIsMuted((m) => !m)
                }}
                className="p-1.5 rounded-full bg-[#07152E]/85 hover:bg-black/60 text-white backdrop-blur-md transition-all"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Media Background Display */}
        <div className="relative w-full h-full flex items-center justify-center bg-black">
          {activeSlide.mediaType === "video" ? (
            <video
              ref={videoRef}
              key={activeSlide.mediaUrl}
              src={activeSlide.mediaUrl}
              className="w-full h-full object-cover"
              loop
              muted={isMuted}
              autoPlay
              playsInline
            />
          ) : (
            <img
              key={activeSlide.mediaUrl}
              src={activeSlide.mediaUrl}
              alt={activeSlide.caption || "Story"}
              className="w-full h-full object-cover"
            />
          )}

          {/* Left/Right Click Areas for Fast Navigation */}
          <div
            onClick={(e) => {
              e.stopPropagation()
              prevSlide()
            }}
            className="absolute inset-y-0 start-0 w-1/3 z-20 cursor-pointer"
            title="Previous"
          />
          <div
            onClick={(e) => {
              e.stopPropagation()
              advanceSlide()
            }}
            className="absolute inset-y-0 end-0 w-1/3 z-20 cursor-pointer"
            title="Next"
          />
        </div>

        {/* Story Footer: Caption, Contributor Tag, CTA */}
        <div className="absolute bottom-0 inset-x-0 z-30 p-4 pt-12 bg-gradient-to-t from-black via-black/75 to-transparent text-white space-y-3 pointer-events-auto">
          {/* Contributor pill if present (e.g. Zaid) */}
          {activeStory.contributor && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>
                {tl("المساهم المبدع:", "Contributor:", "योगदानकर्ता:")} {activeStory.contributor.name} ({activeStory.contributor.role})
              </span>
            </div>
          )}

          {activeSlide.caption && (
            <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed drop-shadow-md">
              {activeSlide.caption}
            </p>
          )}

          {activeSlide.ctaText && (
            <button
              type="button"
              onClick={() => {
                if (onOpenProfile) onOpenProfile(activeStory)
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-secondary text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 hover:brightness-110 transition-all"
            >
              <span>{activeSlide.ctaText}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* External Next/Prev Desktop Buttons */}
      {currentStoryIndex > 0 && (
        <button
          type="button"
          onClick={prevSlide}
          className="hidden md:flex absolute start-8 top-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all shadow-xl"
        >
          <ChevronRight className="w-6 h-6 rtl:rotate-0 ltr:rotate-180" />
        </button>
      )}

      {currentStoryIndex < stories.length - 1 && (
        <button
          type="button"
          onClick={advanceSlide}
          className="hidden md:flex absolute end-8 top-1/2 -translate-y-1/2 z-40 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all shadow-xl"
        >
          <ChevronLeft className="w-6 h-6 rtl:rotate-0 ltr:rotate-180" />
        </button>
      )}
    </div>
  )
}
