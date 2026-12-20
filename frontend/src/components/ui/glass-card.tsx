import * as React from "react"
import { cn } from "@/lib/utils"

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  interactive?: boolean
}

export function GlassCard({
  children,
  className,
  interactive = false,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-[#1E3B75] bg-[#0C1F44]/95",
        "shadow-lg shadow-black/25",
        interactive &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2F6BF0]/60 hover:shadow-xl hover:shadow-black/35",
        className
      )}
      {...props}
    >
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent pointer-events-none" />
      {children}
    </div>
  )
}
