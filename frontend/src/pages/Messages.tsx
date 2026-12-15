import { useState } from 'react'
import { useSettings } from '../data/settings'
import { Button, Card, Icon, PageHeader } from '../components/ui'
import { toast } from '../data/toast'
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
    toast(kind === 'pregunta' ? `${dino.name} respondió tu pregunta` : 'Mensaje enviado')
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Mensajes">
        Déjenle un recado a {child.name}, denle contexto a {dino.name} o pregúntenle cómo va todo.
      </PageHeader>

      <Card>
        <div role="radiogroup" aria-label="Tipo de mensaje" className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(KINDS) as Kind[]).map((k) => (
            <button
              key={k}
              role="radio"
              aria-checked={kind === k}
              onClick={() => setKind(k)}
              className={`flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm ring-1 transition-colors sm:flex-col sm:items-start sm:gap-1 ${
                kind === k ? 'bg-brand-50 font-bold text-brand-900 ring-2 ring-brand-500' : 'font-semibold text-ink-700 ring-ink-200 hover:bg-ink-50'
              }`}
            >
              <Icon name={KINDS[k].icon} className="h-5 w-5 text-brand-600" />
              <span>{KINDS[k].label}</span>
            </button>
          ))}
        </div>
        <label htmlFor="msg" className="mt-4 block text-sm font-bold text-ink-900">
          {KINDS[kind].label}
        </label>
        <p id="msg-help" className="text-sm text-ink-500">
          {KINDS[kind].help}
        </p>
        <textarea
          id="msg"
          aria-describedby="msg-help"
          onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && send()}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={KINDS[kind].placeholder}
          rows={3}
          className="mt-2 w-full rounded-xl border border-ink-300 p-3 text-base focus:border-brand-500 sm:text-sm"
        />
        <div className="mt-2 grid sm:flex sm:justify-end">
          <Button onClick={send} disabled={!text.trim()}>
            Enviar
          </Button>
        </div>
      </Card>

      <Card title="Historial">
        <ul className="space-y-4">
          {items.map((m) => (
            <li key={m.id}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 rounded-lg bg-brand-50 p-1.5 text-brand-600">
                  <Icon name={KINDS[m.kind].icon} className="h-4 w-4" />
                </span>
                <div className="flex-1">
                  <div className="text-xs text-ink-500">
                    {KINDS[m.kind].label}, {m.when}
                  </div>
                  <p className="text-[15px] text-ink-800">{m.text}</p>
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
