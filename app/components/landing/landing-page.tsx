'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { getAuthErrorMessage } from '@/lib/auth-errors'
import { BrandMark, PixelBoltIcon } from '@/app/components/brand-mark'
import { HeroMacroEqualizer, LandingShowcaseGrid } from './landing-showcase-grid'
import { LandingHorizonFooter } from './landing-horizon-footer'

export function LandingPage() {
  const router = useRouter()
  const [isGuestLoading, setIsGuestLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleTryDemo = async () => {
    setIsGuestLoading(true)
    setErrorMessage(null)
    try {
      const { error } = await supabase.auth.signInAnonymously()
      if (error) throw error
      router.refresh()
    } catch (error: unknown) {
      setErrorMessage(getAuthErrorMessage(error, 'Unable to start live demo. Please try again.'))
      setIsGuestLoading(false)
    }
  }

  return (
    <div className="min-h-svh overflow-x-hidden bg-[#0f0f12] text-white selection:bg-[#84E83B]/25 selection:text-white">
      {/* Unified Top Frame: Navbar + Hero sharing continuous full-height vertical rails */}
      <div className="relative overflow-x-clip">
        {/* Continuous vertical architectural rails extending from top of navbar down to capability strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 mx-auto hidden max-w-[1360px] min-[1100px]:block">
          <div className="absolute inset-y-0 left-[152px] w-px bg-white/[0.09]" />
          <div className="absolute inset-y-0 right-[144px] w-px bg-white/[0.09]" />
        </div>

        {/* Full-bleed Segmented Architectural Navbar */}
        <header className="relative z-20 border-b border-white/[0.09]">
          <div className="mx-auto flex h-12 max-w-[1360px] items-stretch justify-between font-mono text-[11px] font-medium uppercase tracking-[0.05em]">
            <div className="flex shrink-0 items-stretch">
              <Link
                href="/"
                className="group/brand flex items-center justify-center border-r border-white/[0.09] px-4 font-sans normal-case tracking-normal transition-colors hover:bg-white/[0.03] focus:outline-none sm:px-5 md:w-[152px] min-[1100px]:border-r-0">
                <BrandMark label="Gram" labelClassName="text-white text-sm group-hover/brand:text-[#84E83B]" />
              </Link>
              <button
                type="button"
                onClick={handleTryDemo}
                disabled={isGuestLoading}
                className="hidden items-center justify-center whitespace-nowrap border-r border-white/[0.09] px-4 uppercase text-zinc-300 transition-colors hover:bg-white/[0.03] hover:text-white disabled:opacity-60 sm:flex md:w-[96px] md:px-0">
                Live Demo
              </button>
            </div>

            <nav aria-label="Landing actions" className="flex shrink-0 items-stretch">
              <Link
                href="/login"
                className="flex items-center whitespace-nowrap border-l border-white/[0.09] px-4 text-zinc-300 transition-colors hover:bg-white/[0.03] hover:text-white">
                Sign in
              </Link>
              <Link
                href="/register"
                className="flex items-center justify-center whitespace-nowrap border-l border-white/[0.09] px-4 font-medium text-white transition-colors hover:bg-white/5 sm:px-5 md:w-[144px] min-[1100px]:border-l-0">
                Create account
              </Link>
            </nav>
          </div>
        </header>

        {/* Hero Section */}
        <div className="relative overflow-hidden">
          <div className="relative mx-auto flex min-h-[470px] max-w-[1360px] flex-col items-center justify-between px-5 pb-8 pt-14 sm:px-8 sm:pt-16">

          {/* Top-left orange curve aligned to Live Demo's right divider (248px), extending full-bleed left */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 hidden h-[186px] w-[248px] md:block">
            <svg
              className="h-full w-full"
              viewBox="0 0 248 186"
              preserveAspectRatio="none"
              fill="none">
              <path
                d="M 247.5 0 Q 247.5 185.5 0 185.5"
                stroke="rgba(255,138,0,0.28)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="absolute right-full top-[185px] h-px w-[50vw] bg-[#FF8A00]/[0.28]" />
          </div>

          {/* Bottom-right green curve aligned to Guest Mode's left divider (80%), extending full-bleed right */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 hidden h-[186px] w-[calc(20%+1px)] md:block">
            <svg
              className="h-full w-full"
              viewBox="0 0 272 186"
              preserveAspectRatio="none"
              fill="none">
              <path
                d="M 0.5 186 Q 0.5 0.5 272 0.5"
                stroke="rgba(132,232,59,0.26)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div className="absolute bottom-[185px] left-full h-px w-[50vw] bg-[#84E83B]/[0.26]" />
          </div>

          {/* Borderless floating mini-charts anchored by subtle hairline axes */}
          {/* Left: Mini Protein Line Chart (L-axis + dashed target + square nodes) */}
          <div
            aria-hidden="true"
            className="animate-gram-hero-spark-float pointer-events-none absolute left-[168px] top-[47%] z-20 hidden lg:block">
            <svg
              viewBox="0 0 96 42"
              className="h-10 w-[96px] overflow-visible">
              <defs>
                <linearGradient id="heroSparkCool" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="65%" stopColor="#34D399" />
                  <stop offset="100%" stopColor="#84E83B" />
                </linearGradient>
              </defs>
              {/* Dashed goal line */}
              <line
                x1="12"
                y1="15"
                x2="92"
                y2="15"
                stroke="#84E83B"
                strokeOpacity="0.32"
                strokeDasharray="2.5 2.5"
                strokeWidth="1"
              />
              {/* Ghost track + animated trace */}
              <path
                d="M16 28 L34 22 L52 25 L70 12 L88 7"
                fill="none"
                stroke="url(#heroSparkCool)"
                strokeOpacity="0.2"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M16 28 L34 22 L52 25 L70 12 L88 7"
                fill="none"
                stroke="url(#heroSparkCool)"
                strokeWidth="1.8"
                strokeLinejoin="round"
                className="animate-gram-hero-spark-trace"
              />
              {/* Square pixel data points matching 03 chart */}
              <rect x="14" y="26" width="4" height="4" fill="#38BDF8" stroke="#0f0f12" strokeWidth="1" />
              <rect x="32" y="20" width="4" height="4" fill="#38BDF8" stroke="#0f0f12" strokeWidth="1" />
              <rect x="50" y="23" width="4" height="4" fill="#FFB000" stroke="#0f0f12" strokeWidth="1" />
              <rect x="68" y="10" width="4" height="4" fill="#84E83B" stroke="#0f0f12" strokeWidth="1" />
              <rect x="86" y="5" width="4.5" height="4.5" fill="#84E83B" stroke="#0f0f12" strokeWidth="1" />
            </svg>
          </div>

          {/* Right: Mini Column/Bar Chart (baseline + 5 breathing macro bars) */}
          <div
            aria-hidden="true"
            className="animate-gram-hero-spark-float-right pointer-events-none absolute right-[188px] top-[24%] z-20 hidden lg:block">
            <svg
              viewBox="0 0 74 36"
              className="h-9 w-[74px] overflow-visible">
              {/* Hairline baseline + dashed cap */}
              <line x1="4" y1="32" x2="70" y2="32" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
              <line
                x1="4"
                y1="11"
                x2="70"
                y2="11"
                stroke="#FFB000"
                strokeOpacity="0.26"
                strokeDasharray="2.5 2.5"
                strokeWidth="1"
              />
              <rect x="9" y="18" width="7" height="14" rx="1" fill="#F472B6" fillOpacity="0.65" className="animate-gram-eq" style={{ animationDelay: '0s' }} />
              <rect x="21" y="13" width="7" height="19" rx="1" fill="#FB923C" fillOpacity="0.75" className="animate-gram-eq" style={{ animationDelay: '0.35s' }} />
              <rect x="33" y="21" width="7" height="11" rx="1" fill="#FFB000" fillOpacity="0.7" className="animate-gram-eq" style={{ animationDelay: '0.7s' }} />
              <rect x="45" y="9" width="7" height="23" rx="1" fill="#FFB000" fillOpacity="0.88" className="animate-gram-eq" style={{ animationDelay: '1.05s' }} />
              <rect x="57" y="6" width="7" height="26" rx="1" fill="#84E83B" fillOpacity="0.85" className="animate-gram-eq" style={{ animationDelay: '1.4s' }} />
            </svg>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[22%] right-[14%] h-56 w-64 rounded-full bg-pink-500/[0.11] blur-[95px] sm:right-[18%] sm:h-64 sm:w-72"
          />

          <div className="relative z-20 mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold leading-[1.03] tracking-[-0.04em] text-white sm:text-6xl md:text-[72px]">
              <span className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                <span>Every</span>
                <PixelBoltIcon
                  width={42}
                  height={56}
                  className="animate-gram-bolt inline-block h-[0.72em] w-auto"
                />
                <span>gram,</span>
              </span>
              <br />
              <span>locked in.</span>
            </h1>

            <p className="mx-auto mt-2 max-w-md font-[Menlo,ui-monospace,monospace] text-xs font-normal tracking-[0.02em] text-zinc-400 sm:text-[13.5px]">
              Log <span className="text-[#FFB000]/90">calories</span>,{' '}
              <span className="text-[#38BDF8]/90">protein</span>, and{' '}
              <span className="text-[#84E83B]/90">carbs</span> in seconds.
            </p>

            {/* Primary Curtain-Lift Chalk CTA + Sign in / Create free account */}
            <div className="mt-16 flex flex-col items-center gap-3">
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
                  onClick={handleTryDemo}
                  disabled={isGuestLoading}
                  style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
                  className="relative inline-flex h-[41px] items-center justify-center gap-2 overflow-hidden rounded-lg border border-white/90 bg-[#f4f4f5] px-[21px] text-[13.5px] font-semibold tracking-[-0.015em] text-[#0f0f12] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#84E83B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#84E83B]/50 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70">
                  {/* Bottom-up electric-lime curtain lift */}
                  <span
                    aria-hidden="true"
                    style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
                    className="pointer-events-none absolute inset-0 z-0 translate-y-[102%] bg-[#84E83B] transition-transform duration-300 group-hover/cta:translate-y-0"
                  />
                  <span className="relative z-10 inline-flex items-center gap-2">
                    {isGuestLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0f0f12]" />}
                    <span>{isGuestLoading ? 'Launching Demo...' : 'Try Demo Account'}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-200 group-hover/cta:translate-x-0.5">
                      →
                    </span>
                  </span>
                </button>
              </span>

              <div className="flex items-center gap-3 text-xs text-zinc-500">
                <Link
                  href="/login"
                  className="text-zinc-300 underline underline-offset-4 transition-colors hover:text-white">
                  Sign in
                </Link>
                <span aria-hidden="true" className="text-zinc-700">
                  ·
                </span>
                <Link
                  href="/register"
                  className="text-zinc-300 underline underline-offset-4 transition-colors hover:text-white">
                  Create free account
                </Link>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mx-auto mt-4 max-w-md rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
                {errorMessage}
              </div>
            )}
          </div>

          <HeroMacroEqualizer />
          </div>
        </div>
      </div>

      {/* 5-Cell Capability Strip + 2x2 Architectural Showcase (Full-bleed horizontal hairlines) */}
      <LandingShowcaseGrid />

      {/* Full-bleed Minimal Architectural Footer */}
      <footer className="border-t border-white/[0.09] bg-[#0f0f12]">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-3 p-5 font-mono text-xs text-zinc-500 sm:flex-row sm:px-6">
          <span>Gram · Log calories, protein, and carbs in seconds</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="transition-colors hover:text-zinc-200">
              Sign in
            </Link>
            <Link href="/register" className="transition-colors hover:text-zinc-200">
              Create account
            </Link>
          </div>
        </div>
      </footer>

      <LandingHorizonFooter />
    </div>
  )
}
