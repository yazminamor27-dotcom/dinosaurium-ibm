import type { ReactNode } from 'react'
import type { AlertLevel } from '../data/demo'
import { ICONS, type IconName } from '../icons'

// Único lugar donde se pinta un ícono. La web no usa emojis (ver recovery.md).
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const C = ICONS[name]
  return <C aria-hidden focusable={false} className={`inline-block shrink-0 ${className}`} />
}

export function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${className}`}>
      {title && <h2 className="mb-3 text-sm font-semibold text-slate-500">{title}</h2>}
      {children}
    </section>
  )
}

const LEVELS: Record<AlertLevel, { label: string; icon: IconName; cls: string }> = {
  green: { label: 'Normal', icon: 'dotGood', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  yellow: { label: 'Atención', icon: 'dotWarn', cls: 'bg-amber-50 text-amber-800 ring-amber-200' },
  red: { label: 'Urgente', icon: 'dotUrgent', cls: 'bg-red-50 text-red-700 ring-red-200' },
}

export function LevelBadge({ level }: { level: AlertLevel }) {
  const l = LEVELS[level]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${l.cls}`}>
      <Icon name={l.icon} className="h-2.5 w-2.5" />
      {l.label}
    </span>
  )
}

export function Pill({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">{children}</span>
}

export const fmtDay = (d: Date) => d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })
