'use client'

import { useEffect, useState } from 'react'

type CapabilityId = 'log' | 'rings' | 'streak' | 'bmi' | 'guest'

const CAPABILITIES: ReadonlyArray<{
  id: CapabilityId
  title: string
  sub: string
  highlight: boolean
}> = [
  { id: 'log', title: '1-Click Log', sub: 'Fast daily logging', highlight: false },
  { id: 'rings', title: 'Live Rings', sub: 'Real-time deltas', highlight: false },
  { id: 'streak', title: '7-Day Streak', sub: 'Protein chart', highlight: false },
  { id: 'bmi', title: 'Personal BMI', sub: 'Custom goals', highlight: false },
  { id: 'guest', title: 'Guest Mode', sub: 'Zero signup wall', highlight: true }
]

const SPRING_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

function CapabilityMiniWidget({ id, active }: { id: CapabilityId; active: boolean }) {
  if (id === 'log') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] text-[#84E83B]">
        <span className="rounded border border-[#84E83B]/40 bg-[#84E83B]/10 px-1.5 py-0.5 text-[10px] leading-none">
          +1 LOG
        </span>
        <span className="text-zinc-400">1 tap</span>
      </span>
    )
  }

  if (id === 'rings') {
    const rings = [
      { color: '#FFB000', targetOffset: 6 },
      { color: '#38BDF8', targetOffset: 3 },
      { color: '#84E83B', targetOffset: 8 }
    ]
    return (
      <span className="inline-flex items-center gap-2" aria-hidden="true">
        {rings.map((ring) => (
          <svg key={ring.color} viewBox="0 0 18 18" className="h-4 w-4 -rotate-90">
            <circle
              cx="9"
              cy="9"
              r="6"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="2.2"
            />
            <circle
              cx="9"
              cy="9"
              r="6"
              fill="none"
              stroke={ring.color}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="38"
              className="transition-[stroke-dashoffset]"
              style={{
                strokeDashoffset: active ? ring.targetOffset : 38,
                transitionDuration: '650ms',
                transitionDelay: active ? '80ms' : '0ms',
                transitionTimingFunction: SPRING_EASE
              }}
            />
          </svg>
        ))}
      </span>
    )
  }

  if (id === 'streak') {
    return (
      <svg viewBox="0 0 84 18" className="h-4 w-20" aria-hidden="true">
        <path
          d="M4,12 L16,14 L28,9 L40,6 L52,11 L64,4 L78,7"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="90"
          className="transition-[stroke-dashoffset]"
          style={{
            strokeDashoffset: active ? 0 : 90,
            transitionDuration: '700ms',
            transitionDelay: active ? '80ms' : '0ms',
            transitionTimingFunction: SPRING_EASE
          }}
        />
        <circle cx="64" cy="4" r="2" fill="#84E83B" />
        <circle cx="78" cy="7" r="2" fill="#84E83B" />
      </svg>
    )
  }

  if (id === 'bmi') {
    return (
      <span className="inline-flex items-center gap-2 font-mono text-[11px] text-zinc-300">
        <svg viewBox="0 0 64 12" className="h-3 w-16" aria-hidden="true">
          <rect x="0" y="5" width="18" height="2.5" rx="1" fill="#38BDF8" fillOpacity="0.45" />
          <rect x="20" y="5" width="24" height="2.5" rx="1" fill="#84E83B" fillOpacity="0.7" />
          <rect x="46" y="5" width="18" height="2.5" rx="1" fill="#FFB000" fillOpacity="0.45" />
          <circle
            cx="34"
            cy="6.2"
            r="3.5"
            fill="#ffffff"
            stroke="#84E83B"
            strokeWidth="1.5"
            className="transition-transform"
            style={{
              transform: active ? 'translateX(0px)' : 'translateX(-18px)',
              transitionDuration: '520ms',
              transitionDelay: active ? '90ms' : '0ms',
              transitionTimingFunction: SPRING_EASE
            }}
          />
        </svg>
        <span className="tabular-nums text-[#84E83B]">22.4</span>
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[11px] text-[#84E83B]">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#84E83B] shadow-[0_0_8px_#84E83B]" />
      <span>Demo Account</span>
    </span>
  )
}

export function LandingCapabilityStrip() {
  const [hoveredId, setHoveredId] = useState<CapabilityId | null>(null)
  const [revealedIds, setRevealedIds] = useState<Set<CapabilityId>>(() => new Set())

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion) {
      setRevealedIds(new Set(CAPABILITIES.map((cap) => cap.id)))
      return
    }

    const timers: number[] = []
    const startDelay = 650
    const staggerMs = 110

    CAPABILITIES.forEach((cap, idx) => {
      timers.push(
        window.setTimeout(() => {
          setRevealedIds((prev) => {
            const next = new Set(prev)
            next.add(cap.id)
            return next
          })
        }, startDelay + idx * staggerMs)
      )
    })

    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  return (
    <section
      id="features"
      aria-label="Core capabilities"
      className="relative z-20 border-t border-white/[0.09] bg-[#0f0f12] text-center">
      <div
        className="mx-auto grid max-w-[1360px] grid-cols-2 sm:grid-cols-5"
        onMouseLeave={() => setHoveredId(null)}>
        {CAPABILITIES.map((cap, idx) => {
          const isHovered = hoveredId === cap.id
          const showWidget = revealedIds.has(cap.id) && !isHovered
          return (
            <div
              key={cap.id}
              onMouseEnter={() => setHoveredId(cap.id)}
              className={[
                'relative flex min-w-0 cursor-default flex-col items-center justify-center gap-1 overflow-hidden border-white/[0.09] px-2 py-4 transition-colors duration-200 sm:py-5 lg:px-3',
                isHovered ? 'bg-white/[0.025]' : '',
                idx < 4 ? 'border-b sm:border-b-0' : 'col-span-2 sm:col-span-1',
                idx === 0 || idx === 2 ? 'border-r' : '',
                idx === 1 || idx === 3 ? 'sm:border-r' : ''
              ].join(' ')}>
              <span
                className={[
                  'text-xs font-semibold uppercase tracking-wider transition-transform duration-200 ease-out',
                  isHovered ? '-translate-y-px' : ''
                ].join(' ')}
                style={{ color: cap.highlight ? '#84E83B' : '#ffffff' }}>
                {cap.title}
              </span>

              {/* Flips once on load to live mini-widget; hovering reveals the text subtitle */}
              <div className="h-[22px] w-full overflow-hidden">
                <div
                  className="flex flex-col transition-transform duration-300"
                  style={{
                    transitionTimingFunction: SPRING_EASE,
                    transform: showWidget ? 'translateY(-50%)' : 'translateY(0%)'
                  }}>
                  <span
                    className="flex h-[22px] items-center justify-center text-xs text-zinc-400 transition-opacity duration-200"
                    style={{ opacity: showWidget ? 0 : 1 }}>
                    {cap.sub}
                  </span>
                  <span
                    className="flex h-[22px] items-center justify-center transition-opacity duration-200"
                    style={{ opacity: showWidget ? 1 : 0 }}>
                    <CapabilityMiniWidget id={cap.id} active={showWidget} />
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
