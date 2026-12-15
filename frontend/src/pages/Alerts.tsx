import { useState } from 'react'
import { alerts as initial, people, type AlertLevel } from '../data/demo'
import { useSettings } from '../data/settings'
import { Card, Icon, LevelBadge, fmtDay } from '../components/ui'

export function Alerts({ goTo }: { goTo: (tab: string) => void }) {
  const { child, dino } = useSettings()
  const [items, setItems] = useState(initial)
  const [filter, setFilter] = useState<'open' | 'all'>('open')
  const shown = items.filter((a) => filter === 'all' || !a.resolved)

  const toggle = (id: string) => setItems((xs) => xs.map((a) => (a.id === id ? { ...a, resolved: !a.resolved } : a)))

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Alertas</h1>
        <p className="text-sm text-slate-500">
          {dino.name} avisa solo cuando nota algo que merece su atención. Las alertas urgentes también llegan a su celular
          al momento.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        {(['green', 'yellow', 'red'] as AlertLevel[]).map((l) => (
          <LevelBadge key={l} level={l} />
        ))}
        <span className="text-slate-500">= logros y cosas buenas · temas a observar · requiere actuar ya</span>
      </div>

      <div className="inline-flex rounded-lg bg-slate-100 p-1 text-sm">
        {(
          [
            ['open', 'Pendientes'],
            ['all', 'Todas'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={`rounded-md px-3 py-1 ${filter === k ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 && <Card>No hay alertas pendientes.</Card>}

      {shown.map((a) => (
        <Card key={a.id} className={a.resolved ? 'opacity-60' : ''}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <LevelBadge level={a.level} />
              <h2 className="font-semibold text-slate-900">{a.title}</h2>
            </div>
            <span className="text-xs text-slate-500">{fmtDay(a.date)}</span>
          </div>
          <p className="mt-2 text-sm text-slate-700">{a.summary}</p>
          <div className="mt-3 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-900">
            <span className="font-medium">Sugerencia: </span>
            {a.suggestion}
          </div>
          {a.people && a.people.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500">Personas relacionadas:</span>
              {a.people.map((id) => {
                const p = people.find((x) => x.id === id)
                return p ? (
                  <button
                    key={id}
                    onClick={() => goTo(`personas?p=${id}`)}
                    className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700 hover:bg-slate-200"
                  >
                    {p.name} · {p.role}
                  </button>
                ) : null
              })}
            </div>
          )}
          {a.told && (
            <p className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
              <Icon name="message" className="mt-px h-3.5 w-3.5" />
              {dino.name} le dijo a {child.name} que les contaría esto para que puedan ayudar.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => toggle(a.id)}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white hover:bg-slate-700"
            >
              {a.resolved ? 'Reabrir' : 'Ya lo atendí'}
            </button>
            <button
              onClick={() => goTo('consejos')}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
            >
              Ver consejos
            </button>
          </div>
        </Card>
      ))}

      <p className="text-xs text-slate-500">
        {dino.name} no diagnostica ni detecta todo. Si sienten que algo no está bien, confíen en su instinto y busquen apoyo
        profesional.
      </p>
    </div>
  )
}
