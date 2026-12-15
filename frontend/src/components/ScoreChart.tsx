import { useEffect, useRef, useState } from 'react'
import { fmtDay } from './ui'

interface Point {
  date: Date
  value: number
  note?: string
}

// Gráfica de línea de una sola serie (escala 1–5). Se dibuja al ancho real del contenedor,
// así el texto conserva su tamaño en celular. Detalle al pasar el cursor o tocar un día.
export function ScoreChart({ points, label, format }: { points: Point[]; label: string; format: (v: number) => string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(640)
  const [hover, setHover] = useState<number | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const narrow = W < 480
  const H = narrow ? 190 : 210
  const pad = { l: narrow ? 64 : 76, r: 12, t: 12, b: 28 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const x = (i: number) => pad.l + (points.length === 1 ? iw / 2 : (i * iw) / (points.length - 1))
  const y = (v: number) => pad.t + ih - ((v - 1) / 4) * ih
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' ')
  const h = hover !== null ? points[hover] : null
  // Cuántas fechas caben en el eje sin encimarse (~56 px por etiqueta).
  const every = Math.max(1, Math.ceil(points.length / Math.floor(iw / 56)))

  return (
    <div ref={ref} className="relative">
      <svg width={W} height={H} className="block touch-pan-y" role="img" aria-label={`${label} por día`}>
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="var(--color-ink-100)" strokeWidth={1} />
            <text x={pad.l - 10} y={y(v)} textAnchor="end" dominantBaseline="middle" className="fill-ink-500 text-xs">
              {format(v)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          (points.length - 1 - i) % every ? null : (
            <text key={i} x={x(i)} y={H - 8} textAnchor={i === points.length - 1 ? "end" : "middle"} className="fill-ink-500 text-xs">
              {p.date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '')}
            </text>
          ),
        )}
        {h && <line x1={x(hover!)} x2={x(hover!)} y1={pad.t} y2={pad.t + ih} stroke="var(--color-ink-300)" strokeWidth={1} />}
        <path d={path} fill="none" stroke="var(--color-brand-600)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={x(i)}
            cy={y(p.value)}
            r={hover === i ? 6 : 4}
            fill="var(--color-brand-600)"
            stroke="white"
            strokeWidth={2}
          />
        ))}
        {points.map((_, i) => (
          <rect
            key={i}
            x={x(i) - iw / points.length / 2}
            y={0}
            width={iw / points.length}
            height={H}
            fill="transparent"
            onPointerEnter={() => setHover(i)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
            onClick={() => setHover(i)}
          />
        ))}
      </svg>

      {h && !narrow && (
        <div
          className={`pointer-events-none absolute top-0 z-10 w-56 rounded-xl bg-ink-900 px-3 py-2 text-xs text-white shadow-lg ${
            x(hover!) / W > 0.55 ? '-translate-x-[calc(100%+12px)]' : 'translate-x-3'
          }`}
          style={{ left: x(hover!) }}
        >
          <div className="font-bold first-letter:uppercase">{fmtDay(h.date)}</div>
          <div>
            {label}: {format(h.value)}
          </div>
          {h.note && <div className="mt-1 text-ink-300">{h.note}</div>}
        </div>
      )}

      {/* En celular el detalle va debajo de la gráfica, sin tapar los puntos */}
      {narrow && (
        <div className="mt-2 min-h-14 rounded-xl bg-ink-50 px-3 py-2 text-sm" aria-live="polite">
          {h ? (
            <>
              <div className="font-bold first-letter:uppercase text-ink-900">
                {fmtDay(h.date)}: {format(h.value)}
              </div>
              {h.note && <div className="text-ink-600">{h.note}</div>}
            </>
          ) : (
            <span className="text-ink-500">Toquen un día para ver el detalle.</span>
          )}
        </div>
      )}
    </div>
  )
}
