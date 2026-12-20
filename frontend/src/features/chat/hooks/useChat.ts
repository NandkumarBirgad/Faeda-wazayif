/**
 * features/chat/hooks/useChat.ts
 *
 * Real-time reactive React Query hooks for Faeda Professional Chat.
 * Includes background synchronization intervals, optimistic updates, and cache invalidation.
 */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { chatService } from "../services/chat.service"
import type {
  CreateConversationPayload,
  SendMessagePayload,
  ChatMessage,
  ConversationSummary,
} from "../types/chat.types"

export const CHAT_QUERY_KEYS = {
  conversations: ["chat", "conversations"] as const,
  conversation: (id: string | number) => ["chat", "conversation", String(id)] as const,
  unreadCount: ["chat", "unreadCount"] as const,
}

/**
 * Hook to query all conversation threads with automatic background polling.
 */
export function useConversations() {
  return useQuery({
    queryKey: CHAT_QUERY_KEYS.conversations,
    queryFn: () => chatService.getConversations(),
    refetchInterval: 3500,
    staleTime: 1800,
  })
}

/**
 * Hook to query active conversation detail and message history with WhatsApp-speed polling (2s).
 */
export function useConversation(convId: string | number | null | undefined) {
  return useQuery({
    queryKey: CHAT_QUERY_KEYS.conversation(convId || 0),
    queryFn: () => {
      if (!convId) throw new Error("Conversation ID required")
      return chatService.getConversationDetail(convId)
    },
    enabled: Boolean(convId && Number(convId) > 0),
    refetchInterval: convId ? 2000 : false,
    staleTime: 800,
  })
}

/**
 * Hook to query aggregated global unread messages count for navbar/sidebar badges.
 */
export function useUnreadCount() {
  return useQuery({
    queryKey: CHAT_QUERY_KEYS.unreadCount,
    queryFn: () => chatService.getUnreadCount(),
    refetchInterval: 10000,
    staleTime: 5000,
  })
}

/**
 * Hook providing send message, create conversation, edit, delete, and mark read mutations.
 */
export function useChatActions() {
  const queryClient = useQueryClient()

  // Send message mutation with optimistic cache update & counterpart simulated reply
  const sendMessageMutation = useMutation({
    mutationFn: ({
      convId,
      payload,
    }: {
      convId: string | number
      payload: SendMessagePayload
    }) => chatService.sendMessage(convId, payload),
    onSuccess: (newMsg, variables) => {
      // Invalidate and refresh conversation messages
      queryClient.setQueryData(
        CHAT_QUERY_KEYS.conversation(variables.convId),
        (oldData: { conversation: ConversationSummary; messages: ChatMessage[] } | undefined) => {
          if (!oldData) return oldData
          const exists = oldData.messages.some((m) => m.id === newMsg.id)
          return {
            ...oldData,
            messages: exists ? oldData.messages : [...oldData.messages, newMsg],
          }
        }
      )
      queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.conversations })
      queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.conversation(variables.convId) })

      // Only trigger simulated reply when using offline local fallback (Date.now() IDs),
      // never on real database-backed Admin <-> Customer / Company conversations.
      if (newMsg.id > 1_000_000_000_000) {
        chatService.triggerSimulatedReply(Number(variables.convId), variables.payload.body, (botReply) => {
          queryClient.setQueryData(
            CHAT_QUERY_KEYS.conversation(variables.convId),
            (oldData: { conversation: ConversationSummary; messages: ChatMessage[] } | undefined) => {
              if (!oldData) return oldData
              return {
                ...oldData,
                messages: [...oldData.messages, botReply],
              }
            }
          )
          queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.conversations })
        })
      }
    },
  })

  // Create conversation mutation
  const createConversationMutation = useMutation({
    mutationFn: (payload: CreateConversationPayload) =>
      chatService.createConversation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.conversations })
      queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.unreadCount })
    },
  })

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (convId: string | number) => chatService.markAsRead(convId),
    onSuccess: (_, convId) => {
      queryClient.setQueryData(
        CHAT_QUERY_KEYS.conversations,
        (oldList: ConversationSummary[] | undefined) => {
          if (!oldList) return oldList
          return oldList.map((c) =>
            String(c.id) === String(convId) ? { ...c, unreadCount: 0 } : c
          )
        }
      )
      queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.unreadCount })
      queryClient.invalidateQueries({ queryKey: CHAT_QUERY_KEYS.conversations })
    },
  })

  // Edit message mutation
  const editMessageMutation = useMutation({
    mutationFn: ({
      msgId,
      body,
      convId,
    }: {
      msgId: string | number
      body: string
      convId: string | number
    }) => chatService.editMessage(msgId, body, convId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: CHAT_QUERY_KEYS.conversation(variables.convId),
      })
    },
  })

  // Delete message mutation
  const deleteMessageMutation = useMutation({
    mutationFn: ({
      msgId,
      convId,
    }: {
      msgId: string | number
      convId: string | number
    }) => chatService.deleteMessage(msgId, convId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: CHAT_QUERY_KEYS.conversation(variables.convId),
      })
    },
  })

  // Toggle emoji reaction
  const toggleReaction = (convId: number, msgId: number, emoji: string) => {
    const updated = chatService.toggleReaction(convId, msgId, emoji)
    if (updated) {
      queryClient.setQueryData(
        CHAT_QUERY_KEYS.conversation(convId),
        (oldData: { conversation: ConversationSummary; messages: ChatMessage[] } | undefined) => {
          if (!oldData) return oldData
          return {
            ...oldData,
            messages: oldData.messages.map((m) => (m.id === msgId ? updated : m)),
          }
        }
      )
    }
  }

  return {
    sendMessage: sendMessageMutation.mutateAsync,
    isSending: sendMessageMutation.isPending,
    createConversation: createConversationMutation.mutateAsync,
    isCreating: createConversationMutation.isPending,
    markAsRead: markAsReadMutation.mutateAsync,
    editMessage: editMessageMutation.mutateAsync,
    deleteMessage: deleteMessageMutation.mutateAsync,
    toggleReaction,
  }
}
