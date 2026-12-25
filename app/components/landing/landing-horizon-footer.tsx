'use client'

import { PixelBoltIcon, PixelFlameIcon, PixelProteinIcon, PixelCarbIcon } from '@/app/components/pixel-icons'

const SPARKLES = [
  { top: '10%', left: '37%', size: 12, colorA: '#84E83B', colorB: '#FACC15', delay: '0s' },
  { top: '24%', left: '61%', size: 15, colorA: '#38BDF8', colorB: '#FFFFFF', delay: '0.7s' },
  { top: '6%', left: '54%', size: 10, colorA: '#FFB000', colorB: '#FFFFFF', delay: '1.3s' },
  { top: '44%', left: '40%', size: 10, colorA: '#FF7A00', colorB: '#FACC15', delay: '1.8s' },
  { top: '40%', left: '58%', size: 11, colorA: '#84E83B', colorB: '#FFFFFF', delay: '0.4s' }
] as const

// Repeating 1440px-wide wave paths drawn at 2880px so they can smoothly roll horizontally
const TOP_WAVE_PATH =
  'M0,42 C180,2 360,84 540,40 C720,2 900,84 1080,40 C1260,2 1440,84 1620,40 C1800,2 1980,84 2160,40 C2340,2 2520,84 2700,40 C2790,18 2840,32 2880,42 L2880,240 L0,240 Z'

const WAVE_LAYERS = [
  {
    color: '#23232c',
    d: 'M0,28 C210,-2 410,62 620,24 C830,-2 1040,62 1250,24 C1460,-2 1670,62 1880,24 C2090,-2 2300,62 2510,24 C2690,2 2800,38 2880,28 L2880,240 L0,240 Z',
    opacity: 0.95,
    duration: '10s',
    delay: '-1s'
  },
  {
    color: '#FACC15',
    d: TOP_WAVE_PATH,
    opacity: 0.96,
    duration: '12s',
    delay: '0s'
  },
  {
    color: '#FFB000',
    d: 'M0,88 C200,50 400,124 600,84 C800,46 1000,124 1200,84 C1400,46 1600,124 1800,84 C2000,46 2200,124 2400,84 C2600,46 2780,110 2880,88 L2880,240 L0,240 Z',
    opacity: 1,
    duration: '15s',
    delay: '-3s'
  },
  {
    color: '#FF7A00',
    d: 'M0,130 C220,98 440,164 660,126 C880,90 1100,164 1320,126 C1540,90 1760,164 1980,126 C2200,90 2420,164 2640,126 C2760,106 2830,120 2880,130 L2880,240 L0,240 Z',
    opacity: 1,
    duration: '18s',
    delay: '-6s'
  },
  {
    color: '#EA580C',
    d: 'M0,164 C240,138 480,192 720,160 C960,130 1200,192 1440,160 C1680,130 1920,192 2160,160 C2400,130 2640,192 2880,164 L2880,240 L0,240 Z',
    opacity: 1,
    duration: '21s',
    delay: '-2s'
  },
  {
    color: '#C2410C',
    d: 'M0,198 C240,178 480,218 720,194 C960,172 1200,218 1440,194 C1680,172 1920,218 2160,194 C2400,172 2640,218 2880,198 L2880,240 L0,240 Z',
    opacity: 1,
    duration: '24s',
    delay: '-5s'
  }
] as const

function PixelSparkle({
  size,
  colorA,
  colorB,
  className,
  style
}: {
  size: number
  colorA: string
  colorB: string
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
      <rect x="2" y="0" width="1" height="5" fill={colorA} />
      <rect x="0" y="2" width="5" height="1" fill={colorB} />
      <rect x="2" y="2" width="1" height="1" fill="#FFFFFF" />
    </svg>
  )
}

export function LandingHorizonFooter() {
  return (
    <section
      aria-label="Gram brand horizon"
      className="group/horizon relative overflow-x-clip bg-[#0f0f12] pt-[228px] sm:pt-[276px]">
      {/* Full Giant Gram Pixel Bolt sitting cleanly above the curved waves */}
      <div className="relative mx-auto mb-8 flex h-36 max-w-[1360px] items-center justify-center sm:mb-10 sm:h-44">
        {/* Wide panoramic feathered lime mist — center stays pure #0f0f12 black (at rest & hover) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[350px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-90 blur-[44px] transition-all duration-700 group-hover/horizon:scale-[1.07] group-hover/horizon:opacity-100"
          style={{
            transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            background:
              'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(132,232,59,0) 0%, rgba(132,232,59,0) 18%, rgba(132,232,59,0.05) 30%, rgba(132,232,59,0.13) 44%, rgba(132,232,59,0.14) 54%, rgba(132,232,59,0.08) 67%, rgba(132,232,59,0.03) 81%, rgba(132,232,59,0.01) 91%, rgba(132,232,59,0) 100%)'
          }}
        />
        {/* Diagonal -45° pure #0f0f12 core nudged up (top: 43%) to cleanly cover the top blue bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[50.5%] top-[43%] h-[178px] w-[295px] -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded-full blur-[16px]"
          style={{
            background:
              'radial-gradient(ellipse 50% 50% at 50% 50%, #0f0f12 0%, #0f0f12 48%, rgba(15,15,18,0.9) 64%, rgba(15,15,18,0.42) 82%, rgba(15,15,18,0) 100%)'
          }}
        />
        {SPARKLES.map((sp, idx) => (
          <PixelSparkle
            key={idx}
            size={sp.size}
            colorA={sp.colorA}
            colorB={sp.colorB}
            style={{ top: sp.top, left: sp.left, animationDelay: sp.delay }}
            className="animate-gram-horizon-sparkle pointer-events-none absolute z-10 transition-transform duration-300 group-hover/horizon:scale-125"
          />
        ))}

        <div className="animate-gram-horizon-bob relative z-20 transition-transform duration-500 group-hover/horizon:-translate-y-2 group-hover/horizon:scale-105">
          <PixelBoltIcon
            width={112}
            height={148}
            className="h-28 w-auto sm:h-36"
          />
        </div>
      </div>

      {/* 5 Animated Curved Sunset-Orange Wave Strata (zero straight overlay edge) */}
      <div className="relative z-20 h-[196px] w-full overflow-hidden sm:h-[240px]">
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="h-full w-full">
          <defs>
            <linearGradient id="gramWaveShimmer" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFF8D6" stopOpacity="0" />
              <stop offset="35%" stopColor="#FFF8D6" stopOpacity="0.22" />
              <stop offset="60%" stopColor="#FFD699" stopOpacity="0" />
              <stop offset="85%" stopColor="#FFF8D6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FFF8D6" stopOpacity="0" />
            </linearGradient>
          </defs>

          {WAVE_LAYERS.map((layer) => (
            <path
              key={layer.color}
              d={layer.d}
              fill={layer.color}
              fillOpacity={layer.opacity}
              className="animate-gram-wave-roll"
              style={{
                animationDuration: layer.duration,
                animationDelay: layer.delay
              }}
            />
          ))}

          {/* Shimmer applied directly to a matching top wave path so it moves in lockstep */}
          <path
            d={TOP_WAVE_PATH}
            fill="url(#gramWaveShimmer)"
            className="animate-gram-wave-roll pointer-events-none"
            style={{ animationDuration: '12s' }}
          />
        </svg>

        {/* Tiny playful pixel macro sprites riding the curves */}
        <div className="pointer-events-none absolute bottom-[38%] left-[14%] transition-transform duration-500 group-hover/horizon:-translate-y-2 group-hover/horizon:translate-x-2">
          <PixelFlameIcon width={18} height={22} className="animate-gram-flame drop-shadow-sm" />
        </div>
        <div className="pointer-events-none absolute bottom-[26%] right-[18%] transition-transform duration-500 group-hover/horizon:-translate-x-2 group-hover/horizon:-translate-y-2">
          <PixelProteinIcon width={20} height={20} className="animate-gram-float drop-shadow-sm" />
        </div>
        <div className="pointer-events-none absolute bottom-[14%] left-[32%] transition-transform duration-500 group-hover/horizon:-translate-y-1.5 group-hover/horizon:translate-x-3">
          <PixelCarbIcon width={20} height={20} className="animate-gram-sway drop-shadow-sm" />
        </div>
      </div>
    </section>
  )
}
