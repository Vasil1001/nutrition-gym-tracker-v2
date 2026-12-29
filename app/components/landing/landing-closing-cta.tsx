'use client'

import { Loader2 } from 'lucide-react'

interface DemoCurtainButtonProps {
  onClick: () => void
  isLoading: boolean
  label?: string
}

export function DemoCurtainButton({
  onClick,
  isLoading,
  label = 'Try Demo Account'
}: DemoCurtainButtonProps) {
  return (
    <span className="group/cta relative inline-flex">
      {/* Twin Gram PixelSparkle charms popping on hover */}
      <svg
        width={11}
        height={11}
        viewBox="0 0 5 5"
        aria-hidden="true"
        style={{
          shapeRendering: 'crispEdges',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)'
        }}
        className="pointer-events-none absolute right-[-7px] top-[-7px] z-30 -rotate-12 scale-50 opacity-0 transition-all duration-200 group-hover/cta:rotate-0 group-hover/cta:scale-110 group-hover/cta:opacity-100">
        <rect x="2" y="0" width="1" height="5" fill="#84E83B" />
        <rect x="0" y="2" width="5" height="1" fill="#FFB000" />
        <rect x="2" y="2" width="1" height="1" fill="#FFFFFF" />
      </svg>
      <svg
        width={8}
        height={8}
        viewBox="0 0 5 5"
        aria-hidden="true"
        style={{
          shapeRendering: 'crispEdges',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)'
        }}
        className="pointer-events-none absolute bottom-[-5px] left-[-6px] z-30 rotate-12 scale-50 opacity-0 transition-all delay-75 duration-200 group-hover/cta:rotate-0 group-hover/cta:scale-100 group-hover/cta:opacity-90">
        <rect x="2" y="0" width="1" height="5" fill="#38BDF8" />
        <rect x="0" y="2" width="5" height="1" fill="#84E83B" />
        <rect x="2" y="2" width="1" height="1" fill="#FFFFFF" />
      </svg>

      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
        className="relative inline-flex h-[41px] items-center justify-center gap-2 overflow-hidden rounded-lg border border-white/90 bg-[#f4f4f5] px-[21px] text-[13.5px] font-semibold tracking-[-0.015em] text-[#0f0f12] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#84E83B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#84E83B]/50 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70">
        {/* Bottom-up electric-lime curtain lift */}
        <span
          aria-hidden="true"
          style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
          className="pointer-events-none absolute inset-0 z-0 translate-y-[102%] bg-[#84E83B] transition-transform duration-300 group-hover/cta:translate-y-0"
        />
        <span className="relative z-10 inline-flex items-center gap-2">
          {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0f0f12]" />}
          <span>{isLoading ? 'Launching Demo...' : label}</span>
          <span
            aria-hidden="true"
            className="inline-block transition-transform duration-200 group-hover/cta:translate-x-0.5">
            →
          </span>
        </span>
      </button>
    </span>
  )
}

interface LandingClosingCtaProps {
  onTryDemo: () => void
  isGuestLoading: boolean
}

export function LandingClosingCta({ onTryDemo, isGuestLoading }: LandingClosingCtaProps) {
  return (
    <footer className="border-t border-white/[0.09] bg-[#0f0f12]">
      <div className="mx-auto flex max-w-[1360px] flex-col items-center gap-5 px-6 pb-12 pt-7 text-center sm:pb-16 sm:pt-9">
        <h2 className="text-2xl font-bold tracking-[-0.03em] text-white sm:text-3xl">
          Ready to lock in today&apos;s macros?
        </h2>
        <DemoCurtainButton onClick={onTryDemo} isLoading={isGuestLoading} />
      </div>
    </footer>
  )
}
