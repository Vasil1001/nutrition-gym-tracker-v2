import { create } from 'zustand'

interface TargetsModalState {
  isOpen: boolean
  openModal: () => void
  closeModal: () => void
  setOpen: (open: boolean) => void
}

export const useTargetsModalStore = create<TargetsModalState>((set) => ({
  isOpen: false,
  openModal: () => set({ isOpen: true }),
  closeModal: () => set({ isOpen: false }),
  setOpen: (open) => set({ isOpen: open })
}))
