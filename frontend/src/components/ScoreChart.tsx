import { useState } from 'react'
import { fmtDay } from './ui'

interface Point {
  date: Date
  value: number
  note?: string
}

// Gráfica de línea de una sola serie (escala 1–5) con tooltip al pasar el cursor.
export function ScoreChart({ points, label, format }: { points: Point[]; label: string; format: (v: number) => string }) {
  const [hover, setHover] = useState<number | null>(null)
  const W = 640
  const H = 200
  const pad = { l: 72, r: 16, t: 12, b: 28 }
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const x = (i: number) => pad.l + (points.length === 1 ? iw / 2 : (i * iw) / (points.length - 1))
  const y = (v: number) => pad.t + ih - ((v - 1) / 4) * ih
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' ')
  const h = hover !== null ? points[hover] : null

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={label}>
        {[1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#e2e8f0" strokeWidth={1} />
            <text x={pad.l - 8} y={y(v)} textAnchor="end" dominantBaseline="middle" className="fill-slate-400 text-[11px]">
              {format(v)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % 2 === points.length % 2 ? null : (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" className="fill-slate-400 text-[11px]">
              {p.date.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
            </text>
          ),
        )}
        {h && <line x1={x(hover!)} x2={x(hover!)} y1={pad.t} y2={pad.t + ih} stroke="#94a3b8" strokeWidth={1} />}
        <path d={path} fill="none" stroke="#4f46e5" strokeWidth={2} strokeLinejoin="round" />
        {points.map((p, i) => (
          <circle key={i} cx={x(i)} cy={y(p.value)} r={hover === i ? 5 : 4} fill="#4f46e5" stroke="white" strokeWidth={2} />
        ))}
        {points.map((_, i) => (
          <rect
            key={i}
            x={x(i) - iw / points.length / 2}
            y={pad.t}
            width={iw / points.length}
            height={ih}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            onClick={() => setHover(i)}
          />
        ))}
      </svg>
      {h && (
        <div
          className={`pointer-events-none absolute top-0 z-10 w-56 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg ${
            x(hover!) / W > 0.55 ? '-translate-x-[calc(100%+12px)]' : 'translate-x-3'
          }`}
          style={{ left: `${(x(hover!) / W) * 100}%` }}
        >
          <div className="font-medium">{fmtDay(h.date)}</div>
          <div>
            {label}: {format(h.value)}
          </div>
          {h.note && <div className="mt-1 text-slate-300">{h.note}</div>}
        </div>
      )}
    </div>
  )
}
