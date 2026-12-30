/**
 * components/ui/faeda-system.tsx
 *
 * Canonical reusable UI primitives for the Faeda 50-screen Unified Design System.
 * Styled exclusively via semantic design tokens (--faeda-*) with full RTL logical CSS support.
 */
import React, { useEffect } from "react"
import { createPortal } from "react-dom"
import { Check, X, Inbox } from "lucide-react"
import { cn } from "@/lib/utils"

/* ── 1. Cards & Section Headers ───────────────────────────────────────────── */

export function FaedaCard({
  children,
  className = "",
  padded = true,
  hoverable = false,
  onClick,
}: {
  children: React.ReactNode
  className?: string
  padded?: boolean
  hoverable?: boolean
  onClick?: () => void
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "faeda-card transition-all",
        padded && "p-4 sm:p-5",
        hoverable && "hover:border-[var(--faeda-stroke-strong)] cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  )
}

export function FaedaSubCard({
  children,
  className = "",
  padded = true,
  onClick,
}: {
  children: React.ReactNode
  className?: string
  padded?: boolean
  onClick?: () => void
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "faeda-card-sub transition-all",
        padded && "p-3.5 sm:p-4",
        onClick && "cursor-pointer hover:border-[var(--faeda-stroke-strong)]",
        className
      )}
    >
      {children}
    </div>
  )
}

export function FaedaSectionTitle({
  title,
  subtitle,
  action,
  className = "",
}: {
  title: string
  subtitle?: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-2", className)}>
      <div>
        <h2 className="faeda-section-title text-sm sm:text-base font-extrabold text-[var(--faeda-ink)]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-[11px] sm:text-xs text-[var(--faeda-ink-muted)] mt-0.5">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/* ── 2. Buttons ───────────────────────────────────────────────────────────── */

export interface FaedaButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger"
  size?: "xs" | "sm" | "md" | "lg"
}

export function FaedaButton({
  variant = "primary",
  size = "md",
  className = "",
  children,
  type = "button",
  ...rest
}: FaedaButtonProps) {
  const variantClasses = {
    primary: "faeda-btn-primary border border-transparent font-bold",
    secondary:
      "bg-[var(--faeda-surface-sub)] hover:bg-[var(--faeda-surface-hover)] text-[var(--faeda-ink)] border border-[var(--faeda-stroke)] font-bold",
    outline:
      "bg-transparent hover:bg-[var(--faeda-surface-sub)] text-[var(--faeda-ink-soft)] hover:text-white border border-[var(--faeda-stroke)] hover:border-[var(--faeda-stroke-strong)] font-bold",
    ghost:
      "bg-transparent hover:bg-[var(--faeda-surface-sub)] text-[var(--faeda-ink-muted)] hover:text-white font-semibold",
    danger:
      "bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 font-bold",
  }[variant]

  const sizeClasses = {
    xs: "px-2.5 py-1.5 text-[11px] rounded-lg gap-1.5",
    sm: "px-3.5 py-2 text-xs rounded-xl gap-1.5",
    md: "px-4 py-2.5 text-xs sm:text-sm rounded-xl gap-2",
    lg: "px-5 py-3 text-sm rounded-xl gap-2",
  }[size]

  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--faeda-brand)]",
        variantClasses,
        sizeClasses,
        className
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ── 3. Form Controls (Input, Textarea, Select, Checkbox, RadioCard, Slider) */

export function FaedaFieldLabel({
  label,
  required,
  hint,
  htmlFor,
}: {
  label: string
  required?: boolean
  hint?: string
  htmlFor?: string
}) {
  return (
    <div className="flex items-center justify-between gap-2 mb-1.5">
      <label htmlFor={htmlFor} className="text-xs font-bold text-[var(--faeda-ink-soft)]">
        {label}
        {required && <span className="text-rose-400 ms-1">*</span>}
      </label>
      {hint && <span className="text-[11px] text-[var(--faeda-ink-muted)]">{hint}</span>}
    </div>
  )
}

export function FaedaInput({
  className = "",
  icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { icon?: React.ReactNode }) {
  return (
    <div className="relative w-full">
      {icon && (
        <span className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--faeda-ink-muted)] pointer-events-none">
          {icon}
        </span>
      )}
      <input
        className={cn(
          "w-full rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--faeda-ink)] placeholder:text-[var(--faeda-ink-dim)] focus:border-[var(--faeda-stroke-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--faeda-brand)]/25 transition-all",
          icon && "ps-10",
          className
        )}
        {...props}
      />
    </div>
  )
}

export function FaedaTextarea({
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-3.5 text-xs sm:text-sm text-[var(--faeda-ink)] placeholder:text-[var(--faeda-ink-dim)] focus:border-[var(--faeda-stroke-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--faeda-brand)]/25 transition-all",
        className
      )}
      {...props}
    />
  )
}

export function FaedaSelect({
  className = "",
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] px-3.5 py-2.5 text-xs sm:text-sm text-[var(--faeda-ink)] focus:border-[var(--faeda-stroke-strong)] focus:outline-none focus:ring-2 focus:ring-[var(--faeda-brand)]/25 transition-all cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function FaedaCheckbox({
  checked,
  onChange,
  label,
  description,
  className = "",
}: {
  checked: boolean
  onChange: (next: boolean) => void
  label?: string
  description?: string
  className?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex items-start gap-2.5 text-start cursor-pointer group",
        className
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition-all",
          checked
            ? "bg-[var(--faeda-brand)] border-[var(--faeda-brand)] text-white shadow-sm"
            : "bg-[var(--faeda-surface-sub)] border-[var(--faeda-stroke)] group-hover:border-[var(--faeda-stroke-strong)]"
        )}
      >
        {checked && <Check className="w-3 h-3 stroke-[3]" />}
      </span>
      {(label || description) && (
        <span className="flex flex-col min-w-0">
          {label && <span className="text-xs font-bold text-[var(--faeda-ink)]">{label}</span>}
          {description && (
            <span className="text-[11px] text-[var(--faeda-ink-muted)] mt-0.5">{description}</span>
          )}
        </span>
      )}
    </button>
  )
}

export function FaedaRadioCard({
  selected,
  onClick,
  icon,
  title,
  description,
  badge,
  className = "",
}: {
  selected: boolean
  onClick: () => void
  icon?: React.ReactNode
  title: string
  description?: string
  badge?: string
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full text-start rounded-2xl border p-4 transition-all cursor-pointer flex items-start justify-between gap-3",
        selected
          ? "border-[var(--faeda-stroke-strong)] bg-[var(--faeda-surface-hover)]/85 shadow-[var(--faeda-shadow-glow)]"
          : "border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/80 hover:border-[var(--faeda-stroke-strong)]/60",
        className
      )}
    >
      <div className="flex items-start gap-3 min-w-0">
        {icon && (
          <div
            className={cn(
              "w-9 h-9 rounded-xl border flex items-center justify-center shrink-0",
              selected
                ? "bg-[var(--faeda-brand)] border-[var(--faeda-brand)] text-white"
                : "bg-[var(--faeda-surface)] border-[var(--faeda-stroke)] text-[var(--faeda-brand-soft)]"
            )}
          >
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs sm:text-sm font-extrabold text-[var(--faeda-ink)]">{title}</span>
            {badge && <FaedaStatusBadge tone="primary">{badge}</FaedaStatusBadge>}
          </div>
          {description && (
            <p className="text-[11px] text-[var(--faeda-ink-muted)] mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      <span
        className={cn(
          "mt-1 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
          selected
            ? "border-[var(--faeda-brand)] bg-[var(--faeda-brand)] text-white"
            : "border-[var(--faeda-stroke)]"
        )}
      >
        {selected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
      </span>
    </button>
  )
}

export function FaedaSlider({
  value,
  onChange,
  min = 0,
  max = 100,
  label,
  valueLabel,
}: {
  value: number
  onChange: (val: number) => void
  min?: number
  max?: number
  label?: string
  valueLabel?: string
}) {
  return (
    <div className="space-y-1.5">
      {(label || valueLabel) && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--faeda-ink-soft)]">{label}</span>
          <span className="font-extrabold text-[var(--faeda-brand-soft)] tabular-nums">
            {valueLabel ?? `${value}%`}
          </span>
        </div>
      )}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full bg-[var(--faeda-surface-sub)] accent-[var(--faeda-brand)] cursor-pointer"
      />
    </div>
  )
}

/* ── 4. Chips & Status Badges ─────────────────────────────────────────────── */

export function FaedaChip({
  active = false,
  onClick,
  children,
  icon,
  className = "",
}: {
  active?: boolean
  onClick?: () => void
  children: React.ReactNode
  icon?: React.ReactNode
  className?: string
}) {
  const Tag = onClick ? "button" : "span"
  return (
    <Tag
      {...(onClick ? { type: "button", onClick } : {})}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-all",
        onClick && "cursor-pointer",
        active
          ? "bg-[var(--faeda-brand)] border-[var(--faeda-brand)] text-white shadow-sm"
          : "bg-[var(--faeda-surface-sub)] border-[var(--faeda-stroke)] text-[var(--faeda-ink-soft)] hover:border-[var(--faeda-stroke-strong)]",
        className
      )}
    >
      {icon}
      <span>{children}</span>
    </Tag>
  )
}

export function FaedaStatusBadge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: "primary" | "success" | "warning" | "danger" | "neutral"
  children: React.ReactNode
  className?: string
}) {
  const tones = {
    primary: "bg-[var(--faeda-brand)]/20 border-[var(--faeda-brand)]/45 text-[var(--faeda-brand-soft)]",
    success: "bg-emerald-500/15 border-emerald-500/35 text-emerald-300",
    warning: "bg-amber-500/15 border-amber-500/35 text-amber-300",
    danger: "bg-rose-500/15 border-rose-500/35 text-rose-300",
    neutral: "bg-[var(--faeda-surface-sub)] border-[var(--faeda-stroke)] text-[var(--faeda-ink-muted)]",
  }[tone]

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap",
        tones,
        className
      )}
    >
      {children}
    </span>
  )
}

/* ── 5. Stepper & Tabs ────────────────────────────────────────────────────── */

export function FaedaStepper({
  steps,
  currentStep,
  onStepClick,
}: {
  steps: { id: number | string; label: string; sublabel?: string }[]
  currentStep: number
  onStepClick?: (index: number) => void
}) {
  return (
    <div className="rounded-2xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)]/90 px-4 py-3 overflow-x-auto no-scrollbar">
      <div className="flex items-center justify-between gap-2 min-w-max">
        {steps.map((step, idx) => {
          const isDone = idx < currentStep
          const isActive = idx === currentStep
          return (
            <React.Fragment key={step.id}>
              <button
                type="button"
                disabled={!onStepClick}
                onClick={() => onStepClick?.(idx)}
                className={cn(
                  "flex items-center gap-2 text-start transition-opacity",
                  onStepClick ? "cursor-pointer" : "cursor-default"
                )}
              >
                <span
                  className={cn(
                    "w-7 h-7 rounded-full border flex items-center justify-center text-xs font-extrabold shrink-0 transition-all",
                    isDone
                      ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                      : isActive
                      ? "bg-[var(--faeda-brand)] border-[var(--faeda-brand)] text-white shadow-[var(--faeda-shadow-glow)]"
                      : "bg-[var(--faeda-surface)] border-[var(--faeda-stroke)] text-[var(--faeda-ink-muted)]"
                  )}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                </span>
                <span className="flex flex-col">
                  <span
                    className={cn(
                      "text-xs font-bold whitespace-nowrap",
                      isActive
                        ? "text-white"
                        : isDone
                        ? "text-emerald-300"
                        : "text-[var(--faeda-ink-muted)]"
                    )}
                  >
                    {step.label}
                  </span>
                  {step.sublabel && (
                    <span className="text-[10px] text-[var(--faeda-ink-dim)] whitespace-nowrap">
                      {step.sublabel}
                    </span>
                  )}
                </span>
              </button>
              {idx < steps.length - 1 && (
                <div
                  className={cn(
                    "h-[2px] flex-1 min-w-[20px] rounded-full",
                    isDone ? "bg-emerald-500/50" : "bg-[var(--faeda-stroke)]"
                  )}
                />
              )}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}

export function FaedaTabs({
  tabs,
  activeId,
  onChange,
  variant = "pill",
  className = "",
}: {
  tabs: { id: string; label: string; count?: number | string; icon?: React.ReactNode }[]
  activeId: string
  onChange: (id: string) => void
  variant?: "pill" | "underline"
  className?: string
}) {
  return (
    <div
      className={cn(
        variant === "pill"
          ? "inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface-sub)] p-1"
          : "flex flex-wrap items-center gap-4 border-b border-[var(--faeda-stroke)]",
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "inline-flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap",
              variant === "pill"
                ? cn(
                    "px-3 py-1.5 rounded-lg",
                    active
                      ? "bg-[var(--faeda-brand)] text-white shadow-sm"
                      : "text-[var(--faeda-ink-muted)] hover:text-white"
                  )
                : cn(
                    "pb-2.5 border-b-2",
                    active
                      ? "border-[var(--faeda-brand)] text-white"
                      : "border-transparent text-[var(--faeda-ink-muted)] hover:text-white"
                  )
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  "px-1.5 py-0.2 rounded-full text-[10px] font-mono tabular-nums",
                  active ? "bg-white/20 text-white" : "bg-[var(--faeda-surface)] text-[var(--faeda-brand-soft)]"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ── 6. Avatar & Progress Indicators ──────────────────────────────────────── */

export function FaedaAvatar({
  src,
  name,
  size = "md",
  online,
  square = false,
  className = "",
}: {
  src?: string | null
  name: string
  size?: "sm" | "md" | "lg" | "xl"
  online?: boolean
  square?: boolean
  className?: string
}) {
  const sizes = {
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-16 h-16 text-xl",
  }[size]

  return (
    <div className={cn("relative shrink-0 inline-flex", className)}>
      <div
        className={cn(
          sizes,
          square ? "rounded-2xl" : "rounded-full",
          "bg-[var(--faeda-brand)]/25 border border-[var(--faeda-stroke)] flex items-center justify-center font-extrabold text-white overflow-hidden"
        )}
      >
        {src ? (
          <img src={src} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span>{name ? name.trim().charAt(0).toUpperCase() : "ف"}</span>
        )}
      </div>
      {online && (
        <span className="absolute bottom-0 end-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[var(--faeda-surface)]" />
      )}
    </div>
  )
}

export function FaedaProgressBar({
  value,
  max = 100,
  tone = "primary",
  height = "sm",
  label,
  valueText,
}: {
  value: number
  max?: number
  tone?: "primary" | "success" | "warning"
  height?: "xs" | "sm" | "md"
  label?: string
  valueText?: React.ReactNode
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / Math.max(1, max)) * 100)))
  const barTone = {
    primary: "bg-gradient-to-l from-[var(--faeda-brand-hover)] to-[var(--faeda-brand)]",
    success: "bg-emerald-400",
    warning: "bg-amber-400",
  }[tone]
  const barH = { xs: "h-1.5", sm: "h-2", md: "h-2.5" }[height]

  return (
    <div className="space-y-1.5 w-full">
      {(label || valueText) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {label && <span className="font-semibold text-[var(--faeda-ink-soft)] truncate">{label}</span>}
          {valueText && <span className="font-bold text-[var(--faeda-brand-soft)] tabular-nums shrink-0" dir="auto">{valueText}</span>}
        </div>
      )}
      <div className={cn("w-full rounded-full bg-[var(--faeda-surface-sub)] border border-[var(--faeda-stroke)]/60 overflow-hidden", barH)}>
        <div className={cn("h-full rounded-full transition-all duration-500", barTone)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function FaedaRadialProgress({
  percentage,
  label,
  size = 86,
}: {
  percentage: number
  label?: string
  size?: number
}) {
  const safePct = Math.max(0, Math.min(100, percentage))
  const r = 34
  const circumference = 2 * Math.PI * r
  const offset = circumference - (safePct / 100) * circumference

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg className="w-full h-full -rotate-90" viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={r} fill="none" stroke="var(--faeda-stroke)" strokeWidth="6" />
        <circle
          cx="42"
          cy="42"
          r={r}
          fill="none"
          stroke="var(--faeda-brand)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-sm sm:text-base font-extrabold text-white leading-none tabular-nums">
          %{safePct}
        </span>
        {label && (
          <span className="text-[9px] text-[var(--faeda-ink-muted)] mt-0.5 font-semibold leading-tight px-1">
            {label}
          </span>
        )}
      </div>
    </div>
  )
}

/* ── 7. Modal & Responsive Table & Empty State ────────────────────────────── */

export function FaedaModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-xl",
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  maxWidth?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open || typeof document === "undefined") return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "w-full rounded-2xl border border-[var(--faeda-stroke)] bg-[var(--faeda-surface)] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col",
          maxWidth
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--faeda-stroke)] bg-[var(--faeda-surface-topbar)] px-5 py-3.5 shrink-0">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-white">{title}</h3>
            {subtitle && <p className="text-[11px] text-[var(--faeda-ink-muted)]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-xl text-[var(--faeda-ink-muted)] hover:text-white hover:bg-[var(--faeda-surface-sub)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  )
}

export function FaedaTable({
  headers,
  children,
  className = "",
}: {
  headers: string[]
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full text-start border-collapse">
        <thead>
          <tr className="border-b border-[var(--faeda-stroke)] text-[11px] font-bold text-[var(--faeda-ink-muted)]">
            {headers.map((h, i) => (
              <th key={i} className="py-2.5 px-3 text-start whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--faeda-stroke)]/60 text-xs">{children}</tbody>
      </table>
    </div>
  )
}

export function FaedaEmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string
  description?: string
  icon?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <div className="faeda-card p-8 sm:p-10 text-center space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-[var(--faeda-surface-sub)] border border-[var(--faeda-stroke)] flex items-center justify-center mx-auto text-[var(--faeda-brand-soft)]">
        {icon || <Inbox className="w-6 h-6" />}
      </div>
      <h3 className="text-sm font-extrabold text-white">{title}</h3>
      {description && (
        <p className="text-xs text-[var(--faeda-ink-muted)] max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="pt-1">{action}</div>}
    </div>
  )
}

/* ── 8. Clean SVG Chart Wrappers (Area Trend, Bar Series, Donut, Heatmap) ── */

export function FaedaAreaTrendChart({
  data,
  height = 175,
}: {
  data: { label: string; value: number; display?: string }[]
  height?: number
}) {
  if (!data.length) return null
  const w = 520
  const padX = 28
  const padY = 24
  const vals = data.map((d) => d.value)
  const minVal = Math.min(...vals) * 0.85
  const maxVal = Math.max(...vals, minVal + 1)
  const stepX = data.length > 1 ? (w - padX * 2) / (data.length - 1) : 0

  const pts = data.map((d, i) => {
    const x = padX + i * stepX
    const y = height - padY - ((d.value - minVal) / (maxVal - minVal)) * (height - padY * 2)
    return { ...d, x, y }
  })

  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${w} ${height}`} className="w-full overflow-visible" style={{ height }}>
        <defs>
          <linearGradient id="faedaAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--faeda-brand)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--faeda-brand)" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => {
          const gy = padY + ratio * (height - padY * 2)
          return (
            <line
              key={ratio}
              x1={padX}
              x2={w - padX}
              y1={gy}
              y2={gy}
              stroke="var(--faeda-stroke)"
              strokeOpacity="0.45"
              strokeDasharray="3 3"
            />
          )
        })}
        <path d={areaPath} fill="url(#faedaAreaGrad)" />
        <path d={linePath} fill="none" stroke="var(--faeda-brand-soft)" strokeWidth="2.6" strokeLinecap="round" />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="4.2" fill="#FFFFFF" stroke="var(--faeda-brand)" strokeWidth="2.5" />
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              fill="var(--faeda-ink-muted)"
              fontSize="10"
              fontWeight="600"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

export function FaedaBarChart({
  data,
  height = 170,
}: {
  data: { label: string; value: number; highlight?: boolean }[]
  height?: number
}) {
  const maxVal = Math.max(...data.map((d) => d.value), 1)
  return (
    <div className="flex items-end justify-between gap-2 sm:gap-4 pt-6 px-2" style={{ height }}>
      {data.map((d, i) => {
        const pct = Math.max(10, Math.round((d.value / maxVal) * 100))
        return (
          <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1.5 h-full min-w-0">
            <span className="text-[11px] font-bold text-[var(--faeda-ink-soft)] tabular-nums">{d.value}</span>
            <div className="w-full max-w-[54px] flex-1 flex items-end justify-center">
              <div
                className={cn(
                  "w-full rounded-t-xl transition-all duration-500",
                  d.highlight !== false
                    ? "bg-gradient-to-t from-[var(--faeda-brand)] to-[var(--faeda-brand-soft)] shadow-[var(--faeda-shadow-glow)]"
                    : "bg-[var(--faeda-stroke)]"
                )}
                style={{ height: `${pct}%` }}
              />
            </div>
            <span className="text-[10px] sm:text-[11px] font-semibold text-[var(--faeda-ink-muted)] truncate max-w-full">
              {d.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function FaedaDonutChart({
  segments,
  centerValue,
  centerLabel,
}: {
  segments: { label: string; value: number; color: string }[]
  centerValue: string
  centerLabel: string
}) {
  const total = Math.max(
    1,
    segments.reduce((s, x) => s + x.value, 0)
  )
  const r = 42
  const c = 2 * Math.PI * r
  let acc = 0

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
          {segments.map((seg, i) => {
            const dash = (seg.value / total) * c
            const offset = -acc
            acc += dash
            return (
              <circle
                key={i}
                cx="55"
                cy="55"
                r={r}
                fill="none"
                stroke={seg.color}
                strokeWidth="12"
                strokeDasharray={`${dash} ${c}`}
                strokeDashoffset={offset}
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-black text-white leading-none tabular-nums">{centerValue}</span>
          <span className="text-[10px] text-[var(--faeda-ink-muted)] mt-1">{centerLabel}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {segments.map((seg, i) => {
          const pct = Math.round((seg.value / total) * 100)
          return (
            <div key={i} className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-[var(--faeda-ink-soft)] truncate font-semibold">{seg.label}</span>
              </div>
              <span className="font-bold text-white tabular-nums shrink-0">%{pct}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
