/**
 * features/video-interview/types/video-interview.types.ts
 *
 * Types for Candidate Professional Video Personal Interview & Simulated Assessment.
 * Includes: Specialized technical/behavioral questions, simulated multiple-choice questions (MCQ),
 * and optional written question.
 */

export type InterviewTrackKey =
  | "ui_ux_design"
  | "software_engineering"
  | "cybersecurity"
  | "business_analysis"

export interface SpecializedTrack {
  key: InterviewTrackKey
  title: {
    ar: string
    en: string
  }
  description: {
    ar: string
    en: string
  }
  iconName: string
  badgeText: string
  videoQuestion: {
    id: string
    title: {
      ar: string
      en: string
    }
    prompt: {
      ar: string
      en: string
    }
    hints: string[]
    timeLimitSeconds: number
  }
  mcqQuestions: Array<{
    id: number
    question: {
      ar: string
      en: string
    }
    options: Array<{
      id: number
      text: {
        ar: string
        en: string
      }
    }>
    correctOptionIndex: number
    explanation: {
      ar: string
      en: string
    }
  }>
  writtenQuestion: {
    id: string
    title: {
      ar: string
      en: string
    }
    prompt: {
      ar: string
      en: string
    }
    placeholder: {
      ar: string
      en: string
    }
    recommendedMinChars: number
  }
}

export interface VideoAssessmentResult {
  id: number | string
  candidateName: string
  trackTitle: string
  overallScore: number
  marketValuationBoost: string
  videoDurationSeconds: number
  mcqScore: number
  writtenCompleted: boolean
  performanceMetrics: {
    clarityAndDelivery: number
    technicalDepth: number
    culturalAlignment: number
    atsReadiness: number
  }
  verifiedBadge: string
  feedbackSummary: string
  submittedAt: string
}
