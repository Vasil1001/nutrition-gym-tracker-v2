import { create } from 'zustand'

export interface TargetsDismissFlight {
  id: number
  fromRect: { left: number; top: number; width: number; height: number }
}

interface TargetsModalState {
  isOpen: boolean
  dismissFlight: TargetsDismissFlight | null
  openModal: () => void
  closeModal: () => void
  setOpen: (open: boolean) => void
  /** Called when the user abandons onboarding without saving targets. */
  triggerDismissFlight: () => void
  clearDismissFlight: () => void
}

export const useTargetsModalStore = create<TargetsModalState>((set) => ({
  isOpen: false,
  dismissFlight: null,
  openModal: () => set({ isOpen: true }),
  closeModal: () => set({ isOpen: false }),
  setOpen: (open) => set({ isOpen: open }),
  triggerDismissFlight: () => {
    if (typeof window === 'undefined') return
    const w = 220
    const h = 56
    set({
      dismissFlight: {
        id: Date.now(),
        fromRect: {
          left: window.innerWidth / 2 - w / 2,
          top: window.innerHeight / 2 - h / 2,
          width: w,
          height: h
        }
      }
    })
  },
  clearDismissFlight: () => set({ dismissFlight: null })
}))
