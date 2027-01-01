'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { RotateCcw } from 'lucide-react'
import { PixelBoltIcon } from '@/app/components/pixel-icons'
import { Button } from '@/components/ui/button'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('Unhandled route error:', error)
  }, [error])

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl">
        <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          <PixelBoltIcon width={14} height={14} />
          <span>ERR / RUNTIME</span>
        </div>

        <h1 className="mt-3 text-xl font-bold tracking-tight text-foreground">
          Something went wrong
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Gram hit an unexpected error rendering this view. Your logged data is safe — try
          reloading the screen or jumping back to Today.
        </p>

        {error?.digest && (
          <div className="mt-4 rounded-lg border border-hairline bg-surface-inset px-3 py-2 font-mono text-[11px] text-muted-foreground">
            Digest: {error.digest}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button type="button" onClick={reset} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Back to Today</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
