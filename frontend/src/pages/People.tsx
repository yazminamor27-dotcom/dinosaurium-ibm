import { useState, type ReactNode } from 'react'
import { FEELINGS, people as initial, RELATIONS, type Feeling, type Person, type Relation } from '../data/demo'
import { Card, Icon } from '../components/ui'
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
  amistad: 'bg-indigo-100 text-indigo-700',
  escuela: 'bg-sky-100 text-sky-700',
  familia: 'bg-rose-100 text-rose-700',
  actividades: 'bg-teal-100 text-teal-700',
  otros: 'bg-slate-200 text-slate-700',
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-sm text-slate-800">{children}</div>
    </div>
  )
}

function PersonCard({ p, onNote, highlight }: { p: Person; onNote: (id: string, note: string) => void; highlight: boolean }) {
  const { child, dino } = useSettings()
  const [open, setOpen] = useState(highlight)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(p.parentNote ?? '')

  return (
    <Card className={highlight ? 'ring-2 ring-indigo-400' : ''}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-start gap-3 text-left">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-semibold ${AVATAR[p.relation]}`}>
          {p.name.replace('Maestra ', '').replace('Coach ', '').replace('Abuela ', '')[0]}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">{p.name}</span>
            <span className="text-sm text-slate-500">· {p.role}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <FeelingBadge feeling={p.feeling} />
            <span>
              {p.mentions} {p.mentions === 1 ? 'mención' : 'menciones'} en 30 días · última {p.lastMention}
            </span>
          </div>
        </div>
        <Icon name="chevron" className={`h-5 w-5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
          <Field label={`Quién es (según lo que cuenta ${child.name})`}>{p.description}</Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Cómo se conocieron">{p.howMet}</Field>
            <Field label="Dónde se ven">{p.where}</Field>
            <Field label="La menciona desde">{p.since}</Field>
          </div>
          {editing ? (
            <div>
              <div className="text-xs text-slate-500">Nota de los papás (solo la ven ustedes y {dino.name} la usa como contexto)</div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
                className="mt-1 w-full rounded-xl border border-slate-300 p-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => {
                    onNote(p.id, note.trim())
                    setEditing(false)
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-500"
                >
                  Guardar
                </button>
                <button onClick={() => setEditing(false)} className="rounded-lg px-3 py-1.5 text-sm text-slate-600 ring-1 ring-slate-300">
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3">
              <div className="text-sm text-slate-700">
                <span className="font-medium">Nota de los papás: </span>
                {p.parentNote || <span className="text-slate-400">sin nota</span>}
              </div>
              <button onClick={() => setEditing(true)} className="text-sm font-medium text-indigo-600 hover:underline">
                {p.parentNote ? 'Editar' : 'Agregar nota'}
              </button>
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
    setForm(EMPTY)
    setAdding(false)
  }

  const chip = (id: typeof filter, label: string, icon?: IconName) => (
    <button
      key={id}
      onClick={() => setFilter(id)}
      className={`rounded-full px-3 py-1 text-sm ring-1 ${
        filter === id ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'
      }`}
    >
      <span className="inline-flex items-center gap-1.5">
        {icon && <Icon name={icon} className="h-3.5 w-3.5" />}
        {label}
      </span>
    </button>
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Personas</h1>
          <p className="text-sm text-slate-500">
            Las personas que {child.name} le ha mencionado a {dino.name}: quiénes son, cómo se conocieron y cómo se siente con
            ellas.
          </p>
        </div>
        <button
          onClick={() => setAdding(!adding)}
          className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          + Agregar persona
        </button>
      </div>

      {adding && (
        <Card title="Agregar persona (para que Dino tenga contexto)">
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nombre (ej. Maestro Luis)"
              className="rounded-lg border border-slate-300 p-2 text-sm"
            />
            <input
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="Quién es (ej. maestro de inglés)"
              className="rounded-lg border border-slate-300 p-2 text-sm"
            />
            <select
              value={form.relation}
              onChange={(e) => setForm({ ...form, relation: e.target.value as Relation })}
              className="rounded-lg border border-slate-300 p-2 text-sm"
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
            placeholder="Algo que Dino deba saber (ej. empieza a darle clases el lunes)"
            rows={2}
            className="mt-3 w-full rounded-lg border border-slate-300 p-2 text-sm"
          />
          <div className="mt-2 flex justify-end">
            <button
              onClick={add}
              disabled={!form.name.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              Guardar
            </button>
          </div>
        </Card>
      )}

      {watchCount > 0 && (
        <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <Icon name="dotWarn" className="mr-1.5 h-3 w-3 align-[-1px]" />
          {watchCount} {watchCount === 1 ? 'persona está' : 'personas están'} relacionadas con momentos difíciles para{' '}
          {child.name}. Revisen las alertas antes de sacar conclusiones: es lo que siente, no un juicio sobre esas personas.
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {chip('all', `Todas (${items.length})`)}
        {chip('watch', 'A observar', 'dotWarn')}
        {(Object.keys(RELATIONS) as Relation[]).map((r) => chip(r, RELATIONS[r].label, RELATIONS[r].icon))}
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar…"
          className="ml-auto w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm sm:w-48"
        />
      </div>

      <div className="space-y-3">
        {shown.map((p) => (
          <PersonCard key={p.id} p={p} onNote={saveNote} highlight={p.id === highlight} />
        ))}
        {shown.length === 0 && <Card>No hay personas con ese filtro.</Card>}
      </div>

      <p className="text-xs text-slate-500">
        {dino.name} guarda solo lo que {child.name} comparte, sin apellidos ni direcciones, y nunca le pregunta por datos
        personales de otras personas. Pueden borrar a cualquier persona desde Ajustes → Privacidad.
      </p>
    </div>
  )
}
