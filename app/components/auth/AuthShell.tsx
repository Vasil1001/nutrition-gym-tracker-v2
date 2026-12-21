import Link from 'next/link'
import { BrandMark } from '@/app/components/brand-mark'

interface AuthShellProps {
  title: string
  subtitle: string
  topRightLink?: { href: string; label: string }
  footer?: React.ReactNode
  children: React.ReactNode
}

export function AuthShell({ title, subtitle, topRightLink, footer, children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-svh flex-col bg-[#050507] text-zinc-50 selection:bg-emerald-500/30 selection:text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px] bg-[radial-gradient(ellipse_55%_45%_at_50%_-15%,rgba(56,189,248,0.1),rgba(16,185,129,0.05)_50%,transparent_80%)]"
      />

      {/* Minimal top bar */}
      <header className="relative z-10 mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="focus:outline-none">
          <BrandMark labelClassName="text-white" />
        </Link>
        {topRightLink && (
          <Link
            href={topRightLink.href}
            className="rounded-full border border-white/15 bg-white/[0.03] px-4 py-1.5 text-sm font-medium text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white">
            {topRightLink.label}
          </Link>
        )}
      </header>

      {/* Scroll-friendly centered obsidian card */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-8 sm:py-12">
        <div className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0b0b0f]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />

          <div className="mb-6 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-white">{title}</h1>
            <p className="mt-1.5 text-sm text-zinc-400">{subtitle}</p>
          </div>

          {children}

          {footer && <div className="mt-6 border-t border-white/[0.07] pt-5">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
