/**
 * features/interviews/types/interview.types.ts
 *
 * Types for the Standardized Personal Interview System across FAEDA Ecosystem.
 * Covers Candidates, Employers, University Co-op Supervision, and Incubator Venture Pitching.
 */

export type InterviewType =
  | "job_technical"
  | "job_hr"
  | "coop_evaluation"
  | "incubator_pitch"

export type InterviewStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "rescheduled"
  | "cancelled"

export type InterviewStage =
  | "first_round"
  | "technical_assessment"
  | "final_executive"
  | "coop_midterm"
  | "coop_final"
  | "seed_pitch"

export interface LocalizedLabel {
  ar: string
  en: string
}

export interface InterviewItem {
  id: number
  title: string
  interview_type: InterviewType
  interview_type_label: LocalizedLabel
  candidate_id: number | null
  candidate_name: string
  candidate_email?: string
  candidate_phone?: string
  company_id: number | null
  company_name: string
  university_id: number | null
  university_name?: string | null
  job_id: number | null
  job_title?: string | null
  scheduled_at: string
  scheduled_date_str: string
  scheduled_time_str: string
  duration_minutes: number
  meeting_link: string | null
  meeting_type: "virtual" | "in_person"
  location: string | null
  interviewer_name: string
  interviewer_title: string
  status: InterviewStatus
  effective_status?: string
  is_past_due?: boolean
  status_label: LocalizedLabel
  stage: InterviewStage
  rating: number | null
  feedback_notes: string | null
  candidate_notes: string | null
  created_at: string
  updated_at: string
}

export interface ScheduleInterviewPayload {
  title: string
  interview_type: InterviewType
  candidate_id?: number
  company_id?: number
  university_id?: number
  job_id?: number
  scheduled_at: string
  duration_minutes?: number
  meeting_link?: string
  meeting_type?: "virtual" | "in_person"
  location?: string
  interviewer_name?: string
  interviewer_title?: string
  stage?: InterviewStage
  candidate_notes?: string
}

export interface SubmitFeedbackPayload {
  rating: number
  feedback_notes: string
  status?: "completed" | "rescheduled"
}

export interface InterviewStats {
  total: number
  scheduled: number
  past_due?: number
  completed: number
  technical: number
  coop_supervision: number
  incubator_pitch: number
  completion_rate_percentage: number
}
