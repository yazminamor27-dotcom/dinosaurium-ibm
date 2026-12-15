import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { AlertLevel } from '../data/demo'
import { dismissToast, useToast } from '../data/toast'
import { ICONS, type IconName } from '../icons'

// Único lugar donde se pinta un ícono. La web no usa emojis (ver CLAUDE.md).
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const C = ICONS[name]
  return <C aria-hidden focusable={false} className={`inline-block shrink-0 ${className}`} />
}

// Encabezado de cada pestaña: título, explicación corta y acciones a la derecha (abajo en móvil).
export function PageHeader({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-prose">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">{title}</h1>
        {children && <p className="mt-1 text-[15px] leading-relaxed text-ink-500">{children}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

export function Card({
  title,
  children,
  className = '',
  action,
}: {
  title?: string
  children: ReactNode
  className?: string
  action?: ReactNode
}) {
  return (
    <section className={`rounded-2xl bg-white p-4 ring-1 ring-ink-200 sm:p-5 ${className}`}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-bold text-ink-900">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-300',
  secondary: 'bg-white text-ink-800 ring-1 ring-ink-300 hover:bg-ink-50',
  ghost: 'text-brand-700 hover:bg-brand-50',
  danger: 'bg-white text-red-700 ring-1 ring-red-200 hover:bg-red-50',
}

// Botón con área táctil de 44 px en móvil (40 px en escritorio).
export function Button({
  variant = 'primary',
  icon,
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: IconName }) {
  return (
    <button
      {...rest}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed sm:min-h-10 ${VARIANTS[variant]} ${className}`}
    >
      {icon && <Icon name={icon} className="h-4 w-4" />}
      {children}
    </button>
  )
}

// Control segmentado (Pendientes / Todas, 7 / 14 días...).
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: { value: T; label: string }[]
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl bg-ink-100 p-1 text-sm">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-9 rounded-lg px-3.5 font-semibold transition-colors ${
            value === o.value ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-800'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

const LEVELS: Record<AlertLevel, { label: string; icon: IconName; cls: string }> = {
  green: { label: 'Normal', icon: 'dotGood', cls: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
  yellow: { label: 'Atención', icon: 'dotWarn', cls: 'bg-amber-50 text-amber-900 ring-amber-200' },
  red: { label: 'Urgente', icon: 'dotUrgent', cls: 'bg-red-50 text-red-800 ring-red-200' },
}

export function LevelBadge({ level }: { level: AlertLevel }) {
  const l = LEVELS[level]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${l.cls}`}>
      <Icon name={l.icon} className="h-2.5 w-2.5" />
      {l.label}
    </span>
  )
}

export function Pill({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-ink-100 px-2.5 py-1 text-xs font-medium text-ink-600">{children}</span>
}

// Aviso flotante: arriba de la barra inferior en móvil, abajo a la derecha en escritorio.
export function Toaster() {
  const t = useToast()
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 md:bottom-6 md:justify-end md:px-6">
      {t && (
        <div
          key={t.id}
          className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-xl bg-ink-900 py-2.5 pl-4 pr-2 text-sm text-white shadow-lg"
        >
          <Icon name="check" className="h-4 w-4 text-emerald-300" />
          <span className="flex-1">{t.text}</span>
          {t.action && (
            <button
              onClick={() => {
                t.action!.run()
                dismissToast()
              }}
              className="min-h-9 rounded-lg px-3 font-semibold text-brand-200 hover:bg-white/10"
            >
              {t.action.label}
            </button>
          )}
          <button onClick={dismissToast} aria-label="Cerrar aviso" className="rounded-lg p-2 text-ink-300 hover:bg-white/10">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}

export const fmtDay = (d: Date) => d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })
