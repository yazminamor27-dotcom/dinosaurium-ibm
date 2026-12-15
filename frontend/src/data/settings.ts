// Ajustes editables del panel. En el prototipo se guardan en el navegador (localStorage);
// cuando exista el backend real se guardarán en la base de datos.
import { useSyncExternalStore } from 'react'
import { child as demoChild, dino as demoDino } from './demo'
import { isIconName, type IconName } from '../icons'

export interface Routine {
  id: string
  time: string // "HH:MM"
  icon: IconName
  text: string
}

export interface Guardian {
  id: string
  name: string
  alerts: 'all' | 'urgent'
}

export interface SettingsData {
  child: { name: string; age: number; grade: string; likes: string[] }
  dino: { name: string; sleepFrom: string; sleepTo: string; battery: number; lastSeen: string }
  routines: Routine[]
  guardians: Guardian[]
}

const KEY = 'dinosaurium.settings.v1'

export const DEFAULTS: SettingsData = {
  child: { name: demoChild.name, age: demoChild.age, grade: demoChild.grade, likes: demoChild.likes },
  dino: { name: demoDino.name, sleepFrom: '21:00', sleepTo: '07:00', battery: demoDino.battery, lastSeen: demoDino.lastSeen },
  routines: [
    { id: 'r1', time: '07:15', icon: 'sun', text: 'Buenos días y recordatorio de desayunar' },
    { id: 'r2', time: '20:30', icon: 'teeth', text: 'Lavarse los dientes' },
    { id: 'r3', time: '20:45', icon: 'book', text: 'Cuento para dormir' },
    { id: 'r4', time: '21:00', icon: 'moon', text: 'Pregunta "¿qué fue lo mejor de hoy?"' },
  ],
  guardians: [
    { id: 'g1', name: 'Mamá', alerts: 'all' },
    { id: 'g2', name: 'Papá', alerts: 'all' },
    { id: 'g3', name: 'Abuela Lupe', alerts: 'urgent' },
  ],
}

function load(): SettingsData {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = { ...DEFAULTS, ...JSON.parse(raw) } as SettingsData
      // Datos guardados antes de quitar los emojis: un ícono desconocido pasa a 'alarm'.
      saved.routines = saved.routines.map((r) => ({ ...r, icon: isIconName(r.icon) ? r.icon : 'alarm' }))
      return saved
    }
  } catch {
    /* datos dañados: usar valores de ejemplo */
  }
  return DEFAULTS
}

let state = load()
const listeners = new Set<() => void>()

export function updateSettings(patch: Partial<SettingsData>) {
  state = { ...state, ...patch }
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

export function resetSettings() {
  localStorage.removeItem(KEY)
  state = DEFAULTS
  listeners.forEach((l) => l())
}

export function useSettings(): SettingsData {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}
