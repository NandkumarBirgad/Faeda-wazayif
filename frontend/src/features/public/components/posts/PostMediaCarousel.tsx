import React, { useState, useRef } from "react"
import { ChevronLeft, ChevronRight, Play, Pause, Volume2, VolumeX, Layers, Film } from "lucide-react"
import type { PostMediaSlide } from "../../types/posts.types"

interface PostMediaCarouselProps {
  slides: PostMediaSlide[]
  postTitle?: string
}

export const PostMediaCarousel: React.FC<PostMediaCarouselProps> = ({ slides, postTitle }) => {
  // Constrain to maximum 5 slides as per specs
  const displaySlides = slides.slice(0, 5)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)

  if (!displaySlides || displaySlides.length === 0) return null

  // If single slide fallback
  if (displaySlides.length === 1) {
    const single = displaySlides[0]
    return (
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/60 shadow-xl group">
        {single.type === "video" ? (
          <div className="relative aspect-video w-full bg-black">
            <video
              ref={videoRef}
              src={single.url}
              className="w-full h-full object-cover"
              loop
              muted={isMuted}
              autoPlay
              playsInline
            />
            <div className="absolute bottom-3 end-3 flex items-center gap-1.5 z-10">
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md transition-all"
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        ) : (
          <img
            src={single.url}
            alt={single.title || postTitle || "Media"}
            className="w-full max-h-[460px] object-cover group-hover:scale-[1.01] transition-transform duration-500"
            loading="lazy"
          />
        )}
      </div>
    )
  }

  const currentSlide = displaySlides[currentIndex]

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % displaySlides.length)
  }

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + displaySlides.length) % displaySlides.length)
  }

  const toggleVideoPlayback = () => {
    if (!videoRef.current) return
    if (isPlaying) {
      videoRef.current.pause()
      setIsPlaying(false)
    } else {
      videoRef.current.play()
      setIsPlaying(true)
    }
  }

  return (
    <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/70 shadow-2xl group select-none">
      {/* Slide Counter Badge (Top Right) */}
      <div className="absolute top-3 end-3 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-white text-[11px] font-mono font-bold shadow-lg">
        {currentSlide.type === "video" ? (
          <Film className="w-3 h-3 text-secondary" />
        ) : (
          <Layers className="w-3 h-3 text-emerald-400" />
        )}
        <span>
          {currentIndex + 1} / {displaySlides.length}
        </span>
      </div>

      {/* Main Slide Content */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[480px] bg-black/80 flex items-center justify-center overflow-hidden">
        {currentSlide.type === "video" ? (
          <div className="relative w-full h-full flex items-center justify-center bg-black">
            <video
              ref={videoRef}
              key={currentSlide.url}
              src={currentSlide.url}
              className="w-full h-full object-cover"
              loop
              muted={isMuted}
              autoPlay
              playsInline
            />
            {/* Play/Pause overlay */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-[#091936]/70">
              <button
                type="button"
                onClick={toggleVideoPlayback}
                className="p-3.5 rounded-full bg-black/60 hover:bg-black/85 text-white backdrop-blur-md transition-all shadow-xl"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ms-0.5" />}
              </button>
            </div>
            {/* Sound toggle */}
            <div className="absolute bottom-3 end-3 z-20">
              <button
                type="button"
                onClick={() => setIsMuted(!isMuted)}
                className="p-2 rounded-full bg-black/70 hover:bg-black/90 text-white backdrop-blur-md transition-all shadow-md"
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        ) : (
          <img
            key={currentSlide.url}
            src={currentSlide.url}
            alt={currentSlide.title || postTitle || `Slide ${currentIndex + 1}`}
            className="w-full h-full object-cover transition-opacity duration-300"
            loading="lazy"
          />
        )}

        {/* Slide Title / Caption overlay if available */}
        {currentSlide.title && (
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 pt-8 text-start pointer-events-none">
            <p className="text-xs font-semibold text-white drop-shadow-md line-clamp-2">
              {currentSlide.title}
            </p>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      {currentIndex > 0 && (
        <button
          type="button"
          onClick={goToPrev}
          aria-label="Previous slide"
          className="absolute start-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/15 backdrop-blur-md transition-all opacity-85 hover:opacity-100 shadow-xl hover:scale-105"
        >
          <ChevronRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
        </button>
      )}

      {currentIndex < displaySlides.length - 1 && (
        <button
          type="button"
          onClick={goToNext}
          aria-label="Next slide"
          className="absolute end-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/15 backdrop-blur-md transition-all opacity-85 hover:opacity-100 shadow-xl hover:scale-105"
        >
          <ChevronLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
        </button>
      )}

      {/* Slide Indicators Dots (Bottom Center) */}
      <div className="absolute bottom-3 inset-x-0 z-20 flex items-center justify-center gap-1.5 pointer-events-none">
        {displaySlides.map((_, idx) => (
          <span
            key={idx}
            className={`transition-all duration-300 rounded-full shadow-sm ${
              idx === currentIndex
                ? "w-6 h-1.5 bg-emerald-400"
                : "w-1.5 h-1.5 bg-white/40 hover:bg-white/70"
            }`}
          />
        ))}
      </div>
    </div>
  )
}
