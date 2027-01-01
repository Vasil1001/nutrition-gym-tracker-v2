import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { PixelBoltIcon } from '@/app/components/pixel-icons'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-hairline bg-surface p-6 shadow-xl">
        <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          <PixelBoltIcon width={14} height={14} />
          <span>404 / NOT FOUND</span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground">
          This page doesn&apos;t exist
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          The link you followed may be outdated or mistyped. Jump back to your dashboard, history,
          or trends below.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button asChild className="gap-1.5">
            <Link href="/">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Today
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/history">History</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/trends">Trends</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
