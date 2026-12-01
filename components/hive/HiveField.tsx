import { useId, type ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export function HiveField({ label, id, className, ...props }: ComponentProps<typeof Input> & { label: string }) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <div className="space-y-2">
      <Label htmlFor={fieldId} className="text-ink">{label}</Label>
      <Input id={fieldId} size="lg" className={cn('h-12 rounded-input border-[1.5px] border-line bg-surface px-3 text-ink placeholder:text-muted focus-visible:border-accent', className)} {...props} />
    </div>
  )
}
