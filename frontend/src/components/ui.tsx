import type { ReactNode } from 'react'
import type { AlertLevel } from '../data/demo'

export function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 ${className}`}>
      {title && <h2 className="mb-3 text-sm font-semibold text-slate-500">{title}</h2>}
      {children}
    </section>
  )
}

const LEVELS: Record<AlertLevel, { label: string; icon: string; cls: string }> = {
  green: { label: 'Normal', icon: '●', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  yellow: { label: 'Atención', icon: '▲', cls: 'bg-amber-50 text-amber-800 ring-amber-200' },
  red: { label: 'Urgente', icon: '■', cls: 'bg-red-50 text-red-700 ring-red-200' },
}

export function LevelBadge({ level }: { level: AlertLevel }) {
  const l = LEVELS[level]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${l.cls}`}>
      <span aria-hidden>{l.icon}</span>
      {l.label}
    </span>
  )
}

export function Pill({ children }: { children: ReactNode }) {
  return <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">{children}</span>
}

export const fmtDay = (d: Date) => d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })
