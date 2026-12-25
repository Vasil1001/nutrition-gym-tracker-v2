'use client'

import { useEffect, useRef, useState } from 'react'

const TARGET_KCAL = 2140

const ARC_TICKS = Array.from({ length: 9 }, (_, i) => {
  const r = 38
  const cx = 56
  const cy = 48
  const angle = Math.PI + (i / 8) * Math.PI
  return {
    x1: (cx + Math.cos(angle) * (r + 7)).toFixed(1),
    y1: (cy + Math.sin(angle) * (r + 7)).toFixed(1),
    x2: (cx + Math.cos(angle) * (r + 11)).toFixed(1),
    y2: (cy + Math.sin(angle) * (r + 11)).toFixed(1),
    dx: `${(Math.cos(angle) * 4.5).toFixed(2)}px`,
    dy: `${(Math.sin(angle) * 4.5).toFixed(2)}px`,
    delay: `${i * 38}ms`
  }
})

function MinimalSideArc({
  percent,
  sweepKey
}: {
  percent: number
  sweepKey: number
}) {
  const r = 38
  const cx = 56
  const cy = 48
  const circ = Math.PI * r
  const offset = circ * (1 - percent / 100)

  return (
    <svg
      viewBox="0 0 112 58"
      className="h-[54px] w-[104px] shrink-0 overflow-visible"
      aria-hidden="true">
      <defs>
        <linearGradient id="gramSideArcGrad" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FF7A00" />
          <stop offset="55%" stopColor="#FFB000" />
          <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>
        <filter id="gramSideArcGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {ARC_TICKS.map((t, idx) => (
        <line
          key={`${sweepKey}-${idx}`}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1.2"
          strokeLinecap="round"
          className={sweepKey > 0 ? 'animate-gram-tick-breathe' : undefined}
          style={
            sweepKey > 0
              ? ({
                  '--dx': t.dx,
                  '--dy': t.dy,
                  animationDelay: t.delay
                } as React.CSSProperties)
              : undefined
          }
        />
      ))}
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke="rgba(255,255,255,0.11)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        key={`arc-${sweepKey}`}
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke="url(#gramSideArcGrad)"
        strokeWidth="7"
        strokeLinecap="round"
        filter="url(#gramSideArcGlow)"
        strokeDasharray={circ.toFixed(1)}
        strokeDashoffset={offset.toFixed(1)}
        className={sweepKey > 0 ? 'animate-gram-arc-sweep' : undefined}
      />
    </svg>
  )
}

function PixelSparkle({
  size,
  primary,
  secondary,
  className,
  style
}: {
  size: number
  primary: string
  secondary: string
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 5 5"
      aria-hidden="true"
      style={{ shapeRendering: 'crispEdges', ...style }}
      className={className}>
      <rect x="2" y="0" width="1" height="5" fill={primary} />
      <rect x="0" y="2" width="5" height="1" fill={secondary} />
      <rect x="2" y="2" width="1" height="1" fill="#FFFFFF" />
    </svg>
  )
}

export function LandingDailyEnergyCard({ revealed }: { revealed: boolean }) {
  const [kcal, setKcal] = useState(0)
  const [barsOpen, setBarsOpen] = useState(false)
  const [sweepKey, setSweepKey] = useState(0)
  const [sparkleKey, setSparkleKey] = useState(0)
  const [kcalHovered, setKcalHovered] = useState(false)
  const [hoveredMacro, setHoveredMacro] = useState<'protein' | 'carbs' | null>(null)
  const lastSweepRef = useRef(0)

  useEffect(() => {
    if (!revealed) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      setKcal(TARGET_KCAL)
      setBarsOpen(true)
      return
    }

    let rafId = 0
    const start = performance.now()
    const duration = 1600

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 4.4)
      setKcal(Math.round(TARGET_KCAL * eased))
      if (t < 1) {
        rafId = requestAnimationFrame(frame)
      }
    }

    const barTimer = window.setTimeout(() => setBarsOpen(true), 60)
    rafId = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(rafId)
      window.clearTimeout(barTimer)
    }
  }, [revealed])

  const triggerArcSweep = () => {
    const now = Date.now()
    if (now - lastSweepRef.current < 1050) return
    lastSweepRef.current = now
    setSweepKey((prev) => prev + 1)
  }

  return (
    <div
      id="targets"
      className="flex min-w-0 flex-col justify-between overflow-hidden border-b border-white/[0.09] p-5 transition-colors duration-200 hover:bg-white/[0.012] sm:p-6 md:col-span-5 md:border-b-0 md:border-r">
      <div className="flex flex-col items-start gap-5 min-[580px]:flex-row min-[580px]:items-start min-[580px]:justify-between min-[580px]:gap-4 md:flex-col md:justify-start lg:flex-row lg:items-start lg:justify-between">
        <div className="flex w-full min-w-0 flex-col justify-between gap-5 min-[580px]:w-auto md:w-full lg:w-auto">
          <span className="font-mono text-xs text-zinc-400">01 / DAILY ENERGY</span>

          <div className="flex flex-wrap items-baseline justify-center gap-x-2.5 gap-y-1 tabular-nums min-[580px]:justify-start md:justify-center lg:justify-start">
            <div
              onMouseEnter={() => {
                setKcalHovered(true)
                setSparkleKey((prev) => prev + 1)
              }}
              onMouseLeave={() => setKcalHovered(false)}
              className="relative inline-flex cursor-default items-baseline">
              {sparkleKey > 0 && (
                <>
                  <PixelSparkle
                    key={`sp1-${sparkleKey}`}
                    size={9}
                    primary="#84E83B"
                    secondary="#FFB000"
                    className="animate-gram-sparkle-burst pointer-events-none absolute -right-2.5 -top-1.5"
                    style={{ '--sx': '3px', '--sy': '-5px' } as React.CSSProperties}
                  />
                  <PixelSparkle
                    key={`sp2-${sparkleKey}`}
                    size={7}
                    primary="#FFB000"
                    secondary="#84E83B"
                    className="animate-gram-sparkle-burst pointer-events-none absolute -left-2 bottom-0.5"
                    style={
                      {
                        '--sx': '-3px',
                        '--sy': '-4px',
                        animationDelay: '75ms'
                      } as React.CSSProperties
                    }
                  />
                </>
              )}

              <span className="inline-block h-[1.24em] overflow-hidden align-bottom text-4xl font-bold leading-[1.24] tracking-tight text-white">
                <span
                  className="flex flex-col transition-transform duration-300"
                  style={{
                    transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    transform: kcalHovered ? 'translateY(-50%)' : 'translateY(0%)'
                  }}>
                  <span
                    className="flex h-[1.24em] items-center transition-opacity duration-200"
                    style={{ opacity: kcalHovered ? 0 : 1 }}>
                    {kcal.toLocaleString()}
                  </span>
                  <span
                    className="flex h-[1.24em] items-center text-[#FFB000] transition-opacity duration-200"
                    style={{ opacity: kcalHovered ? 1 : 0 }}>
                    84%
                  </span>
                </span>
              </span>
            </div>
            <span className="font-mono text-xs text-zinc-500">/ 2,550 kcal</span>
          </div>
        </div>

        <div
          onMouseEnter={triggerArcSweep}
          onClick={() => {
            lastSweepRef.current = 0
            triggerArcSweep()
          }}
          className="flex shrink-0 cursor-pointer flex-col items-center gap-3 self-center min-[580px]:self-auto md:self-center lg:self-auto">
          <span className="whitespace-nowrap font-mono text-xs tabular-nums text-[#FFB000]">
            410 kcal left · 84%
          </span>
          <MinimalSideArc percent={84} sweepKey={sweepKey} />
        </div>
      </div>

      <div
        className="mt-4 grid grid-cols-1 gap-3 border-t border-white/[0.09] pt-3.5 tabular-nums min-[440px]:grid-cols-2 min-[440px]:gap-4 md:grid-cols-1 md:gap-3 lg:grid-cols-2 lg:gap-4"
        onMouseLeave={() => setHoveredMacro(null)}>
        <div
          onMouseEnter={() => setHoveredMacro('protein')}
          className={[
            'cursor-default transition-opacity duration-200',
            hoveredMacro === 'carbs' ? 'opacity-40' : 'opacity-100'
          ].join(' ')}>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="shrink-0 text-zinc-400">Protein</span>
            <span className="inline-block h-[1.35em] shrink-0 overflow-hidden whitespace-nowrap text-right font-mono leading-[1.35] text-[#38BDF8]">
              <span
                className="flex flex-col transition-transform duration-300"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  transform: hoveredMacro === 'protein' ? 'translateY(-50%)' : 'translateY(0%)'
                }}>
                <span
                  className="flex h-[1.35em] items-center justify-end whitespace-nowrap transition-opacity duration-200"
                  style={{ opacity: hoveredMacro === 'protein' ? 0 : 1 }}>
                  148 / 155g
                </span>
                <span
                  className="flex h-[1.35em] items-center justify-end whitespace-nowrap transition-opacity duration-200"
                  style={{ opacity: hoveredMacro === 'protein' ? 1 : 0 }}>
                  7g left · 95%
                </span>
              </span>
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden bg-white/10">
            <div
              className="relative h-full bg-[#38BDF8] transition-[width,filter]"
              style={{
                width: barsOpen ? '95%' : '0%',
                transitionDuration: '1650ms',
                transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                filter: hoveredMacro === 'protein' ? 'brightness(1.18)' : undefined
              }}>
              {barsOpen && (
                <span className="animate-gram-macro-sheen pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-r from-transparent to-white/60" />
              )}
            </div>
          </div>
        </div>

        <div
          onMouseEnter={() => setHoveredMacro('carbs')}
          className={[
            'cursor-default transition-opacity duration-200',
            hoveredMacro === 'protein' ? 'opacity-40' : 'opacity-100'
          ].join(' ')}>
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="shrink-0 text-zinc-400">Carbs</span>
            <span className="inline-block h-[1.35em] shrink-0 overflow-hidden whitespace-nowrap text-right font-mono leading-[1.35] text-[#84E83B]">
              <span
                className="flex flex-col transition-transform duration-300"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  transform: hoveredMacro === 'carbs' ? 'translateY(-50%)' : 'translateY(0%)'
                }}>
                <span
                  className="flex h-[1.35em] items-center justify-end whitespace-nowrap transition-opacity duration-200"
                  style={{ opacity: hoveredMacro === 'carbs' ? 0 : 1 }}>
                  238 / 295g
                </span>
                <span
                  className="flex h-[1.35em] items-center justify-end whitespace-nowrap transition-opacity duration-200"
                  style={{ opacity: hoveredMacro === 'carbs' ? 1 : 0 }}>
                  57g left · 81%
                </span>
              </span>
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden bg-white/10">
            <div
              className="relative h-full bg-[#84E83B] transition-[width,filter]"
              style={{
                width: barsOpen ? '81%' : '0%',
                transitionDuration: '1650ms',
                transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
                transitionDelay: barsOpen ? '180ms' : '0ms',
                filter: hoveredMacro === 'carbs' ? 'brightness(1.18)' : undefined
              }}>
              {barsOpen && (
                <span
                  className="animate-gram-macro-sheen pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-r from-transparent to-white/60"
                  style={{ animationDelay: '180ms' }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
