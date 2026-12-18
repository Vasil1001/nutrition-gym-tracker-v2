'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Flame, Loader2, SlidersHorizontal, TrendingUp } from 'lucide-react'
import { supabase } from '@/lib/supabaseClient'
import { getAuthErrorMessage } from '@/lib/auth-errors'
import { BrandMark } from '@/app/components/brand-mark'
import { HeroProductPreview } from './hero-product-preview'

const HIGHLIGHTS = [
  {
    icon: Flame,
    title: '1-Click Food Logging',
    description:
      'Tap foods to watch live calorie, protein, and carb meters update in real time — save or merge into today’s log in one click.'
  },
  {
    icon: SlidersHorizontal,
    title: 'Personalized Daily Targets',
    description:
      'Calculate daily calories, protein, carbs, and BMI tailored to your height, weight, activity level, and goal.'
  },
  {
    icon: TrendingUp,
    title: '7-Day Protein History',
    description:
      'Spot consistency streaks with animated daily macro rings and a clean protein trend chart anchored to your goal.'
  }
] as const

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
    <div className="relative min-h-svh overflow-x-hidden bg-[#050507] text-zinc-50 selection:bg-emerald-500/30 selection:text-white">
      {/* Subtle top-center ambient spotlight + pure-CSS obsidian grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(56,189,248,0.12),rgba(16,185,129,0.06)_45%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_20%,#000_35%,transparent_100%)]"
      />

      {/* Minimal top bar */}
      <header className="relative z-10 mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="focus:outline-none">
          <BrandMark />
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="rounded-full px-3.5 py-1.5 text-sm font-medium text-zinc-400 transition-colors hover:text-white">
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/[0.1]">
            Get started
          </Link>
        </nav>
      </header>

      {/* Hero section */}
      <main className="relative z-10 mx-auto max-w-5xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 text-xs font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Instant 1-click guest demo · Zero signup wall
          </div>

          <h1 className="bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-transparent sm:text-6xl">
            Hit your macros,
            <br />
            effortlessly.
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm tracking-tight text-zinc-400 sm:text-[15px]">
            Track calories, protein, and carbs in seconds.
          </p>

          {/* Primary + Secondary CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleTryDemo}
              disabled={isGuestLoading}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black shadow-[0_0_40px_rgba(255,255,255,0.14)] transition-all hover:bg-zinc-200 focus:outline-none focus:ring-2 focus:ring-white/40 focus:ring-offset-2 focus:ring-offset-[#050507] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto">
              {isGuestLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Launching Live Demo...
                </>
              ) : (
                <>
                  Try Live Demo
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <Link
              href="/login"
              className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/15 bg-white/[0.03] px-7 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white sm:w-auto">
              Sign In
            </Link>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mx-auto mt-4 max-w-md rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Framed dark product preview peeking cleanly below hero CTA */}
        <section aria-label="Product preview" className="mt-12 sm:mt-14">
          <HeroProductPreview />
        </section>

        {/* Minimal 3-pillar strip */}
        <section
          aria-label="Core capabilities"
          className="mt-16 grid grid-cols-1 gap-6 border-t border-white/[0.07] pt-12 sm:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="space-y-2">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-200">
                  <Icon className="h-4 w-4" />
                </span>
                <h2 className="text-sm font-semibold tracking-tight text-white">{title}</h2>
              </div>
              <p className="text-sm leading-relaxed text-zinc-400">{description}</p>
            </div>
          ))}
        </section>
      </main>

      {/* Minimal footer */}
      <footer className="relative z-10 border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-zinc-500 sm:flex-row sm:px-8">
          <span>Nutrition Tracker · Next.js, TypeScript, TanStack Query, Zustand &amp; Supabase</span>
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
    </div>
  )
}
