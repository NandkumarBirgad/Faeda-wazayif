import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const ARABIC_CHAR_RE = /[\u0600-\u06FF]/

/**
 * Returns a single uppercase avatar initial, or null when the name starts
 * with an Arabic letter while viewing the UI in English/Hindi (so headers
 * render a clean icon or Latin fallback instead of a stray Arabic glyph).
 */
export function getAvatarInitial(
  name: string | undefined | null,
  language: string
): string | null {
  const first = (name || "").trim().slice(0, 1)
  if (!first) return null
  if (language !== "ar" && ARABIC_CHAR_RE.test(first)) return null
  return first.toUpperCase()
}
