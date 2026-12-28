/**
 * Separate demo seed for Screen #78 (Message to Clients / رسالة إلى العملاء).
 * Strictly gated behind `import.meta.env.DEV && ?demo=1`.
 * Matches PDF page 82 verbatim.
 */
export const MESSAGE_CLIENTS_DEMO_COUNTS = {
  universities: 12,
  companies: 48,
  candidates: 1200,
}

export const MESSAGE_TEMPLATES = [
  { value: "standard", label: "رسالة عادية" },
  { value: "invitation", label: "دعوة رسمية" },
  { value: "update", label: "تحديث منصة" },
  { value: "partnership", label: "إعلان شراكة" },
]
