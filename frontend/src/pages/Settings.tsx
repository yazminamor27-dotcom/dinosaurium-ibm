import { useEffect, useState, type ReactNode } from 'react'
import { principles } from '../data/demo'
import { resetSettings, updateSettings, useSettings, type Guardian, type Routine } from '../data/settings'
import { Card, Icon, Pill } from '../components/ui'
import { ROUTINE_ICONS, type IconName } from '../icons'
import { getStatus } from '../api/client'

const base = 'rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm focus:border-indigo-500 focus:outline-none'
const input = `${base} w-full`

function ApiStatus() {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  useEffect(() => {
    getStatus()
      .then((s) => setState(s.status === 'ok' ? 'ok' : 'error'))
      .catch(() => setState('error'))
  }, [])
  const map = {
    loading: ['bg-slate-100 text-slate-600', 'Revisando servidor…'],
    ok: ['bg-emerald-50 text-emerald-700', 'Servidor en línea'],
    error: ['bg-red-50 text-red-700', 'Servidor sin conexión'],
  } as const
  const dot: IconName | null = state === 'ok' ? 'dotGood' : state === 'error' ? 'dotUrgent' : null
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${map[state][0]}`}>
      {dot && <Icon name={dot} className="h-2.5 w-2.5" />}
      {map[state][1]}
    </span>
  )
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right text-slate-900">{value}</span>
    </div>
  )
}

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-slate-500">{label}</span>
      {children}
    </label>
  )
}

// Tarjeta con modo lectura / edición
function EditableCard({
  title,
  view,
  edit,
  onSave,
  onCancel,
}: {
  title: string
  view: ReactNode
  edit: ReactNode
  onSave: () => boolean | void
  onCancel: () => void
}) {
  const [editing, setEditing] = useState(false)
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-500">{title}</h2>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline"
          >
            <Icon name="edit" className="h-4 w-4" />
            Editar
          </button>
        )}
      </div>
      {editing ? (
        <div className="space-y-3">
          {edit}
          <div className="flex justify-end gap-2 pt-1">
            <button
              onClick={() => {
                onCancel()
                setEditing(false)
              }}
              className="rounded-lg px-3 py-1.5 text-sm text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              onClick={() => {
                if (onSave() !== false) setEditing(false)
              }}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Guardar
            </button>
          </div>
        </div>
      ) : (
        view
      )}
    </Card>
  )
}

function ProfileCard() {
  const { child } = useSettings()
  const [d, setD] = useState({ ...child, likes: child.likes.join(', ') })
  const reset = () => setD({ ...child, likes: child.likes.join(', ') })
  return (
    <EditableCard
      title={`Perfil de ${child.name}`}
      onCancel={reset}
      onSave={() => {
        if (!d.name.trim()) return false
        updateSettings({
          child: {
            name: d.name.trim(),
            age: Math.max(1, Math.min(18, Number(d.age) || child.age)),
            grade: d.grade.trim(),
            likes: d.likes.split(',').map((x) => x.trim()).filter(Boolean),
          },
        })
      }}
      view={
        <>
          <div className="divide-y divide-slate-100">
            <Row label="Nombre" value={child.name} />
            <Row label="Edad" value={`${child.age} años`} />
            <Row label="Escuela" value={child.grade || '—'} />
          </div>
          <div className="mt-3 text-xs text-slate-500">Le gusta</div>
          <div className="mt-1 flex flex-wrap gap-2">
            {child.likes.map((l) => (
              <Pill key={l}>{l}</Pill>
            ))}
          </div>
          <a href="#personas" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline">
            Ver las personas importantes para {child.name} <Icon name="arrow" className="h-4 w-4" />
          </a>
        </>
      }
      edit={
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Labeled label="Nombre">
                <input className={input} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} />
              </Labeled>
            </div>
            <Labeled label="Edad">
              <input
                className={input}
                type="number"
                min={1}
                max={18}
                value={d.age}
                onChange={(e) => setD({ ...d, age: Number(e.target.value) })}
              />
            </Labeled>
          </div>
          <Labeled label="Escuela / grado">
            <input className={input} value={d.grade} onChange={(e) => setD({ ...d, grade: e.target.value })} />
          </Labeled>
          <Labeled label="Le gusta (separado por comas)">
            <input className={input} value={d.likes} onChange={(e) => setD({ ...d, likes: e.target.value })} />
          </Labeled>
        </>
      }
    />
  )
}

function DinoCard() {
  const { dino } = useSettings()
  const [d, setD] = useState(dino)
  return (
    <EditableCard
      title={`${dino.name} (el dispositivo)`}
      onCancel={() => setD(dino)}
      onSave={() => {
        if (!d.name.trim()) return false
        updateSettings({ dino: { ...dino, name: d.name.trim(), sleepFrom: d.sleepFrom, sleepTo: d.sleepTo } })
      }}
      view={
        <div className="divide-y divide-slate-100">
          <Row label="Nombre" value={dino.name} />
          <Row label="Modo dormir (no habla)" value={`${dino.sleepFrom} – ${dino.sleepTo}`} />
          <Row label="Batería" value={`${dino.battery} %`} />
          <Row label="Última conexión" value={dino.lastSeen} />
          <Row label="Servidor" value={<ApiStatus />} />
        </div>
      }
      edit={
        <>
          <Labeled label="Nombre del dino">
            <input className={input} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} />
          </Labeled>
          <div className="grid grid-cols-2 gap-3">
            <Labeled label="Modo dormir desde">
              <input className={input} type="time" value={d.sleepFrom} onChange={(e) => setD({ ...d, sleepFrom: e.target.value })} />
            </Labeled>
            <Labeled label="hasta">
              <input className={input} type="time" value={d.sleepTo} onChange={(e) => setD({ ...d, sleepTo: e.target.value })} />
            </Labeled>
          </div>
          <p className="text-xs text-slate-500">La batería y la última conexión las reporta el dispositivo.</p>
        </>
      }
    />
  )
}

function RoutinesCard() {
  const { routines } = useSettings()
  const [list, setList] = useState<Routine[]>(routines)
  const set = (id: string, patch: Partial<Routine>) => setList((xs) => xs.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  const sorted = [...routines].sort((a, b) => a.time.localeCompare(b.time))
  return (
    <EditableCard
      title="Rutinas"
      onCancel={() => setList(routines)}
      onSave={() => {
        const clean = list.filter((r) => r.text.trim() && r.time).map((r) => ({ ...r, text: r.text.trim() }))
        updateSettings({ routines: clean })
        setList(clean)
      }}
      view={
        sorted.length ? (
          <ul className="space-y-2 text-sm text-slate-700">
            {sorted.map((r) => (
              <li key={r.id} className="flex items-center gap-2">
                <Icon name={r.icon} className="h-4 w-4 text-indigo-500" />
                <span className="tabular-nums">{r.time}</span> · {r.text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">Sin rutinas.</p>
        )
      }
      edit={
        <>
          {list.map((r) => (
            <div key={r.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2 border-b border-slate-100 pb-3">
              <div className="relative">
                <Icon name={r.icon} className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500" />
                <select
                  className={`${base} w-full pl-7 pr-1`}
                  value={r.icon}
                  aria-label="Ícono"
                  onChange={(e) => set(r.id, { icon: e.target.value as IconName })}
                >
                  {ROUTINE_ICONS.map((o) => (
                    <option key={o.name} value={o.name}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                className={`${base} w-full px-1.5`}
                type="time"
                value={r.time}
                aria-label="Hora"
                onChange={(e) => set(r.id, { time: e.target.value })}
              />
              <button
                onClick={() => setList((xs) => xs.filter((x) => x.id !== r.id))}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                aria-label="Quitar rutina"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
              <input
                className={`${input} col-span-3`}
                value={r.text}
                placeholder="Qué hace Dino a esa hora"
                aria-label="Qué hace Dino"
                onChange={(e) => set(r.id, { text: e.target.value })}
              />
            </div>
          ))}
          <button
            onClick={() => setList((xs) => [...xs, { id: `r${Date.now()}`, time: '18:00', icon: 'alarm', text: '' }])}
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            + Agregar rutina
          </button>
        </>
      }
    />
  )
}

function GuardiansCard() {
  const { guardians } = useSettings()
  const [list, setList] = useState<Guardian[]>(guardians)
  const set = (id: string, patch: Partial<Guardian>) => setList((xs) => xs.map((g) => (g.id === id ? { ...g, ...patch } : g)))
  const label = (a: Guardian['alerts']) => (a === 'all' ? 'Recibe todas las alertas' : 'Solo alertas urgentes')
  return (
    <EditableCard
      title="Tutores"
      onCancel={() => setList(guardians)}
      onSave={() => {
        const clean = list.filter((g) => g.name.trim()).map((g) => ({ ...g, name: g.name.trim() }))
        if (!clean.length) return false
        updateSettings({ guardians: clean })
        setList(clean)
      }}
      view={
        <div className="divide-y divide-slate-100">
          {guardians.map((g) => (
            <Row key={g.id} label={g.name} value={label(g.alerts)} />
          ))}
        </div>
      }
      edit={
        <>
          {list.map((g) => (
            <div key={g.id} className="grid grid-cols-[minmax(0,1fr)_10rem_auto] items-center gap-2">
              <input className={input} value={g.name} aria-label="Nombre" onChange={(e) => set(g.id, { name: e.target.value })} />
              <select
                className={input}
                value={g.alerts}
                aria-label="Alertas"
                onChange={(e) => set(g.id, { alerts: e.target.value as Guardian['alerts'] })}
              >
                <option value="all">Todas las alertas</option>
                <option value="urgent">Solo urgentes</option>
              </select>
              <button
                onClick={() => setList((xs) => xs.filter((x) => x.id !== g.id))}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                aria-label="Quitar tutor"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
          ))}
          <button
            onClick={() => setList((xs) => [...xs, { id: `g${Date.now()}`, name: '', alerts: 'urgent' }])}
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            + Agregar tutor
          </button>
          <p className="text-xs text-slate-500">Debe haber al menos un tutor.</p>
        </>
      }
    />
  )
}

export function Settings() {
  const [resetKey, setResetKey] = useState(0)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Ajustes</h1>
          <p className="text-sm text-slate-500">Perfil, rutinas, el dispositivo y la privacidad. Toquen Editar para cambiar los datos.</p>
        </div>
        <button
          onClick={() => {
            resetSettings()
            setResetKey((k) => k + 1)
          }}
          className="rounded-lg px-3 py-1.5 text-sm text-slate-600 ring-1 ring-slate-300 hover:bg-white"
        >
          Restablecer datos de ejemplo
        </button>
      </div>

      <div key={resetKey} className="grid gap-4 sm:grid-cols-2">
        <ProfileCard />
        <DinoCard />
        <RoutinesCard />
        <GuardiansCard />
      </div>

      <p className="text-xs text-slate-500">
        En el prototipo los cambios se guardan solo en este navegador. Los resúmenes y alertas de ejemplo no cambian de nombre.
      </p>

      <Card title="Privacidad: las reglas de Dino">
        <ul className="grid gap-3 sm:grid-cols-2">
          {principles.map((p) => (
            <li key={p.title} className="rounded-xl bg-slate-50 p-3">
              <div className="text-sm font-medium text-slate-900">{p.title}</div>
              <div className="text-sm text-slate-600">{p.body}</div>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="rounded-lg px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">
            Descargar mis datos
          </button>
          <button className="rounded-lg px-3 py-1.5 text-sm text-red-700 ring-1 ring-red-300 hover:bg-red-50">
            Borrar todos los datos
          </button>
        </div>
        <p className="mt-2 text-xs text-slate-500">Botones de ejemplo: en el prototipo no hacen nada.</p>
      </Card>
    </div>
  )
}
