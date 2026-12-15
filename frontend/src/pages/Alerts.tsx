import { useState } from 'react'
import { alerts as initial, people } from '../data/demo'
import { useSettings } from '../data/settings'
import { toast } from '../data/toast'
import { Button, Card, Icon, LevelBadge, PageHeader, Segmented, fmtDay } from '../components/ui'

export function Alerts({ goTo }: { goTo: (tab: string) => void }) {
  const { child, dino } = useSettings()
  const [items, setItems] = useState(initial)
  const [filter, setFilter] = useState<'open' | 'all'>('open')
  const pending = items.filter((a) => !a.resolved).length
  const shown = items.filter((a) => filter === 'all' || !a.resolved)

  const setResolved = (id: string, resolved: boolean) =>
    setItems((xs) => xs.map((a) => (a.id === id ? { ...a, resolved } : a)))

  const resolve = (id: string) => {
    setResolved(id, true)
    toast('Alerta marcada como atendida', { label: 'Deshacer', run: () => setResolved(id, false) })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Alertas"
        actions={
          <Segmented
            label="Mostrar alertas"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'open', label: `Pendientes (${pending})` },
              { value: 'all', label: `Todas (${items.length})` },
            ]}
          />
        }
      >
        {dino.name} avisa solo cuando nota algo que merece su atención. Las urgentes también llegan a su celular al momento.
      </PageHeader>

      <dl className="grid gap-2 text-sm sm:grid-cols-3">
        {(
          [
            ['green', 'Logros y cosas buenas'],
            ['yellow', 'Un tema para observar'],
            ['red', 'Requiere actuar ya'],
          ] as const
        ).map(([l, text]) => (
          <div key={l} className="flex items-center gap-2">
            <dt>
              <LevelBadge level={l} />
            </dt>
            <dd className="text-ink-600">{text}</dd>
          </div>
        ))}
      </dl>

      {shown.length === 0 && (
        <Card>
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ink-700">No hay alertas pendientes. Pueden ver las anteriores en Todas.</p>
            <Button variant="secondary" onClick={() => setFilter('all')}>
              Ver todas
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-4">
        {shown.map((a) => (
          <article
            key={a.id}
            className={`rounded-2xl bg-white p-4 ring-1 ring-ink-200 sm:p-5 ${
              a.resolved ? 'opacity-70' : a.level === 'red' ? 'border-l-4 border-red-500' : a.level === 'yellow' ? 'border-l-4 border-amber-400' : ''
            }`}
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <LevelBadge level={a.level} />
              <time className="inline-block text-xs font-semibold text-ink-500 first-letter:uppercase">{fmtDay(a.date)}</time>
              {a.resolved && <span className="text-xs font-semibold text-emerald-700">Atendida</span>}
            </div>
            <h2 className="mt-2 text-lg font-bold text-ink-900">{a.title}</h2>
            <p className="mt-1 max-w-prose text-[15px] leading-relaxed text-ink-700">{a.summary}</p>

            <div className="mt-3 flex gap-3 rounded-xl bg-brand-50 p-3 text-[15px] text-brand-900">
              <Icon name="bulb" className="mt-0.5 h-5 w-5 text-brand-600" />
              <p>
                <strong className="font-bold">Qué pueden hacer: </strong>
                {a.suggestion}
              </p>
            </div>

            {a.people && a.people.length > 0 && (
              <div className="mt-3">
                <h3 className="text-xs font-semibold text-ink-500">Personas relacionadas</h3>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {a.people.map((id) => {
                    const p = people.find((x) => x.id === id)
                    return p ? (
                      <button
                        key={id}
                        onClick={() => goTo(`personas?p=${id}`)}
                        className="min-h-9 rounded-full bg-ink-100 px-3 text-sm font-medium text-ink-700 hover:bg-ink-200"
                      >
                        {p.name}, {p.role.toLowerCase()}
                      </button>
                    ) : null
                  })}
                </div>
              </div>
            )}

            {a.told && (
              <p className="mt-3 flex items-start gap-1.5 text-sm text-ink-500">
                <Icon name="message" className="mt-0.5 h-4 w-4" />
                {dino.name} le dijo a {child.name} que les contaría esto para que puedan ayudar.
              </p>
            )}

            <div className="mt-4 grid gap-2 sm:flex">
              {a.resolved ? (
                <Button variant="secondary" onClick={() => setResolved(a.id, false)}>
                  Reabrir
                </Button>
              ) : (
                <Button icon="check" onClick={() => resolve(a.id)}>
                  Ya lo atendí
                </Button>
              )}
              <Button variant="ghost" icon="bulb" onClick={() => goTo('consejos')}>
                Ver consejos
              </Button>
            </div>
          </article>
        ))}
      </div>

      <p className="max-w-prose text-sm text-ink-500">
        {dino.name} no diagnostica ni detecta todo. Si sienten que algo no está bien, confíen en su instinto y busquen apoyo
        profesional.
      </p>
    </div>
  )
}
