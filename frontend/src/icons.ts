// Catálogo único de íconos del panel (react-icons: Tabler + Game Icons para el dino).
// Regla del proyecto: la página web NO usa emojis; todo ícono sale de aquí.
// Los datos (demo.ts, settings.ts) guardan solo el nombre del ícono, no el componente.
import type { IconType } from 'react-icons'
import { GiSauropodHead } from 'react-icons/gi'
import {
  TbAlarm,
  TbApple,
  TbArrowRight,
  TbBackpack,
  TbBallFootball,
  TbBath,
  TbBed,
  TbBell,
  TbBook,
  TbBrush,
  TbBulb,
  TbChartLine,
  TbChevronDown,
  TbCircleFilled,
  TbCompass,
  TbConfetti,
  TbDental,
  TbDiamondFilled,
  TbHandStop,
  TbHeartHandshake,
  TbHome,
  TbMail,
  TbMessageCircle,
  TbMessageCircleQuestion,
  TbMoodCry,
  TbMoodEmpty,
  TbMoodHappy,
  TbMoodSad,
  TbMoodSmile,
  TbMoon,
  TbMusic,
  TbPalette,
  TbPencil,
  TbPill,
  TbPlus,
  TbSchool,
  TbSettings,
  TbSparkles,
  TbSquareFilled,
  TbSun,
  TbSwimming,
  TbTriangleFilled,
  TbUsers,
  TbX,
} from 'react-icons/tb'

export const ICONS = {
  dino: GiSauropodHead,
  // navegación
  home: TbHome,
  bell: TbBell,
  chart: TbChartLine,
  users: TbUsers,
  message: TbMessageCircle,
  bulb: TbBulb,
  settings: TbSettings,
  // acciones
  edit: TbPencil,
  close: TbX,
  plus: TbPlus,
  arrow: TbArrowRight,
  chevron: TbChevronDown,
  wave: TbHandStop,
  confetti: TbConfetti,
  // mensajes
  mail: TbMail,
  compass: TbCompass,
  question: TbMessageCircleQuestion,
  // estados (siempre acompañados de texto)
  dotGood: TbCircleFilled,
  dotNeutral: TbDiamondFilled,
  dotWarn: TbTriangleFilled,
  dotUrgent: TbSquareFilled,
  // ánimo 1–5
  moodCry: TbMoodCry,
  moodSad: TbMoodSad,
  moodEmpty: TbMoodEmpty,
  moodSmile: TbMoodSmile,
  moodHappy: TbMoodHappy,
  // relaciones
  handshake: TbHeartHandshake,
  school: TbSchool,
  swim: TbSwimming,
  sparkles: TbSparkles,
  // rutinas
  sun: TbSun,
  moon: TbMoon,
  alarm: TbAlarm,
  teeth: TbDental,
  book: TbBook,
  bed: TbBed,
  apple: TbApple,
  bath: TbBath,
  backpack: TbBackpack,
  ball: TbBallFootball,
  music: TbMusic,
  palette: TbPalette,
  brush: TbBrush,
  pill: TbPill,
} satisfies Record<string, IconType>

export type IconName = keyof typeof ICONS

export const isIconName = (s: string): s is IconName => s in ICONS

// Íconos que se pueden elegir para una rutina en Ajustes.
export const ROUTINE_ICONS: { name: IconName; label: string }[] = [
  { name: 'alarm', label: 'Alarma' },
  { name: 'sun', label: 'Mañana' },
  { name: 'moon', label: 'Noche' },
  { name: 'apple', label: 'Comida' },
  { name: 'teeth', label: 'Dientes' },
  { name: 'bath', label: 'Baño' },
  { name: 'backpack', label: 'Escuela' },
  { name: 'book', label: 'Lectura' },
  { name: 'ball', label: 'Deporte' },
  { name: 'music', label: 'Música' },
  { name: 'palette', label: 'Arte' },
  { name: 'pill', label: 'Medicina' },
  { name: 'bed', label: 'Dormir' },
]

const MOODS: IconName[] = ['moodEmpty', 'moodCry', 'moodSad', 'moodEmpty', 'moodSmile', 'moodHappy']
export const moodIcon = (m: number): IconName => MOODS[Math.round(m)] ?? 'moodEmpty'
