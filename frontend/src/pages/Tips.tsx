import { alerts, tips } from '../data/demo'
import { Card, LevelBadge, Pill } from '../components/ui'

export function Tips() {
  const related = tips.filter((t) => t.related && alerts.some((a) => a.id === t.related && !a.resolved))
  const rest = tips.filter((t) => !related.includes(t))

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Consejos</h1>
        <p className="text-sm text-slate-500">Ideas prácticas según lo que está viviendo su hija o hijo.</p>
      </div>

      {related.length > 0 && (
        <>
          <h2 className="text-sm font-semibold text-slate-500">Para lo que está pasando ahora</h2>
          {related.map((t) => {
            const a = alerts.find((x) => x.id === t.related)!
            return (
              <Card key={t.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <LevelBadge level={a.level} />
                  <span className="text-xs text-slate-500">Relacionado con: {a.title}</span>
                </div>
                <h3 className="mt-2 font-semibold text-slate-900">{t.title}</h3>
                <p className="mt-1 text-sm text-slate-700">{t.body}</p>
              </Card>
            )
          })}
        </>
      )}

      <h2 className="text-sm font-semibold text-slate-500">Para todos los días</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {rest.map((t) => (
          <Card key={t.id}>
            <Pill>{t.category}</Pill>
            <h3 className="mt-2 font-semibold text-slate-900">{t.title}</h3>
            <p className="mt-1 text-sm text-slate-700">{t.body}</p>
          </Card>
        ))}
      </div>

      <Card className="bg-red-50 ring-red-200">
        <h3 className="font-semibold text-red-900">¿Hay una emergencia?</h3>
        <p className="mt-1 text-sm text-red-900">
          Si su hija o hijo está en peligro o habla de hacerse daño, llamen al <strong>911</strong> o acudan a un servicio de
          urgencias. No esperen a una alerta de Dino.
        </p>
      </Card>
    </div>
  )
}
