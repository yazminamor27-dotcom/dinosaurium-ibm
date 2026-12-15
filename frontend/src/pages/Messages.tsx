import { useState } from 'react'
import { useSettings } from '../data/settings'
import { Card, Icon } from '../components/ui'
import type { IconName } from '../icons'

type Kind = 'recado' | 'contexto' | 'pregunta'

interface Msg {
  id: number
  kind: Kind
  text: string
  reply?: string
  when: string
}

const makeKinds = (child: { name: string }, dino: { name: string }): Record<Kind, { label: string; help: string; placeholder: string; icon: IconName }> => ({
  recado: {
    label: 'Recado para ' + child.name,
    help: `${dino.name} se lo dirá a ${child.name} la próxima vez que platiquen.`,
    placeholder: '¡Mucha suerte en tu carrera de natación! Te quiero.',
    icon: 'mail',
  },
  contexto: {
    label: 'Contexto para ' + dino.name,
    help: `Información para que ${dino.name} entienda mejor a ${child.name}. ${child.name} no la verá.`,
    placeholder: 'Esta semana la abuela se mudó con nosotros. Pregúntale cómo se siente.',
    icon: 'compass',
  },
  pregunta: {
    label: 'Pregunta a ' + dino.name,
    help: `${dino.name} responde con base en los resúmenes, sin revelar conversaciones textuales.`,
    placeholder: '¿Cómo la ves con lo del recreo?',
    icon: 'question',
  },
})

const DEMO_REPLY =
  'En los últimos días Sofía se ha sentido más tranquila. Contó que la maestra cambió los equipos y que Valeria la ha acompañado en el recreo. Todavía menciona a veces que le da pena usar sus lentes. Podría ayudar decirle algo positivo sobre cómo se ve con ellos.'

const initial: Msg[] = [
  { id: 1, kind: 'contexto', text: 'Sofía está practicando las tablas del 6 y 7 para un examen.', when: 'hace 3 días' },
  { id: 2, kind: 'recado', text: '¡Estoy muy orgullosa de ti por nadar sin flotadores! — Mamá', when: 'hace 12 días' },
]

export function Messages() {
  const { child, dino } = useSettings()
  const KINDS = makeKinds(child, dino)
  const [kind, setKind] = useState<Kind>('recado')
  const [text, setText] = useState('')
  const [items, setItems] = useState<Msg[]>(initial)

  const send = () => {
    if (!text.trim()) return
    const msg: Msg = {
      id: Date.now(),
      kind,
      text: text.trim(),
      when: 'ahora',
      reply: kind === 'pregunta' ? DEMO_REPLY : undefined,
    }
    setItems((xs) => [msg, ...xs])
    setText('')
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Mensajes</h1>
        <p className="text-sm text-slate-500">Guíen a {dino.name}, déjenle recados a {child.name} o pregunten cómo la ven.</p>
      </div>

      <Card>
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(KINDS) as Kind[]).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`rounded-xl p-3 text-left text-sm ring-1 ${
                kind === k ? 'bg-indigo-50 ring-indigo-400 text-indigo-900' : 'ring-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon name={KINDS[k].icon} className="mb-1 h-5 w-5 text-indigo-600" />
              <div className="font-medium">{KINDS[k].label}</div>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">{KINDS[kind].help}</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={KINDS[kind].placeholder}
          rows={3}
          className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <div className="mt-2 flex justify-end">
          <button
            onClick={send}
            disabled={!text.trim()}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            Enviar
          </button>
        </div>
      </Card>

      <Card title="Historial">
        <ul className="space-y-4">
          {items.map((m) => (
            <li key={m.id}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 rounded-lg bg-indigo-50 p-1.5 text-indigo-600">
                  <Icon name={KINDS[m.kind].icon} className="h-4 w-4" />
                </span>
                <div className="flex-1">
                  <div className="text-xs text-slate-500">
                    {KINDS[m.kind].label} · {m.when}
                  </div>
                  <div className="text-sm text-slate-800">{m.text}</div>
                  {m.reply && (
                    <div className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                      <span className="font-medium">
                        <Icon name="dino" className="mr-1 h-4 w-4 align-[-3px]" />
                        {dino.name}:{' '}
                      </span>
                      {m.reply}
                      <div className="mt-1 text-xs text-emerald-700">Respuesta de ejemplo del prototipo.</div>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
