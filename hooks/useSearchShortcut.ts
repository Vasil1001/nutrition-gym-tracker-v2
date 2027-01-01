import { type RefObject, useEffect } from 'react'

interface UseSearchShortcutOptions {
  /** Optional guard — when false, `/` does nothing (e.g. while another tab is active). */
  enabled?: boolean
  /** Called right before focusing the input (e.g. to switch tabs if needed). */
  onFocus?: () => void
}

/**
 * Focuses the provided search input when the user presses `/` outside of text fields,
 * contenteditable elements, or open modal dialogs.
 */
export function useSearchShortcut(
  inputRef: RefObject<HTMLInputElement | null>,
  options: UseSearchShortcutOptions = {}
) {
  const { enabled = true, onFocus } = options

  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return

      const target = event.target as HTMLElement | null
      const tag = target?.tagName
      if (
        target &&
        (tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target.isContentEditable ||
          Boolean(target.closest('[contenteditable="true"]')))
      ) {
        return
      }

      if (document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')) {
        return
      }

      const input = inputRef.current
      if (!input) return
      event.preventDefault()
      onFocus?.()
      input.focus()
      input.select()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enabled, inputRef, onFocus])
}
