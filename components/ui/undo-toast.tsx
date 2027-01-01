'use client'

import { toast } from 'react-hot-toast'

/**
 * Displays a calm success toast with a single-fire Undo button for destructive deletes.
 * Uses `toast.success` so it inherits the app's themed Toaster styling and works seamlessly
 * with existing test mocks.
 */
export function showUndoToast(message: string, onUndo: () => void, duration = 4500) {
  let undone = false

  return toast.success(
    (t) => (
      <span className="flex items-center gap-3 text-[13px] font-medium tracking-[-0.01em]">
        <span>{message}</span>
        <button
          type="button"
          onClick={() => {
            if (undone) return
            undone = true
            toast.dismiss?.(t.id)
            onUndo()
          }}
          className="shrink-0 rounded-md border border-black/15 bg-black/5 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-black/10 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#84E83B] dark:border-white/15 dark:bg-white/10 dark:text-[#84E83B] dark:hover:bg-white/15">
          Undo
        </button>
      </span>
    ),
    { duration }
  )
}
