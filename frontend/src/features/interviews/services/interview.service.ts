/**
 * features/interviews/services/interview.service.ts
 *
 * Client service interacting with the Standardized Personal Interview REST APIs.
 */
import { apiClient } from "@/lib/api-client"
import type {
  InterviewItem,
  InterviewStats,
  ScheduleInterviewPayload,
  SubmitFeedbackPayload,
} from "../types/interview.types"

export const interviewService = {
  /**
   * List interviews with optional filters.
   */
  async getInterviews(params?: {
    candidate_id?: number
    company_id?: number
    university_id?: number
    status?: string
    type?: string
    search?: string
  }): Promise<{ success: boolean; count: number; interviews: InterviewItem[] }> {
    const response = await apiClient.get<{
      success: boolean
      count: number
      interviews: InterviewItem[]
    }>("/api/v1/interviews", { params })
    return response.data
  },

  /**
   * Get single interview detail.
   */
  async getInterviewById(id: number): Promise<{ success: boolean; interview: InterviewItem }> {
    const response = await apiClient.get<{
      success: boolean
      interview: InterviewItem
    }>(`/api/v1/interviews/${id}`)
    return response.data
  },

  /**
   * Schedule a new personal interview.
   */
  async scheduleInterview(
    payload: ScheduleInterviewPayload
  ): Promise<{ success: boolean; message: string; interview: InterviewItem }> {
    const response = await apiClient.post<{
      success: boolean
      message: string
      interview: InterviewItem
    }>("/api/v1/interviews", payload)
    return response.data
  },

  /**
   * Update an existing interview (reschedule, cancel, change status).
   */
  async updateInterview(
    id: number,
    payload: Partial<ScheduleInterviewPayload> & { status?: string }
  ): Promise<{ success: boolean; message: string; interview: InterviewItem }> {
    const response = await apiClient.put<{
      success: boolean
      message: string
      interview: InterviewItem
    }>(`/api/v1/interviews/${id}`, payload)
    return response.data
  },

  /**
   * Submit interview evaluation rating and feedback.
   */
  async submitFeedback(
    id: number,
    payload: SubmitFeedbackPayload
  ): Promise<{ success: boolean; message: string; interview: InterviewItem }> {
    const response = await apiClient.post<{
      success: boolean
      message: string
      interview: InterviewItem
    }>(`/api/v1/interviews/${id}/feedback`, payload)
    return response.data
  },

  /**
   * Aggregated interview stats.
   */
  async getStats(): Promise<{ success: boolean; stats: InterviewStats }> {
    const response = await apiClient.get<{
      success: boolean
      stats: InterviewStats
    }>("/api/v1/interviews/stats")
    return response.data
  },
}
