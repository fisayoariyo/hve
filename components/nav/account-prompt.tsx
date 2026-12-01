'use client'

import { createContext, useContext } from 'react'
import { LoginForm } from '@/components/auth/login-form'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'

export const LoginDialogContext = createContext<(() => void) | null>(null)
export function useLoginDialog() { return useContext(LoginDialogContext) }

export function LoginDialog({ open, onOpenChange, googleEnabled }: { open: boolean; onOpenChange: (open: boolean) => void; googleEnabled: boolean }) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent overlayClassName="bg-black/40" className="max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-[440px] gap-0 overflow-y-auto rounded-[22px] border border-line bg-surface p-6 text-ink shadow-xl">
      <DialogTitle className="sr-only">Log in</DialogTitle>
      <DialogDescription className="sr-only">Sign in to your Nectrr Hive account.</DialogDescription>
      <LoginForm
        googleEnabled={googleEnabled}
        redirectTo="/account/continue"
        onClose={() => onOpenChange(false)}
      />
    </DialogContent>
  </Dialog>
}
