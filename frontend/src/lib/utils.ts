import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const ARABIC_CHAR_RE = /[\u0600-\u06FF]/
const HONORIFIC_PREFIX_RE = /^(?:المهندسة|المهندس|الدكتورة|الدكتور|الأستاذة|الأستاذ|مهندسة|مهندس|دكتورة|دكتور|أستاذة|أستاذ|م\.|د\.|أ\.)\s+/u

/**
 * Returns a single uppercase avatar initial (skipping common Arabic titles like
 * المهندسة / د. so "المهندسة بشرى" yields "ب"), or null when the name starts
 * with an Arabic letter while viewing the UI in English/Hindi.
 */
export function getAvatarInitial(
  name: string | undefined | null,
  language: string
): string | null {
  const cleaned = (name || "").trim().replace(HONORIFIC_PREFIX_RE, "")
  const first = cleaned.slice(0, 1)
  if (!first) return null
  if (language !== "ar" && ARABIC_CHAR_RE.test(first)) return null
  return first.toUpperCase()
}
