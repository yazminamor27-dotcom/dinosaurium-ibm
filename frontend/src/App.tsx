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
import { Icon } from './components/ui'

const TABS = [
  { id: 'hoy', label: 'Hoy', icon: 'home' },
  { id: 'alertas', label: 'Alertas', icon: 'bell' },
  { id: 'tendencias', label: 'Tendencias', icon: 'chart' },
  { id: 'personas', label: 'Personas', icon: 'users' },
  { id: 'mensajes', label: 'Mensajes', icon: 'message' },
  { id: 'consejos', label: 'Consejos', icon: 'bulb' },
  { id: 'ajustes', label: 'Ajustes', icon: 'settings' },
] as const

type TabId = (typeof TABS)[number]['id']

const fromHash = (): TabId => {
  const h = window.location.hash.slice(1).split('?')[0]
  return (TABS.find((t) => t.id === h)?.id ?? 'hoy') as TabId
}

export default function App() {
  const { child, dino } = useSettings()
  const [tab, setTab] = useState<TabId>(fromHash)
  useEffect(() => {
    const onHash = () => setTab(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const goTo = (t: string) => {
    window.location.hash = t
    window.scrollTo(0, 0)
  }
  const openAlerts = alerts.filter((a) => !a.resolved).length

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-indigo-600 px-4 py-1.5 text-center text-xs text-white">
        Prototipo con datos de ejemplo · {child.name} y su información son ficticios
      </div>

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6 pb-24 md:pb-6">
        <aside className="sticky top-6 hidden h-fit w-56 shrink-0 md:block">
          <div className="mb-6 flex items-center gap-2 px-2">
            <span className="rounded-xl bg-indigo-600 p-1.5 text-white">
              <Icon name="dino" className="h-6 w-6" />
            </span>
            <div>
              <div className="font-semibold text-slate-900">Dinosaurium</div>
              <div className="text-xs text-slate-500">
                {dino.name} · amigo de {child.name}
              </div>
            </div>
          </div>
          <nav className="space-y-1">
            {TABS.map((t) => (
              <a
                key={t.id}
                href={`#${t.id}`}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
                  tab === t.id ? 'bg-white font-medium text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-600 hover:bg-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon name={t.icon} className="h-[18px] w-[18px]" />
                  {t.label}
                </span>
                {t.id === 'alertas' && openAlerts > 0 && (
                  <span className="rounded-full bg-amber-100 px-2 text-xs font-medium text-amber-800">{openAlerts}</span>
                )}
              </a>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-4 flex items-center gap-2 md:hidden">
            <span className="rounded-lg bg-indigo-600 p-1 text-white">
              <Icon name="dino" className="h-5 w-5" />
            </span>
            <span className="font-semibold text-slate-900">Dinosaurium</span>
          </div>
          {tab === 'hoy' && <Today goTo={goTo} />}
          {tab === 'alertas' && <Alerts goTo={goTo} />}
          {tab === 'tendencias' && <Trends />}
          {tab === 'personas' && <People key={window.location.hash} />}
          {tab === 'mensajes' && <Messages />}
          {tab === 'consejos' && <Tips />}
          {tab === 'ajustes' && <Settings />}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 grid grid-cols-7 border-t border-slate-200 bg-white md:hidden">
        {TABS.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            className={`relative flex flex-col items-center py-2 text-[10px] ${tab === t.id ? 'text-indigo-600' : 'text-slate-500'}`}
          >
            <Icon name={t.icon} className="mb-0.5 h-5 w-5" />
            {t.label}
            {t.id === 'alertas' && openAlerts > 0 && (
              <span className="absolute right-3 top-1 h-2 w-2 rounded-full bg-amber-500" />
            )}
          </a>
        ))}
      </nav>
    </div>
  )
}
