'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Loader2, Play } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { getAuthErrorMessage } from '@/lib/auth-errors'
import { BrandMark, PixelBoltIcon } from '@/app/components/brand-mark'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon
} from '@/app/components/pixel-icons'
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
      {/* Full-bleed Segmented Architectural Navbar */}
      <header className="relative z-20 border-b border-white/[0.09]">
        <div className="mx-auto flex h-12 max-w-[1360px] items-stretch justify-between font-mono text-xs font-medium uppercase tracking-[0.05em]">
          <div className="flex shrink-0 items-stretch">
            <Link
              href="/"
              className="group/brand flex items-center justify-center border-r border-white/[0.09] px-4 font-sans normal-case tracking-normal transition-colors hover:bg-white/[0.03] focus:outline-none sm:px-5 md:w-[152px]">
              <BrandMark label="Gram" labelClassName="text-white text-sm group-hover/brand:text-[#84E83B]" />
            </Link>
            <button
              type="button"
              onClick={handleTryDemo}
              disabled={isGuestLoading}
              className="hidden items-center justify-center whitespace-nowrap border-r border-white/[0.09] px-4 uppercase text-zinc-300 transition-colors hover:bg-white/[0.03] hover:text-white disabled:opacity-60 sm:flex md:w-[96px] md:px-0">
              Live Demo
            </button>
            <a
              href="#features"
              className="hidden items-center whitespace-nowrap border-r border-white/[0.09] px-4 text-zinc-300 transition-colors hover:bg-white/[0.03] hover:text-white sm:flex">
              Features
            </a>
            <a
              href="#targets"
              className="hidden items-center whitespace-nowrap border-r border-white/[0.09] px-4 text-zinc-300 transition-colors hover:bg-white/[0.03] hover:text-white md:flex">
              Targets
            </a>
          </div>

          <nav aria-label="Landing actions" className="flex shrink-0 items-stretch">
            <Link
              href="/login"
              className="flex items-center whitespace-nowrap border-l border-white/[0.09] px-4 text-zinc-300 transition-colors hover:bg-white/[0.03] hover:text-white">
              Sign in
            </Link>
            <Link
              href="/register"
              className="flex items-center justify-center gap-1.5 whitespace-nowrap border-l border-white/[0.09] px-4 font-medium text-white transition-colors hover:bg-white/5 sm:px-5 md:w-[144px]">
              <span>Sign up</span>
              <span aria-hidden="true" className="text-[#84E83B]">
                →
              </span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section (Vertical rails align to navbar dividers & stop cleanly at 1-Click Log hairline) */}
      <div className="relative overflow-hidden">
        <div className="relative mx-auto flex min-h-[470px] max-w-[1360px] flex-col items-center justify-between px-5 pb-8 pt-14 sm:px-8 sm:pt-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-[151.5px] z-10 hidden w-0 border-l border-white/[0.06] md:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-[143.5px] z-10 hidden w-0 border-l border-white/[0.06] md:block"
          />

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

          {/* Ambient glow clouds + subtle floating macro pixel icons */}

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

            <p className="mx-auto mt-5 max-w-md font-mono text-xs tracking-wide text-zinc-400 sm:text-[13px]">
              Log <span className="text-[#FFB000]/90">calories</span>,{' '}
              <span className="text-[#38BDF8]/90">protein</span>, and{' '}
              <span className="text-[#84E83B]/90">carbs</span> in seconds.
            </p>

            {/* Primary Live Demo Pill CTA + Sign in / Create free account */}
            <div className="mt-8 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleTryDemo}
                disabled={isGuestLoading}
                className="animate-gram-badge group inline-flex items-center gap-3.5 rounded-lg border border-white/15 bg-[#121216] py-2 pl-2.5 pr-5 text-sm font-medium text-white transition-colors hover:border-white/35 hover:bg-[#17171d] focus:outline-none focus:ring-2 focus:ring-[#84E83B]/40 disabled:cursor-not-allowed disabled:opacity-70">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#84E83B]/35 bg-[#84E83B]/10">
                  {isGuestLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#84E83B]" />
                  ) : (
                    <Play
                      aria-hidden="true"
                      className="ml-0.5 h-3.5 w-3.5 fill-[#84E83B] text-[#84E83B] transition-transform duration-150 group-hover:scale-110"
                    />
                  )}
                </span>
                <span className="font-mono tracking-tight">
                  {isGuestLoading ? 'Launching Live Demo...' : 'Try Live Demo · Guest account'}
                </span>
                <span
                  aria-hidden="true"
                  className="text-base leading-none text-zinc-400 transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </button>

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
