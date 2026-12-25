'use client'

import { useRef, useState } from 'react'

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'TDY'] as const
const PROTEIN_SERIES = [162, 144, 158, 166, 151, 170, 148] as const
const PROTEIN_TARGET = 155

const W = 440
const H = 92
const PX = 6
const PY = 14
const MIN_VAL = 125
const MAX_VAL = 180

const POINTS = PROTEIN_SERIES.map((val, i) => ({
  x: PX + (i / 6) * (W - PX * 2),
  y: H - PY - ((val - MIN_VAL) / (MAX_VAL - MIN_VAL)) * (H - PY * 2),
  val,
  day: DAYS[i],
  hit: val >= PROTEIN_TARGET
}))

const LINE_D = POINTS.map(
  (p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
).join(' ')
const AREA_D = `${LINE_D} L ${POINTS[6].x.toFixed(1)} ${H} L ${POINTS[0].x.toFixed(1)} ${H} Z`
const TARGET_Y = H - PY - ((PROTEIN_TARGET - MIN_VAL) / (MAX_VAL - MIN_VAL)) * (H - PY * 2)

export function LandingProteinTrendCard({ revealed }: { revealed: boolean }) {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [activeIdx, setActiveIdx] = useState<number | null>(null)

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const svgX = ((e.clientX - rect.left) / rect.width) * W
    let closestIdx = 0
    let minDist = Infinity
    POINTS.forEach((p, idx) => {
      const dist = Math.abs(p.x - svgX)
      if (dist < minDist) {
        minDist = dist
        closestIdx = idx
      }
    })
    setActiveIdx(closestIdx)
  }

  const activePoint = activeIdx !== null ? POINTS[activeIdx] : null
  const activeDelta = activePoint ? activePoint.val - PROTEIN_TARGET : 0

  return (
    <div className="flex flex-col justify-between gap-3 border-b border-white/[0.09] p-5 transition-colors duration-200 hover:bg-white/[0.012] sm:p-6 md:col-span-5 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between font-mono text-xs">
        <span className="text-zinc-400">03 / 7-DAY PROTEIN TREND</span>
        <span
          className={[
            'tabular-nums transition-colors duration-150',
            activePoint
              ? activePoint.hit
                ? 'text-[#84E83B]'
                : 'text-[#FFB000]'
              : 'text-[#84E83B]'
          ].join(' ')}>
          {activePoint
            ? `${activePoint.day} · ${activePoint.val}g protein (${activeDelta >= 0 ? `+${activeDelta}g` : `${activeDelta}g`})`
            : '5/7 HIT · +3%'}
        </span>
      </div>

      <svg
        ref={svgRef}
        width={W}
        height={H + 26}
        viewBox={`0 0 ${W} ${H + 26}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setActiveIdx(null)}
        className="block h-auto w-full cursor-crosshair overflow-visible"
        aria-label="7-day protein trend chart">
        <defs>
          <linearGradient id="gramSkyFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Magnetic vertical crosshair */}
        <line
          x1={activePoint ? activePoint.x.toFixed(1) : PX}
          y1={10}
          x2={activePoint ? activePoint.x.toFixed(1) : PX}
          y2={H}
          stroke="rgba(255,255,255,0.22)"
          strokeDasharray="2 3"
          strokeWidth="1"
          className="transition-opacity duration-150"
          style={{ opacity: activePoint ? 1 : 0 }}
        />

        {/* Gradient Area */}
        <path
          d={AREA_D}
          fill="url(#gramSkyFill)"
          className="transition-opacity ease-out"
          style={{
            opacity: revealed ? 1 : 0,
            transitionDuration: '1100ms',
            transitionDelay: revealed ? '550ms' : '0ms'
          }}
        />

        {/* 2.1s Animated Trend Line */}
        <path
          d={LINE_D}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeDasharray="620"
          className="transition-[stroke-dashoffset]"
          style={{
            strokeDashoffset: revealed ? 0 : 620,
            transitionDuration: '2100ms',
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        />

        {/* Centered Target 155g reference line & pill matching protein-chart.tsx */}
        <line
          x1={PX}
          y1={TARGET_Y.toFixed(1)}
          x2={W - PX}
          y2={TARGET_Y.toFixed(1)}
          stroke="#38BDF8"
          strokeOpacity="0.55"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        <g transform={`translate(${W / 2}, ${TARGET_Y.toFixed(1)})`}>
          <rect
            x="-46"
            y="-11"
            width="92"
            height="22"
            rx="5"
            fill="#1e3a5f"
            stroke="#2196F3"
            strokeWidth="1"
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="11.5"
            fontWeight="500">
            Target 155g
          </text>
        </g>

        {/* Data Nodes */}
        {POINTS.map((p, idx) => {
          const isActive = activeIdx === idx
          const isMuted = activeIdx !== null && !isActive
          const color = p.hit ? '#84E83B' : '#FFB000'
          return (
            <g
              key={p.day}
              className="transition-opacity duration-300"
              style={{
                opacity: !revealed ? 0 : isMuted ? 0.35 : 1,
                transitionDelay: activeIdx === null && revealed ? `${140 + idx * 240}ms` : '0ms'
              }}>
              <circle
                cx={p.x.toFixed(1)}
                cy={p.y.toFixed(1)}
                r="10"
                fill={color}
                fillOpacity="0.18"
                className="transition-all duration-200"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  opacity: isActive ? 1 : 0,
                  transform: isActive ? 'scale(1.1)' : 'scale(0.6)'
                }}
              />
              <rect
                x={(p.x - 4).toFixed(1)}
                y={(p.y - 4).toFixed(1)}
                width="8"
                height="8"
                fill={color}
                stroke="#0f0f12"
                strokeWidth="1.8"
                className="transition-transform duration-200"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  transform: isActive ? 'scale(1.42)' : 'scale(1)'
                }}
              />
              <text
                x={p.x.toFixed(1)}
                y={(p.y - 10).toFixed(1)}
                textAnchor="middle"
                fill={p.hit ? '#e4e4e7' : '#a1a1aa'}
                fontSize="10"
                fontFamily="ui-monospace,monospace">
                {p.val}
              </text>
              <text
                x={idx === 0 ? 0 : idx === 6 ? W : p.x.toFixed(1)}
                y={H + 17}
                textAnchor={idx === 0 ? 'start' : idx === 6 ? 'end' : 'middle'}
                fill={isActive || idx === 6 ? '#ffffff' : '#71717a'}
                fontSize="10"
                fontFamily="ui-monospace,monospace">
                {p.day}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
