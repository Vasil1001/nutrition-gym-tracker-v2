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
    <div className="relative flex min-h-svh flex-col overflow-x-clip bg-[#0f0f12] text-white selection:bg-[#84E83B]/25 selection:text-white">
      {/* Full-bleed Segmented Architectural Navbar matching Landing */}
      <header className="relative z-20 border-b border-white/[0.09]">
        <div className="mx-auto flex h-12 max-w-[1360px] items-stretch justify-between font-mono text-xs font-medium uppercase tracking-[0.05em]">
          <div className="flex shrink-0 items-stretch">
            <Link
              href="/"
              className="group/brand flex items-center justify-center border-r border-white/[0.09] px-4 font-sans normal-case tracking-normal transition-colors hover:bg-white/[0.03] focus:outline-none sm:px-5 md:w-[152px]">
              <BrandMark label="Gram" labelClassName="text-white text-sm group-hover/brand:text-[#84E83B]" />
            </Link>
            <Link
              href="/"
              className="hidden items-center whitespace-nowrap border-r border-white/[0.09] px-4 text-zinc-400 transition-colors hover:bg-white/[0.03] hover:text-white sm:flex">
              ← Back to home
            </Link>
          </div>

          <nav aria-label="Account navigation" className="flex shrink-0 items-stretch">
            {topRightLink && (
              <Link
                href={topRightLink.href}
                className="flex items-center justify-center gap-1.5 whitespace-nowrap border-l border-white/[0.09] px-4 text-white transition-colors hover:bg-white/[0.04] sm:px-5">
                <span>{topRightLink.label}</span>
                <span aria-hidden="true" className="text-[#84E83B]">
                  →
                </span>
              </Link>
            )}
            <div
              aria-hidden="true"
              className="hidden border-l border-white/[0.09] md:block md:w-[144px]"
            />
          </nav>
        </div>
      </header>

      {/* Main area with vertical architectural rails + subtle ambient clouds */}
      <main className="relative flex flex-1 flex-col items-center justify-center px-5 py-10 sm:py-14">
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1360px]">
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-[151px] hidden w-0 border-l border-white/[0.06] md:block"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-[143px] hidden w-0 border-l border-white/[0.06] md:block"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[8%] top-[14%] h-72 w-80 rounded-full bg-[#FF7A00]/[0.11] blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[14%] right-[10%] h-64 w-72 rounded-full bg-pink-500/[0.09] blur-[100px]"
        />

        <div className="relative z-10 w-full max-w-[420px] overflow-hidden rounded-lg border border-white/[0.11] bg-[#121216]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.65)] sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#84E83B]/45 to-transparent"
          />

          <div className="mb-6 flex flex-col items-center text-center">
            <Link
              href="/"
              aria-label="Gram home"
              className="group/brand mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#0f0f12] transition-colors duration-200 hover:border-[#84E83B]/40 hover:bg-[#16161d] focus:outline-none focus:ring-2 focus:ring-[#84E83B]/40">
              <BrandMark
                showLabel={false}
                iconClassName="h-[22px] w-auto drop-shadow-[0_0_8px_rgba(132,232,59,0.4)]"
              />
            </Link>
            <h1 className="text-2xl font-bold tracking-[-0.03em] text-white">{title}</h1>
            <p className="mt-1.5 font-mono text-xs tracking-wide text-zinc-400">{subtitle}</p>
          </div>

          {children}

          {footer && (
            <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs text-zinc-400">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
