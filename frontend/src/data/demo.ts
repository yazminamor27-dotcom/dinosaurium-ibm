// Datos de EJEMPLO para el prototipo. No corresponden a ningún niño real.
import type { IconName } from '../icons'

export type AlertLevel = 'green' | 'yellow' | 'red'

export interface DayLog {
  date: Date
  mood: number // 1 (muy mal) – 5 (muy bien)
  sleep: number // 1 (muy mal) – 5 (muy bien), según lo que el niño cuenta
  talkMinutes: number
  topics: string[]
  summary: string
}

export interface Alert {
  id: string
  level: AlertLevel
  title: string
  summary: string
  date: Date
  suggestion: string
  told: boolean // si el dino le dijo al niño que avisaría
  people?: string[] // ids de personas relacionadas
  resolved: boolean
}

export interface Tip {
  id: string
  category: string
  title: string
  body: string
  related?: string
}

export const child = {
  name: 'Sofía',
  age: 8,
  grade: '3º de primaria',
  likes: ['dibujar', 'los gatos', 'la pizza', 'nadar'],
}

export const dino = {
  name: 'Dino',
  battery: 72,
  lastSeen: 'hace 5 min',
  bedtime: '21:00 – 7:00',
}

const day = (offset: number) => {
  const d = new Date()
  d.setHours(19, 30, 0, 0)
  d.setDate(d.getDate() - offset)
  return d
}

const raw: Array<Omit<DayLog, 'date'>> = [
  { mood: 4, sleep: 4, talkMinutes: 12, topics: ['escuela', 'dibujo'], summary: 'Contó que hizo un dibujo de Michi en clase de arte.' },
  { mood: 5, sleep: 5, talkMinutes: 18, topics: ['natación', 'familia'], summary: 'Muy contenta: nadó sin flotadores por primera vez.' },
  { mood: 4, sleep: 3, talkMinutes: 9, topics: ['amigos'], summary: 'Jugó con Valeria en el recreo.' },
  { mood: 4, sleep: 4, talkMinutes: 11, topics: ['escuela'], summary: 'Día tranquilo; practicaron las tablas juntos.' },
  { mood: 3, sleep: 3, talkMinutes: 7, topics: ['escuela', 'amigos'], summary: 'Dijo que unos niños no la dejaron jugar.' },
  { mood: 4, sleep: 4, talkMinutes: 14, topics: ['familia'], summary: 'Fin de semana con la abuela Lupe.' },
  { mood: 4, sleep: 5, talkMinutes: 15, topics: ['familia', 'dibujo'], summary: 'Hizo galletas con la abuela.' },
  { mood: 3, sleep: 3, talkMinutes: 6, topics: ['escuela'], summary: 'Poco animada; no quiso contar mucho.' },
  { mood: 2, sleep: 2, talkMinutes: 8, topics: ['amigos', 'escuela'], summary: 'Volvió a mencionar que en el recreo se burlan de sus lentes.' },
  { mood: 3, sleep: 3, talkMinutes: 10, topics: ['amigos'], summary: 'Contó que Valeria la defendió.' },
  { mood: 2, sleep: 2, talkMinutes: 5, topics: ['escuela', 'sueño'], summary: 'Dice que no quiere ir a la escuela mañana.' },
  { mood: 3, sleep: 3, talkMinutes: 9, topics: ['dibujo'], summary: 'Se relajó dibujando; hicieron ejercicios de respiración.' },
  { mood: 3, sleep: 4, talkMinutes: 11, topics: ['escuela', 'amigos'], summary: 'Menos tensa; la maestra cambió los equipos.' },
  { mood: 4, sleep: 4, talkMinutes: 13, topics: ['natación', 'amigos'], summary: 'Buen día: ganó una carrera en natación.' },
]

// El último elemento es "hoy"
export const days: DayLog[] = raw.map((d, i) => ({ ...d, date: day(raw.length - 1 - i) }))

export const alerts: Alert[] = [
  {
    id: 'a1',
    level: 'yellow',
    title: 'Posible burla en la escuela',
    summary:
      'En 3 conversaciones de los últimos 10 días Sofía mencionó que algunos compañeros se burlan de sus lentes durante el recreo. Su ánimo bajó esos días.',
    date: day(5),
    suggestion:
      'Busquen un momento tranquilo para preguntarle por el recreo sin presionarla. Consideren hablar con su maestra.',
    told: true,
    people: ['diego', 'mateo', 'valeria'],
    resolved: false,
  },
  {
    id: 'a2',
    level: 'yellow',
    title: 'No quiere ir a la escuela',
    summary: 'Dijo dos veces que no quiere ir a la escuela y que le cuesta dormir pensando en el día siguiente.',
    date: day(3),
    suggestion: 'Puede estar relacionado con la alerta anterior. Validen lo que siente antes de buscar soluciones.',
    told: true,
    resolved: false,
  },
  {
    id: 'a3',
    level: 'green',
    title: 'Logro importante',
    summary: 'Nadó sin flotadores por primera vez y está muy orgullosa.',
    date: day(12),
    suggestion: '¡Celébrenlo con ella! Reconocer sus logros refuerza su confianza.',
    told: false,
    resolved: true,
  },
]

export const tips: Tip[] = [
  {
    id: 't1',
    category: 'Acoso escolar',
    title: 'Cómo preguntar por el recreo sin que se cierre',
    body:
      'Usen preguntas abiertas y concretas: "¿Con quién jugaste hoy?" en lugar de "¿Te molestan?". Cuéntenle algo de su propio día primero; los niños hablan más cuando la plática es de ida y vuelta.',
    related: 'a1',
  },
  {
    id: 't2',
    category: 'Acoso escolar',
    title: 'Señales de que algo pasa en la escuela',
    body:
      'Dolores de estómago por la mañana, no querer ir, cambios en el sueño, perder cosas con frecuencia o volver con la ropa rota. Una sola señal no es motivo de alarma; varias juntas merecen atención.',
    related: 'a2',
  },
  {
    id: 't3',
    category: 'Emociones',
    title: 'Validar antes de resolver',
    body:
      'Antes de dar soluciones, nombren lo que siente: "Suena a que eso te hizo sentir muy mal". Sentirse escuchada le da confianza para contar más.',
  },
  {
    id: 't4',
    category: 'Sueño',
    title: 'Rutina para dormir mejor',
    body:
      'Horario fijo, pantallas apagadas una hora antes y un momento tranquilo (cuento, plática). El dino puede contarle un cuento a la hora que configuren.',
  },
  {
    id: 't5',
    category: 'Cuándo pedir ayuda',
    title: 'Cuándo acudir con un profesional',
    body:
      'Si la tristeza, el miedo o el enojo duran más de dos semanas, afectan la escuela o el sueño, o menciona hacerse daño, busquen a un psicólogo infantil. Pedir ayuda a tiempo es un acto de cuidado.',
  },
]

export const principles = [
  { title: 'Amigo, no espía', body: 'Los papás ven resúmenes, ánimo y alertas; nunca las conversaciones palabra por palabra.' },
  { title: 'Honesto con el niño', body: 'Dino le explica que, si algo lo lastima o está en peligro, pedirá ayuda a sus papás, y se lo dice antes de avisar.' },
  { title: 'Escucha solo cuando el niño quiere', body: 'Se activa al apretarle la pancita. No escucha todo el tiempo.' },
  { title: 'Sin grabaciones', body: 'No se guarda audio. Los resúmenes se borran automáticamente después de 90 días.' },
  { title: 'Personas con cuidado', body: 'Dino recuerda a las personas que el niño menciona solo para entenderlo mejor. No pide apellidos ni direcciones y esa información no sale de la familia.' },
  { title: 'No diagnostica', body: 'Describe lo que observa y sugiere apoyo profesional cuando hace falta.' },
]

export const moodLabel = (m: number) => ['', 'Muy mal', 'Mal', 'Regular', 'Bien', 'Muy bien'][Math.round(m)] ?? ''

// ---------- Personas que el niño menciona ----------

export type Relation = 'amistad' | 'escuela' | 'familia' | 'actividades' | 'otros'
export type Feeling = 'positive' | 'neutral' | 'watch'

export interface Person {
  id: string
  name: string
  relation: Relation
  role: string // "Mejor amiga", "Maestra de 3º", ...
  description: string // quién es, en palabras del dino
  howMet: string // cómo se conocieron
  where: string // dónde se ven
  since: string // desde cuándo la menciona
  lastMention: string
  mentions: number // veces mencionada en los últimos 30 días
  feeling: Feeling // cómo se siente el niño con esta persona
  parentNote?: string // nota agregada por los papás
  addedByParent?: boolean
}

export const RELATIONS: Record<Relation, { label: string; icon: IconName }> = {
  amistad: { label: 'Amistades', icon: 'handshake' },
  escuela: { label: 'Escuela', icon: 'school' },
  familia: { label: 'Familia', icon: 'home' },
  actividades: { label: 'Actividades', icon: 'swim' },
  otros: { label: 'Otros', icon: 'sparkles' },
}

export const FEELINGS: Record<Feeling, { label: string; icon: IconName; cls: string }> = {
  positive: { label: 'Se siente bien', icon: 'dotGood', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  neutral: { label: 'Neutral', icon: 'dotNeutral', cls: 'bg-slate-100 text-slate-600 ring-slate-200' },
  watch: { label: 'A observar', icon: 'dotWarn', cls: 'bg-amber-50 text-amber-800 ring-amber-200' },
}

export const people: Person[] = [
  {
    id: 'valeria',
    name: 'Valeria',
    relation: 'amistad',
    role: 'Mejor amiga',
    description: 'Su mejor amiga. Juegan juntas en el recreo y a veces dibujan en casa de Valeria. La defendió cuando se burlaron de sus lentes.',
    howMet: 'Se conocieron en el kínder y desde entonces van en el mismo salón.',
    where: 'Escuela y casa de Valeria',
    since: 'Desde que empezó a usar a Dino',
    lastMention: 'hoy',
    mentions: 9,
    feeling: 'positive',
  },
  {
    id: 'carmen',
    name: 'Maestra Carmen',
    relation: 'escuela',
    role: 'Maestra de 3º',
    description: 'Su maestra de grupo. Sofía dice que es "estricta pero buena". Cambió los equipos de trabajo hace unos días.',
    howMet: 'Es su maestra desde agosto.',
    where: 'Escuela',
    since: 'hace 2 semanas',
    lastMention: 'ayer',
    mentions: 4,
    feeling: 'positive',
    parentNote: 'Ya hablamos con ella sobre lo del recreo (15 dic).',
  },
  {
    id: 'diego',
    name: 'Diego',
    relation: 'escuela',
    role: 'Compañero de salón',
    description: 'Compañero del salón. Sofía contó que se burla de sus lentes en el recreo junto con Mateo.',
    howMet: 'Va en su salón este año.',
    where: 'Escuela (recreo)',
    since: 'hace 10 días',
    lastMention: 'hace 3 días',
    mentions: 3,
    feeling: 'watch',
  },
  {
    id: 'mateo',
    name: 'Mateo',
    relation: 'escuela',
    role: 'Compañero de salón',
    description: 'Amigo de Diego. Sofía lo mencionó dos veces junto con las burlas del recreo.',
    howMet: 'Va en su salón este año.',
    where: 'Escuela (recreo)',
    since: 'hace 10 días',
    lastMention: 'hace 5 días',
    mentions: 2,
    feeling: 'watch',
  },
  {
    id: 'lupe',
    name: 'Abuela Lupe',
    relation: 'familia',
    role: 'Abuela',
    description: 'Su abuela. Le encanta pasar los fines de semana con ella; hicieron galletas juntas.',
    howMet: 'Familia.',
    where: 'Casa de la abuela',
    since: 'Desde que empezó a usar a Dino',
    lastMention: 'hace 8 días',
    mentions: 3,
    feeling: 'positive',
  },
  {
    id: 'ana',
    name: 'Coach Ana',
    relation: 'actividades',
    role: 'Entrenadora de natación',
    description: 'Su entrenadora. Sofía la admira; le enseñó a nadar sin flotadores.',
    howMet: 'La conoció al entrar a clases de natación este año.',
    where: 'Club deportivo',
    since: 'hace 2 semanas',
    lastMention: 'hoy',
    mentions: 3,
    feeling: 'positive',
  },
  {
    id: 'emilio',
    name: 'Emilio',
    relation: 'otros',
    role: 'Vecino',
    description: 'Niño del edificio. Juegan a veces en el parque los fines de semana.',
    howMet: 'Se conocieron jugando en el parque.',
    where: 'Parque de la colonia',
    since: 'hace 9 días',
    lastMention: 'hace 9 días',
    mentions: 1,
    feeling: 'neutral',
  },
  {
    id: 'michi',
    name: 'Michi',
    relation: 'familia',
    role: 'Su gato',
    description: 'Su gato. Lo dibuja seguido y le cuenta a Dino lo que hace.',
    howMet: 'Lo adoptaron hace un año.',
    where: 'Casa',
    since: 'Desde que empezó a usar a Dino',
    lastMention: 'hace 2 días',
    mentions: 5,
    feeling: 'positive',
  },
]
