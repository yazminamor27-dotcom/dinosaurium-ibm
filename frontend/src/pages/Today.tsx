import { alerts, days, moodLabel } from '../data/demo'
import { moodIcon } from '../icons'
import { useSettings } from '../data/settings'
import { Card, Icon, LevelBadge, Pill } from '../components/ui'

export function Today({ goTo }: { goTo: (tab: string) => void }) {
  const { child, dino } = useSettings()
  const today = days[days.length - 1]
  const week = days.slice(-7)
  const avg = week.reduce((s, d) => s + d.mood, 0) / week.length
  const open = alerts.filter((a) => !a.resolved)
  const worst = open.some((a) => a.level === 'red') ? 'red' : open.length ? 'yellow' : 'green'

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Hola, así va el día de {child.name}</h1>
        <p className="text-sm text-slate-500">
          Resumen de lo que {child.name} compartió con {dino.name} hoy.
        </p>
      </div>

      {open.length > 0 && (
        <button
          onClick={() => goTo('alertas')}
          className="flex w-full items-center justify-between gap-3 rounded-2xl bg-amber-50 p-4 text-left ring-1 ring-amber-200 hover:bg-amber-100"
        >
          <div className="flex items-center gap-3">
            <LevelBadge level={worst} />
            <span className="text-sm text-amber-900">
              {open.length} {open.length === 1 ? 'tema pide' : 'temas piden'} su atención
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-900">
            Ver alertas <Icon name="arrow" className="h-4 w-4" />
          </span>
        </button>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card title="Ánimo de hoy">
          <Icon name={moodIcon(today.mood)} className="h-10 w-10 text-indigo-500" />
          <div className="mt-1 text-lg font-semibold text-slate-900">{moodLabel(today.mood)}</div>
        </Card>
        <Card title="¿Cómo dijo que durmió?">
          <Icon name="moon" className="h-10 w-10 text-indigo-500" />
          <div className="mt-1 text-lg font-semibold text-slate-900">{moodLabel(today.sleep)}</div>
        </Card>
        <Card title="Ánimo de la semana">
          <Icon name={moodIcon(avg)} className="h-10 w-10 text-indigo-500" />
          <div className="mt-1 text-lg font-semibold text-slate-900">
            {moodLabel(avg)} <span className="text-sm font-normal text-slate-500">({avg.toFixed(1)} de 5)</span>
          </div>
        </Card>
      </div>

      <Card title="Resumen de hoy">
        <p className="text-slate-800">{today.summary}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {today.topics.map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
          <Pill>{today.talkMinutes} min platicando</Pill>
        </div>
      </Card>

      <Card title="Últimos días">
        <ul className="divide-y divide-slate-100">
          {days
            .slice(-6, -1)
            .reverse()
            .map((d) => (
              <li key={d.date.toISOString()} className="flex items-start gap-3 py-2.5">
                <span title={moodLabel(d.mood)} className="mt-0.5">
                  <Icon name={moodIcon(d.mood)} className="h-6 w-6 text-indigo-500" />
                </span>
                <div>
                  <div className="text-xs text-slate-500">
                    {d.date.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
                  </div>
                  <div className="text-sm text-slate-800">{d.summary}</div>
                </div>
              </li>
            ))}
        </ul>
      </Card>
    </div>
  )
}
