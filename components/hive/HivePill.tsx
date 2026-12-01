import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const styles = {
  default: 'bg-line text-muted hover:bg-line',
  honey: 'bg-honey-soft text-on-honey hover:bg-honey-soft',
  ink: 'bg-ink text-surface hover:bg-ink',
  good: 'bg-good text-on-color hover:bg-good',
  red: 'bg-red text-on-color hover:bg-red',
}

export function HivePill({ variant = 'default', className, ...props }: Omit<ComponentProps<typeof Badge>, 'variant'> & { variant?: keyof typeof styles }) {
  return <Badge className={cn('w-fit rounded-full px-2 py-0.5 text-xs font-semibold', styles[variant], className)} {...props} />
}
