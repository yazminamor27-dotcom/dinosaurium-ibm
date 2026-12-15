import { useState, type ReactNode } from 'react'
import { FEELINGS, people as initial, RELATIONS, type Feeling, type Person, type Relation } from '../data/demo'
import { Button, Card, Icon, PageHeader } from '../components/ui'
import { toast } from '../data/toast'
import type { IconName } from '../icons'
import { useSettings } from '../data/settings'

function FeelingBadge({ feeling }: { feeling: Feeling }) {
  const f = FEELINGS[feeling]
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${f.cls}`}>
      <Icon name={f.icon} className="h-2.5 w-2.5" />
      {f.label}
    </span>
  )
}

const AVATAR: Record<Relation, string> = {
  amistad: 'bg-brand-100 text-brand-700',
  escuela: 'bg-sky-100 text-sky-700',
  familia: 'bg-rose-100 text-rose-700',
  actividades: 'bg-teal-100 text-teal-700',
  otros: 'bg-ink-200 text-ink-700',
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-xs font-semibold text-ink-500">{label}</div>
      <div className="text-[15px] text-ink-800">{children}</div>
    </div>
  )
}

function PersonCard({ p, onNote, highlight }: { p: Person; onNote: (id: string, note: string) => void; highlight: boolean }) {
  const { child, dino } = useSettings()
  const [open, setOpen] = useState(highlight)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(p.parentNote ?? '')

  return (
    <Card className={highlight ? 'ring-2 ring-brand-400' : ''}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-start gap-3 text-left">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-semibold ${AVATAR[p.relation]}`}>
          {p.name.replace('Maestra ', '').replace('Coach ', '').replace('Abuela ', '')[0]}
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-bold text-ink-900">{p.name}</div>
          <div className="text-sm text-ink-500">{p.role}</div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500">
            <FeelingBadge feeling={p.feeling} />
            <span>
              {p.mentions} {p.mentions === 1 ? 'mención' : 'menciones'} en 30 días, la última {p.lastMention}
            </span>
          </div>
        </div>
        <Icon name="chevron" className={`h-5 w-5 text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="mt-4 space-y-3 border-t border-ink-100 pt-4">
          <Field label={`Quién es (según lo que cuenta ${child.name})`}>{p.description}</Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Cómo se conocieron">{p.howMet}</Field>
            <Field label="Dónde se ven">{p.where}</Field>
            <Field label="La menciona desde">{p.since}</Field>
          </div>
          {editing ? (
            <div>
              <label htmlFor={`note-${p.id}`} className="text-xs font-semibold text-ink-500">
                Nota de los papás (solo la ven ustedes y {dino.name} la usa como contexto)
              </label>
              <textarea
                id={`note-${p.id}`}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                className="mt-1 w-full rounded-xl border border-ink-300 p-2.5 text-base focus:border-brand-500 sm:text-sm"
              />
              <div className="mt-2 grid grid-cols-2 gap-2 sm:flex">
                <Button
                  onClick={() => {
                    onNote(p.id, note.trim())
                    setEditing(false)
                    toast('Nota guardada')
                  }}
                >
                  Guardar nota
                </Button>
                <Button variant="secondary" onClick={() => setEditing(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-ink-50 p-3">
              <div className="text-sm text-ink-700">
                <span className="font-medium">Nota de los papás: </span>
                {p.parentNote || <span className="text-ink-400">sin nota</span>}
              </div>
              <Button variant="ghost" icon={p.parentNote ? 'edit' : 'plus'} onClick={() => setEditing(true)}>
                {p.parentNote ? 'Editar nota' : 'Agregar nota'}
              </Button>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

const EMPTY = { name: '', role: '', relation: 'escuela' as Relation, description: '' }

export function People() {
  const { child, dino } = useSettings()
  const [items, setItems] = useState<Person[]>(initial)
  const [filter, setFilter] = useState<Relation | 'all' | 'watch'>('all')
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const highlight = new URLSearchParams(window.location.hash.split('?')[1]).get('p')

  const shown = items
    .filter((p) => (filter === 'all' ? true : filter === 'watch' ? p.feeling === 'watch' : p.relation === filter))
    .filter((p) => (p.name + p.role + p.description).toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Number(b.feeling === 'watch') - Number(a.feeling === 'watch') || b.mentions - a.mentions)

  const watchCount = items.filter((p) => p.feeling === 'watch').length

  const saveNote = (id: string, note: string) => setItems((xs) => xs.map((p) => (p.id === id ? { ...p, parentNote: note } : p)))

  const add = () => {
    if (!form.name.trim()) return
    setItems((xs) => [
      {
        id: `p${Date.now()}`,
        name: form.name.trim(),
        role: form.role.trim() || RELATIONS[form.relation].label,
        relation: form.relation,
        description: form.description.trim() || 'Agregada por los papás.',
        howMet: '—',
        where: '—',
        since: 'agregada hoy',
        lastMention: 'aún no la menciona',
        mentions: 0,
        feeling: 'neutral',
        addedByParent: true,
      },
      ...xs,
    ])
    toast(`${form.name.trim()} agregada a Personas`)
    setForm(EMPTY)
    setAdding(false)
  }

  const chip = (id: typeof filter, label: string, icon?: IconName) => (
    <button
      key={id}
      onClick={() => setFilter(id)}
      aria-pressed={filter === id}
      className={`min-h-9 shrink-0 snap-start rounded-full px-3.5 text-sm font-semibold ring-1 ${
        filter === id ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink-600 ring-ink-200 hover:bg-ink-50'
      }`}
    >
      <span className="inline-flex items-center gap-1.5">
        {icon && <Icon name={icon} className="h-3.5 w-3.5" />}
        {label}
      </span>
    </button>
  )

  return (
    <div className="space-y-5">
      <PageHeader
        title="Personas"
        actions={
          <Button icon={adding ? 'close' : 'plus'} variant={adding ? 'secondary' : 'primary'} onClick={() => setAdding(!adding)}>
            {adding ? 'Cerrar' : 'Agregar persona'}
          </Button>
        }
      >
        Las personas que {child.name} le ha mencionado a {dino.name}: quiénes son, cómo se conocieron y cómo se siente con ellas.
      </PageHeader>

      {adding && (
        <Card title={`Agregar persona para que ${dino.name} tenga contexto`}>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nombre (ej. Maestro Luis)"
              aria-label="Nombre"
              className="min-h-11 w-full rounded-xl border border-ink-300 px-3 text-base sm:text-sm"
            />
            <input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="Quién es (ej. maestro de inglés)"
              aria-label="Quién es"
              className="min-h-11 w-full rounded-xl border border-ink-300 px-3 text-base sm:text-sm"
            />
            <select
              value={form.relation}
              onChange={(e) => setForm({ ...form, relation: e.target.value as Relation })}
              aria-label="Tipo de relación"
              className="min-h-11 w-full rounded-xl border border-ink-300 px-3 text-base sm:text-sm"
            >
              {(Object.keys(RELATIONS) as Relation[]).map((r) => (
                <option key={r} value={r}>
                  {RELATIONS[r].label}
                </option>
              ))}
            </select>
          </div>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Algo que deba saber (ej. empieza a darle clases el lunes)"
            aria-label="Contexto"
            rows={2}
            className="mt-3 w-full rounded-xl border border-ink-300 p-3 text-base sm:text-sm"
          />
          <div className="mt-3 grid sm:flex sm:justify-end">
            <Button icon="plus" onClick={add} disabled={!form.name.trim()}>
              Agregar persona
            </Button>
          </div>
        </Card>
      )}

      {watchCount > 0 && (
        <div className="flex gap-3 rounded-2xl bg-amber-50 p-4 text-[15px] text-amber-950 ring-1 ring-amber-200">
          <Icon name="dotWarn" className="mt-1.5 h-3 w-3 text-amber-600" />
          <p>
          {watchCount} {watchCount === 1 ? 'persona está' : 'personas están'} relacionadas con momentos difíciles para{' '}
          {child.name}. Revisen las alertas antes de sacar conclusiones: es lo que siente, no un juicio sobre esas personas.
          </p>
        </div>
      )}

      <div className="space-y-3">
        <div className="relative sm:max-w-xs">
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre o descripción"
            aria-label="Buscar personas"
            className="min-h-11 w-full rounded-xl border border-ink-300 bg-white pl-9 pr-3 text-base sm:min-h-10 sm:text-sm"
          />
        </div>
        {/* En celular los filtros se deslizan en una sola fila */}
        <div className="scrollbar-none -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {chip('all', `Todas (${items.length})`)}
          {chip('watch', 'A observar', 'dotWarn')}
          {(Object.keys(RELATIONS) as Relation[]).map((r) => chip(r, RELATIONS[r].label, RELATIONS[r].icon))}
        </div>
      </div>

      <div className="space-y-3">
        {shown.map((p) => (
          <PersonCard key={p.id} p={p} onNote={saveNote} highlight={p.id === highlight} />
        ))}
        {shown.length === 0 && (
          <Card>
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-ink-700">Nadie coincide con esa búsqueda o filtro.</p>
              <Button
                variant="secondary"
                onClick={() => {
                  setFilter('all')
                  setQuery('')
                }}
              >
                Ver a todas las personas
              </Button>
            </div>
          </Card>
        )}
      </div>

      <p className="max-w-prose text-sm text-ink-500">
        {dino.name} guarda solo lo que {child.name} comparte, sin apellidos ni direcciones, y nunca le pregunta por datos
        personales de otras personas. Pueden borrar a cualquier persona desde Ajustes, en Privacidad.
      </p>
    </div>
  )
}
