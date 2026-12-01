import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type HiveChipProps = Omit<ComponentProps<typeof Button>, 'variant' | 'size'> & { active?: boolean }

export function HiveChip({ active = false, className, role, asChild, ...props }: HiveChipProps) {
  return <Button asChild={asChild} type={asChild ? undefined : "button"} variant="outline" role={role} aria-pressed={role || asChild ? undefined : active} className={cn('h-btn-sm shrink-0 rounded-full border-line bg-surface px-4 text-sm font-medium text-ink', active && 'border-ink bg-ink text-surface hover:bg-ink hover:text-surface', className)} {...props} />
}
