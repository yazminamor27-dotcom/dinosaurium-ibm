import { useEffect, useState, type ReactNode } from 'react'
import { child, dino, principles } from '../data/demo'
import { Card, Pill } from '../components/ui'
import { getStatus } from '../api/client'

function ApiStatus() {
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading')
  useEffect(() => {
    getStatus()
      .then((s) => setState(s.status === 'ok' ? 'ok' : 'error'))
      .catch(() => setState('error'))
  }, [])
  const map = {
    loading: ['bg-slate-100 text-slate-600', 'Revisando servidor…'],
    ok: ['bg-emerald-50 text-emerald-700', '● Servidor en línea'],
    error: ['bg-red-50 text-red-700', '■ Servidor sin conexión'],
  } as const
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${map[state][0]}`}>{map[state][1]}</span>
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="text-right text-slate-900">{value}</span>
    </div>
  )
}

export function Settings() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Ajustes</h1>
        <p className="text-sm text-slate-500">Perfil, rutinas, el dispositivo y la privacidad.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title={`Perfil de ${child.name}`}>
          <div className="divide-y divide-slate-100">
            <Row label="Edad" value={`${child.age} años`} />
            <Row label="Escuela" value={child.grade} />
          </div>
          <div className="mt-3 text-xs text-slate-500">Le gusta</div>
          <div className="mt-1 flex flex-wrap gap-2">
            {child.likes.map((l) => (
              <Pill key={l}>{l}</Pill>
            ))}
          </div>
          <div className="mt-3 text-xs text-slate-500">Personas importantes</div>
          <div className="mt-1 flex flex-wrap gap-2">
            {child.people.map((l) => (
              <Pill key={l}>{l}</Pill>
            ))}
          </div>
        </Card>

        <Card title={`${dino.name} (el dispositivo)`}>
          <div className="divide-y divide-slate-100">
            <Row label="Batería" value={`${dino.battery} %`} />
            <Row label="Última conexión" value={dino.lastSeen} />
            <Row label="Modo dormir" value={dino.bedtime} />
            <Row label="Servidor" value={<ApiStatus />} />
          </div>
        </Card>

        <Card title="Rutinas">
          <ul className="space-y-2 text-sm text-slate-700">
            <li>☀️ 7:15 · Buenos días y recordatorio de desayunar</li>
            <li>🪥 20:30 · Lavarse los dientes</li>
            <li>📖 20:45 · Cuento para dormir</li>
            <li>🌙 21:00 · Pregunta "¿qué fue lo mejor de hoy?"</li>
          </ul>
        </Card>

        <Card title="Tutores">
          <div className="divide-y divide-slate-100">
            <Row label="Mamá" value="Recibe todas las alertas" />
            <Row label="Papá" value="Recibe todas las alertas" />
            <Row label="Abuela Lupe" value="Solo alertas urgentes" />
          </div>
        </Card>
      </div>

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
