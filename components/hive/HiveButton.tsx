import type { ComponentProps } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const lift = 'shadow-[0_4px_0_var(--accent-deep)] active:translate-y-[2px] active:shadow-[0_2px_0_var(--accent-deep)]'
const variants = {
  default: 'h-btn bg-accent text-on-color hover:bg-accent hover:text-on-color hover:brightness-90',
  sm: 'h-btn-sm bg-accent text-on-color hover:bg-accent hover:text-on-color hover:brightness-90',
  honey: 'h-btn bg-honey text-on-honey hover:bg-honey hover:text-on-honey hover:brightness-95 shadow-[0_4px_0_var(--honey-shadow)] active:translate-y-[2px] active:shadow-[0_2px_0_var(--honey-shadow)]',
  ghost: 'h-btn border-2 border-ink bg-transparent text-ink hover:bg-line hover:text-ink',
  icon: 'size-10 bg-transparent p-0 text-ink hover:bg-line hover:text-ink',
}

type HiveButtonProps = Omit<ComponentProps<typeof Button>, 'variant' | 'size'> & {
  variant?: keyof typeof variants
}

export function HiveButton({ variant = 'default', className, ...props }: HiveButtonProps) {
  return <Button variant="ghost" className={cn('rounded-full px-4 text-sm font-semibold', variants[variant], (variant === 'default' || variant === 'sm') && lift, className)} {...props} />
}
