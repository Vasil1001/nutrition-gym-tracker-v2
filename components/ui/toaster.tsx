'use client'

import { Toaster as HotToaster } from 'react-hot-toast'

export function Toaster() {
  return (
    <HotToaster
      position="bottom-left"
      gutter={8}
      containerStyle={{
        bottom: 20,
        left: 20
      }}
      toastOptions={{
        duration: 2200,
        className:
          '!max-w-[360px] !rounded-xl !border !border-black/10 !bg-white/95 !px-3.5 !py-2.5 !font-sans !text-[13px] !font-medium !leading-snug !tracking-[-0.01em] !text-foreground !shadow-[0_10px_28px_rgba(0,0,0,0.16)] !backdrop-blur-md tabular-nums dark:!border-white/[0.12] dark:!bg-[#19191f]/95 dark:!shadow-[0_12px_32px_rgba(0,0,0,0.5)]',
        success: {
          duration: 2200,
          iconTheme: {
            primary: '#84E83B',
            secondary: '#19191f'
          }
        },
        error: {
          duration: 3500,
          iconTheme: {
            primary: '#FA4B21',
            secondary: '#ffffff'
          }
        }
      }}
    />
  )
}
