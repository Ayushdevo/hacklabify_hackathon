function validDateOnly(dateStr: string): Date | null {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null
  const value = new Date(dateStr)
  return Number.isFinite(value.getTime()) && value.toISOString().slice(0, 10) === dateStr ? value : null
}

export function daysUntil(dateStr: string): number {
  const target = validDateOnly(dateStr)
  if (!target) return NaN
  const now = new Date()
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  return (target.getTime() - today) / 86_400_000
}

export function formatDate(dateStr: string): string {
  const date = validDateOnly(dateStr)
  if (!date) return 'Unknown date'
  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function urgencyClass(days: number): string {
  if (!Number.isFinite(days) || days < 0) return 'text-slate-500'
  if (days <= 3) return 'text-rose-400'
  if (days <= 7) return 'text-amber-400'
  return 'text-emerald-400'
}

export function urgencyLabel(days: number): string {
  if (!Number.isFinite(days)) return 'Unknown deadline'
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Due today'
  if (days === 1) return '1 day left'
  return `${days} days left`
}
