import React from 'react'
import Link from 'next/link'

const GuestBanner: React.FC = () => {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-zinc-100 px-4 py-3 shadow-sm dark:bg-zinc-800">
      <p className="text-sm text-zinc-800 dark:text-zinc-200">
        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-amber-500"></span>
        You are using a temporary guest session.
      </p>
      <Link
        href="/register"
        className="text-sm font-medium text-green-600 hover:text-green-700 dark:text-green-400">
        Create an account to save progress
      </Link>
    </div>
  )
}

export default GuestBanner
