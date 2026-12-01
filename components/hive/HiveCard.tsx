import type { ComponentProps } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function HiveCard({ variant, className, ...props }: Omit<ComponentProps<typeof Card>, 'variant'> & { variant?: 'pop' }) {
  return <Card className={cn('rounded-card border border-line bg-surface p-4 text-ink shadow-none', variant === 'pop' && 'border-2 border-accent shadow-[0_3px_0_var(--accent)]', className)} {...props} />
}
