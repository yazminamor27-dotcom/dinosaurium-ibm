import { useEffect, useRef } from 'react'
import { alerts, days, moodLabel } from '../data/demo'
import { moodIcon } from '../icons'
import { useSettings } from '../data/settings'
import { Card, Icon, LevelBadge, Pill } from '../components/ui'

const HEADLINE = ['', 'tuvo un día difícil', 'tuvo un día complicado', 'tuvo un día tranquilo', 'tuvo un buen día', 'tuvo un gran día']

export function Today({ goTo }: { goTo: (tab: string) => void }) {
  const { child, dino } = useSettings()
  const today = days[days.length - 1]
  const week = days.slice(-7)
  const avg = week.reduce((s, d) => s + d.mood, 0) / week.length
  const open = alerts.filter((a) => !a.resolved)
  const worst = open.some((a) => a.level === 'red') ? 'red' : 'yellow'
  // En celular la tira de la semana se desliza; que abra mostrando "Hoy" (al final).
  const strip = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const el = strip.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [])
  const dateLabel = today.date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="space-y-6">
      {/* Lo más importante primero: cómo está hoy, en una frase */}
      <section>
        <p className="text-sm font-semibold text-ink-500 first-letter:uppercase">{dateLabel}</p>
        <h1 className="mt-1 flex items-start gap-3 text-3xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-4xl">
          <Icon name={moodIcon(today.mood)} className="mt-0.5 h-9 w-9 text-brand-600 sm:h-11 sm:w-11" />
          <span>
            {child.name} {HEADLINE[Math.round(today.mood)]}
          </span>
        </h1>
        <p className="mt-3 max-w-prose text-lg leading-relaxed text-ink-700">{today.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {today.topics.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
          <Pill>
            {today.talkMinutes} min con {dino.name}
          </Pill>
        </div>
      </section>

      {open.length > 0 ? (
        <button
          onClick={() => goTo('alertas')}
          className="flex w-full flex-col gap-3 rounded-2xl bg-amber-50 p-4 text-left ring-1 ring-amber-200 transition-colors hover:bg-amber-100 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-center gap-3">
            <LevelBadge level={worst} />
            <span className="font-semibold text-amber-950">
              {open.length} {open.length === 1 ? 'tema pide' : 'temas piden'} su atención
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-900">
            Revisar alertas <Icon name="arrow" className="h-4 w-4" />
          </span>
        </button>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-emerald-900 ring-1 ring-emerald-200">
          <LevelBadge level="green" />
          <span className="font-semibold">Nada que atender por ahora.</span>
        </div>
      )}

      {/* Tira de la semana: se desliza en celular */}
      <Card
        title="Su semana"
        action={
          <span className="text-sm text-ink-500">
            Promedio: <strong className="text-ink-800">{moodLabel(avg)}</strong>
          </span>
        }
      >
        <ol ref={strip} className="scrollbar-none -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-7 sm:px-0">
          {week.map((d, i) => {
            const isToday = i === week.length - 1
            return (
              <li
                key={d.date.toISOString()}
                className={`flex min-w-[4.5rem] snap-start flex-col items-center gap-1 rounded-xl px-2 py-3 text-center ${
                  isToday ? 'bg-brand-600 text-white' : 'bg-ink-50 text-ink-700'
                }`}
              >
                <span className={`text-xs font-semibold capitalize ${isToday ? 'text-brand-100' : 'text-ink-500'}`}>
                  {isToday ? 'Hoy' : d.date.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '')}
                </span>
                <Icon name={moodIcon(d.mood)} className={`h-7 w-7 ${isToday ? '' : 'text-brand-600'}`} />
                <span className="text-[11px] font-semibold leading-tight">{moodLabel(d.mood)}</span>
              </li>
            )
          })}
        </ol>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Cómo dijo que durmió">
          <div className="flex items-center gap-3">
            <Icon name="moon" className="h-8 w-8 text-brand-600" />
            <span className="text-xl font-bold text-ink-900">{moodLabel(today.sleep)}</span>
          </div>
        </Card>
        <Card title={`Platicó con ${dino.name}`}>
          <div className="flex items-center gap-3">
            <Icon name="message" className="h-8 w-8 text-brand-600" />
            <span className="text-xl font-bold text-ink-900">{today.talkMinutes} minutos</span>
          </div>
        </Card>
      </div>

      <Card title="Días anteriores">
        <ul className="divide-y divide-ink-100">
          {days
            .slice(-6, -1)
            .reverse()
            .map((d) => (
              <li key={d.date.toISOString()} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                <Icon name={moodIcon(d.mood)} className="mt-0.5 h-6 w-6 text-brand-600" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink-500 first-letter:uppercase">
                    {d.date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
                    <span className="sr-only">, ánimo {moodLabel(d.mood)}</span>
                  </div>
                  <p className="text-[15px] text-ink-800">{d.summary}</p>
                </div>
              </li>
            ))}
        </ul>
      </Card>
    </div>
  )
}
