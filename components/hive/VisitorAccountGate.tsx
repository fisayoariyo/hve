'use client'

import Link from 'next/link'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'

export function VisitorAccountGate({
  open,
  reason,
  onClose,
}: {
  open: boolean
  reason?: string | null
  onClose: () => void
}) {
  return (
    <Sheet open={open} onOpenChange={nextOpen => { if (!nextOpen) onClose() }}>
      <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-3xl bg-page text-ink">
        <SheetTitle>Create a free account</SheetTitle>
        <SheetDescription>You need an account to {reason || 'join communities, chat and keep what you buy'}. It&apos;s free and takes a minute.</SheetDescription>
        <div className="mt-5 flex gap-3">
          <Link onClick={onClose} className="rounded-full bg-accent px-5 py-3 text-white" href="/register">Sign up</Link>
          <Link onClick={onClose} className="rounded-full border border-line px-5 py-3" href="/login">Log in</Link>
        </div>
      </SheetContent>
    </Sheet>
  )
}
