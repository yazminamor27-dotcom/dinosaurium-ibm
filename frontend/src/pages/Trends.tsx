import { useState } from 'react'
import { days, moodLabel } from '../data/demo'
import { Card, PageHeader, Pill, Segmented } from '../components/ui'
import { ScoreChart } from '../components/ScoreChart'

export function Trends() {
  const [range, setRange] = useState<7 | 14>(14)
  const data = days.slice(-range)
  const topicCount = new Map<string, number>()
  data.forEach((d) => d.topics.forEach((t) => topicCount.set(t, (topicCount.get(t) ?? 0) + 1)))
  const topics = [...topicCount.entries()].sort((a, b) => b[1] - a[1])
  const minutes = data.reduce((s, d) => s + d.talkMinutes, 0)

  return (
    <div className="space-y-5">
      <PageHeader
        title="Tendencias"
        actions={
          <Segmented
            label="Periodo"
            value={range}
            onChange={setRange}
            options={[
              { value: 7, label: '7 días' },
              { value: 14, label: '14 días' },
            ]}
          />
        }
      >
        Los cambios que pasan poco a poco. Toquen un día de la gráfica para ver el detalle.
      </PageHeader>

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
                <span className="w-20 text-ink-700">{t}</span>
                <div className="h-2 flex-1 rounded-full bg-ink-100">
                  <div className="h-2 rounded-full bg-brand-600" style={{ width: `${(n / data.length) * 100}%` }} />
                </div>
                <span className="w-14 text-right text-ink-500">{n} días</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Tiempo platicando">
          <div className="text-3xl font-semibold text-ink-900">{minutes} min</div>
          <p className="text-sm text-ink-500">
            en {data.length} días, unos {Math.round(minutes / data.length)} minutos al día
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Pill>Sin grabaciones de voz</Pill>
            <Pill>Solo resúmenes</Pill>
          </div>
        </Card>
      </div>
    </div>
  )
}
