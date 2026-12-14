import { useEffect, useState } from 'react'
import { getStatus, type StatusResponse } from './api/client'

function formatUptime(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return `${h}h ${m}m ${s}s`
}

export default function App() {
  const [data, setData] = useState<StatusResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    try {
      setData(await getStatus())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    }
  }

  useEffect(() => {
    load()
    const id = setInterval(load, 5000)
    return () => clearInterval(id)
  }, [])

  const online = data?.status === 'ok' && !error

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <section className="w-full max-w-md rounded-2xl bg-white shadow p-6 space-y-4">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-slate-900">Dinosaurium IBM</h1>
          <span
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              online ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
            }`}
          >
            {online ? 'API en línea' : 'API sin conexión'}
          </span>
        </header>

        {error && <p className="text-sm text-red-600">No se pudo conectar: {error}</p>}

        {data && (
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-slate-500">Servicio</dt>
            <dd className="text-slate-900">{data.app}</dd>
            <dt className="text-slate-500">Versión</dt>
            <dd className="text-slate-900">{data.version}</dd>
            <dt className="text-slate-500">Entorno</dt>
            <dd className="text-slate-900">{data.environment}</dd>
            <dt className="text-slate-500">Tiempo activo</dt>
            <dd className="text-slate-900">{formatUptime(data.uptime_seconds)}</dd>
          </dl>
        )}

        <button
          onClick={load}
          className="w-full rounded-lg bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          Actualizar
        </button>
      </section>
    </main>
  )
}
