/**
 * features/chat/components/ChatSkeleton.tsx
 *
 * Shimmer skeletons for loading state in conversation list and message stream.
 */
import React from "react"

export const ConversationListSkeleton: React.FC = () => {
  return (
    <div className="divide-y divide-[#1E3B75]/50 animate-pulse">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="p-3.5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#091936] border border-[#1E3B75] shrink-0" />
          <div className="flex-1 space-y-2 py-1">
            <div className="flex justify-between items-center">
              <div className="h-3.5 bg-[#091936] rounded w-1/3" />
              <div className="h-3 bg-[#091936] rounded w-10" />
            </div>
            <div className="h-3 bg-[#091936] rounded w-2/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

export const MessageStreamSkeleton: React.FC = () => {
  return (
    <div className="p-6 space-y-4 animate-pulse flex-1 overflow-y-auto bg-[#07152E]">
      <div className="flex justify-start">
        <div className="w-2/3 h-16 bg-[#0C1F44] border border-[#1E3B75] rounded-2xl" />
      </div>
      <div className="flex justify-end">
        <div className="w-1/2 h-12 bg-[#2F6BF0]/30 rounded-2xl" />
      </div>
      <div className="flex justify-start">
        <div className="w-3/4 h-20 bg-[#0C1F44] border border-[#1E3B75] rounded-2xl" />
      </div>
      <div className="flex justify-end">
        <div className="w-2/5 h-10 bg-[#2F6BF0]/30 rounded-2xl" />
      </div>
    </div>
  )
}
