import { useState } from 'react'
import { days, moodLabel } from '../data/demo'
import { Card, Pill } from '../components/ui'
import { ScoreChart } from '../components/ScoreChart'

export function Trends() {
  const [range, setRange] = useState<7 | 14>(14)
  const data = days.slice(-range)
  const topicCount = new Map<string, number>()
  data.forEach((d) => d.topics.forEach((t) => topicCount.set(t, (topicCount.get(t) ?? 0) + 1)))
  const topics = [...topicCount.entries()].sort((a, b) => b[1] - a[1])
  const minutes = data.reduce((s, d) => s + d.talkMinutes, 0)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Tendencias</h1>
          <p className="text-sm text-slate-500">Los cambios que pasan poco a poco. Pase el cursor o toque un día para ver el detalle.</p>
        </div>
        <div className="inline-flex rounded-lg bg-slate-100 p-1 text-sm">
          {([7, 14] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`rounded-md px-3 py-1 ${range === r ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}
            >
              {r} días
            </button>
          ))}
        </div>
      </div>

      <Card title="Ánimo">
        <ScoreChart
          label="Ánimo"
          format={moodLabel}
          points={data.map((d) => ({ date: d.date, value: d.mood, note: d.summary }))}
        />
      </Card>

      <Card title="Sueño (según lo que cuenta)">
        <ScoreChart label="Sueño" format={moodLabel} points={data.map((d) => ({ date: d.date, value: d.sleep }))} />
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Temas más mencionados">
          <ul className="space-y-2">
            {topics.map(([t, n]) => (
              <li key={t} className="flex items-center gap-3 text-sm">
                <span className="w-20 text-slate-700">{t}</span>
                <div className="h-2 flex-1 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${(n / data.length) * 100}%` }} />
                </div>
                <span className="w-14 text-right text-slate-500">{n} días</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Tiempo con Dino">
          <div className="text-3xl font-semibold text-slate-900">{minutes} min</div>
          <p className="text-sm text-slate-500">en {data.length} días · {Math.round(minutes / data.length)} min al día en promedio</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill>Sin grabaciones de voz</Pill>
            <Pill>Solo resúmenes</Pill>
          </div>
        </Card>
      </div>
    </div>
  )
}
