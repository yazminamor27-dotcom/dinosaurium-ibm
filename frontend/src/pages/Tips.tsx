import { alerts, tips } from '../data/demo'
import { Card, Icon, LevelBadge, PageHeader, Pill } from '../components/ui'

export function Tips() {
  const related = tips.filter((t) => t.related && alerts.some((a) => a.id === t.related && !a.resolved))
  const rest = tips.filter((t) => !related.includes(t))

  return (
    <div className="space-y-4">
      <PageHeader title="Consejos">Ideas prácticas según lo que está viviendo su hija o hijo.</PageHeader>

      {related.length > 0 && (
        <>
          <h2 className="pt-2 text-lg font-bold text-ink-900">Para lo que está pasando ahora</h2>
          {related.map((t) => {
            const a = alerts.find((x) => x.id === t.related)!
            return (
              <Card key={t.id}>
                <div className="flex flex-wrap items-center gap-2">
                  <LevelBadge level={a.level} />
                  <span className="text-xs text-ink-500">Relacionado con: {a.title}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-ink-900">{t.title}</h3>
                <p className="mt-1 text-sm text-ink-700">{t.body}</p>
              </Card>
            )
          })}
        </>
      )}

      <h2 className="pt-2 text-lg font-bold text-ink-900">Para todos los días</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {rest.map((t) => (
          <Card key={t.id}>
            <Pill>{t.category}</Pill>
            <h3 className="mt-2 text-base font-bold text-ink-900">{t.title}</h3>
            <p className="mt-1 text-sm text-ink-700">{t.body}</p>
          </Card>
        ))}
      </div>

      <section className="rounded-2xl bg-red-50 p-4 ring-1 ring-red-200 sm:p-5">
        <h2 className="text-lg font-bold text-red-900">¿Hay una emergencia?</h2>
        <p className="mt-1 max-w-prose text-[15px] text-red-900">
          Si su hija o hijo está en peligro o habla de hacerse daño, llamen al <strong>911</strong> o acudan a un servicio de
          urgencias. No esperen a una alerta de Dino.
        </p>
        <a
          href="tel:911"
          className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-red-700 px-4 font-bold text-white hover:bg-red-800"
        >
          <Icon name="phone" className="h-5 w-5" />
          Llamar al 911
        </a>
      </section>
    </div>
  )
}
