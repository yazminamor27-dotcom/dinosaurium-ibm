import { useEffect, useState } from 'react'
import { alerts } from './data/demo'
import { useSettings } from './data/settings'
import { Today } from './pages/Today'
import { Alerts } from './pages/Alerts'
import { Trends } from './pages/Trends'
import { Messages } from './pages/Messages'
import { People } from './pages/People'
import { Tips } from './pages/Tips'
import { Settings } from './pages/Settings'
import { Icon, Toaster } from './components/ui'
import type { IconName } from './icons'

// primary: aparece en la barra inferior del celular; el resto va en "Más".
const TABS: { id: string; label: string; icon: IconName; primary?: boolean }[] = [
  { id: 'hoy', label: 'Hoy', icon: 'home', primary: true },
  { id: 'alertas', label: 'Alertas', icon: 'bell', primary: true },
  { id: 'personas', label: 'Personas', icon: 'users', primary: true },
  { id: 'mensajes', label: 'Mensajes', icon: 'message', primary: true },
  { id: 'tendencias', label: 'Tendencias', icon: 'chart' },
  { id: 'consejos', label: 'Consejos', icon: 'bulb' },
  { id: 'ajustes', label: 'Ajustes', icon: 'settings' },
]

const fromHash = () => {
  const h = window.location.hash.slice(1).split('?')[0]
  return TABS.find((t) => t.id === h)?.id ?? 'hoy'
}

function DinoMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span className={`grid place-items-center rounded-xl bg-brand-600 text-white ${size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'}`}>
      <Icon name="dino" className={size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'} />
    </span>
  )
}

function DinoStatus({ compact = false }: { compact?: boolean }) {
  const { dino } = useSettings()
  const low = dino.battery < 20
  return (
    <div className={`flex items-center gap-3 text-xs text-ink-500 ${compact ? '' : 'rounded-xl bg-white p-3 ring-1 ring-ink-200'}`}>
      <span className="inline-flex items-center gap-1">
        <Icon name="online" className="h-4 w-4 text-emerald-600" />
        {!compact && 'En línea'}
      </span>
      <span className={`inline-flex items-center gap-1 ${low ? 'font-semibold text-red-700' : ''}`}>
        <Icon name="battery" className="h-4 w-4" />
        {dino.battery}%
      </span>
      {!compact && <span>hace {dino.lastSeen.replace(/^hace /, '')}</span>}
    </div>
  )
}

export default function App() {
  const { child, dino } = useSettings()
  const [tab, setTab] = useState(fromHash)
  const [moreOpen, setMoreOpen] = useState(false)

  useEffect(() => {
    const onHash = () => {
      setTab(fromHash())
      setMoreOpen(false)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const label = TABS.find((t) => t.id === tab)?.label
    document.title = `${label} · Dinosaurium`
  }, [tab])

  useEffect(() => {
    if (!moreOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMoreOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [moreOpen])

  const goTo = (t: string) => {
    window.location.hash = t
  }
  const openAlerts = alerts.filter((a) => !a.resolved).length
  const badge = (id: string) => (id === 'alertas' && openAlerts > 0 ? openAlerts : 0)
  const inMore = !TABS.find((t) => t.id === tab)?.primary

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only z-50 rounded-lg bg-white px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Saltar al contenido
      </a>

      <p className="bg-brand-800 px-4 py-1.5 text-center text-xs text-brand-100">
        Prototipo con datos de ejemplo. {child.name} y su información son ficticios.
      </p>

      {/* Barra superior: solo celular */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-ink-200 bg-ink-50/90 px-4 py-2.5 backdrop-blur md:hidden">
        <div className="flex items-center gap-2.5">
          <DinoMark size="sm" />
          <div className="leading-tight">
            <div className="font-extrabold text-ink-900">Dinosaurium</div>
            <div className="text-xs text-ink-500">
              {dino.name}, amigo de {child.name}
            </div>
          </div>
        </div>
        <DinoStatus compact />
      </header>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 pb-28 pt-5 sm:px-6 md:pb-10 md:pt-8 lg:gap-10">
        {/* Riel (tablet) y barra lateral (escritorio) */}
        <aside className="sticky top-8 hidden h-fit shrink-0 md:block md:w-20 lg:w-60">
          <div className="mb-8 flex items-center gap-3 md:justify-center lg:justify-start">
            <DinoMark />
            <div className="hidden lg:block">
              <div className="text-lg font-extrabold leading-tight text-ink-900">Dinosaurium</div>
              <div className="text-xs text-ink-500">
                {dino.name}, amigo de {child.name}
              </div>
            </div>
          </div>
          <nav aria-label="Secciones" className="space-y-1">
            {TABS.map((t) => {
              const active = tab === t.id
              return (
                <a
                  key={t.id}
                  href={`#${t.id}`}
                  aria-current={active ? 'page' : undefined}
                  title={t.label}
                  className={`relative flex items-center rounded-xl text-sm transition-colors md:flex-col md:gap-1 md:px-1 md:py-2.5 md:text-[11px] lg:flex-row lg:gap-3 lg:px-3 lg:py-2.5 lg:text-sm ${
                    active ? 'bg-brand-600 font-bold text-white' : 'font-semibold text-ink-600 hover:bg-white hover:text-ink-900'
                  }`}
                >
                  <Icon name={t.icon} className="h-5 w-5" />
                  <span className="lg:flex-1">{t.label}</span>
                  {badge(t.id) > 0 && (
                    <span
                      className={`rounded-full px-1.5 text-xs font-bold md:absolute md:right-2 md:top-1.5 lg:static ${
                        active ? 'bg-white text-brand-700' : 'bg-amber-200 text-amber-900'
                      }`}
                    >
                      {badge(t.id)}
                    </span>
                  )}
                </a>
              )
            })}
          </nav>
          <div className="mt-8 hidden lg:block">
            <DinoStatus />
          </div>
        </aside>

        <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          {tab === 'hoy' && <Today goTo={goTo} />}
          {tab === 'alertas' && <Alerts goTo={goTo} />}
          {tab === 'tendencias' && <Trends />}
          {tab === 'personas' && <People key={window.location.hash} />}
          {tab === 'mensajes' && <Messages />}
          {tab === 'consejos' && <Tips />}
          {tab === 'ajustes' && <Settings />}
        </main>
      </div>

      {/* Hoja "Más": solo celular */}
      {moreOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label="Más secciones">
          <button aria-label="Cerrar" className="absolute inset-0 bg-ink-900/40" onClick={() => setMoreOpen(false)} />
          <div className="pb-safe absolute inset-x-0 bottom-0 rounded-t-3xl bg-white px-4 pt-3 shadow-2xl">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-ink-200" />
            <ul className="pb-4">
              {TABS.filter((t) => !t.primary).map((t) => (
                <li key={t.id}>
                  <a
                    href={`#${t.id}`}
                    aria-current={tab === t.id ? 'page' : undefined}
                    className={`flex min-h-14 items-center gap-4 rounded-xl px-3 text-base font-semibold ${
                      tab === t.id ? 'bg-brand-50 text-brand-700' : 'text-ink-800 active:bg-ink-50'
                    }`}
                  >
                    <Icon name={t.icon} className="h-6 w-6" />
                    {t.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Barra inferior: solo celular */}
      <nav
        aria-label="Secciones"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-ink-200 bg-white/95 backdrop-blur md:hidden"
      >
        {TABS.filter((t) => t.primary).map((t) => {
          const active = tab === t.id
          return (
            <a
              key={t.id}
              href={`#${t.id}`}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] ${
                active ? 'font-bold text-brand-700' : 'font-semibold text-ink-500'
              }`}
            >
              <span className={`grid h-8 w-14 place-items-center rounded-full ${active ? 'bg-brand-100' : ''}`}>
                <Icon name={t.icon} className="h-5 w-5" />
              </span>
              {t.label}
              {badge(t.id) > 0 && (
                <span className="absolute left-1/2 top-1.5 ml-2 min-w-5 rounded-full bg-amber-400 px-1 text-center text-[10px] font-bold text-amber-950">
                  {badge(t.id)}
                </span>
              )}
            </a>
          )
        })}
        <button
          onClick={() => setMoreOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={moreOpen}
          className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] ${
            inMore ? 'font-bold text-brand-700' : 'font-semibold text-ink-500'
          }`}
        >
          <span className={`grid h-8 w-14 place-items-center rounded-full ${inMore ? 'bg-brand-100' : ''}`}>
            <Icon name="more" className="h-5 w-5" />
          </span>
          {inMore ? TABS.find((t) => t.id === tab)?.label : 'Más'}
        </button>
      </nav>

      <Toaster />
    </div>
  )
}
